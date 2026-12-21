/**
 * REDAÇÃO DE AUTOS: o texto sai de modelos prontos, com as palavras do próprio
 * fiscal e os artigos da base do sistema. Nada é enviado para fora e nada é
 * inventado: o relato entra como foi escrito.
 */
import { artigosPorId, buscarEnquadramento, ehArtigoDeInfracao, ehIncisoCoringa } from '@/lib/enquadramento-sanitario';
import { buildFundamentacaoFromArticles, normalizeLawPreferenceSelection, type LawPreferenceSelection } from '@/lib/legal-search';
import { incisoDaAtividade, type CodigoAtividade } from '@/lib/atividades-infracoes';
import { normalizeText } from '@/lib/text-normalize';

export type TipoRedacao = 'intimação' | 'infração' | 'apreensão' | 'interdição';
export type ArtigoCitado = { id: string; label: string; lawTitle: string; texto: string };

export const citado = ({ id, label, lawTitle, texto }: ArtigoCitado): ArtigoCitado => ({ id, label, lawTitle, texto });

/** Como o auto abre, conforme a origem que o relato menciona. */
function abertura(relato: string) {
  const t = normalizeText(relato);
  if (/\bdenuncia|\breclamacao/.test(t)) return 'Em apuração de denúncia recebida por esta Vigilância Sanitária, foi constatado o seguinte:';
  if (/\bpropaganda|\bpublicidade|\banuncio|\boutdoor/.test(t)) return 'Em monitoramento de propaganda e publicidade, esta autoridade sanitária constatou o seguinte:';
  if (/\breinciden|\bja notificad|\bsegunda visita|\bnova verificacao/.test(t)) return 'Em verificação do cumprimento de notificação anterior, esta autoridade sanitária constatou o seguinte:';
  return 'Em inspeção realizada no estabelecimento identificado, esta autoridade sanitária constatou o seguinte:';
}

/** Relato ditado ou digitado em caixa alta volta a minúsculas; o que já veio
 *  escrito normalmente fica intacto, com nomes e siglas. */
function relatoLimpo(relato: string) {
  let t = relato.replace(/\s+/g, ' ').trim().replace(/[.;,\s]+$/, '');
  if (t === t.toUpperCase()) t = t.toLowerCase().replace(/([.!?]\s+)(\p{L})/gu, (_, p, l) => p + l.toUpperCase());
  return t;
}

const MEDIDA: Record<Exclude<TipoRedacao, 'infração'>, string> = {
  'intimação': 'Lavra-se este Termo de Intimação para que o responsável regularize a situação constatada no prazo fixado.',
  'interdição': 'Lavra-se este Termo de Interdição, que suspende a atividade, o local ou o equipamento até a regularização.',
  'apreensão': 'Lavra-se este Termo de Apreensão para formalizar o recolhimento dos produtos ou bens irregulares.',
};

/** O texto do documento. Refeito sempre que muda a lista de artigos, para a
 *  citação e a fundamentação nunca dizerem coisas diferentes. */
export function montarTexto(relato: string, tipo: TipoRedacao, artigos: ArtigoCitado[]): string {
  // A citação dos artigos NÃO entra no relato: vai para a base legal do
  // documento, onde cada dispositivo aparece uma única vez.
  void artigos;
  const fato = relatoLimpo(relato);
  const base = '';
  return tipo === 'infração'
    ? `${abertura(relato)} ${fato}.${base} Diante do exposto, lavra-se este Auto de Infração.`
    : `${abertura(relato)} ${fato}.${base} ${MEDIDA[tipo]}`;
}

/**
 * Condutas comuns em campo e os incisos que tratam delas. A busca por palavras
 * não liga "baratas" a "condições higiênicas", nem "vencido" a "prazo de
 * validade expirado"; aqui a ligação é direta.
 */
const CONDUTAS: { quando: RegExp; incisos: string[] }[] = [
  { quando: /\bvencid|\bvalidade/, incisos: ['mun-18-XLIX', 'est-63-XI'] },
  { quando: /\bsuj|\bimund|\bhigien|\basseio|\buniforme|\btouca|\badornos?\b|\bbarata|\bratos?\b|\broedor|\binseto|\bmosca|\bmofo|\bbolor/, incisos: ['mun-18-LXXXIII', 'mun-18-LXXXII', 'est-63-XL'] },
  { quando: /\brecus|\bimpedi|\bobstru|\bobst[ao]|\bdificult/, incisos: ['mun-18-CXIV', 'est-63-XXXVII'] },
  { quando: /\b(sem|falta de|ausencia de)( a| o)? (licenca|alvara)|\balvara vencid|\blicenca (sanitaria )?vencid/, incisos: ['mun-18-I', 'est-63-VIII'] },
  { quando: /\b(sem|falta de|ausencia d[eo])( o)? (responsavel tecnico|rt|farmaceutico)\b/, incisos: ['mun-18-IX', 'est-63-III'] },
  { quando: /\btemperatura|\brefrigera|\bgeladeira/, incisos: ['mun-18-LII', 'mun-18-LXI', 'est-63-XIII'] },
  { quando: /\breceita|\bprescricao/, incisos: ['mun-18-XXXVIII', 'est-63-XXXVIII'] },
  { quando: /\bestragad|\bdeteriorad|\bcontaminad|\balterad|mau estado de conservacao|substancia proibida|aditivo proibid|\bformol|\bformaldeid/, incisos: ['mun-18-LX', 'est-63-XI'] },
  // Produto sem registro, sem procedência ou de comercialização proibida
  // (ex.: cigarro eletrônico, RDC 855/2024): "sem registro … e/ou contrariando
  // o disposto na Legislação Sanitária".
  { quando: /\bsem registro|\bsem notificacao|\bsem cadastro|\bprocedencia|\bclandestin|\bcomercializacao (e )?proibida|\bproibid[oa] (pela|de)|cigarro eletronic|\bvapes?\b|\bpods?\b|dispositivos? eletronicos? para fumar|\bformol/, incisos: ['mun-18-VIII', 'est-63-IV'] },
  // Serviço de saúde funcionando sem projeto (PBA) aprovado.
  { quando: /\bpba\b|projeto basico|projeto arquitet/, incisos: ['mun-18-IV', 'est-63-I'] },
  { quando: /\brotul/, incisos: ['mun-18-XLV', 'est-63-IX'] },
  { quando: /\breutiliz|\besteriliz|\bautoclave/, incisos: ['mun-18-XVII', 'mun-18-LXV', 'mun-18-LXIII'] },
];

/**
 * Artigos que podem servir para o relato. É só sugestão: nenhum entra no
 * documento sem o fiscal escolher, porque enquadramento errado anula o auto.
 */
/** Incisos ligados direto à conduta relatada (regras de CONDUTAS), sem repetir. */
export function incisosPorConduta(relato: string, p: { base?: LawPreferenceSelection; atividade?: CodigoAtividade | null } = {}): string[] {
  const soEstadual = normalizeLawPreferenceSelection(p.base).every((b) => b === 'estadual');
  const t = normalizeText(relato);
  const ids = CONDUTAS.filter((c) => c.quando.test(t)).flatMap((c) => c.incisos)
    .filter((id) => !soEstadual || id.startsWith('est-'))
    .filter((id) => incisoDaAtividade(id, p.atividade ?? null));
  return Array.from(new Set(ids));
}

export function sugerirArtigos(relato: string, p: { base?: LawPreferenceSelection; municipioId?: string | null; atividade?: CodigoAtividade | null }): ArtigoCitado[] {
  if (relato.trim().length < 12) return [];
  const municipioId = p.municipioId || undefined;
  const diretos = incisosPorConduta(relato, p);
  const conhecidos = artigosPorId(diretos, { municipioId });
  // Com a conduta reconhecida, a busca por palavras só traria ruído. O inciso
  // genérico ("transgredir outras normas") fica de fora: citado sozinho
  // enfraquece o auto, e quem precisar dele o encontra na lista completa.
  const lista = conhecidos.length > 0 ? conhecidos : buscarEnquadramento(relato, { pref: p.base, municipioId, limit: 12 }).filter((a) => !ehIncisoCoringa(a.id) && incisoDaAtividade(a.id, p.atividade ?? null));
  return lista
    .sort((a, b) => Number(b.id.startsWith('mun-')) - Number(a.id.startsWith('mun-')))
    .slice(0, 6)
    .map(citado);
}
