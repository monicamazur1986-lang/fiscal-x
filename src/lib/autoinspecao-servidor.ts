import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin-servidor";
import { carregarChecklist } from "@/lib/roteiros/checklists/carregar";
import type { AutoinspecaoDoc } from "@/lib/autoinspecao";

/**
 * Abre o link público (token) e confere se ainda vale. Devolve o documento ou
 * a resposta de erro pronta para a rota devolver.
 */
export async function abrirLink(token: string, { paraEditar = false } = {}) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token || "")) {
    return { erro: NextResponse.json({ message: "Link inválido." }, { status: 404 }) } as const;
  }
  const ref = adminDb().collection("autoinspecoes").doc(token);
  const snap = await ref.get();
  const d = snap.data() as AutoinspecaoDoc | undefined;
  if (!d || d.status === "revogado") {
    return { erro: NextResponse.json({ message: "Este link foi cancelado pela Vigilância Sanitária." }, { status: 404 }) } as const;
  }
  if (Date.parse(d.expiraEm) < Date.now()) {
    return { erro: NextResponse.json({ message: "Este link expirou. Peça um novo ao fiscal." }, { status: 410 }) } as const;
  }
  if (paraEditar && d.status === "enviado") {
    return { erro: NextResponse.json({ message: "As respostas já foram enviadas. Para alterar, peça ao fiscal que reabra." }, { status: 409 }) } as const;
  }
  return { ref, doc: d } as const;
}

/** As seções do roteiro que o link pede, só com o que a tela pública usa. */
export async function secoesDoLink(d: AutoinspecaoDoc) {
  const checklist = await carregarChecklist(d.roteiroId);
  return {
    titulo: checklist.titulo,
    lei: checklist.lei,
    secoes: checklist.secoes
      .filter((s) => d.secoes.includes(s.id))
      .map((s) => ({
        id: s.id,
        titulo: s.titulo,
        itens: s.itens.map((i) => ({ id: i.id, text: i.text, isHeader: !!i.isHeader, aplicaSe: i.aplicaSe || null, orientacao: i.orientacao || null })),
      })),
  };
}

/** Ids de item que o estabelecimento pode responder/anexar neste link. */
export async function itensPermitidos(d: AutoinspecaoDoc) {
  const { secoes } = await secoesDoLink(d);
  return new Set(secoes.flatMap((s) => s.itens.filter((i) => !i.isHeader).map((i) => i.id)));
}

/** O que vai ao navegador do estabelecimento (sem caminhos internos nem ids de pessoas). */
export function docPublico(d: AutoinspecaoDoc) {
  const anexos: Record<string, Omit<AutoinspecaoDoc["anexos"][string][number], "path">[]> = {};
  for (const [item, lista] of Object.entries(d.anexos || {})) anexos[item] = lista.map(({ path: _p, ...a }) => a);
  return {
    estabelecimento: d.estabelecimento,
    municipioNome: d.municipioNome || "",
    fiscalNome: d.fiscalNome || "",
    status: d.status,
    expiraEm: d.expiraEm,
    enviadoEm: d.enviadoEm || null,
    respostas: d.respostas || {},
    anexos,
  };
}
