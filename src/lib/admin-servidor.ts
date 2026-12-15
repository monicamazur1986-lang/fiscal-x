import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

/**
 * Admin SDK para as rotas da autoinspeção. Mesmo padrão das demais rotas
 * (ver src/app/api/upload/route.ts): todo initializeApp do projeto passa o
 * storageBucket, para que, qualquer que seja o módulo que inicialize
 * primeiro, o app fique com a configuração completa.
 */
function app() {
  if (!getApps().length) {
    const chave = process.env.FIREBASE_ADMIN_SDK_PRIVATE_KEY_JSON;
    if (!chave) throw new Error("Firebase Admin SDK credentials not found.");
    initializeApp({ credential: cert(JSON.parse(chave)), storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET });
  }
  return getApps()[0];
}

export const adminAuth = () => (app(), getAuth());
export const adminDb = () => (app(), getFirestore());
export const adminBucket = () => (app(), getStorage().bucket());

/** uid de quem chamou (Authorization: Bearer <idToken>), ou null. */
export async function uidDoPedido(req: Request): Promise<string | null> {
  const h = req.headers.get("authorization");
  const token = h?.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return null;
  try {
    return (await adminAuth().verifyIdToken(token)).uid;
  } catch {
    return null;
  }
}
