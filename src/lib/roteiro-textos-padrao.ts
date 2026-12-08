/**
 * Textos padrão de "Considerações Gerais" (introdução) e "Conclusão e Prazo
 * Legal" do relatório de roteiro, por id de roteiro — únicas fontes dessa
 * redação legal no app. Usados como valor inicial tanto na tela de
 * preenchimento (src/app/roteiros/[id]/page.tsx) quanto na tela de
 * configuração municipal (src/app/admin/configuracoes/page.tsx), em ambos os
 * casos editáveis a partir daqui via RichTextEditor — por isso já nascem como
 * HTML (parágrafo com margem inline, pra sobreviver independente de classes
 * Tailwind depois de editados).
 *
 * Os tokens {{DATA}}/{{ESTABELECIMENTO}}/{{CNPJ}}/{{PRAZO_DIAS}}/
 * {{BASE_LEGAL_PRAZO}} são trocados pelos dados já preenchidos da inspeção
 * (fillRoteiroTextoTokens) no momento em que o texto padrão é carregado pela
 * primeira vez — depois disso é texto livre, editável sem mais substituição.
 *
 * Chave "default" cobre qualquer roteiro sem entrada própria (hoje:
 * odontologia e odontologia-prudentopolis).
 */

import { format } from 'date-fns';

const p = (text: string) => `<p style="margin:0 0 10px 0">${text}</p>`;

// Modelo de referência (nem todo estabelecimento é de alto risco, nem todo
// exige licença sanitária, nem toda inspeção decorre de protocolo aberto —
// por isso o parágrafo de abertura não presume nenhuma dessas coisas, e o
// fechamento fala em "documento sanitário correspondente" em vez de
// "licença", cobrindo também parecer, auto de vistoria etc.):
//
// "No dia ___, a equipe de fiscalização da Vigilância Sanitária Municipal
// realizou inspeção no estabelecimento ___, inscrito sob CNPJ/CPF ___, com a
// finalidade de verificar as condições sanitárias do local.
//
// A inspeção foi conduzida de acordo com os critérios legais e técnicos
// estabelecidos pela ___ (RDC/legislação aplicável), além das demais normas
// sanitárias e protocolos de biossegurança pertinentes.
//
// Durante a vistoria, foram identificadas inconformidades que necessitam de
// correção, a fim de garantir o cumprimento da legislação vigente e
// assegurar a proteção da saúde de usuários e profissionais.
//
// Para que seja possível a emissão do documento sanitário correspondente, o
// estabelecimento deverá promover a regularização integral das
// recomendações e ajustes apontados, conforme os itens descritos a seguir."
export const DEFAULT_INTRO_HTML: Record<string, string> = {
  // Promovido do padrão já configurado em Identidade Municipal de
  // Prudentópolis (roteiro "odontologia") pra virar o padrão de código pra
  // qualquer município/fiscal que ainda não tenha personalizado o próprio —
  // antes esse roteiro caía no texto genérico da chave "default" abaixo.
  odontologia: [
    p('No dia {{DATA}} a equipe de fiscalização da Vigilância Sanitária Municipal realizou inspeção no estabelecimento {{ESTABELECIMENTO}}, CNPJ/CPF {{CNPJ}}, com a finalidade de verificar as condições sanitárias do estabelecimento e proceder à renovação da licença sanitária, conforme protocolo.'),
    p('Considerando que se trata de atividade classificada como de alto risco sanitário, nos termos da Resolução SESA nº 1024/2020, o funcionamento está condicionado à posse de licença sanitária válida, cuja renovação deve ser realizada anualmente.'),
    p('A inspeção foi conduzida de acordo com os critérios legais e técnicos estabelecidos pela RDC 1002/25 da Anvisa, além das demais normas sanitárias e protocolos de biossegurança aplicáveis aos serviços de saúde.'),
  ].join(''),
  alimentacao: [
    p('No dia {{DATA}}, a equipe de fiscalização da Vigilância Sanitária Municipal realizou inspeção no estabelecimento {{ESTABELECIMENTO}}, inscrito sob CNPJ/CPF {{CNPJ}}, com a finalidade de verificar as condições sanitárias do local.'),
    p('A inspeção foi conduzida de acordo com os critérios legais e técnicos estabelecidos pela RDC nº 216/2004 e pela RDC nº 275/2002 da Anvisa, além das demais normas sanitárias e protocolos de biossegurança pertinentes.'),
  ].join(''),
  farmacia: [
    p('No dia {{DATA}}, a equipe de fiscalização da Vigilância Sanitária Municipal realizou inspeção no estabelecimento {{ESTABELECIMENTO}}, inscrito sob CNPJ/CPF {{CNPJ}}, com a finalidade de verificar as condições sanitárias do local.'),
    p('A inspeção foi conduzida de acordo com os critérios legais e técnicos estabelecidos pela RDC nº 44/2009 da Anvisa e, quando aplicável, pela Portaria nº 344/1998, além da Lei Federal nº 5.991/1973 e das demais normas sanitárias e protocolos de biossegurança pertinentes.'),
  ].join(''),
  'clinica-estetica-prudentopolis': [
    p('No dia {{DATA}}, a equipe de fiscalização da Vigilância Sanitária Municipal realizou inspeção no estabelecimento {{ESTABELECIMENTO}}, inscrito sob CNPJ/CPF {{CNPJ}}, com a finalidade de verificar as condições sanitárias do local.'),
    p('A inspeção foi conduzida de acordo com os critérios legais e técnicos estabelecidos pela RDC nº 63/2011, pela RDC nº 15/2012 e pela RDC nº 222/2018 da Anvisa, além das demais normas sanitárias e protocolos de biossegurança pertinentes a procedimentos invasivos.'),
  ].join(''),
  default: [
    p('No dia {{DATA}}, a equipe de fiscalização da Vigilância Sanitária Municipal realizou inspeção no estabelecimento {{ESTABELECIMENTO}}, inscrito sob CNPJ/CPF {{CNPJ}}, com a finalidade de verificar as condições sanitárias do local.'),
    p('A inspeção foi conduzida de acordo com os critérios legais e técnicos estabelecidos na legislação sanitária aplicável às atividades do estabelecimento, além das demais normas e protocolos de biossegurança pertinentes.'),
  ].join(''),
};

export const DEFAULT_CONCLUSAO_HTML: Record<string, string> = {
  // Ver comentário equivalente em DEFAULT_INTRO_HTML acima.
  odontologia: [
    p('O estabelecimento deverá sanar todas as não conformidades apontadas neste relatório no prazo máximo de {{PRAZO_DIAS}} dias, contados a partir do recebimento do documento{{BASE_LEGAL_PRAZO}}.'),
    p('Caso o estabelecimento não cumpra o prazo estipulado ou não formalize pedido de prorrogação, será lavrado um Termo de Intimação ou de Infração, fundamentado na legislação vigente, determinando a regularização das situações de não conformidade.'),
    p('A Vigilância Sanitária Municipal acompanhará a implementação das medidas corretivas e permanecerá disponível para prestar orientações técnicas. Havendo necessidade devidamente justificada, o estabelecimento poderá solicitar prorrogação dos prazos, a qual será analisada e deliberada conforme a legislação aplicável.'),
    p('Em caso de dúvidas, estamos à disposição.'),
  ].join(''),
  farmacia: [
    p('O estabelecimento deverá sanar todas as não conformidades apontadas neste relatório no prazo máximo de {{PRAZO_DIAS}} dias, contados do recebimento deste documento{{BASE_LEGAL_PRAZO}}, mantendo permanentemente as condições exigidas pela Lei Federal nº 5.991/1973 e pela RDC nº 44/2009 da Anvisa.'),
    p('O não cumprimento do prazo, sem pedido de prorrogação, resultará em Termo de Intimação ou de Infração, podendo levar à interdição do estabelecimento e/ou à apreensão de produtos nos casos mais graves.'),
    p('A Vigilância Sanitária Municipal acompanhará a regularização e permanece à disposição para orientações.'),
  ].join(''),
  'clinica-estetica-prudentopolis': [
    p('O estabelecimento deverá sanar todas as não conformidades apontadas neste relatório no prazo máximo de {{PRAZO_DIAS}} dias, contados do recebimento deste documento{{BASE_LEGAL_PRAZO}}, mantendo permanentemente as condições de biossegurança, esterilização e infraestrutura exigidas pela RDC nº 63/2011, pela RDC nº 15/2012 e pela RDC nº 222/2018 da Anvisa.'),
    p('O não cumprimento do prazo, sem pedido de prorrogação, resultará em Termo de Intimação ou de Infração, podendo levar à interdição do estabelecimento nos casos de risco à saúde do paciente ou do trabalhador.'),
    p('A Vigilância Sanitária Municipal acompanhará a regularização e permanece à disposição para orientações.'),
  ].join(''),
  default: [
    p('O estabelecimento deverá sanar todas as não conformidades apontadas neste relatório no prazo máximo de {{PRAZO_DIAS}} dias, contados do recebimento deste documento{{BASE_LEGAL_PRAZO}}.'),
    p('O não cumprimento do prazo, sem pedido de prorrogação devidamente justificado, resultará em Termo de Intimação ou de Infração, conforme a legislação vigente.'),
    p('A Vigilância Sanitária Municipal acompanhará a regularização e permanece à disposição para orientações.'),
  ].join(''),
};

interface IdDataParaTexto {
  fantasia?: string;
  cnpj?: string;
  dataHorario?: string;
  prazoDias?: string;
  baseLegalPrazo?: string;
}

/**
 * Substitui os tokens {{...}} pelos dados já preenchidos da inspeção — só
 * roda uma vez, no momento em que o texto padrão (município ou fixo) é
 * carregado pela primeira vez no formulário. Depois disso o texto vira
 * conteúdo livre editado pelo fiscal, sem mais substituição.
 */
export function fillRoteiroTextoTokens(html: string, idData: IdDataParaTexto): string {
  const data = idData.dataHorario ? format(new Date(idData.dataHorario), 'dd/MM/yyyy') : '____/____/____';
  const baseLegalPrazo = idData.baseLegalPrazo ? `, conforme previsto na ${idData.baseLegalPrazo}` : '';
  return html
    .replaceAll('{{DATA}}', data)
    // Sem dado ainda, o TOKEN FICA. Trocar por '---' aqui era o que
    // enterrava o problema: o texto seguia para o rascunho com o trecho já
    // resolvido em traços, e nenhuma digitação posterior tinha mais o que
    // substituir. Mantendo o token, o nome entra assim que for digitado.
    .replaceAll('{{ESTABELECIMENTO}}', idData.fantasia || '{{ESTABELECIMENTO}}')
    .replaceAll('{{CNPJ}}', idData.cnpj || '{{CNPJ}}')
    .replaceAll('{{PRAZO_DIAS}}', idData.prazoDias || '15')
    .replaceAll('{{BASE_LEGAL_PRAZO}}', baseLegalPrazo);
}

/**
 * DESFECHO DA INSPEÇÃO — a conclusão não é uma só.
 *
 * O texto de conclusão presumia sempre o mesmo final: há irregularidades e
 * corre prazo para corrigir. Mas a vistoria termina de três maneiras, e as
 * outras duas saíam com o texto errado:
 *
 *   CONFORME    nada a corrigir, o estabelecimento está apto ao documento
 *               sanitário. Com o texto de prazo, o relatório de quem passou
 *               limpo afirmava irregularidades que não existem.
 *   PRAZO       o caso comum: corrigir dentro do prazo concedido.
 *   INTERDIÇÃO  risco iminente à saúde. Não há prazo para corrigir e seguir
 *               funcionando — o funcionamento para agora, e o prazo que passa
 *               a correr é o de DEFESA, no auto de infração.
 *
 * `prazo` fica com os textos por roteiro que já existiam (DEFAULT_CONCLUSAO_HTML
 * acima); os outros dois valem para qualquer roteiro, porque o que muda no
 * desfecho é o rito, não a atividade inspecionada.
 */
export type DesfechoInspecao = 'conforme' | 'prazo' | 'interdicao';

export const DESFECHO_CONFORME_HTML = [
  p('Durante a vistoria não foram identificadas não conformidades. O estabelecimento atende aos requisitos da legislação sanitária aplicável à sua atividade, ficando apto à emissão do documento sanitário correspondente.'),
  p('A Vigilância Sanitária Municipal permanece à disposição para orientações técnicas.'),
].join('');

export const DESFECHO_INTERDICAO_HTML = [
  p('Diante da constatação de risco iminente à saúde da população, será emitido Termo de Interdição acompanhado do respectivo Auto de Infração, contendo informações sobre prazos e direito de defesa.'),
  p('A Vigilância Sanitária Municipal acompanhará o processo de regularização e permanece à disposição para orientações.'),
].join('');

/**
 * Conclusão correspondente ao desfecho. Só `prazo` varia por roteiro — nos
 * outros dois o que se diz não depende da atividade inspecionada.
 */
/** Texto que pertence a um desfecho fixo, e não ao modelo de prazo. */
function ehTextoDeDesfechoFixo(html: string): boolean {
  const limpo = (html || "").replace(/<[^>]*>/g, " ").replace(/s+/g, " ").trim();
  if (!limpo) return false;
  return [DESFECHO_CONFORME_HTML, DESFECHO_INTERDICAO_HTML].some((fixo) => {
    const alvo = fixo.replace(/<[^>]*>/g, " ").replace(/s+/g, " ").trim();
    return limpo === alvo;
  });
}

export function conclusaoDoDesfecho(
  desfecho: DesfechoInspecao,
  conclusaoDePrazo: string,
  /** Texto de prazo do próprio código, usado quando o salvo não serve. */
  conclusaoDePrazoDoCodigo?: string
): string {
  if (desfecho === 'conforme') return DESFECHO_CONFORME_HTML;
  if (desfecho === 'interdicao') return DESFECHO_INTERDICAO_HTML;

  // O "meu padrão" do fiscal e o padrão do município guardam UM texto de
  // conclusão só, pensado para o desfecho de prazo. Quem clicou em "salvar
  // como meu padrão" com interdição ou conforme na tela gravou aquele texto
  // ali — e desde então todo relatório de prazo abria falando em interdição.
  // Um texto que é palavra por palavra o de outro desfecho não pode servir
  // de modelo de prazo, então cai no texto do código.
  if (ehTextoDeDesfechoFixo(conclusaoDePrazo)) {
    return conclusaoDePrazoDoCodigo || DEFAULT_CONCLUSAO_HTML.default;
  }
  return conclusaoDePrazo;
}

/**
 * Roteiro que substituiu outro e herda os textos dele. O roteiro de
 * odontologia da RDC nº 1.002/2025 entrou no lugar do antigo "odontologia"
 * (Res. SESA 0414/2001), cujo texto padrão — inclusive o que fiscais e
 * municípios já personalizaram — já citava a RDC 1002/25. Sem isso, quem
 * tinha texto próprio para odontologia voltaria ao texto genérico.
 */
const TEXTO_HERDADO_DE: Record<string, string> = {
  'rdc-1002-2025-odontologia': 'odontologia',
};

/** Roteiros sem entrada própria caem na do roteiro de origem e depois na chave "default". */
export function getDefaultIntroHtml(roteiroId: string): string {
  const origem = TEXTO_HERDADO_DE[roteiroId];
  return DEFAULT_INTRO_HTML[roteiroId] || (origem && DEFAULT_INTRO_HTML[origem]) || DEFAULT_INTRO_HTML.default;
}

export function getDefaultConclusaoHtml(roteiroId: string): string {
  const origem = TEXTO_HERDADO_DE[roteiroId];
  return DEFAULT_CONCLUSAO_HTML[roteiroId] || (origem && DEFAULT_CONCLUSAO_HTML[origem]) || DEFAULT_CONCLUSAO_HTML.default;
}

/** Textos padrão por id de roteiro — mesmo formato no perfil do fiscal e na
 *  configuração do município. */
export type RoteiroTextos = Record<string, { introducaoHtml?: string; conclusaoHtml?: string }>;

/**
 * Resolve qual texto vale para um roteiro, na ordem: padrão pessoal do fiscal,
 * padrão do município e, por fim, o fixo do código.
 *
 * O do fiscal vem primeiro porque é a personalização mais específica — quem
 * assina o relatório é ele. O do município continua valendo para todo mundo
 * que não definiu o próprio.
 *
 * Centralizado aqui porque a mesma decisão é tomada em três pontos de
 * roteiros/[id]/page.tsx (os dois efeitos de sincronização e o carregamento de
 * uma inspeção salva) — duplicar a cadeia era garantir que uma delas ficasse
 * para trás numa mudança futura.
 */
export function resolverIntroHtml(
  roteiroId: string,
  textosDoFiscal?: RoteiroTextos,
  textosDoMunicipio?: RoteiroTextos
): string {
  const origem = TEXTO_HERDADO_DE[roteiroId];
  return (
    textosDoFiscal?.[roteiroId]?.introducaoHtml ||
    textosDoMunicipio?.[roteiroId]?.introducaoHtml ||
    (origem && textosDoFiscal?.[origem]?.introducaoHtml) ||
    (origem && textosDoMunicipio?.[origem]?.introducaoHtml) ||
    getDefaultIntroHtml(roteiroId)
  );
}

export function resolverConclusaoHtml(
  roteiroId: string,
  textosDoFiscal?: RoteiroTextos,
  textosDoMunicipio?: RoteiroTextos
): string {
  const origem = TEXTO_HERDADO_DE[roteiroId];
  return (
    textosDoFiscal?.[roteiroId]?.conclusaoHtml ||
    textosDoMunicipio?.[roteiroId]?.conclusaoHtml ||
    (origem && textosDoFiscal?.[origem]?.conclusaoHtml) ||
    (origem && textosDoMunicipio?.[origem]?.conclusaoHtml) ||
    getDefaultConclusaoHtml(roteiroId)
  );
}

/** Metadados dos roteiros existentes — usado no seletor da tela de
 * configuração municipal (src/app/admin/configuracoes/page.tsx), sem
 * precisar importar a lista completa (com ícones) de src/app/roteiros/page.tsx. */
export const ROTEIRO_TEXTO_OPTIONS: { id: string; label: string }[] = [
  { id: 'rdc-1002-2025-odontologia', label: 'Odontologia (RDC 1.002/2025)' },
  { id: 'clinica-estetica-prudentopolis', label: 'Clínica de Estética (Prudentópolis)' },
  { id: 'alimentacao', label: 'Serviços de Alimentação' },
  { id: 'farmacia', label: 'Farmácias e Drogarias' },
  // Os roteiros ROI da ANVISA não entram aqui de propósito: não têm
  // "Considerações Gerais" nem "Conclusão e Prazo Legal" (ver checklist.roi
  // em roteiros/[id]/page.tsx), então não há texto padrão a configurar.
];
