import { escaparHtml } from '@/lib/pas-quadros';

export type TrocaTexto = { de: string; para: string };

/** Troca dados de identificação num HTML de peça: só ocorrência inteira (nunca
 *  no meio de outra palavra ou número) e nas duas grafias que os modelos usam
 *  (como digitado e em MAIÚSCULAS). Tudo numa passada só, para uma troca não
 *  alterar o resultado da outra. */
export function aplicarTrocas(html: string, trocas: TrocaTexto[]): string {
  const mapa = new Map<string, string>();
  for (const { de, para } of trocas) {
    const a = de.trim();
    const b = para.trim();
    if (!a || !b || a === b) continue;
    for (const [x, y] of [[a, b], [a.toUpperCase(), b.toUpperCase()]]) {
      if (!mapa.has(x)) mapa.set(x, escaparHtml(y));
      if (!mapa.has(escaparHtml(x))) mapa.set(escaparHtml(x), escaparHtml(y));
    }
  }
  if (mapa.size === 0) return html;
  const alternativas = [...mapa.keys()].sort((x, y) => y.length - x.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${alternativas.join('|')})(?![\\p{L}\\p{N}])`, 'gu');
  // Só no texto: dentro de uma tag (endereço de imagem, link) nada é trocado.
  return html.split(/(<[^>]*>)/).map((parte) => (parte.startsWith('<') ? parte : parte.replace(re, (m) => mapa.get(m) ?? m))).join('');
}
