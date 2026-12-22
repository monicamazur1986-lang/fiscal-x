/**
 * RELATO GUIADO DO AUTO DE INFRAÇÃO, no padrão do Manual 012/2023 da SESA-PR
 * (Processo Administrativo Sanitário, itens 1.1.2 e 1.2.2.1 — está na
 * Biblioteca):
 *
 *  - começa por "PELO FATO DE";
 *  - só os verbos da conduta que o fiscal VIU (não o inciso inteiro, que nos
 *    tipos múltiplos "pode confundir o regulado" e dá argumento à defesa);
 *  - o objeto e a irregularidade; o local; os itens individualizados (nome,
 *    marca, lote, validade), remetendo ao termo da cautelar quando são muitos;
 *  - uma frase curta sobre o risco sanitário, recomendada em toda autuação.
 *
 * Mais de uma infração sai numerada. O texto é montado só com o que o fiscal
 * marcou e escreveu: nada é inventado.
 */

export const VERBOS_CONDUTA = [
  'expor à venda',
  'manter em depósito',
  'armazenar',
  'utilizar',
  'fornecer',
  'entregar ao consumo',
  'fabricar',
  'manipular',
  'fracionar',
  'transportar',
  'fazer funcionar',
  'prestar serviço',
  'deixar de',
] as const;

export interface ItemRelato {
  quantidade: string;
  produto: string;
  lote: string;
  validade: string;
}

export interface OcorrenciaRelato {
  verbos: string[];
  /** Verbo que não está na lista, escrito pelo fiscal. */
  outroVerbo: string;
  /** O objeto: "cigarro eletrônico", "produto cosmético". */
  oQue: string;
  /** Irregularidades marcadas (ids de IRREGULARIDADES). */
  irregularidades: string[];
  /** Irregularidade que não está na lista, escrita pelo fiscal. */
  outraIrregularidade: string;
  /** "na bancada de trabalho do salão". */
  local: string;
  /** O que mais foi visto: "consultório em atividade, com atendimento a pacientes". */
  detalhes: string;
  itens: ItemRelato[];
  /** Termo da cautelar que acompanha o auto (os itens ficam listados nele). */
  termoTipo: 'Apreensão' | 'Interdição';
  termoNumero: string;
  risco: string;
}

export const ocorrenciaVazia = (): OcorrenciaRelato => ({
  verbos: [], outroVerbo: '', oQue: '', irregularidades: [], outraIrregularidade: '', local: '', detalhes: '', itens: [], termoTipo: 'Apreensão', termoNumero: '', risco: '',
});

export const itemVazio = (): ItemRelato => ({ quantidade: '', produto: '', lote: '', validade: '' });

/** "a, b e c". */
function juntar(partes: string[]): string {
  const p = partes.filter(Boolean);
  if (p.length <= 1) return p[0] || '';
  return `${p.slice(0, -1).join(', ')} e ${p[p.length - 1]}`;
}

const limpar = (s: string) => s.replace(/\s+/g, ' ').trim().replace(/[.;,\s]+$/, '');
/** Campo digitado todo em MAIÚSCULAS volta a minúsculas, para o relato não
 *  sair misturado ("PELO FATO DE expor à venda CIGARRO ELETRONICO"). Nomes
 *  de produto e marca (itens) ficam como foram escritos. */
const texto = (s: string) => {
  const t = limpar(s);
  return /\p{L}{3}/u.test(t) && t === t.toUpperCase() ? t.toLowerCase() : t;
};

/**
 * Irregularidades comuns, já no jeito de completar a frase ("expor à venda
 * cigarro eletrônico, produto cuja comercialização é proibida"). risco: a
 * frase de risco que combina, para aparecer em destaque.
 */
export const IRREGULARIDADES: { id: string; rotulo: string; frase: string; risco: string }[] = [
  { id: 'validade', rotulo: 'validade expirada', frase: 'com prazo de validade expirado', risco: 'validade' },
  { id: 'proibido', rotulo: 'comercialização proibida', frase: ', produto cuja comercialização é proibida', risco: 'produto-proibido' },
  { id: 'registro', rotulo: 'sem registro', frase: 'sem registro, notificação ou cadastro no órgão sanitário competente', risco: 'registro' },
  { id: 'procedencia', rotulo: 'sem procedência', frase: 'sem comprovação de procedência', risco: 'registro' },
  { id: 'rotulagem', rotulo: 'rotulagem irregular', frase: 'sem rotulagem ou com rotulagem em desacordo com a legislação', risco: 'registro' },
  { id: 'substancia', rotulo: 'substância proibida', frase: 'contendo substância proibida', risco: 'proibida' },
  { id: 'conservacao', rotulo: 'mau estado de conservação', frase: 'em mau estado de conservação', risco: 'conservacao' },
  { id: 'temperatura', rotulo: 'temperatura inadequada', frase: 'armazenado em temperatura inadequada', risco: 'conservacao' },
  { id: 'licenca', rotulo: 'sem licença sanitária', frase: 'sem licença sanitária', risco: 'licenca' },
  { id: 'pba', rotulo: 'sem projeto (PBA) aprovado', frase: 'sem Projeto Básico de Arquitetura (PBA) aprovado pela autoridade sanitária', risco: 'estrutura' },
  { id: 'rt', rotulo: 'sem responsável técnico', frase: 'sem responsável técnico legalmente habilitado', risco: 'rt' },
];

export function ocorrenciaCompleta(o: OcorrenciaRelato): boolean {
  return (o.verbos.length > 0 || !!limpar(o.outroVerbo)) && !!limpar(o.oQue);
}

function descreverItem(i: ItemRelato): string {
  const partes = [
    [texto(i.quantidade), limpar(i.produto)].filter(Boolean).join(' '),
    limpar(i.lote) && `lote ${limpar(i.lote)}`,
    limpar(i.validade) && `validade ${limpar(i.validade)}`,
  ].filter(Boolean);
  return partes.join(', ');
}

/** Uma infração, sem o "PELO FATO DE" (que é dito uma vez só). */
function montarOcorrencia(o: OcorrenciaRelato): string {
  const verbos = [...o.verbos, texto(o.outroVerbo)].filter(Boolean);
  // "deixar de" se completa com o próprio objeto ("deixar de manter…"), sem "e".
  const conduta = juntar(verbos).replace(/\bdeixar de e /, 'deixar de ');
  // Irregularidades: as que começam por vírgula ("…, produto cuja…") vão
  // coladas ao objeto; as demais entram depois, ligadas por "e".
  const irr = [
    ...IRREGULARIDADES.filter((x) => o.irregularidades.includes(x.id)).map((x) => x.frase),
    texto(o.outraIrregularidade),
  ].filter(Boolean);
  const comVirgula = irr.filter((x) => x.startsWith(','));
  const demais = juntar(irr.filter((x) => !x.startsWith(',')));
  const frases = [`${conduta} ${texto(o.oQue)}${demais ? ` ${demais}` : ''}${comVirgula.join('')}`];

  const itens = o.itens.map(descreverItem).filter(Boolean);
  const local = texto(o.local);
  const termoNumero = limpar(o.termoNumero);
  const detalhes = texto(o.detalhes);
  if (itens.length > 0) {
    // "Verificou-se:" concorda com um item ou com vários ("2 frascos" num item só).
    frases.push(`Verificou-se${local ? `, ${local}` : ''}: ${itens.join('; ')}`);
  } else if (local || detalhes) {
    // Só o local: a frase diz onde, sem inventar descrição.
    if (!detalhes) frases.push(`A irregularidade foi constatada ${local}`);
    else frases.push(`Constatou-se${local ? `, ${local},` : ''} ${detalhes}`);
  }
  if (termoNumero) {
    const ato = o.termoTipo === 'Interdição' ? 'interditados' : 'apreendidos';
    frases.push(`Os produtos foram ${ato} conforme Termo de ${o.termoTipo} nº ${termoNumero}`);
  }
  if (itens.length > 0 && detalhes) frases.push(detalhes.charAt(0).toUpperCase() + detalhes.slice(1));
  const risco = limpar(o.risco);
  if (risco) frases.push(risco);
  return frases.map((f) => f + '.').join(' ');
}

/** O relato completo. Uma infração: texto corrido; várias: numeradas. */
export function montarRelatoGuiado(ocorrencias: OcorrenciaRelato[]): string {
  const prontas = ocorrencias.filter(ocorrenciaCompleta);
  if (prontas.length === 0) return '';
  if (prontas.length === 1) return `PELO FATO DE ${montarOcorrencia(prontas[0])}`;
  return `PELO FATO DE:\n${prontas.map((o, i) => `${i + 1}. ${montarOcorrencia(o)}`).join('\n')}`;
}

/** Texto das ocorrências para a sugestão de artigos (a mesma usada no texto livre). */
export const textoParaSugestao = (ocorrencias: OcorrenciaRelato[]) =>
  ocorrencias.map((o) => `${[...o.verbos, o.outroVerbo].join(' ')} ${o.oQue} ${IRREGULARIDADES.filter((x) => o.irregularidades.includes(x.id)).map((x) => x.frase).join(' ')} ${o.outraIrregularidade} ${o.detalhes}`).join(' ');

/**
 * FRASES DE RISCO SANITÁRIO — PROPOSTA PARA REVISÃO DA COORDENAÇÃO.
 * A de validade segue o exemplo comentado do Manual 012/2023 (item 2.1.1.3);
 * as demais foram redigidas no mesmo molde e precisam ser aprovadas antes de
 * irem para os fiscais como padrão. O fiscal pode editar a frase escolhida.
 */
export const RISCOS_SANITARIOS: { id: string; rotulo: string; frase: string; quando: RegExp }[] = [
  { id: 'validade', rotulo: 'Validade expirada', quando: /vencid|validade/,
    frase: 'A irregularidade expõe a risco a saúde pública, pois o produto com validade expirada não tem garantia de qualidade, eficácia e segurança, com potencial de causar danos à saúde dos consumidores' },
  { id: 'produto-proibido', rotulo: 'Produto proibido', quando: /cigarro eletr|vape|\bpod\b|dispositivo eletr[oô]nico para fumar|narguil/,
    frase: 'A irregularidade expõe a risco a saúde pública, por se tratar de produto cuja comercialização é proibida pela autoridade sanitária, sem garantia de segurança e com potencial de causar danos à saúde dos usuários' },
  { id: 'proibida', rotulo: 'Substância proibida', quando: /formol|formald|proibid/,
    frase: 'A irregularidade expõe a risco a saúde de usuários e trabalhadores, pela exposição a substância tóxica e irritante, cujo uso é proibido pela legislação sanitária' },
  { id: 'registro', rotulo: 'Sem registro / procedência', quando: /registro|notifica|clandestin|proced[eê]ncia|sem r[oó]tulo/,
    frase: 'A irregularidade expõe a risco a saúde pública, pois produto sem registro ou de procedência desconhecida não tem garantia de qualidade, eficácia e segurança' },
  { id: 'higiene', rotulo: 'Condições de higiene', quando: /suj|higien|imund|barata|rato|roedor|mosca|bolor|mofo/,
    frase: 'A irregularidade expõe a risco a saúde pública, pela possibilidade de contaminação dos produtos e de transmissão de doenças aos consumidores' },
  { id: 'conservacao', rotulo: 'Conservação / temperatura', quando: /temperatura|refriger|conserva|geladeira|congel/,
    frase: 'A irregularidade expõe a risco a saúde pública, pois a conservação inadequada pode alterar o produto e favorecer a multiplicação de micro-organismos' },
  { id: 'esterilizacao', rotulo: 'Esterilização / reprocessamento', quando: /esteriliz|autoclave|reutiliz|reprocess|descart[aá]vel/,
    frase: 'A irregularidade expõe a risco a saúde dos usuários, pela possibilidade de transmissão de infecções por artigos e instrumentais não processados adequadamente' },
  { id: 'estrutura', rotulo: 'Estrutura sem projeto aprovado', quando: /projeto|pba|arquitet|reforma|estrutura f[ií]sica/,
    frase: 'A irregularidade expõe a risco a saúde de pacientes e trabalhadores, por não haver garantia de que a estrutura física atenda aos requisitos sanitários de ambientes, fluxos e controle de infecção' },
  { id: 'licenca', rotulo: 'Sem licença sanitária', quando: /licen[cç]a|alvar/,
    frase: 'A irregularidade expõe a risco a saúde pública, pois a atividade funciona sem a avaliação prévia da autoridade sanitária quanto às suas condições sanitárias' },
  { id: 'rt', rotulo: 'Sem responsável técnico', quando: /respons[aá]vel t[eé]cnico|\brt\b|farmac[eê]utico/,
    frase: 'A irregularidade expõe a risco a saúde pública, pela ausência de profissional legalmente habilitado responsável pelas atividades técnicas' },
  { id: 'receita', rotulo: 'Medicamento sem receita', quando: /receita|prescri[cç]/,
    frase: 'A irregularidade expõe a risco a saúde dos usuários, pelo uso de medicamento sem a prescrição e o acompanhamento profissional exigidos' },
  { id: 'vetores', rotulo: 'Vetores e pragas', quando: /vetor|praga|criadouro|dengue|larva/,
    frase: 'A irregularidade expõe a risco a saúde pública, pela possibilidade de proliferação de vetores e transmissão de doenças' },
];

const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Riscos que combinam com o que foi escrito, para aparecerem primeiro. */
export function riscosSugeridos(o: OcorrenciaRelato): string[] {
  const t = semAcento(`${o.oQue} ${o.outraIrregularidade} ${o.detalhes}`);
  const pelasIrregularidades = IRREGULARIDADES.filter((x) => o.irregularidades.includes(x.id)).map((x) => x.risco);
  const pelasPalavras = RISCOS_SANITARIOS.filter((r) => r.quando.test(t)).map((r) => r.id);
  return Array.from(new Set([...pelasIrregularidades, ...pelasPalavras]));
}
