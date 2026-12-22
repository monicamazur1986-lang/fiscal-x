/**
 * TRANSCRIÇÃO DOS DISPOSITIVOS CITADOS NO AUTO.
 *
 * Além da citação curta na base legal ("art. 18, inciso LX, da Lei
 * Municipal nº 2.276/2017"), o documento traz o texto integral de cada
 * dispositivo, em letra menor, numa seção própria. O autuado lê no próprio
 * auto o que descumpriu (ampla defesa), e o texto não é digitado pelo fiscal:
 * vem da base conferida com o texto oficial, sem erro de transcrição.
 *
 * Os incisos dos Arts. 18 (municipal) e 63 (estadual) foram conferidos, texto
 * e pena, contra o PDF oficial de cada código na Biblioteca. O caput vai junto
 * porque é ele que diz que a conduta do inciso é infração.
 *
 * As demais normas cadastradas em legislacao.json guardam RESUMOS (servem à
 * busca, não são texto literal), por isso não entram aqui. Trecho de outra
 * norma o fiscal insere à mão (origem "manual"), copiando da Biblioteca.
 */

import { listarTodosArtigos, type LegalArticle } from '@/lib/legal-search';

export type OrigemDispositivo = 'rol' | 'codigo' | 'manual';

export interface DispositivoTranscrito {
  /** Id do inciso na base (mun-18-LX…) ou "manual-<hora>" quando digitado. */
  id: string;
  /** Norma por extenso: "Lei Municipal nº 2.276/2017". */
  norma: string;
  /** Artigo e caput: "Art. 18. São consideradas infrações…:" (vazio se não houver). */
  caput?: string;
  /** "Inciso LX", "Art. 1º", "Anexo II, item 6.4"… */
  dispositivo: string;
  texto: string;
  pena?: string;
  origem: OrigemDispositivo;
}

/** Caput dos artigos de infração, copiado do texto oficial de cada código. */
const CAPUT_POR_PREFIXO: Record<string, string> = {
  'mun-18-': 'Art. 18. São consideradas infrações sanitárias e/ou contra a saúde:',
  'est-63-': 'Art. 63. Constituem infrações sanitárias as condutas tipificadas abaixo:',
};

export function ehDispositivoDeCodigo(id: string): boolean {
  return Object.keys(CAPUT_POR_PREFIXO).some((p) => id.startsWith(p));
}

/** Monta a transcrição de um inciso dos códigos (Art. 18 municipal / Art. 63 estadual). */
export function transcreverInciso(artigo: LegalArticle, origem: OrigemDispositivo): DispositivoTranscrito | null {
  const prefixo = Object.keys(CAPUT_POR_PREFIXO).find((p) => artigo.id.startsWith(p));
  if (!prefixo) return null;
  const romano = artigo.id.slice(prefixo.length);
  return {
    id: artigo.id,
    norma: artigo.lawTitle.split(' - ')[0],
    caput: CAPUT_POR_PREFIXO[prefixo],
    dispositivo: `Inciso ${romano}`,
    texto: artigo.texto,
    pena: artigo.pena,
    origem,
  };
}

/**
 * Atualiza a lista quando o fiscal confirma o rol de infrações: os incisos
 * que vieram do rol e saíram da escolha são retirados, os novos entram no
 * fim. O que foi inserido à mão (ou pelo botão "Inserir") fica intocado.
 */
export function sincronizarComRol(atuais: DispositivoTranscrito[], escolhidos: LegalArticle[]): DispositivoTranscrito[] {
  const idsEscolhidos = new Set(escolhidos.map((a) => a.id));
  const mantidos = atuais.filter((d) => d.origem !== 'rol' || idsEscolhidos.has(d.id));
  const presentes = new Set(mantidos.map((d) => d.id));
  const novos = escolhidos
    .filter((a) => !presentes.has(a.id))
    .map((a) => transcreverInciso(a, 'rol'))
    .filter((d): d is DispositivoTranscrito => !!d);
  return [...mantidos, ...novos];
}

/** Agrupa por norma + caput, na ordem em que aparecem, para não repetir o caput a cada inciso. */
/** Valor de um número romano ("XLIX" → 49); 0 se não for. */
function romano(s: string): number {
  const v: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const m = /([IVXLCDM]+)\s*$/i.exec(s.trim());
  if (!m) return 0;
  const l = m[1].toUpperCase();
  let n = 0;
  for (let i = 0; i < l.length; i++) n += v[l[i]] < (v[l[i + 1]] || 0) ? -v[l[i]] : v[l[i]];
  return n;
}

/**
 * Ordem fixa no documento, qualquer que seja a ordem em que o fiscal escolheu:
 * primeiro a Lei Municipal, depois a Estadual, depois as demais normas (na
 * ordem em que entraram); dentro de cada lei, os incisos em ordem crescente.
 */
export function ordenarDispositivos(itens: DispositivoTranscrito[] = []): DispositivoTranscrito[] {
  const esfera = (d: DispositivoTranscrito) => (d.id.startsWith('mun-') ? 0 : d.id.startsWith('est-') ? 1 : 2);
  return itens
    .map((d, i) => ({ d, i }))
    .sort((a, b) => esfera(a.d) - esfera(b.d)
      || (esfera(a.d) < 2 ? romano(a.d.dispositivo) - romano(b.d.dispositivo) : a.i - b.i))
    .map((x) => x.d);
}

export function agruparPorNorma(lista: DispositivoTranscrito[]): { chave: string; norma: string; caput?: string; itens: DispositivoTranscrito[] }[] {
  const itens = ordenarDispositivos(lista);
  const grupos: { chave: string; norma: string; caput?: string; itens: DispositivoTranscrito[] }[] = [];
  for (const d of itens) {
    const chave = `${d.norma}::${d.caput || ''}`;
    const g = d.caput ? grupos.find((x) => x.chave === chave) : undefined;
    if (g) g.itens.push(d);
    else grupos.push({ chave: d.caput ? chave : `${chave}::${d.id}`, norma: d.norma, caput: d.caput, itens: [d] });
  }
  return grupos;
}

/**
 * Citação curta dos dispositivos ("Lei Municipal nº 2.276/2017, art. 18,
 * incisos XLIX e LX; RDC ANVISA nº 36/2009, Art. 1º"). No documento cada
 * dispositivo aparece UMA vez, já com o texto; esta forma curta serve a quem
 * precisa só da referência (relatório e julgamento do PAS).
 */
export function citarDispositivos(itens: DispositivoTranscrito[] = []): string {
  const grupos: { chave: string; partes: string[] }[] = [];
  for (const d of ordenarDispositivos(itens)) {
    const art = d.caput?.match(/^Art\.\s*(\d+)/)?.[1];
    const chave = art ? `${d.norma}, art. ${art}` : d.norma;
    const parte = art ? d.dispositivo.replace(/^Inciso\s+/i, '') : d.dispositivo;
    const g = grupos.find((x) => x.chave === chave);
    if (g) g.partes.push(parte); else grupos.push({ chave, partes: [parte] });
  }
  return grupos.map((g) => {
    const ehInciso = g.chave.includes(', art. ');
    const lista = g.partes.length > 1 ? `${g.partes.slice(0, -1).join(', ')} e ${g.partes[g.partes.length - 1]}` : g.partes[0];
    return ehInciso ? `${g.chave}, ${g.partes.length > 1 ? 'incisos' : 'inciso'} ${lista}` : `${g.chave}, ${lista}`;
  }).join('; ');
}

/** Base legal do auto para outros documentos: a citação dos dispositivos + o texto livre do campo. */
export function baseLegalComDispositivos(html: string | undefined, itens: DispositivoTranscrito[] = []): string {
  const citacao = citarDispositivos(itens);
  const livre = (html || '').replace(/<[^>]*>|&nbsp;/g, ' ').trim() ? (html || '') : '';
  return [citacao, livre].filter(Boolean).join('; ');
}

/**
 * Transcrição a partir de ids já escolhidos pelo fiscal (vindos pela URL da
 * página Redação de autos). Busca direto pelo id, sem filtro de município:
 * artigosPorId sem município descarta os incisos do código municipal.
 */
export function dispositivosPorIds(ids: string[], origem: OrigemDispositivo = 'codigo'): DispositivoTranscrito[] {
  const todos = listarTodosArtigos();
  return ids
    .map((id) => todos.find((a) => a.id === id))
    .filter((a): a is LegalArticle => !!a)
    .map((a) => transcreverInciso(a, origem))
    .filter((d): d is DispositivoTranscrito => !!d);
}
