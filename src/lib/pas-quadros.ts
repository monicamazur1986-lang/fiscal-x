/**
 * QUADROS — o desenho dos documentos do PAS.
 *
 * Mesmo modelo das fichas oficiais da Vigilância (e do VISA Prescritor): cada
 * assunto num quadro, com faixa cinza no título, linhas finas entre os campos
 * e os dados preenchidos em azul, para quem confere achar a informação sem
 * ler o parágrafo inteiro.
 *
 * Sai como HTML comum (tabela com estilo inline) porque é isso que vai para o
 * `conteudoHtml` da peça: assim tudo continua editável na folha, sobrevive ao
 * sanitizeHtml e aparece igual na tela e no PDF.
 */

export type ItemQuadro =
  /** Uma linha: rótulo e valor. Valor vazio sai como travessão. */
  | [rotulo: string, valor: string | undefined | null]
  /** Dois campos lado a lado. */
  | { par: [[string, string | undefined | null], [string, string | undefined | null]] }
  /** Texto corrido (HTML). */
  | { texto: string };

const BORDA = 'border:1px solid #000;';
const CELULA = `${BORDA}padding:3px 6px;vertical-align:top;text-align:left;`;
const AZUL = 'color:#002878;';

export function escaparHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const campo = ([rotulo, valor]: [string, string | undefined | null]) =>
  `${rotulo}&nbsp; <span style="${AZUL}">${valor?.trim() ? escaparHtml(valor.trim()) : '—'}</span>`;

export function quadro(titulo: string, itens: ItemQuadro[]): string {
  const linhas = itens.map((it) => {
    if (Array.isArray(it)) return `<tr><td colspan="2" style="${CELULA}">${campo(it)}</td></tr>`;
    if ('par' in it) {
      return `<tr><td style="${CELULA}width:58%;">${campo(it.par[0])}</td><td style="${CELULA}">${campo(it.par[1])}</td></tr>`;
    }
    return `<tr><td colspan="2" style="${CELULA}padding:6px;text-align:justify;">${it.texto}</td></tr>`;
  });
  return `<table data-quadro="1" style="width:100%;border-collapse:collapse;margin:0 0 10px 0;"><tbody>` +
    `<tr><td colspan="2" style="${BORDA}padding:2px 6px;background-color:#d2d2d2;text-align:left;">${titulo}</td></tr>` +
    `${linhas.join('')}</tbody></table>`;
}
