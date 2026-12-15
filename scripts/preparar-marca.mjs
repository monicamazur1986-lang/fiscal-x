/**
 * Prepara a marca do sistema a partir da arte original (assets/marca/marca-original.*):
 *   public/marca.png        o símbolo redondo, sem fundo (ícones, cabeçalho)
 *   public/marca-nome.png   a marca completa com o nome, sem fundo (login)
 * Depois rode:  node scripts/gerar-icones-marca.mjs
 *
 * O fundo é tirado por "balde de tinta" a partir das bordas: só some o fundo
 * que encosta na borda, então o miolo claro dentro do anel continua.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pasta = path.join(raiz, 'assets', 'marca');
const original = fs.readdirSync(pasta).find((f) => f.startsWith('marca-original.'));
const { data, info } = await sharp(path.join(pasta, original)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: L, height: A } = info;
const px = (x, y) => (y * L + x) * 4;
const fundo = [data[0], data[1], data[2]];
const dist = (i) => Math.max(Math.abs(data[i] - fundo[0]), Math.abs(data[i + 1] - fundo[1]), Math.abs(data[i + 2] - fundo[2]));

// Fundo ligado à borda.
const eFundo = new Uint8Array(L * A);
const fila = [];
for (let x = 0; x < L; x++) fila.push(x, (A - 1) * L + x);
for (let y = 0; y < A; y++) fila.push(y * L, y * L + L - 1);
while (fila.length) {
  const p = fila.pop();
  if (eFundo[p] || dist(p * 4) > 18) continue;
  eFundo[p] = 1;
  const x = p % L, y = (p / L) | 0;
  if (x > 0) fila.push(p - 1); if (x < L - 1) fila.push(p + 1);
  if (y > 0) fila.push(p - L); if (y < A - 1) fila.push(p + L);
}
// Transparente onde é fundo; borda suave (1 px) para não serrilhar.
for (let p = 0; p < L * A; p++) {
  if (eFundo[p]) { data[p * 4 + 3] = 0; continue; }
  const x = p % L, y = (p / L) | 0;
  const vizinhoFundo = (x > 0 && eFundo[p - 1]) || (x < L - 1 && eFundo[p + 1]) || (y > 0 && eFundo[p - L]) || (y < A - 1 && eFundo[p + L]);
  if (vizinhoFundo) data[p * 4 + 3] = Math.min(255, 60 + dist(p * 4) * 3);
}

// Caixa do que não é fundo, por faixa de altura.
const caixa = (y0, y1) => {
  let x0 = L, x1 = 0, ya = A, yb = 0;
  for (let y = y0; y < y1; y++) for (let x = 0; x < L; x++) if (!eFundo[y * L + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < ya) ya = y; if (y > yb) yb = y;
  }
  return { x0, x1, y0: ya, y1: yb };
};
// O símbolo é o bloco de cima; o nome começa na primeira linha vazia abaixo dele.
let corte = 0;
{ let viuSimbolo = false;
  for (let y = 0; y < A; y++) {
    let cheia = false; for (let x = 0; x < L; x++) if (!eFundo[y * L + x]) { cheia = true; break; }
    if (cheia) viuSimbolo = true; else if (viuSimbolo) { corte = y; break; }
  } }
const img = () => sharp(data, { raw: { width: L, height: A, channels: 4 } });

const s = caixa(0, corte);
const lado = Math.max(s.x1 - s.x0, s.y1 - s.y0) + 1;
const margem = Math.round(lado * 0.03);
await img().extract({ left: s.x0, top: s.y0, width: s.x1 - s.x0 + 1, height: s.y1 - s.y0 + 1 })
  .resize(lado, lado, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .extend({ top: margem, bottom: margem, left: margem, right: margem, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png().toFile(path.join(raiz, 'public', 'marca.png'));

const t = caixa(0, A);
await img().extract({ left: t.x0, top: t.y0, width: t.x1 - t.x0 + 1, height: t.y1 - t.y0 + 1 })
  .png().toFile(path.join(raiz, 'public', 'marca-nome.png'));
console.log('símbolo', lado + 2 * margem, 'px; marca completa', t.x1 - t.x0 + 1, 'x', t.y1 - t.y0 + 1, 'px');
