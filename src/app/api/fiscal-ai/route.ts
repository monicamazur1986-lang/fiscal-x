import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

import { ATIVIDADES, incisoDaAtividade, type CodigoAtividade } from "@/lib/atividades-infracoes";
import { listarArtigosDeInfracao } from "@/lib/enquadramento-sanitario";
import { INSTRUCOES, RespostaFiscalAi, montarPedido, type AcaoFiscalAi } from "@/lib/fiscal-ai-redacao";
import { getDefaultLawPreference } from "@/lib/legal-search";
import { incisosPorConduta } from "@/lib/redacao-autos";
import { INSTRUCOES_OFICIO, RespostaOficio, montarPedidoOficio } from "@/lib/oficio-redacao";

/**
 * FISCAL AI — redação do relato (opções "IA corrige" do preenchimento guiado
 * e "Fiscal AI escreve" a partir de um relato curto).
 *
 * Modelo: Claude Haiku 5.5, escolhido pela coordenação pelo custo. Só
 * fiscais autenticados; limite de pedidos por pessoa para conter custo.
 * A resposta é conferida aqui: inciso fora da lista fechada é descartado.
 */
export const runtime = "nodejs";

const MODELO = "claude-haiku-5-5";
const LIMITE_POR_HORA = 30;

const serviceAccountKey = process.env.FIREBASE_ADMIN_SDK_PRIVATE_KEY_JSON;
if (!getApps().length && serviceAccountKey) {
  initializeApp({ credential: cert(JSON.parse(serviceAccountKey)), storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET });
}

// O App Hosting roda com 1 instância (apphosting.yaml), então a contagem em
// memória vale para o sistema todo; se reiniciar, zera — aceitável.
const pedidos = new Map<string, number[]>();
function dentroDoLimite(uid: string): boolean {
  const agora = Date.now();
  const recentes = (pedidos.get(uid) || []).filter((t) => agora - t < 3600_000);
  if (recentes.length >= LIMITE_POR_HORA) { pedidos.set(uid, recentes); return false; }
  recentes.push(agora);
  pedidos.set(uid, recentes);
  return true;
}

const erro = (message: string, status: number) => NextResponse.json({ message }, { status });

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) return erro("O Fiscal AI não está configurado neste servidor.", 503);
  if (!getApps().length) return erro("Servidor sem credenciais do Firebase.", 503);

  const idToken = req.headers.get("authorization")?.replace(/^Bearer /, "") || null;
  if (!idToken) return erro("Não autenticado", 401);
  let uid: string;
  try {
    uid = (await getAuth().verifyIdToken(idToken)).uid;
  } catch {
    return erro("Sessão expirada. Entre de novo.", 401);
  }
  const usuario = await getFirestore().collection("users").doc(uid).get();
  if (!usuario.exists) return erro("Usuário não encontrado", 403);
  const municipioId: string | undefined = usuario.data()?.municipioId || undefined;

  if (!dentroDoLimite(uid)) return erro("Limite de pedidos ao Fiscal AI nesta hora atingido. Tente mais tarde.", 429);

  const corpo = await req.json().catch(() => null);
  if (corpo?.acao === "oficio") return revisarOficio(corpo);
  const acao: AcaoFiscalAi = corpo?.acao === "corrigir" ? "corrigir" : "redigir";
  const tipo = ["infração", "intimação", "apreensão", "interdição"].includes(corpo?.tipo) ? corpo.tipo : "infração";
  const relato = String(corpo?.relato || "").slice(0, 4000).trim();
  if (relato.length < 8) return erro("Escreva um pouco mais sobre o que foi constatado.", 400);
  const atividade = ATIVIDADES.some((a) => a.codigo === corpo?.atividade) ? (corpo.atividade as CodigoAtividade) : null;
  const escolhidos: string[] = Array.isArray(corpo?.incisos) ? corpo.incisos.map(String).slice(0, 12) : [];

  // Lista fechada: incisos do município, recortados pela atividade, mais os já escolhidos.
  const todos = listarArtigosDeInfracao({ municipioId });
  const candidatos = todos.filter((a) => incisoDaAtividade(a.id, atividade) || escolhidos.includes(a.id));
  const validos = new Set(candidatos.map((a) => a.id));
  const pistas = incisosPorConduta(relato, { base: getDefaultLawPreference(municipioId), atividade }).filter((id) => validos.has(id));

  const client = new Anthropic();
  try {
    const resposta = await client.messages.parse({
      model: MODELO,
      max_tokens: 8000,
      output_config: { effort: "medium", format: zodOutputFormat(RespostaFiscalAi) },
      system: [{ type: "text", text: INSTRUCOES, cache_control: { type: "ephemeral" } }],
      messages: [{
        role: "user",
        content: montarPedido({
          acao, tipo, relato, escolhidos: escolhidos.filter((id) => validos.has(id)), pistas,
          atividade: ATIVIDADES.find((a) => a.codigo === atividade)?.nome ?? null,
          candidatos: candidatos.map((a) => ({ id: a.id, label: a.label, lei: a.lawTitle.split(" - ")[0], texto: a.texto })),
        }),
      }],
    });

    if (resposta.stop_reason === "refusal") return erro("O Fiscal AI não conseguiu tratar este relato. Use o preenchimento guiado ou o manual.", 422);
    if (resposta.stop_reason === "max_tokens" || !resposta.parsed_output) return erro("O Fiscal AI não terminou a resposta. Tente de novo.", 502);

    const saida = resposta.parsed_output;
    const descartados = saida.incisos.filter((id) => !validos.has(id));
    return NextResponse.json({
      relato: saida.relato.trim(),
      incisos: Array.from(new Set(saida.incisos.filter((id) => validos.has(id)))).slice(0, 6),
      pendencias: saida.pendencias.filter((p) => p && !/\b(mun|est)-\d+-|\binciso|digita|atividade do estabelecimento/i.test(p)).slice(0, 3),
      // Não deveria acontecer; registrado para conferência.
      descartados: descartados.length,
    });
  } catch (e) {
    return erroDaApi(e);
  }
}

/** Doc Fácil: revisão do corpo do ofício montado pela redação guiada. */
async function revisarOficio(corpo: Record<string, unknown>) {
  const texto = String(corpo.corpo || "").slice(0, 6000).trim();
  if (texto.length < 8) return erro("Escreva um pouco mais antes de pedir a revisão.", 400);
  const campo = (k: string, n = 300) => String(corpo[k] || "").slice(0, n).trim();
  const client = new Anthropic();
  try {
    const resposta = await client.messages.parse({
      model: MODELO,
      max_tokens: 6000,
      output_config: { effort: "medium", format: zodOutputFormat(RespostaOficio) },
      system: [{ type: "text", text: INSTRUCOES_OFICIO, cache_control: { type: "ephemeral" } }],
      messages: [{
        role: "user",
        content: montarPedidoOficio({
          tipoDocumento: campo("tipoDocumento", 40) || "Ofício",
          tratamento: campo("tratamento", 40) === "Vossa Excelência" ? "Vossa Excelência" : "Vossa Senhoria",
          destinatario: campo("destinatario"),
          assunto: campo("assunto"),
          finalidade: campo("finalidade", 40),
          corpo: texto,
        }),
      }],
    });
    if (resposta.stop_reason === "refusal") return erro("O Fiscal AI não conseguiu revisar este texto.", 422);
    if (resposta.stop_reason === "max_tokens" || !resposta.parsed_output) return erro("O Fiscal AI não terminou a resposta. Tente de novo.", 502);
    const saida = resposta.parsed_output;
    // Por garantia: vocativo, fecho e assinatura são do sistema.
    const paragrafos = saida.paragrafos.map((p) => p.trim()).filter((p) => p && !/^(atenciosamente|respeitosamente|senhora?\b.*,$|excelent[ií]ssim)/i.test(p));
    return NextResponse.json({ paragrafos, pendencias: saida.pendencias.filter(Boolean).slice(0, 3) });
  } catch (e) {
    return erroDaApi(e);
  }
}

function erroDaApi(e: unknown) {
  if (e instanceof Anthropic.RateLimitError) return erro("Muitos pedidos ao Fiscal AI agora. Tente em instantes.", 429);
  if (e instanceof Anthropic.AuthenticationError) return erro("Chave do Fiscal AI inválida no servidor.", 503);
  if (e instanceof Anthropic.APIConnectionError) return erro("Sem conexão com o Fiscal AI. Verifique a internet.", 503);
  if (e instanceof Anthropic.BadRequestError && /credit balance/i.test(e.message)) return erro("O Fiscal AI está sem créditos na conta da Anthropic. Avise a coordenação; enquanto isso, use o preenchimento guiado ou o manual.", 503);
  if (e instanceof Anthropic.APIError) return erro(`Fiscal AI indisponível (${e.status}).`, 502);
  console.error("[fiscal-ai]", e);
  return erro("Falha inesperada no Fiscal AI.", 500);
}
