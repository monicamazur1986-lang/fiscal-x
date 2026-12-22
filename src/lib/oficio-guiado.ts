/**
 * DOC FÁCIL — REDAÇÃO GUIADA DO OFÍCIO.
 *
 * Monta o ofício a partir de perguntas simples (para quem, o quê, quando,
 * onde), no padrão do Manual de Redação da Presidência da República (3ª ed.,
 * 2018), adotado como referência pela administração pública:
 *   local e data → endereçamento → assunto → vocativo → texto → fecho → assinatura.
 *
 * O cabeçalho (brasão, tipo e número) já sai pronto no Doc Fácil. Aqui só se
 * monta o resto. O Fiscal AI, quando usado, revisa APENAS o corpo do texto;
 * vocativo, fecho e assinatura continuam saindo destas regras fixas.
 */
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export type TipoDestinatario = 'estabelecimento' | 'orgao' | 'prefeitura' | 'autoridade' | 'pessoa';
export type Finalidade = 'solicitar' | 'comunicar' | 'notificar' | 'encaminhar' | 'responder' | 'convidar';

export const TIPOS_DESTINATARIO: { id: TipoDestinatario; rotulo: string; dica: string }[] = [
  { id: 'estabelecimento', rotulo: 'Estabelecimento', dica: 'empresa, responsável técnico ou proprietário' },
  { id: 'orgao', rotulo: 'Órgão público', dica: 'Regional de Saúde, conselho de classe, outro órgão' },
  { id: 'prefeitura', rotulo: 'Setor da Prefeitura', dica: 'secretaria, departamento, outro setor' },
  { id: 'autoridade', rotulo: 'Autoridade', dica: 'Prefeito, Promotor, Juiz, Vereador, Delegado' },
  { id: 'pessoa', rotulo: 'Cidadão', dica: 'pessoa física, denunciante, morador' },
];

export const FINALIDADES: { id: Finalidade; rotulo: string }[] = [
  { id: 'solicitar', rotulo: 'Solicitar' },
  { id: 'comunicar', rotulo: 'Comunicar' },
  { id: 'notificar', rotulo: 'Notificar' },
  { id: 'encaminhar', rotulo: 'Encaminhar' },
  { id: 'responder', rotulo: 'Responder' },
  { id: 'convidar', rotulo: 'Convidar' },
];

/** Finalidades em que o principal é CONTAR algo (o pedido é opcional). */
const CONTA_ALGO: Finalidade[] = ['comunicar', 'notificar', 'responder'];
export const contaAlgo = (f: Finalidade) => CONTA_ALGO.includes(f);

export type DadosOficio = {
  destTipo: TipoDestinatario;
  genero: 'm' | 'f';
  nome: string;
  cargo: string;
  orgao: string;
  endereco: string;
  finalidade: Finalidade;
  assunto: string;
  /** O que se conta (comunicar, notificar, responder) ou o contexto (demais). */
  fatos: string;
  /** O que se pede, encaminha ou para que se convida. */
  pedido: string;
  quando: string;
  onde: string;
  prazo: string;
  referencia: string;
  anexos: string;
  /** Respeitosamente (autoridade superior) ou Atenciosamente (demais). */
  superior: boolean;
  assinante: string;
  cargoAssinante: string;
};

export const dadosVazios = (assinante = '', cargoAssinante = 'Fiscal Sanitário'): DadosOficio => ({
  destTipo: 'estabelecimento', genero: 'm', nome: '', cargo: '', orgao: '', endereco: '',
  finalidade: 'solicitar', assunto: '', fatos: '', pedido: '', quando: '', onde: '', prazo: '',
  referencia: '', anexos: '', superior: false, assinante, cargoAssinante,
});

/** Textos de apoio que mudam conforme a finalidade escolhida. */
export const ROTULOS_FINALIDADE: Record<Finalidade, { fatos: string; fatosDica: string; pedido: string; pedidoDica: string }> = {
  solicitar: { fatos: 'Por quê? (opcional)', fatosDica: 'ex.: para concluir o processo de licenciamento sanitário', pedido: 'O que se solicita?', pedidoDica: 'ex.: o envio da cópia do alvará e do PGRSS' },
  comunicar: { fatos: 'O que se comunica?', fatosDica: 'ex.: a vistoria de renovação da licença foi agendada', pedido: 'Há algo a pedir? (opcional)', pedidoDica: 'ex.: que o responsável técnico esteja presente' },
  notificar: { fatos: 'Do que se notifica?', fatosDica: 'ex.: a licença sanitária do estabelecimento está vencida', pedido: 'O que deve ser feito? (opcional)', pedidoDica: 'ex.: protocolar o pedido de renovação' },
  encaminhar: { fatos: 'Por quê? (opcional)', fatosDica: 'ex.: para conhecimento e providências cabíveis', pedido: 'O que se encaminha?', pedidoDica: 'ex.: cópia do Auto de Infração nº 12/2026' },
  responder: { fatos: 'O que se responde?', fatosDica: 'ex.: o estabelecimento foi vistoriado e a denúncia não se confirmou', pedido: 'Há algo a pedir? (opcional)', pedidoDica: '' },
  convidar: { fatos: 'Contexto (opcional)', fatosDica: 'ex.: em razão da campanha de verão', pedido: 'Para quê?', pedidoDica: 'ex.: participar de reunião sobre manipulação de alimentos' },
};

const limpar = (s: string) => s.replace(/\s+/g, ' ').trim();
const semPonto = (s: string) => limpar(s).replace(/[.;,\s]+$/, '');
const maiuscula = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
// Só a 1ª letra de palavra comum; sigla (PGRSS, ANVISA) fica como está.
const minuscula = (s: string) => (/^[A-ZÀ-Ú](?![A-ZÀ-Ú])/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const titulo = (s: string) => s.split(' ').map((w, i) => (i > 0 && /^(de|da|do|das|dos|e|em)$/i.test(w) ? w.toLowerCase() : /^[a-zà-ú]/.test(w) ? maiuscula(w) : w)).join(' ');

/** Vossa Excelência só para as autoridades previstas no Manual; nos demais, Vossa Senhoria. */
export const tratamento = (d: DadosOficio) => (d.destTipo === 'autoridade' ? 'Vossa Excelência' : 'Vossa Senhoria');

/** Endereçamento (vai no campo Destinatário do Doc Fácil). */
export function enderecamento(d: DadosOficio): string {
  const partes = [limpar(d.nome), limpar(d.cargo), limpar(d.orgao), limpar(d.endereco)].filter(Boolean);
  return partes.join(' – ');
}

/** "Senhor Diretor," — sem "Ilustríssimo" nem "Digníssimo", abolidos pelo Manual. */
export function vocativo(d: DadosOficio): string {
  const s = d.genero === 'f' ? 'Senhora' : 'Senhor';
  const cargo = titulo(limpar(d.cargo));
  if (d.destTipo === 'autoridade' && /^(prefeit|governad|president)/i.test(cargo)) return `Excelentíssim${d.genero === 'f' ? 'a' : 'o'} ${s} ${cargo},`;
  return cargo ? `${s} ${cargo},` : `${s},`;
}

export const fecho = (d: DadosOficio) => (d.superior ? 'Respeitosamente,' : 'Atenciosamente,');

export function localEData(municipio: string, data = new Date()): string {
  const nome = limpar(municipio).toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos)\b/g, (x) => x.toLowerCase());
  return `${nome || 'Município'}, ${format(data, "d 'de' MMMM 'de' yyyy", { locale: ptBR })}.`;
}

/** Corpo do ofício em parágrafos de texto simples (o que a IA pode revisar). */
export function montarCorpo(d: DadosOficio): string[] {
  const vs = tratamento(d);
  const quem = 'a Vigilância Sanitária Municipal';
  const ref = semPonto(d.referencia);
  const fatos = minuscula(semPonto(d.fatos));
  const pedido = minuscula(semPonto(d.pedido));
  const pars: string[] = [];

  const abre = ref ? (d.finalidade === 'responder' ? `Em resposta ao ${ref}, ` : `Em atenção ao ${ref}, `) : '';
  const onde = semPonto(d.onde);
  const quando = semPonto(d.quando);
  const circunstancia = [
    onde && (/^(no|na|nos|nas|em|junto|ao|à|aos|às)\s/i.test(onde) ? minuscula(onde) : `em ${onde}`),
    quando && (/^(em|no|na|dia|desde|até|entre)\s/i.test(quando) ? minuscula(quando) : `em ${quando}`),
  ].filter(Boolean).join(', ');

  if (contaAlgo(d.finalidade)) {
    const verbo = { comunicar: `comunica a ${vs} que`, notificar: `notifica ${vs} de que`, responder: `informa a ${vs} que` }[d.finalidade as 'comunicar'];
    pars.push(maiuscula(`${abre}${quem} ${verbo} ${fatos || '[preencher: o que se comunica]'}${circunstancia ? `, ${circunstancia}` : ''}.`));
    if (pedido) pars.push(`Diante disso, solicita-se a ${vs} ${pedido}${prazoTexto(d)}.`);
  } else {
    const verbo = { solicitar: `solicita a ${vs}`, encaminhar: `encaminha a ${vs}`, convidar: `convida ${vs} para` }[d.finalidade as 'solicitar'];
    const motivo = fatos ? `, ${fatos.replace(/^(para|a fim de|em razão|devido)\b/i, (m) => m.toLowerCase())}` : '';
    pars.push(maiuscula(`${abre}${quem} ${verbo} ${pedido || '[preencher: o que se pede]'}${motivo}${circunstancia ? `, ${circunstancia}` : ''}${prazoTexto(d)}.`));
  }

  const anexos = d.anexos.split(/\n|;/).map(semPonto).filter(Boolean);
  if (anexos.length === 1) pars.push(`Segue anexo: ${minuscula(anexos[0])}.`);
  if (anexos.length > 1) pars.push(`Seguem anexos: ${anexos.map(minuscula).join('; ')}.`);

  pars.push('Colocamo-nos à disposição para os esclarecimentos necessários.');
  return pars;
}

function prazoTexto(d: DadosOficio): string {
  const p = semPonto(d.prazo);
  if (!p) return '';
  return /^\d+$/.test(p) ? `, no prazo de ${p} dias, contados do recebimento deste ofício` : `, no prazo de ${minuscula(p)}`;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** HTML final para o editor do Doc Fácil. */
export function montarHtml(d: DadosOficio, corpo: string[], municipio: string): string {
  const p = (t: string, estilo = 'text-align: justify; text-indent: 2.5cm;') => `<p style="${estilo}">${esc(t)}</p>`;
  return [
    p(localEData(municipio), 'text-align: right;'),
    '<p><br></p>',
    p(vocativo(d), ''),
    '<p><br></p>',
    ...corpo.map((t) => p(t)),
    '<p><br></p>',
    p(fecho(d), 'text-indent: 2.5cm;'),
    '<p><br></p><p><br></p>',
    `<p style="text-align: center;">${esc(limpar(d.assinante) || '[preencher: nome de quem assina]')}<br>${esc(limpar(d.cargoAssinante))}</p>`,
  ].join('');
}

/** Corpo em texto simples, parágrafos separados por linha em branco. */
export const corpoParaTexto = (corpo: string[]) => corpo.join('\n\n');
export const textoParaCorpo = (t: string) => t.split(/\n\s*\n/).map(limpar).filter(Boolean);
