import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { adminDb, uidDoPedido } from "@/lib/admin-servidor";
import { DIAS_VALIDADE_LINK, SECOES_AUTOINSPECAO, type AutoinspecaoDoc } from "@/lib/autoinspecao";

/**
 * Lado do FISCAL da autoinspeção (ver src/lib/autoinspecao.ts):
 *  GET   ?inspecaoId=  → o link da inspeção (se houver) com as respostas
 *  POST  { inspecaoId, roteiroId } → gera o link (ou devolve o que já existe)
 *  PATCH { inspecaoId, acao: 'reabrir' | 'revogar' }
 * Quem pode: as mesmas pessoas que podem abrir a inspeção pelas regras do
 * Firestore (dono, colega com quem foi compartilhada, gestor do município, root).
 */

async function podeMexer(uid: string, inspecaoId: string) {
  const db = adminDb();
  const [insp, user] = await Promise.all([
    db.collection("inspecoes").doc(inspecaoId).get(),
    db.collection("users").doc(uid).get(),
  ]);
  if (!insp.exists || !user.exists) return null;
  const i = insp.data()!;
  const u = user.data()!;
  const ok =
    u.role === "root" ||
    (u.role === "admin" && u.municipioId === i.municipioId) ||
    i.fiscalId === uid ||
    (Array.isArray(i.compartilhadoCom) && i.compartilhadoCom.includes(uid));
  return ok ? { inspecao: i, usuario: u } : null;
}

async function linkDaInspecao(inspecaoId: string) {
  const snap = await adminDb().collection("autoinspecoes").where("inspecaoId", "==", inspecaoId).get();
  const vivos = snap.docs
    .filter((d) => d.data().status !== "revogado")
    .sort((a, b) => String(b.data().criadoEm).localeCompare(String(a.data().criadoEm)));
  return vivos[0] ?? null;
}

const resposta = (token: string, d: AutoinspecaoDoc) => ({ token, ...d });

export async function GET(req: NextRequest) {
  const uid = await uidDoPedido(req);
  if (!uid) return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  const inspecaoId = req.nextUrl.searchParams.get("inspecaoId") || "";
  if (!inspecaoId || !(await podeMexer(uid, inspecaoId))) return NextResponse.json({ message: "Sem acesso" }, { status: 403 });
  const doc = await linkDaInspecao(inspecaoId);
  return NextResponse.json({ link: doc ? resposta(doc.id, doc.data() as AutoinspecaoDoc) : null });
}

export async function POST(req: NextRequest) {
  const uid = await uidDoPedido(req);
  if (!uid) return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const inspecaoId = typeof body?.inspecaoId === "string" ? body.inspecaoId : "";
  const acesso = inspecaoId ? await podeMexer(uid, inspecaoId) : null;
  if (!acesso) return NextResponse.json({ message: "Sem acesso" }, { status: 403 });

  const roteiroId = acesso.inspecao.checklistData?.roteiroId || body?.roteiroId;
  const secoes = SECOES_AUTOINSPECAO[roteiroId];
  if (!secoes) return NextResponse.json({ message: "Este roteiro ainda não tem autoinspeção" }, { status: 400 });

  const existente = await linkDaInspecao(inspecaoId);
  if (existente) return NextResponse.json({ link: resposta(existente.id, existente.data() as AutoinspecaoDoc) });

  const agora = new Date();
  const idData = acesso.inspecao.checklistData?.idData || {};
  const doc: AutoinspecaoDoc = {
    inspecaoId,
    roteiroId,
    municipioId: acesso.inspecao.municipioId || acesso.usuario.municipioId || "",
    municipioNome: acesso.usuario.municipioNome || "",
    fiscalId: uid,
    fiscalNome: acesso.usuario.displayName || "",
    estabelecimento: { nome: idData.fantasia || acesso.inspecao.titulo || "", cnpj: idData.cnpj || "" },
    secoes,
    status: "aberto",
    criadoEm: agora.toISOString(),
    expiraEm: new Date(agora.getTime() + DIAS_VALIDADE_LINK * 86400000).toISOString(),
    respostas: {},
    anexos: {},
  };
  // 24 bytes aleatórios: o link é a única chave de acesso, não pode ser adivinhável.
  const token = randomBytes(24).toString("base64url");
  await adminDb().collection("autoinspecoes").doc(token).set(doc);
  return NextResponse.json({ link: resposta(token, doc) });
}

export async function PATCH(req: NextRequest) {
  const uid = await uidDoPedido(req);
  if (!uid) return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const inspecaoId = typeof body?.inspecaoId === "string" ? body.inspecaoId : "";
  if (!inspecaoId || !(await podeMexer(uid, inspecaoId))) return NextResponse.json({ message: "Sem acesso" }, { status: 403 });
  const doc = await linkDaInspecao(inspecaoId);
  if (!doc) return NextResponse.json({ message: "Link não encontrado" }, { status: 404 });

  if (body.acao === "revogar") {
    await doc.ref.update({ status: "revogado", atualizadoEm: new Date().toISOString() });
    return NextResponse.json({ link: null });
  }
  if (body.acao === "reabrir") {
    // Devolve ao estabelecimento para completar, e renova a validade.
    const novo = { status: "aberto", expiraEm: new Date(Date.now() + DIAS_VALIDADE_LINK * 86400000).toISOString(), atualizadoEm: new Date().toISOString() };
    await doc.ref.update(novo);
    return NextResponse.json({ link: resposta(doc.id, { ...(doc.data() as AutoinspecaoDoc), ...novo } as AutoinspecaoDoc) });
  }
  return NextResponse.json({ message: "Ação inválida" }, { status: 400 });
}
