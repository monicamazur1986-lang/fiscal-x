import { NextRequest, NextResponse } from "next/server";
import { FieldPath } from "firebase-admin/firestore";
import { abrirLink, docPublico, itensPermitidos, secoesDoLink } from "@/lib/autoinspecao-servidor";
import { OBS_TAMANHO_MAX, type RespostaDeclarada } from "@/lib/autoinspecao";

/**
 * Lado do ESTABELECIMENTO (sem conta): o token do link é a única credencial.
 *  GET  → roteiro (só as seções pedidas) + o que já foi respondido
 *  PUT  { itemId, valor?, obs? } → grava a resposta de um item (rascunho)
 *  POST { acao: 'enviar' } → entrega ao fiscal; depois disso fica só leitura
 */

type Ctx = { params: Promise<{ token: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const r = await abrirLink(token);
  if ("erro" in r) return r.erro;
  return NextResponse.json({ ...docPublico(r.doc), roteiro: await secoesDoLink(r.doc) });
}

const VALORES: (RespostaDeclarada | null)[] = ["SIM", "NAO", "ND", null];

export async function PUT(req: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const r = await abrirLink(token, { paraEditar: true });
  if ("erro" in r) return r.erro;

  const body = await req.json().catch(() => null);
  const itemId = typeof body?.itemId === "string" ? body.itemId : "";
  if (!(await itensPermitidos(r.doc)).has(itemId)) return NextResponse.json({ message: "Item inválido" }, { status: 400 });

  const atual = r.doc.respostas?.[itemId] || {};
  const prox = { ...atual };
  if ("valor" in body) {
    if (!VALORES.includes(body.valor)) return NextResponse.json({ message: "Resposta inválida" }, { status: 400 });
    if (body.valor) prox.valor = body.valor; else delete prox.valor;
  }
  if ("obs" in body) {
    if (typeof body.obs !== "string") return NextResponse.json({ message: "Observação inválida" }, { status: 400 });
    const obs = body.obs.slice(0, OBS_TAMANHO_MAX);
    if (obs.trim()) prox.obs = obs; else delete prox.obs;
  }
  // FieldPath: os ids de item têm ponto ("1.01"), que num caminho em texto
  // viraria subcampo.
  await r.ref.update(new FieldPath("respostas", itemId), prox, "atualizadoEm", new Date().toISOString());
  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const r = await abrirLink(token, { paraEditar: true });
  if ("erro" in r) return r.erro;
  const body = await req.json().catch(() => null);
  if (body?.acao !== "enviar") return NextResponse.json({ message: "Ação inválida" }, { status: 400 });
  const agora = new Date().toISOString();
  await r.ref.update({ status: "enviado", enviadoEm: agora, atualizadoEm: agora });
  return NextResponse.json({ ok: true, enviadoEm: agora });
}
