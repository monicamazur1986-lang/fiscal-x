import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { FieldPath } from "firebase-admin/firestore";
import { adminBucket, adminDb } from "@/lib/admin-servidor";
import { abrirLink, itensPermitidos } from "@/lib/autoinspecao-servidor";
import { ANEXO_TAMANHO_MAX, ANEXOS_POR_ITEM_MAX, ANEXOS_TOTAL_MAX, TIPOS_ANEXO, type AnexoAutoinspecao, type AutoinspecaoDoc } from "@/lib/autoinspecao";

/**
 * Anexos do estabelecimento (PDF ou imagem, até 10 MB), gravados pelo
 * servidor em autoinspecoes/{token}/... com token de download próprio — o
 * endereço do arquivo só é conhecido por quem tem o link.
 *  POST   multipart { itemId, arquivo }
 *  DELETE ?itemId=&anexoId=
 */

type Ctx = { params: Promise<{ token: string }> };

export async function POST(req: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const r = await abrirLink(token, { paraEditar: true });
  if ("erro" in r) return r.erro;

  const form = await req.formData().catch(() => null);
  const itemId = String(form?.get("itemId") || "");
  const arquivo = form?.get("arquivo");
  if (!(await itensPermitidos(r.doc)).has(itemId)) return NextResponse.json({ message: "Item inválido" }, { status: 400 });
  if (!(arquivo instanceof File)) return NextResponse.json({ message: "Arquivo ausente" }, { status: 400 });
  if (!TIPOS_ANEXO.includes(arquivo.type)) return NextResponse.json({ message: "Envie PDF ou imagem (JPG, PNG)." }, { status: 415 });
  if (arquivo.size > ANEXO_TAMANHO_MAX) return NextResponse.json({ message: "Arquivo maior que 10 MB." }, { status: 413 });

  const todos = Object.values(r.doc.anexos || {}).flat();
  if ((r.doc.anexos?.[itemId]?.length ?? 0) >= ANEXOS_POR_ITEM_MAX) return NextResponse.json({ message: `No máximo ${ANEXOS_POR_ITEM_MAX} arquivos por item.` }, { status: 400 });
  if (todos.length >= ANEXOS_TOTAL_MAX) return NextResponse.json({ message: "Limite de arquivos deste link atingido." }, { status: 400 });

  const bucket = adminBucket();
  const id = randomUUID();
  const nomeLimpo = arquivo.name.replace(/[^\w.\-]+/g, "_").slice(-80) || "arquivo";
  const path = `autoinspecoes/${token}/${itemId}/${id}_${nomeLimpo}`;
  const tokenDownload = randomUUID();
  await bucket.file(path).save(Buffer.from(await arquivo.arrayBuffer()), {
    contentType: arquivo.type,
    metadata: { metadata: { firebaseStorageDownloadTokens: tokenDownload } },
  });
  const anexo: AnexoAutoinspecao = {
    id,
    nome: arquivo.name.slice(0, 120),
    tipo: arquivo.type,
    tamanho: arquivo.size,
    url: `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media&token=${tokenDownload}`,
    path,
    enviadoEm: new Date().toISOString(),
  };

  // Transação: dois arquivos enviados juntos no mesmo item não se sobrescrevem.
  await adminDb().runTransaction(async (tx) => {
    const atual = (await tx.get(r.ref)).data() as AutoinspecaoDoc;
    const lista = [...(atual.anexos?.[itemId] || []), anexo];
    tx.update(r.ref, new FieldPath("anexos", itemId), lista, "atualizadoEm", anexo.enviadoEm);
  });
  const { path: _p, ...publico } = anexo;
  return NextResponse.json({ anexo: publico });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const { token } = await params;
  const r = await abrirLink(token, { paraEditar: true });
  if ("erro" in r) return r.erro;
  const itemId = req.nextUrl.searchParams.get("itemId") || "";
  const anexoId = req.nextUrl.searchParams.get("anexoId") || "";

  let removido: AnexoAutoinspecao | undefined;
  await adminDb().runTransaction(async (tx) => {
    const atual = (await tx.get(r.ref)).data() as AutoinspecaoDoc;
    const lista = atual.anexos?.[itemId] || [];
    removido = lista.find((a) => a.id === anexoId);
    if (!removido) return;
    tx.update(r.ref, new FieldPath("anexos", itemId), lista.filter((a) => a.id !== anexoId), "atualizadoEm", new Date().toISOString());
  });
  if (!removido) return NextResponse.json({ message: "Arquivo não encontrado" }, { status: 404 });
  await adminBucket().file(removido.path).delete().catch(() => {});
  return NextResponse.json({ ok: true });
}
