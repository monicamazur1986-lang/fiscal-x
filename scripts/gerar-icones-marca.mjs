/**
 * Gera TODAS as imagens do sistema a partir de uma única fonte:
 *   public/marca.png (o símbolo, feito por scripts/preparar-marca.mjs).
 *
 * Saídas: public/app-icon-{16,32,48,180,192,512,1024}.png (PWA, atalho na
 * área de trabalho, iPhone) e src/app/favicon.ico (aba do navegador).
 * Login e cabeçalho usam a própria fonte (componente MarcaSistema).
 *
 * Depois de trocar a marca, rode:  node scripts/gerar-icones-marca.mjs
 * e aumente o ?v= dos ícones em src/app/layout.tsx e public/manifest.json,
 * senão celulares e navegadores continuam mostrando a cópia antiga.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const png = path.join(raiz, 'public', 'marca.png');
const fonte = png;
console.log('fonte:', path.relative(raiz, fonte));

const base = () => sharp(fonte, { density: 384 });
for (const t of [16, 32, 48, 180, 192, 512, 1024]) {
  // iPhone (180) pinta de preto o que for transparente: ali vai fundo branco.
  const icone = base().resize(t, t, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  await (t === 180 ? icone.flatten({ background: '#FFFFFF' }) : icone).png().toFile(path.join(raiz, 'public', `app-icon-${t}.png`));
  console.log(`app-icon-${t}.png`);
}

// favicon.ico com PNGs embutidos (16, 32, 48) — formato aceito por todos os navegadores.
const tamanhos = [16, 32, 48];
const imagens = await Promise.all(tamanhos.map((t) => base().resize(t, t).png().toBuffer()));
const cab = Buffer.alloc(6 + 16 * imagens.length);
cab.writeUInt16LE(0, 0); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(imagens.length, 4);
let deslocamento = cab.length;
imagens.forEach((img, i) => {
  const o = 6 + 16 * i;
  cab.writeUInt8(tamanhos[i], o); cab.writeUInt8(tamanhos[i], o + 1);
  cab.writeUInt8(0, o + 2); cab.writeUInt8(0, o + 3);
  cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6);
  cab.writeUInt32LE(img.length, o + 8); cab.writeUInt32LE(deslocamento, o + 12);
  deslocamento += img.length;
});
fs.writeFileSync(path.join(raiz, 'src', 'app', 'favicon.ico'), Buffer.concat([cab, ...imagens]));
console.log('src/app/favicon.ico');

// Ícone "maskable" do Android: o sistema recorta em círculo/gota, então a
// marca vai em ~78% do quadro sobre fundo branco.
const miolo = await base().resize(400, 400).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#FFFFFF' } })
  .composite([{ input: miolo, gravity: 'center' }]).png()
  .toFile(path.join(raiz, 'public', 'app-icon-maskable-512.png'));
console.log('app-icon-maskable-512.png');
