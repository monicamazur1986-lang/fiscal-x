/**
 * RELATÓRIO TÉCNICO DE INSTRUÇÃO, em partes.
 *
 * A tela trabalha com cinco partes separadas; a peça gravada é um HTML só, em
 * quadros, como as demais (ver pas-quadros.ts). Aqui ficam a ida, a volta e o
 * ponto de partida: o relatório nunca começa em branco, começa com o que o
 * sistema já sabe do caso.
 */
import { escaparHtml, quadro, type ItemQuadro } from '@/lib/pas-quadros';
import type { Inspecao } from '@/lib/types';

export type ParteRelatorio = 'fatos' | 'antecedentes' | 'provas' | 'enquadramento' | 'conclusao';
export type TextoRelatorio = Record<ParteRelatorio, string>;
export type NaoConformidade = { requisito: string; observacao?: string; criticidade?: string };

export const PARTES_RELATORIO: { id: ParteRelatorio; titulo: string; ajuda: string }[] = [
  { id: 'fatos', titulo: 'Dos fatos', ajuda: 'O que foi constatado, onde e quando.' },
  { id: 'antecedentes', titulo: 'Dos antecedentes', ajuda: 'O estabelecimento já foi autuado ou intimado antes?' },
  { id: 'provas', titulo: 'Das provas', ajuda: 'O que comprova os fatos.' },
  { id: 'enquadramento', titulo: 'Do enquadramento', ajuda: 'Qual norma foi descumprida e por que isso é risco à saúde.' },
  { id: 'conclusao', titulo: 'Da conclusão', ajuda: 'O que a apuração demonstrou. Quem decide é o gestor, no julgamento.' },
];

export const CONCLUSAO_PADRAO = paragrafo('Concluída a apuração, submete-se o presente relatório à autoridade julgadora, para decisão.');

export const relatorioVazio = (): TextoRelatorio => ({ fatos: '', antecedentes: '', provas: '', enquadramento: '', conclusao: '' });

/** Foto sozinha também é conteúdo; `<br>` deixado pelo editor não é. */
export const temConteudo = (html: string) => /<img[\s>]/i.test(html) || html.replace(/<[^>]*>|&nbsp;/g, '').trim().length > 0;

export const textoDeHtml = (html?: string) => (html || '')
  .replace(/<\/(p|div|li)>|<br\s*\/?>/gi, '\n')
  .replace(/<[^>]*>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  .replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n')
  .trim();

export function paragrafo(texto: string) {
  return `<p style="margin:0 0 6px 0;">${escaparHtml(texto)}</p>`;
}
const paragrafos = (texto?: string) => textoDeHtml(texto).split('\n').map((l) => l.trim()).filter(Boolean).map(paragrafo).join('');

/** Itens reprovados na vistoria, com o TEXTO de cada um. O relatório de
 *  inspeção guarda só o código do item; o texto está no roteiro. */
export async function buscarNaoConformidades(dados: Inspecao['checklistData']): Promise<NaoConformidade[]> {
  if (!dados?.answers) return [];
  const { carregarChecklist } = await import('@/lib/roteiros/checklists/carregar');
  const roteiro = dados.roteiroId ? await carregarChecklist(dados.roteiroId) : null;
  const CRITICIDADE = { I: 'Imprescindível', N: 'Necessário', R: 'Recomendável' } as const;
  // Nas notas do ROI (0 a 5), abaixo de 3 é não conforme.
  const reprovado = (r?: string) => r === 'NAO' || (!!r && /^\d$/.test(r) && Number(r) < 3);
  const itens = [
    ...(roteiro?.secoes.flatMap((s) => s.itens).filter((i) => !i.isHeader && reprovado(dados.answers[i.id])) || []),
    // Incluídos à mão na vistoria: só entram ali por serem irregularidade.
    ...(dados.customItems || []).filter((i) => dados.answers[i.id] === undefined || reprovado(dados.answers[i.id])),
  ];
  return itens.map((i) => ({
    requisito: textoDeHtml(i.text),
    observacao: textoDeHtml(dados.observations?.[i.id]) || undefined,
    criticidade: CRITICIDADE[i.crit],
  }));
}

/** O relatório com que a pessoa começa: só fatos que já constam de documento
 *  lavrado. O que depende dela (antecedentes, conclusão) fica para escrever. */
export function relatorioInicial(p: {
  numeroAI: string;
  autuado: string;
  dataAuto?: string;
  teor?: string;
  legislacao?: string;
  termo?: { tipo: string; numero?: string; itens: string[] };
  naoConformidades: NaoConformidade[];
  documentos: { numero: number; titulo: string }[];
}): TextoRelatorio {
  const teor = paragrafos(p.teor);
  const legislacao = paragrafos(p.legislacao);
  return {
    fatos:
      paragrafo(`${p.dataAuto ? `Em ${p.dataAuto}, foi` : 'Foi'} lavrado o Auto de Infração nº ${p.numeroAI} em desfavor de ${p.autuado}${teor ? ', com o seguinte relato:' : '.'}`) + teor +
      (p.termo ? paragrafo(`Na mesma ação fiscal foi lavrado ${p.termo.tipo}${p.termo.numero ? ` nº ${p.termo.numero}` : ''}${p.termo.itens.length ? `, que alcançou: ${p.termo.itens.join('; ')}` : ''}.`) : '') +
      (p.naoConformidades.length
        ? paragrafo('Na inspeção foram apurados os seguintes itens não conformes:') +
          p.naoConformidades.map((n, i) => paragrafo(`${i + 1}) ${n.requisito}${n.observacao ? ` Observação: ${n.observacao}` : ''}`)).join('')
        : ''),
    antecedentes: '',
    provas: p.documentos.length
      ? paragrafo('Instruem os autos:') + p.documentos.map((d) => paragrafo(`- ${d.titulo} (peça nº ${d.numero})`)).join('')
      : '',
    enquadramento: legislacao ? paragrafo('O Auto de Infração indica os seguintes dispositivos:') + legislacao : '',
    conclusao: '',
  };
}

/** As partes viram a peça. Parte em branco não aparece, e a numeração segue
 *  sem buraco. */
export function comporRelatorio(texto: TextoRelatorio, identificacao: ItemQuadro[]): string {
  let n = 0;
  return quadro('Identificação:', identificacao) +
    PARTES_RELATORIO.filter((s) => temConteudo(texto[s.id])).map((s) => quadro(`${++n}. ${s.titulo}:`, [{ texto: texto[s.id] }])).join('');
}

const parteDoTitulo = (titulo: string): ParteRelatorio | undefined => {
  const t = titulo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const m = t.match(/^(?:\d+\s*[.)-]?\s*)?d[ao]s?\s+(fatos|antecedentes|provas|enquadramento|conclusao)\s*:?$/);
  return m?.[1] as ParteRelatorio | undefined;
};

/** Lista vira parágrafo: o estilo do sistema tira os marcadores de `<ul>`. */
const semListas = (html: string) => html
  .replace(/<\/?(ul|ol)[^>]*>/gi, '')
  .replace(/<li[^>]*>/gi, '<p style="margin:0 0 6px 0;">- ').replace(/<\/li>/gi, '</p>')
  .replace(/<p>/gi, '<p style="margin:0 0 6px 0;">');

/**
 * A volta: separa em partes um relatório já montado em quadros ou um rascunho
 * antigo, de texto corrido com títulos em negrito. O que não se reconhece vai
 * para os fatos: nada do que foi escrito se perde.
 */
export function lerRelatorio(html: string): TextoRelatorio {
  const partes = relatorioVazio();
  const corpo = new DOMParser().parseFromString(semListas(html), 'text/html').body;
  let atual: ParteRelatorio = 'fatos';
  corpo.childNodes.forEach((no) => {
    const el = no instanceof Element ? no : null;
    if (el?.matches('table[data-quadro]')) {
      const linhas = Array.from(el.querySelectorAll(':scope > tbody > tr'));
      const titulo = linhas[0]?.textContent || '';
      if (/^\s*identifica/i.test(titulo)) return;
      const parte = parteDoTitulo(titulo) || 'fatos';
      partes[parte] += linhas.slice(1).map((l) => Array.from(l.children).map((c) => c.innerHTML).join(' ')).join('');
      return;
    }
    const titulo = el && parteDoTitulo(el.textContent || '');
    if (titulo) { atual = titulo; return; }
    partes[atual] += el ? el.outerHTML : no.textContent?.trim() ? paragrafo(no.textContent.trim()) : '';
  });
  PARTES_RELATORIO.forEach(({ id }) => { if (!temConteudo(partes[id])) partes[id] = ''; });
  return partes;
}
