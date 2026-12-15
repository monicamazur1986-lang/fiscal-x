import { NextRequest, NextResponse } from "next/server";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

// Mesmo padrão de inicialização do Admin SDK já usado em src/app/api/upload/route.ts
const serviceAccountKey = process.env.FIREBASE_ADMIN_SDK_PRIVATE_KEY_JSON;

if (!getApps().length) {
  if (!serviceAccountKey) {
    console.error("FIREBASE_ADMIN_SDK_PRIVATE_KEY_JSON environment variable is not set.");
    throw new Error("Firebase Admin SDK credentials not found.");
  }
  const serviceAccount = JSON.parse(serviceAccountKey);
  initializeApp({ credential: cert(serviceAccount), storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET });
}

const db = getFirestore();
const messaging = getMessaging();

function isTokenInvalid(errorCode: string | undefined) {
  return errorCode === 'messaging/registration-token-not-registered' || errorCode === 'messaging/invalid-registration-token';
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 });
  }

  const now = new Date();
  // Busca ampla e filtra a hora exata do alerta em código — evita precisar de
  // índice composto no Firestore para algo simples. A janela vai 24h para
  // trás (o que atrasou) e 25h para frente: um alerta "1 dia antes" precisa
  // achar o compromisso enquanto ele ainda está no futuro. Antes a janela
  // parava em "agora", e todo alerta antecipado só disparava na hora marcada.
  const windowStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const windowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000);
  const snapshot = await db.collection('inspecoes')
    .where('data', '>=', Timestamp.fromDate(windowStart))
    .where('data', '<=', Timestamp.fromDate(windowEnd))
    .get();

  let checked = 0;
  let notified = 0;

  for (const docSnap of snapshot.docs) {
    const insp = docSnap.data();
    checked++;

    if (insp.alertaEnviadoEm) continue;
    // Vistoria de roteiro (rascunho ou relatório) mora na mesma coleção, mas
    // não é compromisso: a data dela é a da inspeção, e não pede lembrete.
    if (insp.checklistData) continue;
    // Programação ainda sem dia marcado: a data guardada é só o ano.
    if (insp.semData) continue;
    if (insp.status === 'arquivado' || insp.status === 'concluido' || insp.status === 'cancelada' || insp.deleted) continue;
    // -1 = "sem alerta" (opção da Programação da Agenda).
    if (typeof insp.alertaMinutosAntes === 'number' && insp.alertaMinutosAntes < 0) continue;

    const dataInsp: Date = insp.data instanceof Timestamp ? insp.data.toDate() : new Date(insp.data);
    const minutosAntes = insp.alertaMinutosAntes ?? 0;
    const horarioAlerta = new Date(dataInsp.getTime() - minutosAntes * 60000);
    if (horarioAlerta > now) continue;

    // O dono e os colegas com quem foi compartilhado (Programação da Agenda):
    // todos recebem o mesmo lembrete.
    const destinatarios = Array.from(new Set<string>(
      [insp.fiscalId, ...((insp.compartilhadoCom as string[] | undefined) || [])].filter(Boolean)
    ));
    const titulo = insp.tipoAgenda === 'programacao' ? 'Inspeção programada' : 'Lembrete de Agendamento';
    for (const fiscalId of destinatarios) {
      const userSnap = await db.collection('users').doc(fiscalId).get();
      const tokens: string[] = userSnap.exists ? (userSnap.data()?.fcmTokens || []) : [];

      if (tokens.length > 0) {
        const invalidTokens: string[] = [];
        for (const token of tokens) {
          try {
            await messaging.send({
              token,
              notification: {
                title: titulo,
                body: `${insp.titulo} às ${dataInsp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })}`,
              },
              webpush: { fcmOptions: { link: insp.tipoAgenda === 'programacao' ? '/agenda/programacao' : '/agenda/calendario' } },
            });
            notified++;
          } catch (err: any) {
            if (isTokenInvalid(err?.code)) invalidTokens.push(token);
          }
        }
        if (invalidTokens.length > 0) {
          await userSnap.ref.update({ fcmTokens: tokens.filter(t => !invalidTokens.includes(t)) });
        }
      }
    }

    await docSnap.ref.update({ alertaEnviadoEm: now.toISOString() });
  }

  return NextResponse.json({ checked, notified });
}
