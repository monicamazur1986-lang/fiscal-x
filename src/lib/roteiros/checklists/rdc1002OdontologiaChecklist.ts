// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

/**
 * ROTEIRO DA RDC Nº 1.002/2025 — substitui os antigos roteiros "odontologia"
 * (Res. SESA 0414/2001) e "odontologia-prudentopolis" (RDC 63/11 + Res. SESA),
 * que saíram do catálogo mas continuam no mapa abaixo para as vistorias já
 * salvas com eles abrirem.
 *
 * Fonte: "Roteiro de Inspeção – RDC 1.002 2025" (planilha e PDF), 286 itens
 * em 25 seções, com orientação baseada na Norma Comentada da ANVISA (1ª ed.,
 * 27/11/2026) e coluna "Aplica-se a". A fonte não traz criticidade: a
 * classificação I/N/R é julgamento próprio, como no roteiro da RDC 978 —
 * imprescindível para licença/PBA/RT, esterilização e processamento de DM,
 * proibições ("Ausência de ..."), emergência e proteção radiológica.
 */
export const rdc1002OdontologiaChecklist: ChecklistData = {
  titulo: 'Roteiro de Inspeção Sanitária — Serviços Odontológicos',
  subtitulo: 'RDC Anvisa nº 1.002/2025 e Norma Comentada (1ª ed., 27/11/2026)',
  categoria: 'SAÚDE',
  lei: 'RDC Anvisa nº 1.002/2025',
  especialidade: 'ODONTOLOGIA E LABORATÓRIO DE PRÓTESE DENTÁRIA',
  perfisServico: [
    { grupo: 'Consultórios', pergunta: '1. Quais ambientes existem?', opcoes: [
      { id: 'sem-anestesia', label: 'Sem anestesia', resumo: 'Ambiente sem anestesia' },
      { id: 'classe-1', label: 'Classe I', resumo: 'Consultório Classe I' },
      { id: 'classe-1-sedacao', label: 'Classe I + sedação inalatória', resumo: 'Classe I c/ sedação inalatória' },
      { id: 'classe-2', label: 'Classe II (sedação EV)', resumo: 'Classe II (sedação endovenosa)' },
      { id: 'coletivo', label: 'Coletivo', resumo: 'Consultório coletivo' },
      { id: 'clinica', label: 'Clínica (2+ consultórios)', resumo: 'Clínica (2+ consultórios)' },
    ] },
    { grupo: 'Outros ambientes', opcoes: [
      { id: 'imagem', label: 'Sala de imagem', resumo: 'Sala de imagem / radiologia' },
      { id: 'cco', label: 'Centro cirúrgico (CCO)', resumo: 'Centro Cirúrgico Odontológico' },
      { id: 'extra', label: 'Extraestabelecimento', resumo: 'Extraestabelecimento' },
    ] },
    { grupo: 'Laboratório de prótese', opcoes: [
      { id: 'lpd-vinculado', label: 'Vinculado', resumo: 'Laboratório de prótese vinculado' },
      { id: 'lpd-independente', label: 'Independente', resumo: 'Laboratório de prótese independente' },
    ] },
    { grupo: 'Atividades', pergunta: '2. O que o serviço faz?', opcoes: [
      { id: 'processa-dm', label: 'Processa DM no local', resumo: 'Processa DM no próprio serviço' },
      { id: 'terceiriza-dm', label: 'Terceiriza o processamento', resumo: 'Processamento terceirizado' },
      { id: 'imersao', label: 'Desinfecção por imersão', resumo: 'Desinfecção de DM por imersão' },
      { id: 'raio-x', label: 'Raios X', resumo: 'Equipamento de raios X' },
    ] },
    { grupo: 'Estrutura', pergunta: '3. Onde processa o material?', exclusivo: true, dependeDe: 'processa-dm', opcoes: [
      { id: 'bancada', label: 'Bancada setorizada', resumo: 'Processamento em bancada setorizada' },
      { id: 'sala-unica', label: 'Sala única', resumo: 'Processamento em sala única' },
      { id: 'duas-salas', label: 'Duas salas', resumo: 'Processamento em duas salas' },
    ] },
  ],
  secoes: [
    {
      id: 'rdc1002-s01',
      titulo: "1. DOCUMENTAÇÃO, LICENCIAMENTO E RESPONSABILIDADE TÉCNICA",
      itens: [
        { id: "1.01", crit: 'I', text: "Licença sanitária concedida pela autoridade sanitária competente e vigente. Base legal: RDC 1.002/2025, Art. 8º.", orientacao: "O serviço só pode funcionar após a concessão da licença sanitária inicial. O funcionamento sem licença é irregular, ainda que existam outros registros profissionais ou tributários." },
        { id: "1.02", crit: 'I', text: "Projeto Básico de Arquitetura (PBA) aprovado pela vigilância sanitária, inclusive para ampliação, reforma, alteração de endereço ou de atividade licenciada. Base legal: RDC 1.002/2025, Art. 13; Art. 113, I.", orientacao: "Exige-se PBA aprovado para estabelecimento novo, mudança de endereço, alteração de atividade, reforma ou ampliação. O serviço não regularizado até a publicação da RDC (16/12/2025) é considerado novo, independentemente do tempo de funcionamento." },
        { id: "1.03", crit: 'I', text: "Responsável Técnico (RT) cirurgião-dentista, legalmente habilitado, formalmente designado pelo Responsável Legal. Base legal: RDC 1.002/2025, Art. 5º.", orientacao: "O Termo de Responsabilidade Técnica é assinado perante a vigilância sanitária e não se confunde com o Certificado de Responsabilidade Técnica emitido pelo CRO." },
        { id: "1.04", crit: 'N', text: "RT substituto designado pelo Responsável Legal. Base legal: RDC 1.002/2025, Art. 5º, §1º e §2º.", aplicaSe: "Serviços com mais de um cirurgião-dentista", orientacao: "Quando atua mais de um cirurgião-dentista no serviço, deve haver RT substituto. RT e substituto são corresponsáveis por todas as atividades realizadas no estabelecimento." },
        { id: "1.05", crit: 'N', text: "Alteração de RT ou de RT substituto comunicada ao órgão sanitário competente. Base legal: RDC 1.002/2025, Art. 7º.", orientacao: "A troca de RT deve ser comunicada à vigilância sanitária. Recomenda-se, na ocasião, revisar e atualizar a SDBPF, que passa a ser assinada pelo novo RT." },
        { id: "1.06", crit: 'N', text: "Serviço extraestabelecimento formalmente vinculado a serviço intraestabelecimento regularizado junto à vigilância sanitária. Base legal: RDC 1.002/2025, Art. 4º, II; Art. 9º.", aplicaSe: "Unidades móveis, transportáveis, portáteis ou em espaço escolar", aplicaSeTipos: ["extra"], orientacao: "O serviço de origem (fixo) é a referência para documentos de boas práticas, PGRSS, processamento de DM e encaminhamento de urgências da unidade extraestabelecimento." },
        { id: "1.07", crit: 'N', text: "Estrutura e ambientes de apoio compatíveis com a unidade de maior complexidade, quando a clínica reúne serviços de complexidades diferentes. Base legal: RDC 1.002/2025, Art. 12, §3º.", aplicaSe: "Clínicas com serviços de complexidades diferentes", aplicaSeTipos: ["clinica"], orientacao: "Ex.: clínica com consultórios Classe I e um consultório Classe II deve dimensionar os ambientes de apoio (processamento, sanitários, DML etc.) pela unidade de maior complexidade." },
      ]
    },
    {
      id: 'rdc1002-s02',
      titulo: "2. ESTRUTURA FÍSICA GERAL",
      itens: [
        { id: "2.01", crit: 'N', text: "Ambiente para recepção e espera de pacientes, separado dos demais ambientes. Base legal: RDC 1.002/2025, Art. 17; Art. 12, §1º.", orientacao: "Todo serviço deve prever ambientes separados para recepção e espera, sanitário e DML. No consultório individual (não organizado como clínica), todos os ambientes finalísticos e de apoio devem existir no próprio serviço." },
        { id: "2.02", crit: 'N', text: "Sanitário disponível para o serviço. Base legal: RDC 1.002/2025, Art. 17.", orientacao: "O sanitário é ambiente de apoio obrigatório. Ver também os itens específicos sobre número de sanitários e acessibilidade." },
        { id: "2.03", crit: 'N', text: "Depósito de Material de Limpeza (DML) com tanque ou ponto de água baixo. Base legal: RDC 1.002/2025, Art. 17; Art. 3º, XVI.", orientacao: "O DML destina-se à guarda de equipamentos, utensílios e materiais de limpeza e deve dispor de tanque ou ponto de água baixo para lavagem." },
        { id: "2.04", crit: 'N', text: "Quando o sanitário é compartilhado com o DML: armário com chave exclusivo para saneantes e ponto de água baixo com despejo no vaso sanitário ou tanque. Base legal: RDC 1.002/2025, Art. 17, parágrafo único.", aplicaSe: "Consultório individual Classe I não organizado como clínica", aplicaSeTipos: ["classe-1","classe-1-sedacao"], orientacao: "O compartilhamento sanitário/DML só é admitido para serviço com um único consultório individual Classe I. Clínicas com dois ou mais consultórios devem ter sanitário e DML em ambientes distintos." },
        { id: "2.05", crit: 'N', text: "Sanitário adaptado para pessoa com deficiência (PcD), conforme ABNT NBR 9050. Base legal: RDC 1.002/2025, Art. 18; Art. 19, parágrafo único; Art. 20.", orientacao: "Clínica com até 2 consultórios individuais pode ter um único sanitário, desde que adaptado para PcD. Nos demais casos deve haver ao menos um sanitário PcD destinado a pacientes." },
        { id: "2.06", crit: 'N', text: "Sanitários distintos para usuários e funcionários. Base legal: RDC 1.002/2025, Art. 19.", aplicaSe: "Clínicas com 3 ou mais consultórios individuais", aplicaSeTipos: ["clinica"], orientacao: "O sanitário PcD destinado a pacientes pode ser usado, quando necessário, por funcionário com deficiência." },
        { id: "2.07", crit: 'N', text: "Sanitários diferenciados por gênero e distintos para usuários e funcionários, com pelo menos um sanitário PcD. Base legal: RDC 1.002/2025, Art. 20.", aplicaSe: "Consultório coletivo", aplicaSeTipos: ["coletivo"], orientacao: "Na prática, são necessários no mínimo três sanitários (usuários masculino, usuários feminino e funcionários), sendo ao menos um adaptado para PcD." },
        { id: "2.08", crit: 'N', text: "Sanitário PcD localizado dentro da clínica ou no mesmo pavimento. Base legal: RDC 1.002/2025, Art. 21.", aplicaSe: "Serviços em edifícios de múltiplos pavimentos" },
        { id: "2.09", crit: 'N', text: "Piso, paredes, teto e bancadas das áreas de assistência com revestimento liso, impermeável e resistente aos processos de higienização. Base legal: RDC 1.002/2025, Art. 22.", orientacao: "Revestimentos porosos, rachados, com frestas ou que não suportem limpeza e desinfecção frequentes não atendem ao requisito." },
        { id: "2.10", crit: 'R', text: "Instalações hidráulicas e elétricas embutidas ou protegidas por calhas ou canaletas externas. Base legal: RDC 1.002/2025, Art. 22, parágrafo único." },
        { id: "2.11", crit: 'N', text: "Instalações, estrutura e fluxos não previstos na RDC nº 1.002/2025 em conformidade com a RDC Anvisa nº 50/2002. Base legal: RDC 1.002/2025, Art. 23.", orientacao: "A RDC nº 50/2002 permanece como referência geral de arquitetura para os aspectos não tratados especificamente na norma odontológica." },
      ]
    },
    {
      id: 'rdc1002-s03',
      titulo: "3. AMBIENTES ASSISTENCIAIS – REQUISITOS COMUNS",
      itens: [
        { id: "3.01", crit: 'I', text: "Lavatório de uso exclusivo para higienização das mãos, com água corrente e torneira com acionamento que dispense o contato das mãos. Base legal: RDC 1.002/2025, Art. 14, I-b, II-b, III-b, IV-b, V-c, VI-c.", aplicaSe: "Sem anestesia, consultórios, coletivo, sala de imagem", aplicaSeTipos: ["sem-anestesia","classe-1","classe-1-sedacao","classe-2","coletivo","imagem"], orientacao: "O lavatório não pode ser usado para nenhuma etapa do processamento de DM. Em serviços de radiologia com lavatório em outros ambientes, admite-se na sala de imagem apenas o dispensador de preparação alcoólica (Norma Comentada)." },
        { id: "3.02", crit: 'N', text: "Lavatório provido de sabonete líquido em dispensador, papel toalha descartável em suporte fechado e lixeira com tampa e acionamento por pedal. Base legal: RDC 1.002/2025, Art. 14, I-b, II-b, III-b, IV-b, V-c, VI-c.", aplicaSe: "Sem anestesia, consultórios, coletivo, sala de imagem", aplicaSeTipos: ["sem-anestesia","classe-1","classe-1-sedacao","classe-2","coletivo","imagem"] },
        { id: "3.03", crit: 'N', text: "Dispensador de preparação alcoólica para higiene das mãos, identificado. Base legal: RDC 1.002/2025, Art. 14, I-c, II-c, III-c, IV-c, V-d.", aplicaSe: "Sem anestesia, consultórios, coletivo", aplicaSeTipos: ["sem-anestesia","classe-1","classe-1-sedacao","classe-2","coletivo"], orientacao: "Observar as orientações da Nota Técnica GVIMS/GGTES/DIRE3/Anvisa nº 05/2024 sobre preparações alcoólicas." },
        { id: "3.04", crit: 'N', text: "Bancada de apoio. Base legal: RDC 1.002/2025, Art. 14, I-d, II-d, III-d, IV-d, V-e.", aplicaSe: "Sem anestesia, consultórios, coletivo", aplicaSeTipos: ["sem-anestesia","classe-1","classe-1-sedacao","classe-2","coletivo"] },
        { id: "3.05", crit: 'N', text: "Instalação de ar comprimido. Base legal: RDC 1.002/2025, Art. 14, II-e, III-e, IV-e, V-f.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo"] },
        { id: "3.06", crit: 'N', text: "Instalação de água fria. Base legal: RDC 1.002/2025, Art. 14, II-f, III-f, IV-f, V-g.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo"] },
        { id: "3.07", crit: 'N', text: "Instalação elétrica planejada e dimensionada para os equipamentos, conforme as instruções dos fabricantes. Base legal: RDC 1.002/2025, Art. 14, I-g, II-g, III-g, IV-g, V-h, VI-f.", aplicaSe: "Sem anestesia, consultórios, coletivo, sala de imagem", aplicaSeTipos: ["sem-anestesia","classe-1","classe-1-sedacao","classe-2","coletivo","imagem"] },
        { id: "3.08", crit: 'N', text: "Compressor de ar adequado para uso em serviço de saúde, com filtro regulador de ar, instalado em local arejado ou com captação de ar externo, em condições de salubridade e conforme o fabricante. Base legal: RDC 1.002/2025, Art. 14, II-h, III-h, IV-h, V-j; Art. 35, IV.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"], orientacao: "Recomenda-se compressor isento de óleo, protegido de poeira, umidade, pragas e roedores, com captação de ar livre de contaminantes (escapamentos, descarga de gases) e capacidade compatível com o número de equipos." },
        { id: "3.09", crit: 'R', text: "Compressor com proteção acústica, quando instalado no interior do consultório. Base legal: RDC 1.002/2025, Art. 14, II-h, III-h, IV-h.", aplicaSe: "Consultórios individuais", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2"] },
        { id: "3.10", crit: 'N', text: "Ventilação natural que permita circulação e renovação do ar ou sistema de climatização conforme ABNT NBR 7256. Base legal: RDC 1.002/2025, Art. 14, I-f, II-i, III-i.", aplicaSe: "Sem anestesia, Classe I (com ou sem sedação inalatória)", aplicaSeTipos: ["sem-anestesia","classe-1","classe-1-sedacao"] },
        { id: "3.11", crit: 'N', text: "Sistema de ventilação e climatização conforme ABNT NBR 7256. Base legal: RDC 1.002/2025, Art. 14, IV-m, V-i, VI-d; Art. 24, VI.", aplicaSe: "Classe II, coletivo, sala de imagem, CCO", aplicaSeTipos: ["classe-2","coletivo","imagem","cco"], orientacao: "Nesses ambientes não basta ventilação natural: o sistema de tratamento de ar deve atender à ABNT NBR 7256." },
        { id: "3.12", crit: 'N', text: "Foco de luz para procedimentos intraorais. Base legal: RDC 1.002/2025, Art. 14, I-e.", aplicaSe: "Ambiente sem anestesia", aplicaSeTipos: ["sem-anestesia"] },
      ]
    },
    {
      id: 'rdc1002-s04',
      titulo: "4. AMBIENTES ASSISTENCIAIS – DIMENSÕES E REQUISITOS POR TIPO",
      itens: [
        { id: "4.01", crit: 'N', text: "Sala com área mínima de 7,5 m². Base legal: RDC 1.002/2025, Art. 14, I-a.", aplicaSe: "Ambiente sem anestesia", aplicaSeTipos: ["sem-anestesia"], orientacao: "Ambiente destinado a procedimentos que não demandem equipo, anestesia ou sedação (ex.: consultas, exames, prevenção, educação em saúde, perícias, laudos e prescrição)." },
        { id: "4.02", crit: 'N', text: "Sala com área mínima de 9,0 m² e dimensão mínima de 2,20 m. Base legal: RDC 1.002/2025, Art. 14, II-a, III-a.", aplicaSe: "Classe I (com ou sem sedação inalatória)", aplicaSeTipos: ["classe-1","classe-1-sedacao"] },
        { id: "4.03", crit: 'N', text: "Sala com área mínima de 12,0 m² e dimensão mínima de 3,00 m. Base legal: RDC 1.002/2025, Art. 14, IV-a.", aplicaSe: "Classe II (sedação endovenosa)", aplicaSeTipos: ["classe-2"] },
        { id: "4.04", crit: 'N', text: "Boxes com área de 9,0 m² e dimensão mínima de 2,50 m por equipo, permitindo a circulação ao redor do equipo. Base legal: RDC 1.002/2025, Art. 14, V-a.", aplicaSe: "Consultório coletivo", aplicaSeTipos: ["coletivo"] },
        { id: "4.05", crit: 'N', text: "Dispositivos de separação entre cadeiras odontológicas com altura mínima de 2,0 m. Base legal: RDC 1.002/2025, Art. 14, V-b.", aplicaSe: "Consultório coletivo", aplicaSeTipos: ["coletivo"], orientacao: "As divisórias reduzem a dispersão de aerossóis e organizam o fluxo entre os boxes." },
        { id: "4.06", crit: 'N', text: "Compressor com proteção acústica e filtro regulador de ar, instalado em local exclusivo, com captação de ar externo e em condições de salubridade. Base legal: RDC 1.002/2025, Art. 14, V-j.", aplicaSe: "Consultório coletivo", aplicaSeTipos: ["coletivo"] },
        { id: "4.07", crit: 'N', text: "Área da sala de imagem dimensionada conforme o equipamento utilizado e as instruções de instalação do fabricante. Base legal: RDC 1.002/2025, Art. 14, VI-a.", aplicaSe: "Sala de imagem", aplicaSeTipos: ["imagem"] },
        { id: "4.08", crit: 'N', text: "No máximo um equipamento emissor de radiação ionizante por sala de imagem. Base legal: RDC 1.002/2025, Art. 14, VI-b.", aplicaSe: "Sala de imagem", aplicaSeTipos: ["imagem"] },
        { id: "4.09", crit: 'N', text: "Projeto de blindagem conforme RDC Anvisa nº 611/2022 para sala com equipamento emissor de radiação ionizante. Base legal: RDC 1.002/2025, Art. 14, VI-e.", aplicaSe: "Sala de imagem", aplicaSeTipos: ["imagem"], orientacao: "Ver também a Seção 24 (radiação ionizante)." },
      ]
    },
    {
      id: 'rdc1002-s05',
      titulo: "5. SEDAÇÃO INALATÓRIA",
      itens: [
        { id: "5.01", crit: 'N', text: "Estrutura física conforme orientações do fabricante do equipamento, garantindo segurança eletrostática durante o uso dos gases. Base legal: RDC 1.002/2025, Art. 14, III-j.", aplicaSe: "Classe I com sedação inalatória", aplicaSeTipos: ["classe-1-sedacao"] },
        { id: "5.02", crit: 'N', text: "Sistema de fornecimento de gases medicinais (oxigênio e óxido nitroso). Base legal: RDC 1.002/2025, Art. 14, III-k.", aplicaSe: "Classe I com sedação inalatória", aplicaSeTipos: ["classe-1-sedacao"] },
        { id: "5.03", crit: 'I', text: "Sistema de exaustão para diluição de resíduos de gás anestésico. Base legal: RDC 1.002/2025, Art. 14, III-l.", aplicaSe: "Classe I com sedação inalatória", aplicaSeTipos: ["classe-1-sedacao"] },
        { id: "5.04", crit: 'N', text: "Cilindros portáteis fixados em carrinho de transporte que impeça o tombamento. Base legal: RDC 1.002/2025, Art. 14, §1º.", aplicaSe: "Classe I com sedação inalatória", aplicaSeTipos: ["classe-1-sedacao"] },
        { id: "5.05", crit: 'N', text: "Cilindros portáteis com volume máximo de 10 litros. Base legal: RDC 1.002/2025, Art. 14, §2º.", aplicaSe: "Classe I com sedação inalatória", aplicaSeTipos: ["classe-1-sedacao"] },
        { id: "5.06", crit: 'N', text: "Cilindros fora de uso armazenados em ambiente conforme a RDC Anvisa nº 50/2002. Base legal: RDC 1.002/2025, Art. 14, §3º.", aplicaSe: "Classe I com sedação inalatória", aplicaSeTipos: ["classe-1-sedacao"], orientacao: "Armazenar em local ventilado (ou com exaustão), sem temperatura elevada, protegido de fontes de calor e ignição e, se possível, fora da área clínica. Armazenamento externo só é exigido para cilindros de grande volume de central de gases." },
      ]
    },
    {
      id: 'rdc1002-s06',
      titulo: "6. SEDAÇÃO ENDOVENOSA E CENTRO CIRÚRGICO ODONTOLÓGICO – GASES E ENERGIA",
      itens: [
        { id: "6.01", crit: 'I', text: "Fonte de oxigênio, por cilindro ou rede canalizada, com pontos de acesso adequados. Base legal: RDC 1.002/2025, Art. 14, IV-i-i; Art. 24, V-a.", aplicaSe: "Classe II, CCO", aplicaSeTipos: ["classe-2","cco"] },
        { id: "6.02", crit: 'I', text: "Fonte de vácuo clínico para aspiração de vias aéreas. Base legal: RDC 1.002/2025, Art. 14, IV-i-ii; Art. 24, V-b.", aplicaSe: "Classe II, CCO", aplicaSeTipos: ["classe-2","cco"] },
        { id: "6.03", crit: 'N', text: "Fonte de ar comprimido medicinal, quando indicada pelos equipamentos utilizados. Base legal: RDC 1.002/2025, Art. 14, IV-i-iii; Art. 24, V-c.", aplicaSe: "Classe II, CCO", aplicaSeTipos: ["classe-2","cco"], orientacao: "Ar comprimido medicinal é gás medicinal, diferente do ar comprimido de uso odontológico produzido pelo compressor." },
        { id: "6.04", crit: 'I', text: "Ponto de energia elétrica com sistema de emergência ou nobreak para monitores, aspiradores, bombas de infusão e demais dispositivos críticos. Base legal: RDC 1.002/2025, Art. 14, IV-i-iv; Art. 24, V-d.", aplicaSe: "Classe II, CCO", aplicaSeTipos: ["classe-2","cco"] },
      ]
    },
    {
      id: 'rdc1002-s07',
      titulo: "7. CONSULTÓRIO CLASSE II – SEDAÇÃO ENDOVENOSA",
      itens: [
        { id: "7.01", crit: 'N', text: "Área ou sala de recuperação pós-anestésica com no mínimo 10,0 m² por leito. Base legal: RDC 1.002/2025, Art. 14, IV-j; §4º; §5º.", aplicaSe: "Classe II", aplicaSeTipos: ["classe-2"], orientacao: "O leito de recuperação pode ser a própria cadeira odontológica, no consultório, desde que o protocolo preveja o tempo de recuperação. Em sala anexa, o leito pode ser poltrona ou maca." },
        { id: "7.02", crit: 'N', text: "Distâncias mínimas entre leitos de recuperação: 1,20 m entre leitos, 1,0 m entre a lateral do leito e a parede e 1,20 m ao pé do leito. Base legal: RDC 1.002/2025, Art. 14, §6º.", aplicaSe: "Classe II com mais de um leito de recuperação", aplicaSeTipos: ["classe-2"] },
        { id: "7.03", crit: 'I', text: "Porta para passagem de maca de emergência com vão livre mínimo de 1,10 m x 2,10 m. Base legal: RDC 1.002/2025, Art. 14, IV-k.", aplicaSe: "Classe II", aplicaSeTipos: ["classe-2"] },
        { id: "7.04", crit: 'I', text: "Rota acessível para maca de emergência, garantindo a remoção do paciente. Base legal: RDC 1.002/2025, Art. 14, IV-l.", aplicaSe: "Classe II", aplicaSeTipos: ["classe-2"] },
      ]
    },
    {
      id: 'rdc1002-s08',
      titulo: "8. CENTRO CIRÚRGICO ODONTOLÓGICO (CCO)",
      itens: [
        { id: "8.01", crit: 'N', text: "Área de recepção e preparo de paciente. Base legal: RDC 1.002/2025, Art. 24, I.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.02", crit: 'N', text: "Lavabo cirúrgico. Base legal: RDC 1.002/2025, Art. 24, II.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.03", crit: 'N', text: "Sala de cirurgia com área mínima de 20,0 m², dimensão mínima de 3,45 m e pé-direito útil de 2,70 m. Base legal: RDC 1.002/2025, Art. 24, III.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.04", crit: 'N', text: "Um único equipo odontológico por sala de cirurgia. Base legal: RDC 1.002/2025, Art. 24, III.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.05", crit: 'N', text: "Área de recuperação pós-anestésica com posto de enfermagem e número de macas igual ao número de salas cirúrgicas mais um. Base legal: RDC 1.002/2025, Art. 24, IV.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.06", crit: 'N', text: "Expurgo. Base legal: RDC 1.002/2025, Art. 24, VII.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.07", crit: 'N', text: "Vestiários/sanitários de barreira, masculino e feminino, para funcionários e pacientes. Base legal: RDC 1.002/2025, Art. 24, VIII e parágrafo único.", aplicaSe: "CCO", aplicaSeTipos: ["cco"], orientacao: "Quando o CCO tem uma única sala de cirurgia, o vestiário/sanitário de barreira pode ser único." },
        { id: "8.08", crit: 'N', text: "Área ou sala exclusiva para depósito de material de limpeza, com tanque. Base legal: RDC 1.002/2025, Art. 24, IX.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.09", crit: 'N', text: "Área administrativa/área de registro. Base legal: RDC 1.002/2025, Art. 24, X.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.10", crit: 'N', text: "Área ou sala exclusiva para depósito de equipamentos e materiais. Base legal: RDC 1.002/2025, Art. 24, XI.", aplicaSe: "CCO", aplicaSeTipos: ["cco"] },
        { id: "8.11", crit: 'R', text: "Demais ambientes de apoio compatíveis com a proposta assistencial. Base legal: RDC 1.002/2025, Art. 24, XII.", aplicaSe: "CCO", aplicaSeTipos: ["cco"], orientacao: "Ex.: nutrição e dietética, farmácia, lavanderia, anestesiologia, agência transfusional e ambiente para permanência do paciente por até 12 horas, conforme as atividades realizadas." },
      ]
    },
    {
      id: 'rdc1002-s09',
      titulo: "9. EQUIPAMENTOS E EQUIPO ODONTOLÓGICO",
      itens: [
        { id: "9.01", crit: 'N', text: "Equipo odontológico composto por cadeira, mesa auxiliar com terminais para peça de mão e refletor. Base legal: RDC 1.002/2025, Art. 35, I e §2º.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"], orientacao: "O equipo pode ser substituído por maca apenas em serviços que realizam exclusivamente procedimentos estéticos faciais, sem procedimentos intraorais (Norma Comentada)." },
        { id: "9.02", crit: 'N', text: "Sistema de sucção de fluidos. Base legal: RDC 1.002/2025, Art. 35, II.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"] },
        { id: "9.03", crit: 'N', text: "Mocho odontológico que proporcione condições ergonômicas de trabalho. Base legal: RDC 1.002/2025, Art. 35, III.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"] },
        { id: "9.04", crit: 'N', text: "Dispositivos médicos e equipamentos complementares regularizados na Anvisa, quando aplicável. Base legal: RDC 1.002/2025, Art. 37." },
        { id: "9.05", crit: 'N', text: "Dispositivos médicos, equipamentos, aparelhos e mobiliário em bom estado de conservação e funcionamento, livres de ferrugem e sujidade e dentro das especificações ergonômicas. Base legal: RDC 1.002/2025, Art. 38; Art. 135." },
        { id: "9.06", crit: 'I', text: "Ausência de dispositivos médicos avariados, deteriorados, oxidados ou fora das especificações do fabricante. Base legal: RDC 1.002/2025, Art. 38, parágrafo único.", orientacao: "Itens nessas condições devem ser retirados de uso e da área de trabalho." },
        { id: "9.07", crit: 'N', text: "Equipamentos, utensílios e móveis sem aglomeração ou obstrução do trabalho; itens sem condição de uso mantidos fora das áreas de trabalho. Base legal: RDC 1.002/2025, Art. 39." },
        { id: "9.08", crit: 'I', text: "Água potável no abastecimento do equipo odontológico. Base legal: RDC 1.002/2025, Art. 40.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"], orientacao: "O padrão de potabilidade é o da Portaria GM/MS nº 888/2021." },
        { id: "9.09", crit: 'N', text: "Manutenção preventiva e corretiva do sistema de purificação da água do equipo, conforme o fabricante, com registros. Base legal: RDC 1.002/2025, Art. 40, parágrafo único.", aplicaSe: "Serviços com sistema de purificação de água do equipo" },
        { id: "9.10", crit: 'N', text: "Mangueiras do equipo odontológico íntegras e sem sujidade. Base legal: RDC 1.002/2025, Art. 41.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"] },
        { id: "9.11", crit: 'N', text: "Mangueiras e reservatórios do equipo substituídos conforme o fabricante ou quando apresentarem fissuras ou perda de integridade. Base legal: RDC 1.002/2025, Art. 41, parágrafo único.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"] },
        { id: "9.12", crit: 'N', text: "Reservatórios de água e mangueiras do equipo drenados e mantidos vazios ao final do expediente. Base legal: RDC 1.002/2025, Art. 42.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"], orientacao: "A água estagnada favorece a formação de biofilme nas linhas do equipo, que pode abrigar Legionella, Pseudomonas e micobactérias. A rotina deve constar em POP." },
      ]
    },
    {
      id: 'rdc1002-s10',
      titulo: "10. MONITORIZAÇÃO E EMERGÊNCIA",
      itens: [
        { id: "10.01", crit: 'N', text: "Monitor multiparâmetros para monitorização do paciente. Base legal: RDC 1.002/2025, Art. 36.", aplicaSe: "Classe I c/ sedação inalatória, Classe II, CCO", aplicaSeTipos: ["classe-1-sedacao","classe-2","cco"], orientacao: "Quando a sedação for terceirizada, os equipamentos e o protocolo de sedação devem constar na SDBPF e no Plano de Gerenciamento de Tecnologias do serviço." },
        { id: "10.02", crit: 'N', text: "Termômetro, esfigmomanômetro, estetoscópio e oxímetro de pulso. Base legal: RDC 1.002/2025, Art. 36, parágrafo único, I a IV.", aplicaSe: "Classe I c/ sedação inalatória, Classe II, CCO", aplicaSeTipos: ["classe-1-sedacao","classe-2","cco"] },
        { id: "10.03", crit: 'N', text: "Aspirador de vias aéreas. Base legal: RDC 1.002/2025, Art. 36, parágrafo único, V.", aplicaSe: "Classe I c/ sedação inalatória, Classe II, CCO", aplicaSeTipos: ["classe-1-sedacao","classe-2","cco"] },
        { id: "10.04", crit: 'N', text: "Suporte para fluido endovenoso. Base legal: RDC 1.002/2025, Art. 36, parágrafo único, VI.", aplicaSe: "Classe I c/ sedação inalatória, Classe II, CCO", aplicaSeTipos: ["classe-1-sedacao","classe-2","cco"] },
        { id: "10.05", crit: 'I', text: "Carro ou maleta de emergência cardiorrespiratória com ressuscitador manual tipo balão autoinflável com reservatório e máscara, sondas para aspiração e materiais e medicamentos emergenciais. Base legal: RDC 1.002/2025, Art. 36, parágrafo único, VII, a a c.", aplicaSe: "Classe I c/ sedação inalatória, Classe II, CCO", aplicaSeTipos: ["classe-1-sedacao","classe-2","cco"], orientacao: "A relação de materiais e medicamentos emergenciais é definida pelo serviço e deve constar em sua SDBPF." },
        { id: "10.06", crit: 'I', text: "Desfibrilador externo automático (DEA). Base legal: RDC 1.002/2025, Art. 36, parágrafo único, VII, d.", aplicaSe: "Classe I c/ sedação inalatória, Classe II, CCO", aplicaSeTipos: ["classe-1-sedacao","classe-2","cco"] },
      ]
    },
    {
      id: 'rdc1002-s11',
      titulo: "11. PROCESSAMENTO DE DM – ESTRUTURA FÍSICA",
      itens: [
        { id: "11.01", crit: 'N', text: "Processamento realizado em estrutura prevista na norma: bancada setorizada, sala única exclusiva ou duas salas. Base legal: RDC 1.002/2025, Art. 25.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "O serviço escolhe a estrutura conforme espaço e volume, observadas as restrições: coletivo e CCO não podem usar bancada setorizada; coletivo de instituição de ensino deve usar duas salas." },
        { id: "11.02", crit: 'N', text: "Bancada setorizada exclusiva para o processamento, dividida em área suja e área limpa por barreira física de no mínimo 50 cm de altura. Base legal: RDC 1.002/2025, Art. 25, I.", aplicaSe: "Bancada setorizada", aplicaSeTipos: ["bancada"], orientacao: "A barreira pode ser de vidro, acrílico ou outro material liso e impermeável. A bancada não pode ser usada para outra finalidade." },
        { id: "11.03", crit: 'N', text: "Área suja com cuba com afastamento mínimo de 30 cm em pelo menos um dos lados, com dimensões compatíveis com o volume de instrumental. Base legal: RDC 1.002/2025, Art. 25, §1º-a; §3º-a.", aplicaSe: "Bancada setorizada, sala única", aplicaSeTipos: ["bancada","sala-unica"] },
        { id: "11.04", crit: 'N', text: "Área limpa com bancada de no mínimo 1,00 m de comprimento, compatível com os equipamentos, e dispensador de preparação alcoólica identificado. Base legal: RDC 1.002/2025, Art. 25, §1º-b; §3º-b.", aplicaSe: "Bancada setorizada, sala única", aplicaSeTipos: ["bancada","sala-unica"] },
        { id: "11.05", crit: 'N', text: "Sala única exclusiva com 0,50 m² por equipo, área mínima de 4,80 m² e dimensão mínima de 1,30 m. Base legal: RDC 1.002/2025, Art. 25, II.", aplicaSe: "Sala única", aplicaSeTipos: ["sala-unica"], orientacao: "A área mínima de 4,80 m² atende serviços com até 9 equipos, desde que compatível com o volume processado." },
        { id: "11.06", crit: 'N', text: "Sala única com sistema de climatização. Base legal: RDC 1.002/2025, Art. 25, II.", aplicaSe: "Sala única", aplicaSeTipos: ["sala-unica"] },
        { id: "11.07", crit: 'N', text: "Sala única com separação física de no mínimo 50 cm entre área suja e área limpa na bancada, ou bancadas distintas. Base legal: RDC 1.002/2025, Art. 25, §3º.", aplicaSe: "Sala única", aplicaSeTipos: ["sala-unica"], orientacao: "Nessa estrutura, a higiene das mãos durante o processamento pode ser feita na pia da área suja (Norma Comentada)." },
        { id: "11.08", crit: 'N', text: "Sala de recepção e limpeza com área mínima de 4,80 m², bancada e cuba compatíveis com o volume de instrumental. Base legal: RDC 1.002/2025, Art. 25, III-a.", aplicaSe: "Duas salas", aplicaSeTipos: ["duas-salas"] },
        { id: "11.09", crit: 'N', text: "Sala de preparo e esterilização com área mínima de 4,80 m² e bancada dimensionada conforme o equipamento. Base legal: RDC 1.002/2025, Art. 25, III-b.", aplicaSe: "Duas salas", aplicaSeTipos: ["duas-salas"] },
        { id: "11.10", crit: 'N', text: "Salas de processamento com dispensador de preparação alcoólica identificado e sistema de climatização. Base legal: RDC 1.002/2025, Art. 25, §4º.", aplicaSe: "Duas salas", aplicaSeTipos: ["duas-salas"] },
        { id: "11.11", crit: 'I', text: "Lavatório de mãos não utilizado em nenhuma etapa do processamento de DM. Base legal: RDC 1.002/2025, Art. 25, §2º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "11.12", crit: 'N', text: "Estrutura de processamento diferente da bancada setorizada. Base legal: RDC 1.002/2025, Art. 26.", aplicaSe: "Consultório coletivo, CCO", aplicaSeTipos: ["coletivo","cco"] },
        { id: "11.13", crit: 'N', text: "Processamento em duas salas (recepção/limpeza e preparo/esterilização). Base legal: RDC 1.002/2025, Art. 27.", aplicaSe: "Coletivo em instituição de ensino", aplicaSeTipos: ["coletivo"] },
        { id: "11.14", crit: 'N', text: "No mínimo uma cuba na área de limpeza para cada quatro boxes. Base legal: RDC 1.002/2025, Art. 27, parágrafo único.", aplicaSe: "Coletivo de ensino com processamento feito por alunos", aplicaSeTipos: ["coletivo"] },
        { id: "11.15", crit: 'R', text: "Ambientes de processamento com condições ergonômicas e de conforto acústico, térmico e luminoso. Base legal: RDC 1.002/2025, Art. 28.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "11.16", crit: 'N', text: "Áreas de processamento dimensionadas conforme a demanda, o volume processado e os equipamentos, de forma a prevenir contaminação ou recontaminação. Base legal: RDC 1.002/2025, Art. 29.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "11.17", crit: 'I', text: "Fluxo unidirecional do processamento, sempre da área suja para a área limpa. Base legal: RDC 1.002/2025, Art. 29, parágrafo único.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Quando as duas salas não forem contíguas, deve haver passagem entre elas que garanta o fluxo unidirecional." },
        { id: "11.18", crit: 'N', text: "Bancada de processamento lisa, impermeável e passível de desinfecção. Base legal: RDC 1.002/2025, Art. 30.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "11.19", crit: 'N', text: "Recipientes para resíduos comuns, infectantes e perfurocortantes na área de limpeza. Base legal: RDC 1.002/2025, Art. 31.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "11.20", crit: 'N', text: "Coletor de perfurocortantes identificado, em suporte exclusivo, em altura que permita visualizar a abertura e respeitando o limite de preenchimento. Base legal: RDC 1.002/2025, Art. 31, parágrafo único.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "11.21", crit: 'N', text: "Bancada setorizada com cuba para limpeza e bancada seca para desinfecção. Base legal: RDC 1.002/2025, Art. 34.", aplicaSe: "Serviço exclusivo de radiologia odontológica", aplicaSeTipos: ["imagem"], orientacao: "Estrutura simplificada aplicável a quem processa apenas posicionadores, espelhos de fotografia e afastadores por limpeza e desinfecção de nível intermediário. Outro tipo de processamento exige a estrutura completa (arts. 25, 28, 29 e 30)." },
        { id: "11.22", crit: 'N', text: "Sala de imagem inserida em outro serviço utilizando a estrutura de processamento desse serviço. Base legal: RDC 1.002/2025, Art. 34, §2º.", aplicaSe: "Sala de imagem dentro de outro serviço", aplicaSeTipos: ["imagem"] },
      ]
    },
    {
      id: 'rdc1002-s12',
      titulo: "12. PROCESSAMENTO DE DM – SALA DE DESINFECÇÃO QUÍMICA POR IMERSÃO",
      itens: [
        { id: "12.01", crit: 'N', text: "Sala exclusiva para desinfecção química por imersão, dimensionada conforme a demanda. Base legal: RDC 1.002/2025, Art. 33, caput e §1º; Art. 95.", aplicaSe: "Serviços que desinfetam DM por imersão", aplicaSeTipos: ["imersao"], orientacao: "Em geral, a imersão é reservada aos DM de assistência ventilatória que não podem ser esterilizados." },
        { id: "12.02", crit: 'N', text: "Cuba com profundidade suficiente para evitar respingos nas laterais, no piso e no profissional. Base legal: RDC 1.002/2025, Art. 33, §2º, I.", aplicaSe: "Serviços que desinfetam DM por imersão", aplicaSeTipos: ["imersao"] },
        { id: "12.03", crit: 'N', text: "Bancada com dispensador de preparação alcoólica identificado e dimensões compatíveis com os DM. Base legal: RDC 1.002/2025, Art. 33, §2º, II.", aplicaSe: "Serviços que desinfetam DM por imersão", aplicaSeTipos: ["imersao"] },
        { id: "12.04", crit: 'N', text: "Sistema de ventilação, climatização e exaustão conforme ABNT NBR 7256. Base legal: RDC 1.002/2025, Art. 33, §2º, III.", aplicaSe: "Serviços que desinfetam DM por imersão", aplicaSeTipos: ["imersao"] },
      ]
    },
    {
      id: 'rdc1002-s13',
      titulo: "13. PROCESSAMENTO DE DM – CLASSIFICAÇÃO E REQUISITOS GERAIS",
      itens: [
        { id: "13.01", crit: 'N', text: "DM classificados quanto à criticidade (crítico, semicrítico e não crítico) e à conformação (complexo e não complexo), conforme a instrução do fabricante, com registro em documento do serviço. Base legal: RDC 1.002/2025, Art. 43.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "A classificação deve constar em protocolos/POP. Um mesmo DM pode ser complexo para um serviço e não complexo para outro, conforme a capacidade de limpeza disponível." },
        { id: "13.02", crit: 'N', text: "Ausência de processamento de DM durante as atividades clínicas. Base legal: RDC 1.002/2025, Art. 44.", aplicaSe: "Classe I com bancada setorizada", aplicaSeTipos: ["bancada"] },
        { id: "13.03", crit: 'N', text: "Processamento restrito a DM compatíveis com a capacidade técnico-operacional do serviço. Base legal: RDC 1.002/2025, Art. 45; Art. 48, VII.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "DM de conformação complexa só podem ser processados se o serviço dispuser da estrutura e dos equipamentos necessários à sua limpeza." },
        { id: "13.04", crit: 'N', text: "Equipamentos, instrumentais e acessórios em quantidade suficiente para o número de pacientes, o tipo de procedimento e o tempo de processamento. Base legal: RDC 1.002/2025, Art. 46." },
        { id: "13.05", crit: 'I', text: "Processamento realizado pelo próprio serviço ou por empresa processadora licenciada, sem processamento de DM de terceiros ou em outro serviço de saúde. Base legal: RDC 1.002/2025, Art. 47.", orientacao: "É vedado esterilizar materiais de outro consultório ou usar a autoclave de outro serviço." },
        { id: "13.06", crit: 'I', text: "Ausência de processamento de DM proibidos: não regularizados na Anvisa, oriundos de explantes, usados em animais, com processamento proibido pelo fabricante, de uso único (RE nº 2.605/2006) ou avariados. Base legal: RDC 1.002/2025, Art. 48.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "13.07", crit: 'I', text: "DM críticos submetidos à esterilização após a limpeza. Base legal: RDC 1.002/2025, Art. 49.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "São críticos, entre outros, brocas, pontas diamantadas, pontas de ultrassom, instrumentais cirúrgicos e grampos de isolamento." },
        { id: "13.08", crit: 'I', text: "DM semicríticos submetidos, no mínimo, à desinfecção de alto nível após a limpeza. Base legal: RDC 1.002/2025, Art. 50.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "13.09", crit: 'I', text: "DM semicríticos de diagnóstico, assistência ventilatória, analgesia e inaloterapia submetidos à limpeza e, no mínimo, à desinfecção de nível intermediário com saneante regularizado, antes do uso em outro paciente. Base legal: RDC 1.002/2025, Art. 51.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "13.10", crit: 'N', text: "DM não críticos submetidos, no mínimo, à desinfecção de baixo nível após a limpeza. Base legal: RDC 1.002/2025, Art. 52." },
        { id: "13.11", crit: 'I', text: "Esterilização dos DM semicríticos ou não críticos com risco de se tornarem críticos durante a assistência. Base legal: RDC 1.002/2025, Art. 53.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Aplica-se, por exemplo, às canetas de alta rotação, afastadores e moldeiras que possam ter contato com tecido subepitelial." },
        { id: "13.12", crit: 'I', text: "Ausência de esterilização de DM por imersão manual em desinfetantes líquidos. Base legal: RDC 1.002/2025, Art. 54.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "13.13", crit: 'I', text: "Ausência de saneantes à base de aldeídos na desinfecção de DM. Base legal: RDC 1.002/2025, Art. 55.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Inclui glutaraldeído e formaldeído, também para DM de assistência ventilatória, anestesia e inaloterapia." },
        { id: "13.14", crit: 'I', text: "Ausência de desinfecção por imersão de tubetes de anestésico. Base legal: RDC 1.002/2025, Art. 56." },
        { id: "13.15", crit: 'N', text: "POP detalhado para cada etapa do processamento, elaborado pelo RT com base em evidência e normas pertinentes, incluindo a rastreabilidade. Base legal: RDC 1.002/2025, Art. 57; Art. 113, X.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "O POP deve descrever da recepção/pré-limpeza ao armazenamento e distribuição: materiais e produtos, frequência, parâmetros e registros." },
        { id: "13.16", crit: 'N', text: "DM, equipamentos, saneantes e embalagens de esterilização usados exclusivamente para os fins a que se destinam. Base legal: RDC 1.002/2025, Art. 58.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Ex.: não usar detergente doméstico nem equipamento não específico (como chapinha de cabelo) no lugar de seladora." },
      ]
    },
    {
      id: 'rdc1002-s14',
      titulo: "14. PROCESSAMENTO DE DM – PRÉ-LIMPEZA, LIMPEZA E SECAGEM",
      itens: [
        { id: "14.01", crit: 'N', text: "Pré-limpeza das superfícies internas e externas dos DM imediatamente após o atendimento de cada paciente. Base legal: RDC 1.002/2025, Art. 59.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "A pré-limpeza remove a sujidade visível e evita o ressecamento de sangue e saliva, facilitando a limpeza posterior." },
        { id: "14.02", crit: 'N', text: "DM não mantidos imersos em solução de detergente durante a pré-limpeza no ponto de assistência. Base legal: RDC 1.002/2025, Art. 59, parágrafo único.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "A imersão prolongada favorece a formação de biofilme." },
        { id: "14.03", crit: 'N', text: "Pré-limpeza das turbinas de alta rotação imediatamente após o atendimento de cada paciente, por acionamento sem a broca. Base legal: RDC 1.002/2025, Art. 60.", aplicaSe: "Consultórios (Classe I, Classe I c/ sedação, Classe II), coletivo, CCO", aplicaSeTipos: ["classe-1","classe-1-sedacao","classe-2","coletivo","cco"], orientacao: "Acionar as linhas de ar e água por cerca de 30 segundos dentro de recipiente ou saco plástico, para expelir fluidos retidos sem dispersar aerossol." },
        { id: "14.04", crit: 'I', text: "Limpeza de todo DM passível de processamento antes da desinfecção ou esterilização. Base legal: RDC 1.002/2025, Art. 61; Art. 96.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Sem limpeza prévia não há garantia de eficácia da desinfecção ou da esterilização." },
        { id: "14.05", crit: 'N', text: "Limpeza manual dos DM. Base legal: RDC 1.002/2025, Art. 62.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "14.06", crit: 'N', text: "Limpeza automatizada complementar em cuba ultrassônica, ou equipamento indicado pelo fabricante, para DM de conformação complexa. Base legal: RDC 1.002/2025, Art. 62, parágrafo único.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "É complexo o DM com superfície inacessível à fricção direta (canais internos, fundo cego, reentrâncias, válvulas, partes não desmontáveis)." },
        { id: "14.07", crit: 'N', text: "Água potável na limpeza e no enxágue dos DM. Base legal: RDC 1.002/2025, Art. 63.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "14.08", crit: 'N', text: "Água dos equipamentos de limpeza automatizada conforme especificação do fabricante. Base legal: RDC 1.002/2025, Art. 64.", aplicaSe: "Serviços com limpeza automatizada", aplicaSeTipos: ["processa-dm"] },
        { id: "14.09", crit: 'N', text: "Objetos de limpeza próprios para a finalidade, não abrasivos, que não liberam partículas, mantidos limpos e secos e descartados quando comprometidos. Base legal: RDC 1.002/2025, Art. 65.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Buchas e esponjas domésticas não são adequadas." },
        { id: "14.10", crit: 'N', text: "Detergentes regularizados na Anvisa, específicos para DM, utilizados conforme as instruções do fabricante. Base legal: RDC 1.002/2025, Art. 66, caput e §1º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Diluição, temperatura, tempo de contato e enxágue devem seguir o rótulo do produto. Detergente enzimático é agente de limpeza e não substitui a desinfecção ou esterilização." },
        { id: "14.11", crit: 'N', text: "Ausência de detergente de uso domiciliar e de pasta abrasiva no processamento. Base legal: RDC 1.002/2025, Art. 66, §2º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "14.12", crit: 'N', text: "Diluição dos detergentes com recipiente volumétrico graduado, conforme o fabricante. Base legal: RDC 1.002/2025, Art. 66, §3º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Exemplo: diluição de 1% em volume final de 5 litros = 50 mL de produto. O volume de água também deve ser medido." },
        { id: "14.13", crit: 'N', text: "Solução de detergente para imersão trocada a cada uso. Base legal: RDC 1.002/2025, Art. 66, §4º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "14.14", crit: 'N', text: "Escovas próprias para escovação interna dos DM canulados, compatíveis com a dimensão do lúmen. Base legal: RDC 1.002/2025, Art. 67, caput e §1º.", aplicaSe: "Serviços que processam DM canulados", aplicaSeTipos: ["processa-dm"] },
        { id: "14.15", crit: 'N', text: "Limpeza automatizada em cuba ultrassônica com conector para canulados e fluxo intermitente, ou tecnologia compatível, quando não houver escova compatível com o lúmen. Base legal: RDC 1.002/2025, Art. 67, §2º.", aplicaSe: "Serviços que processam DM canulados", aplicaSeTipos: ["processa-dm"] },
        { id: "14.16", crit: 'N', text: "Pistola de água sob pressão, com adaptadores compatíveis, para limpeza e enxágue dos DM canulados. Base legal: RDC 1.002/2025, Art. 68.", aplicaSe: "Serviços que processam DM canulados", aplicaSeTipos: ["processa-dm"] },
        { id: "14.17", crit: 'N', text: "DM desmontáveis desmontados para a limpeza, quando indicado pelo fabricante. Base legal: RDC 1.002/2025, Art. 69.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "14.18", crit: 'N', text: "Secagem por secadora, ar comprimido medicinal, gás inerte, ar filtrado seco e isento de óleo ou material absorvente descartável não reciclável. Base legal: RDC 1.002/2025, Art. 70, caput e §2º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Não usar panos reutilizáveis nem papel toalha reciclado." },
        { id: "14.19", crit: 'N', text: "Secagem interna dos DM canulados com secadora, ar comprimido medicinal, gás inerte ou ar filtrado, com adaptadores compatíveis. Base legal: RDC 1.002/2025, Art. 70, §1º.", aplicaSe: "Serviços que processam DM canulados", aplicaSeTipos: ["processa-dm"] },
        { id: "14.20", crit: 'N', text: "Inspeção da limpeza e da integridade dos DM após cada limpeza, com lente intensificadora de no mínimo 8 vezes. Base legal: RDC 1.002/2025, Art. 71.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "A inspeção com lente é feita na área limpa, após limpeza e secagem." },
        { id: "14.21", crit: 'R', text: "Avaliação periódica da funcionalidade dos DM, com registro. Base legal: RDC 1.002/2025, Art. 72.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
      ]
    },
    {
      id: 'rdc1002-s15',
      titulo: "15. PROCESSAMENTO DE DM – PREPARO E ACONDICIONAMENTO",
      itens: [
        { id: "15.01", crit: 'I', text: "Embalagens específicas para esterilização de DM, que permitam a penetração do vapor e mantenham a esterilidade durante o armazenamento. Base legal: RDC 1.002/2025, Art. 73, caput e §1º; Art. 3º, XXVI.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "São adequados, por exemplo, papel grau cirúrgico, papel crepado e TNT-SMS próprios para esterilização (ABNT NBR 14990)." },
        { id: "15.02", crit: 'I', text: "Ausência de embalagens proibidas: caixa metálica sem perfuração, papel kraft, papel toalha, papel manilha, papel jornal, lâmina de alumínio e embalagem plástica em ambos os lados. Base legal: RDC 1.002/2025, Art. 73, §2º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "15.03", crit: 'N', text: "Embalagens dimensionadas de forma a permitir a circulação do vapor entre os DM e a abertura asséptica. Base legal: RDC 1.002/2025, Art. 74.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "15.04", crit: 'N', text: "Selagem por termosseladora ou conforme orientação do fabricante da embalagem, sem fechamento com fita zebrada (indicador tipo 1) ou equipamento não específico. Base legal: RDC 1.002/2025, Art. 75, caput, §3º e §4º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Não são admitidos fitas adesivas, grampos, dobraduras ou seladoras sem controle térmico." },
        { id: "15.05", crit: 'N', text: "Selagem do papel grau cirúrgico sem fissuras, rugas ou furos e que permita a abertura asséptica. Base legal: RDC 1.002/2025, Art. 75, §1º e §2º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "15.06", crit: 'I', text: "Ausência de reutilização de embalagens descartáveis de esterilização. Base legal: RDC 1.002/2025, Art. 76.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "15.07", crit: 'N', text: "Plano de aquisição e substituição das embalagens de tecido de algodão, com registro da movimentação. Base legal: RDC 1.002/2025, Art. 77.", aplicaSe: "Serviços que usam embalagem de tecido", aplicaSeTipos: ["processa-dm"] },
        { id: "15.08", crit: 'N', text: "Embalagens de tecido sem remendos ou cerzidos e retiradas de uso quando apresentarem perfuração, rasgo, desgaste ou perda da função de barreira. Base legal: RDC 1.002/2025, Art. 77, §1º e §2º.", aplicaSe: "Serviços que usam embalagem de tecido", aplicaSeTipos: ["processa-dm"] },
        { id: "15.09", crit: 'I', text: "Indicador químico tipo 1 em cada pacote submetido à esterilização. Base legal: RDC 1.002/2025, Art. 78.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "O indicador tipo 1 apenas diferencia pacotes processados dos não processados; não comprova a esterilização." },
        { id: "15.10", crit: 'N', text: "Pacote identificado por etiqueta aplicada sobre a embalagem (na face plástica, no papel grau cirúrgico) ou por escrita com caneta própria para esterilização, feita antes do processo. Base legal: RDC 1.002/2025, Art. 79.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Etiqueta sobre a face de papel bloqueia a passagem do vapor. Ao escrever diretamente, preferir a aba do pacote." },
        { id: "15.11", crit: 'N', text: "Identificação legível e afixada durante a esterilização, o armazenamento e até o uso. Base legal: RDC 1.002/2025, Art. 80.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "15.12", crit: 'N', text: "Identificação com data da esterilização, nome do responsável pelo preparo, lote da carga e conteúdo do pacote, quando a embalagem não for transparente. Base legal: RDC 1.002/2025, Art. 81.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Exemplo de lote: autoclave 1, carga 2, 11/08/2026 → A1 C2 110826. O número do lote deve permitir rastrear o ciclo e os pacientes atendidos com aquele material." },
        { id: "15.13", crit: 'N', text: "Prazo de validade da esterilidade definido no POP, por validação científica própria ou, na falta dela, de até 6 meses, sem exceder a validade da embalagem. Base legal: RDC 1.002/2025, Art. 82.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "O prazo de 6 meses vale desde que a embalagem permaneça íntegra, seca e armazenada em condições adequadas. Verificar a validade do papel grau cirúrgico, do papel crepado ou do TNT-SMS." },
        { id: "15.14", crit: 'N', text: "Esterilização sem embalagem somente para uso imediato ou uso não crítico. Base legal: RDC 1.002/2025, Art. 83.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "Material esterilizado sem embalagem não pode ser guardado para uso posterior." },
      ]
    },
    {
      id: 'rdc1002-s16',
      titulo: "16. PROCESSAMENTO DE DM – ESTERILIZAÇÃO",
      itens: [
        { id: "16.01", crit: 'I', text: "Equipamento de esterilização com tecnologia compatível com os DM processados, conforme o fabricante. Base legal: RDC 1.002/2025, Art. 84.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "16.02", crit: 'I', text: "Ausência de estufa e de caixa de luz ultravioleta para esterilização de DM. Base legal: RDC 1.002/2025, Art. 84, §1º e §2º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "16.03", crit: 'I', text: "Ciclo de esterilização compatível com o tipo de carga (embalada ou não, sólida, porosa ou com lúmen), conforme o fabricante do equipamento. Base legal: RDC 1.002/2025, Art. 85.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "DM com lúmen ou porosos exigem ciclos com remoção eficiente de ar." },
        { id: "16.04", crit: 'N', text: "Carga organizada conforme o fabricante: pacotes afastados das paredes da câmara; papel com papel e plástico com plástico na posição vertical; sem empilhamento na posição horizontal. Base legal: RDC 1.002/2025, Art. 86.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "16.05", crit: 'N', text: "Água do esterilizador conforme especificação do fabricante. Base legal: RDC 1.002/2025, Art. 87.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "16.06", crit: 'I', text: "Teste de Bowie & Dick no primeiro ciclo do dia. Base legal: RDC 1.002/2025, Art. 88.", aplicaSe: "Autoclave com bomba de vácuo", aplicaSeTipos: ["processa-dm"] },
        { id: "16.07", crit: 'I', text: "Monitoramento semanal com pacote teste contendo indicador biológico e integrador químico tipo 5 ou 6, no primeiro ciclo do dia. Base legal: RDC 1.002/2025, Art. 89.", aplicaSe: "Esterilizador de até 60 L", aplicaSeTipos: ["processa-dm"] },
        { id: "16.08", crit: 'N', text: "Pacote teste em embalagem dupla de papel grau cirúrgico, posicionado no ponto de maior dificuldade de penetração do calor indicado pelo fabricante. Base legal: RDC 1.002/2025, Art. 89, §1º e §2º; Art. 3º, XXXIX.", aplicaSe: "Esterilizador de até 60 L", aplicaSeTipos: ["processa-dm"], orientacao: "Em geral, prateleira inferior, próximo ao dreno ou à porta, conforme o manual do equipamento." },
        { id: "16.09", crit: 'I', text: "Monitoramento dos demais ciclos com pacote teste contendo integrador químico tipo 5 ou 6. Base legal: RDC 1.002/2025, Art. 90.", aplicaSe: "Esterilizador de até 60 L", aplicaSeTipos: ["processa-dm"] },
        { id: "16.10", crit: 'I', text: "Registro de cada carga com data, lote unívoco, identificação do esterilizador (quando houver mais de um), resultado e interpretação do pacote teste, relação de pacotes, operador e parâmetros de tempo, temperatura e pressão. Base legal: RDC 1.002/2025, Art. 91.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"], orientacao: "O integrador tipo 5/6 pode ser anexado ao registro do ciclo." },
        { id: "16.11", crit: 'N', text: "Registros de monitoramento da esterilização arquivados com rastreabilidade por no mínimo 5 anos. Base legal: RDC 1.002/2025, Art. 92.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "16.12", crit: 'N', text: "Esterilização, monitoramento e qualificação do equipamento conforme a RDC Anvisa nº 15/2012. Base legal: RDC 1.002/2025, Art. 93.", aplicaSe: "Esterilizador acima de 60 L", aplicaSeTipos: ["processa-dm"] },
        { id: "16.13", crit: 'N', text: "Incubadora de indicador biológico com manutenção preventiva no mínimo anual. Base legal: RDC 1.002/2025, Art. 136.", aplicaSe: "Serviços com incubadora", aplicaSeTipos: ["processa-dm"] },
      ]
    },
    {
      id: 'rdc1002-s17',
      titulo: "17. PROCESSAMENTO DE DM – DESINFECÇÃO QUÍMICA",
      itens: [
        { id: "17.01", crit: 'N', text: "Desinfecção química por fricção realizada na bancada da área limpa. Base legal: RDC 1.002/2025, Art. 94.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "17.02", crit: 'N', text: "DM de assistência ventilatória desinfetados em sala de desinfecção química por imersão. Base legal: RDC 1.002/2025, Art. 95.", aplicaSe: "Serviços que processam DM de assistência ventilatória", aplicaSeTipos: ["processa-dm"] },
        { id: "17.03", crit: 'N', text: "Desinfetante com indicação para DM e nível de desinfecção informado no rótulo, usado conforme o fabricante, respeitando os tempos mínimo e máximo de exposição. Base legal: RDC 1.002/2025, Art. 97; Art. 66.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "17.04", crit: 'N', text: "Imersão completa do DM na solução desinfetante. Base legal: RDC 1.002/2025, Art. 98.", aplicaSe: "Serviços que desinfetam DM por imersão", aplicaSeTipos: ["imersao"] },
        { id: "17.05", crit: 'N', text: "Recipiente de imersão exclusivo, rígido, liso, com fechamento estanque, passível de limpeza e desinfecção e identificado. Base legal: RDC 1.002/2025, Art. 98, parágrafo único.", aplicaSe: "Serviços que desinfetam DM por imersão", aplicaSeTipos: ["imersao"] },
        { id: "17.06", crit: 'N', text: "Monitoramento dos parâmetros de efetividade do desinfetante antes do início da atividade, com registro mantido por no mínimo 5 anos. Base legal: RDC 1.002/2025, Art. 99.", aplicaSe: "Serviços que desinfetam DM por imersão", aplicaSeTipos: ["imersao"], orientacao: "Ex.: concentração mínima efetiva por fita-teste, prazo da solução ativada, temperatura e pH, conforme o fabricante." },
        { id: "17.07", crit: 'N', text: "Água potável no enxágue dos DM desinfetados por imersão. Base legal: RDC 1.002/2025, Art. 100.", aplicaSe: "Serviços que desinfetam DM por imersão", aplicaSeTipos: ["imersao"] },
        { id: "17.08", crit: 'N', text: "DM desinfetados que não serão usados de imediato embalados em embalagem limpa e seca e identificados com data e responsável pela desinfecção. Base legal: RDC 1.002/2025, Art. 101, caput, §1º e §3º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "17.09", crit: 'N', text: "DM desinfetados acondicionados de forma a evitar recontaminação durante transporte ou armazenamento temporário. Base legal: RDC 1.002/2025, Art. 101, §2º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
      ]
    },
    {
      id: 'rdc1002-s18',
      titulo: "18. PROCESSAMENTO DE DM – ARMAZENAMENTO E TRANSPORTE",
      itens: [
        { id: "18.01", crit: 'N', text: "DM esterilizados armazenados em local exclusivo, seco, protegido da luz solar direta, afastado de sifões de pias e com manipulação mínima. Base legal: RDC 1.002/2025, Art. 102, caput, §1º a §3º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "18.02", crit: 'I', text: "Ausência de uso de DM com embalagem violada, suja, amassada, molhada ou com prazo vencido; reprocessamento sempre que houver suspeita de comprometimento. Base legal: RDC 1.002/2025, Art. 102, §4º; Art. 82, §2º e §3º.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "18.03", crit: 'N', text: "Transporte de DM a serem processados em recipiente exclusivo, identificado, rígido, liso, com fechamento estanque e passível de limpeza e desinfecção. Base legal: RDC 1.002/2025, Art. 103.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
        { id: "18.04", crit: 'N', text: "Transporte de DM processados em recipiente fechado e identificado, preservando a identificação e a integridade das embalagens. Base legal: RDC 1.002/2025, Art. 104.", aplicaSe: "Serviços que processam DM", aplicaSeTipos: ["processa-dm"] },
      ]
    },
    {
      id: 'rdc1002-s19',
      titulo: "19. PROCESSAMENTO TERCEIRIZADO",
      itens: [
        { id: "19.01", crit: 'N', text: "Empresa processadora regularizada junto à autoridade sanitária, com contrato formal de prestação de serviço. Base legal: RDC 1.002/2025, Art. 32; Art. 105; Art. 113, IV.", aplicaSe: "Serviços que terceirizam o processamento", aplicaSeTipos: ["terceiriza-dm"] },
        { id: "19.02", crit: 'N', text: "Bancada setorizada exclusiva para limpeza prévia, com cuba com afastamento mínimo de 30 cm em pelo menos um dos lados. Base legal: RDC 1.002/2025, Art. 32, parágrafo único; Art. 106, §2º.", aplicaSe: "Serviços que terceirizam o processamento", aplicaSeTipos: ["terceiriza-dm"] },
        { id: "19.03", crit: 'N', text: "Preparo prévio dos DM antes do envio, conforme POP definido em conjunto com a empresa contratada. Base legal: RDC 1.002/2025, Art. 106, caput e §1º.", aplicaSe: "Serviços que terceirizam o processamento", aplicaSeTipos: ["terceiriza-dm"], orientacao: "Aplica-se também ao serviço odontológico inserido em estabelecimento com CME, que deve seguir os arts. 106 e 107 (Norma Comentada)." },
        { id: "19.04", crit: 'N', text: "Controle dos DM enviados e recebidos da processadora (tipo, quantidade, datas de envio e retorno), evidenciando a corresponsabilidade do serviço. Base legal: RDC 1.002/2025, Art. 107.", aplicaSe: "Serviços que terceirizam o processamento", aplicaSeTipos: ["terceiriza-dm"] },
      ]
    },
    {
      id: 'rdc1002-s20',
      titulo: "20. GESTÃO DA QUALIDADE E DOCUMENTOS DE BOAS PRÁTICAS (SDBPF)",
      itens: [
        { id: "20.01", crit: 'N', text: "Infraestrutura, recursos humanos, equipamentos, insumos e materiais compatíveis com a demanda e a modalidade de assistência. Base legal: RDC 1.002/2025, Art. 108; Art. 109.", orientacao: "Aplicam-se também as boas práticas de funcionamento da RDC Anvisa nº 63/2011." },
        { id: "20.02", crit: 'I', text: "Equipamentos de proteção individual disponibilizados a toda a equipe, conforme a NR-32. Base legal: RDC 1.002/2025, Art. 108, parágrafo único." },
        { id: "20.03", crit: 'I', text: "Série de Documentos de Boas Práticas de Funcionamento (SDBPF) elaborada e implementada pelo RT, com rotinas, protocolos, POPs e planos do serviço. Base legal: RDC 1.002/2025, Art. 6º; Art. 110; Art. 112.", orientacao: "A SDBPF deve conter instruções sequenciais para recepção, limpeza, desinfecção e esterilização de instrumentais, artigos, equipamentos e superfícies, manutenção, entre outras atividades." },
        { id: "20.04", crit: 'N', text: "SDBPF acessível para consulta pelos profissionais e pela autoridade sanitária. Base legal: RDC 1.002/2025, Art. 111, I." },
        { id: "20.05", crit: 'N', text: "SDBPF adaptada à realidade e à assistência prestada pelo serviço e alinhada aos regulamentos da Anvisa. Base legal: RDC 1.002/2025, Art. 111, II; Art. 113." },
        { id: "20.06", crit: 'N', text: "SDBPF aprovada e assinada pelo Responsável Legal. Base legal: RDC 1.002/2025, Art. 111, III." },
        { id: "20.07", crit: 'N', text: "Planos, protocolos e POPs revisados no mínimo a cada 2 anos ou sempre que houver mudança no perfil epidemiológico, no tipo de assistência ou nos procedimentos. Base legal: RDC 1.002/2025, Art. 111, IV." },
        { id: "20.08", crit: 'N', text: "Documento de ciência e compromisso com a SDBPF assinado por todos os profissionais do serviço. Base legal: RDC 1.002/2025, Art. 6º, parágrafo único." },
        { id: "20.09", crit: 'N', text: "Gestão de recursos humanos com descrição de cargos e funções, fichas funcionais atualizadas, comprovação de formação, controle de saúde ocupacional e capacitações obrigatórias. Base legal: RDC 1.002/2025, Art. 113, II.", orientacao: "O controle de saúde ocupacional deve atender à NR-32." },
        { id: "20.10", crit: 'N', text: "Plano anual de educação permanente, com registro das capacitações realizadas. Base legal: RDC 1.002/2025, Art. 113, III.", orientacao: "Os registros devem conter tema, carga horária e assinatura dos participantes. As capacitações podem ser ministradas pelo próprio RT." },
        { id: "20.11", crit: 'N', text: "Capacitação admissional e periódica de todos os profissionais sobre as rotinas, protocolos e POPs da SDBPF. Base legal: RDC 1.002/2025, Art. 114." },
        { id: "20.12", crit: 'N', text: "Contratos, licenças e qualificações dos serviços terceirizados. Base legal: RDC 1.002/2025, Art. 113, IV.", orientacao: "Incluir a licença sanitária da contratada, quando sujeita ao controle sanitário." },
        { id: "20.13", crit: 'N', text: "Plano de monitoramento e controle da água, com registros. Base legal: RDC 1.002/2025, Art. 113, V.", orientacao: "Incluir os registros de limpeza de caixas d'água e reservatórios." },
        { id: "20.14", crit: 'N', text: "Controle de vetores e pragas urbanas realizado por empresa licenciada, com registros. Base legal: RDC 1.002/2025, Art. 113, VI.", orientacao: "Manter contrato, licença sanitária da empresa e comprovante de cada serviço com produtos utilizados e data da próxima aplicação." },
        { id: "20.15", crit: 'N', text: "Plano anual de manutenção preventiva e corretiva da edificação e das instalações, com registros. Base legal: RDC 1.002/2025, Art. 113, VII." },
        { id: "20.16", crit: 'N', text: "Protocolo de limpeza e desinfecção de superfícies, ambientes e equipamentos. Base legal: RDC 1.002/2025, Art. 113, XI.", orientacao: "Descrever as rotinas antes do início das atividades, entre pacientes e ao final do turno, com produtos, materiais e frequência." },
        { id: "20.17", crit: 'N', text: "Protocolo de higiene das mãos, precauções e isolamento. Base legal: RDC 1.002/2025, Art. 113, XIII." },
        { id: "20.18", crit: 'N', text: "Protocolo de atendimento e encaminhamento do profissional em caso de acidente com perfurocortante ou exposição a material biológico. Base legal: RDC 1.002/2025, Art. 113, XIV; Art. 115.", orientacao: "Incluir condutas imediatas, local de referência (endereço e telefone) e formulário de encaminhamento." },
        { id: "20.19", crit: 'N', text: "Protocolo de atendimento e encaminhamento de pacientes em urgências e emergências, com as situações atendidas no local e as que exigem estabilização e encaminhamento. Base legal: RDC 1.002/2025, Art. 113, XV; Art. 116.", orientacao: "O serviço deve prestar assistência ao paciente até a chegada da ambulância ou a transferência segura para unidade de pronto atendimento ou hospital." },
        { id: "20.20", crit: 'N', text: "Plano de prevenção e controle de infecções (PP-IRAS). Base legal: RDC 1.002/2025, Art. 113, XVI." },
        { id: "20.21", crit: 'N', text: "Demais documentos exigidos pelas normas aplicáveis ao serviço. Base legal: RDC 1.002/2025, Art. 113, XVII; Art. 184." },
      ]
    },
    {
      id: 'rdc1002-s21',
      titulo: "21. SEGURANÇA DO PACIENTE",
      itens: [
        { id: "21.01", crit: 'N', text: "Ações de gerenciamento de riscos, segurança do paciente e prevenção e controle de infecções implementadas sob responsabilidade do RT. Base legal: RDC 1.002/2025, Art. 117, caput.", orientacao: "A exigência independe do número de consultórios." },
        { id: "21.02", crit: 'N', text: "Núcleo de Segurança do Paciente (NSP) constituído conforme a RDC Anvisa nº 36/2013. Base legal: RDC 1.002/2025, Art. 117, §1º e §2º.", aplicaSe: "Serviços com 2 ou mais consultórios; coletivo de instituição de ensino", aplicaSeTipos: ["clinica","coletivo"], orientacao: "O NSP deve estar cadastrado no CNES (Portaria MS nº 774/2017)." },
        { id: "21.03", crit: 'N', text: "Plano de Segurança do Paciente (PSP) elaborado pelo NSP ou pelo RT, com as estratégias de gestão de risco previstas no art. 118 aplicáveis às atividades do serviço. Base legal: RDC 1.002/2025, Art. 118; Art. 113, XII.", orientacao: "Inclui, conforme aplicável: identificação do paciente, higiene das mãos, segurança cirúrgica, medicamentos, sangue e hemocomponentes, equipamentos e materiais, registro de órteses e próteses, prevenção de quedas, controle de eventos adversos e infecções, participação do paciente, ambiente seguro e comunicação efetiva." },
        { id: "21.04", crit: 'N', text: "PSP alinhado à SDBPF e atualizado sempre que identificados novos riscos. Base legal: RDC 1.002/2025, Art. 118, §1º." },
        { id: "21.05", crit: 'N', text: "PSP com estratégias para as atividades extraestabelecimento vinculadas. Base legal: RDC 1.002/2025, Art. 118, §2º.", aplicaSe: "Serviços com unidade extraestabelecimento vinculada", aplicaSeTipos: ["extra"] },
        { id: "21.06", crit: 'N', text: "Vigilância e monitoramento dos incidentes e eventos adversos pelo RT ou pelo NSP. Base legal: RDC 1.002/2025, Art. 119." },
        { id: "21.07", crit: 'N', text: "Notificação mensal dos eventos adversos à Anvisa, até o 15º dia útil do mês seguinte. Base legal: RDC 1.002/2025, Art. 120.", orientacao: "Orientações na Nota Técnica GVIMS/GGTES/Anvisa nº 10/2025." },
        { id: "21.08", crit: 'N', text: "Notificação em até 24 horas de evento adverso que evolua para óbito e de surto infeccioso. Base legal: RDC 1.002/2025, Art. 120, parágrafo único." },
        { id: "21.09", crit: 'I', text: "Ausência de reutilização de medicamento estéril. Base legal: RDC 1.002/2025, Art. 137." },
      ]
    },
    {
      id: 'rdc1002-s22',
      titulo: "22. GERENCIAMENTO DE RESÍDUOS",
      itens: [
        { id: "22.01", crit: 'I', text: "Plano de Gerenciamento de Resíduos de Serviços de Saúde (PGRSS) elaborado conforme a RDC Anvisa nº 222/2018, da geração à disposição final. Base legal: RDC 1.002/2025, Art. 122, caput e §1º; Art. 113, IX.", orientacao: "A elaboração, implantação e monitoramento do PGRSS podem ser terceirizados mediante contrato formal." },
        { id: "22.02", crit: 'N', text: "PGRSS implantado, com segregação, acondicionamento, identificação e armazenamento dos resíduos conforme o plano. Base legal: RDC 1.002/2025, Art. 122, §3º.", orientacao: "O armazenamento temporário pode ser feito em sala de utilidades, expurgo ou DML, em recipientes tampados e identificados, sem sacos dispostos diretamente no piso." },
        { id: "22.03", crit: 'N', text: "Contrato e licença da empresa responsável pela coleta, transporte e destinação dos resíduos. Base legal: RDC 1.002/2025, Art. 122, §1º e §2º." },
        { id: "22.04", crit: 'N', text: "Revelador radiográfico entregue a coletora licenciada ou, na impossibilidade, neutralizado a pH entre 7 e 9, controlado por fita indicadora, antes do lançamento na rede de esgoto. Base legal: RDC 1.002/2025, Art. 123.", aplicaSe: "Serviços que usam filme radiográfico", aplicaSeTipos: ["raio-x"], orientacao: "O lançamento em esgoto depende das diretrizes dos órgãos ambientais e de saneamento locais." },
        { id: "22.05", crit: 'N', text: "Fixador radiográfico acondicionado em recipiente rígido identificado e encaminhado para disposição final adequada. Base legal: RDC 1.002/2025, Art. 124.", aplicaSe: "Serviços que usam filme radiográfico", aplicaSeTipos: ["raio-x"] },
        { id: "22.06", crit: 'N', text: "Películas de RX e invólucros tratados como resíduo do grupo B, em recipiente rígido, estanque, identificado e resistente a ruptura e vazamento. Base legal: RDC 1.002/2025, Art. 125.", aplicaSe: "Serviços que usam filme radiográfico", aplicaSeTipos: ["raio-x"], orientacao: "O invólucro pode conter lâmina de chumbo e a película contém prata." },
        { id: "22.07", crit: 'N', text: "Resíduos com mercúrio em recipiente rígido identificado, sob selo d'água; cápsulas de amálgama em recipiente identificado; ambos encaminhados conforme o órgão ambiental. Base legal: RDC 1.002/2025, Art. 126.", aplicaSe: "Serviços que usam amálgama/mercúrio" },
        { id: "22.08", crit: 'N', text: "Explantes limpos e esterilizados antes do descarte; explantes desmontáveis acondicionados de forma a impedir a remontagem. Base legal: RDC 1.002/2025, Art. 127.", aplicaSe: "Serviços que realizam explantes" },
        { id: "22.09", crit: 'I', text: "Ausência de reaproveitamento de tubetes anestésicos vazios, seringas plásticas, agulhas e produtos de reprocessamento proibido. Base legal: RDC 1.002/2025, Art. 128, parágrafo único." },
        { id: "22.10", crit: 'N', text: "Resíduos sólidos encaminhados para disposição final ambientalmente adequada e resíduos líquidos lançados conforme as diretrizes dos órgãos competentes. Base legal: RDC 1.002/2025, Art. 128; Art. 129." },
      ]
    },
    {
      id: 'rdc1002-s23',
      titulo: "23. GERENCIAMENTO DE TECNOLOGIAS",
      itens: [
        { id: "23.01", crit: 'N', text: "Plano de Gerenciamento de Tecnologias (PGT) elaborado e implantado pelo RT, conforme a RDC Anvisa nº 509/2021, e atualizado a cada nova tecnologia adquirida. Base legal: RDC 1.002/2025, Art. 131; Art. 132; Art. 113, VIII.", orientacao: "Recomenda-se inventário com identificação de cada equipamento, nota fiscal, local de instalação, manual, cronogramas e registros de manutenção e calibração, até a desativação." },
        { id: "23.02", crit: 'N', text: "Equipamentos operados dentro das condições estabelecidas pelo fabricante e pelas normas, com as qualificações, ensaios e testes previstos. Base legal: RDC 1.002/2025, Art. 130." },
        { id: "23.03", crit: 'N', text: "Registro de assistência técnica, manutenção, calibração e ajuste, com identificação do serviço e do equipamento, descrição do serviço e assinatura do executor. Base legal: RDC 1.002/2025, Art. 134, caput e §1º." },
        { id: "23.04", crit: 'N', text: "Manutenção e assistência técnica na frequência indicada pelo fabricante. Base legal: RDC 1.002/2025, Art. 134, §2º.", orientacao: "Manutenção preventiva e calibração são planejadas e periódicas; a corretiva ocorre após falha." },
        { id: "23.05", crit: 'N', text: "Atividades de gerenciamento terceirizadas com contrato formal. Base legal: RDC 1.002/2025, Art. 133.", aplicaSe: "Serviços que terceirizam manutenção/calibração" },
      ]
    },
    {
      id: 'rdc1002-s24',
      titulo: "24. RADIAÇÃO IONIZANTE E TECNOLOGIAS DE IMAGEM",
      itens: [
        { id: "24.01", crit: 'I', text: "Equipamento emissor de radiação ionizante cadastrado na autoridade sanitária local, com suas especificações técnicas. Base legal: RDC 1.002/2025, Art. 139.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"] },
        { id: "24.02", crit: 'N', text: "Comunicação à autoridade sanitária de aquisição, comercialização, transferência, troca de fontes, destinação e desativação de equipamentos emissores de radiação. Base legal: RDC 1.002/2025, Art. 139, parágrafo único; Art. 140.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"], orientacao: "Comercialização ou transferência exigem comunicação prévia. As demais movimentações são informadas na renovação da licença." },
        { id: "24.03", crit: 'I', text: "Levantamento radiométrico vigente, atualizado a cada 4 anos ou quando houver modificação da área ou do equipamento. Base legal: RDC 1.002/2025, Art. 141, caput.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"], orientacao: "Mudança de posição do equipamento, direção do feixe, carga de trabalho ou ocupação de salas vizinhas pode exigir novo levantamento antes dos 4 anos." },
        { id: "24.04", crit: 'N', text: "Relatórios de aceitação da instalação e laudos de levantamento radiométrico dos equipamentos e do ambiente, renovados em caso de mudança de instalação. Base legal: RDC 1.002/2025, Art. 141, §1º e §2º.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"] },
        { id: "24.05", crit: 'N', text: "Projeto de blindagem e PBA aprovados pela autoridade sanitária local. Base legal: RDC 1.002/2025, Art. 148; Art. 16.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"], orientacao: "Ficam dispensados da aprovação do projeto de blindagem o consultório individual Classe I ou II e o CCO que tenham apenas equipamento intraoral. A dispensa não alcança panorâmicos e tomógrafos." },
        { id: "24.06", crit: 'N', text: "Medidas de proteção radiológica previstas na RDC Anvisa nº 611/2022 e nas IN nº 94 e 95/2021 cumpridas. Base legal: RDC 1.002/2025, Art. 138; Art. 142.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"] },
        { id: "24.07", crit: 'I', text: "Programa de Proteção Radiológica (PPR) implantado. Base legal: RDC 1.002/2025, Art. 146.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"] },
        { id: "24.08", crit: 'N', text: "Supervisor de proteção radiológica legalmente habilitado e substituto(s) formalmente designados pelo Responsável Legal. Base legal: RDC 1.002/2025, Art. 147.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"], orientacao: "O supervisor tem autoridade para interromper atividades que considerar inseguras." },
        { id: "24.09", crit: 'I', text: "Vestimenta plumbífera íntegra para cada equipamento intraoral, protegendo tronco, tireoide e gônadas, com equivalência mínima de 0,25 mm de chumbo. Base legal: RDC 1.002/2025, Art. 144.", aplicaSe: "Serviços com raios X intraoral (fixo ou portátil)", aplicaSeTipos: ["raio-x"], orientacao: "Armazenar sem dobras. Em exames extraorais, o uso de proteção segue o protocolo do serviço." },
        { id: "24.10", crit: 'I', text: "Operador a no mínimo 2,0 m do cabeçote e do paciente, ou disparador fora da sala, ou posicionamento em área livre indicado no levantamento radiométrico. Base legal: RDC 1.002/2025, Art. 15, caput e §1º.", aplicaSe: "Consultório com raios X intraoral fixo", aplicaSeTipos: ["raio-x"] },
        { id: "24.11", crit: 'N', text: "Contato audiovisual do operador com o paciente durante o disparo. Base legal: RDC 1.002/2025, Art. 15, §2º.", aplicaSe: "Consultório com raios X intraoral fixo", aplicaSeTipos: ["raio-x"] },
        { id: "24.12", crit: 'N', text: "Sistema de suporte do cabeçote estável durante a exposição. Base legal: RDC 1.002/2025, Art. 15, §3º.", aplicaSe: "Consultório com raios X intraoral fixo", aplicaSeTipos: ["raio-x"] },
        { id: "24.13", crit: 'N', text: "No máximo um equipamento fixo emissor de radiação ionizante por consultório individual. Base legal: RDC 1.002/2025, Art. 15, §4º.", aplicaSe: "Consultório com raios X intraoral fixo", aplicaSeTipos: ["raio-x"] },
        { id: "24.14", crit: 'I', text: "Ausência de uso de equipamento emissor de radiação ionizante em ambientes com mais de um equipo ou em boxes de consultório coletivo. Base legal: RDC 1.002/2025, Art. 15, §5º; Art. 145.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"] },
        { id: "24.15", crit: 'I', text: "Equipamento portátil de radiografia intraoral usado com levantamento radiométrico que comprove a segurança do operador e do paciente, ou com suporte específico (tripé ou parede) e cabo disparador de no mínimo 2 m. Base legal: RDC 1.002/2025, Art. 143.", aplicaSe: "Serviços com raios X intraoral portátil", aplicaSeTipos: ["raio-x"], orientacao: "O cabo disparador só é dispensável quando o fabricante apresenta certificação técnica da segurança do operador sem ele. Seguir sempre a configuração prevista nas instruções do fabricante." },
        { id: "24.16", crit: 'N', text: "Sala de exames e sala de laudos, esta dispensada quando os laudos forem emitidos a distância mediante contrato com profissional habilitado ou empresa licenciada. Base legal: RDC 1.002/2025, Art. 149, I, II e §1º.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"] },
        { id: "24.17", crit: 'N', text: "Câmara escura e local para armazenamento de filmes. Base legal: RDC 1.002/2025, Art. 149, III, IV, §1º e §2º.", aplicaSe: "Serviços que usam filme radiográfico", aplicaSeTipos: ["raio-x"], orientacao: "Dispensados para serviços que usam exclusivamente sistema digital e não utilizam filme." },
        { id: "24.18", crit: 'N', text: "Empresa de laudos a distância licenciada, com documentos que garantam a qualidade da imagem, e laudos com nome do paciente, solicitante, local e data, inscrição no CRO da empresa e assinatura do laudador em papel timbrado. Base legal: RDC 1.002/2025, Art. 150.", aplicaSe: "Serviços com laudo a distância", aplicaSeTipos: ["raio-x"] },
        { id: "24.19", crit: 'N', text: "Ambientes delimitados e classificados em áreas livres e controladas, com salas de exame e sala de comando classificadas como áreas controladas. Base legal: RDC 1.002/2025, Art. 151.", aplicaSe: "Serviços com equipamento de raios X", aplicaSeTipos: ["raio-x"] },
        { id: "24.20", crit: 'N', text: "Desativação do serviço notificada à autoridade sanitária, com destino dos equipamentos e guarda dos históricos ocupacionais. Base legal: RDC 1.002/2025, Art. 152.", aplicaSe: "Serviços com raios X em desativação", aplicaSeTipos: ["raio-x"] },
        { id: "24.21", crit: 'N', text: "Novos equipamentos emissores sem norma específica instalados com dimensões e afastamentos conforme a RDC Anvisa nº 50/2002. Base legal: RDC 1.002/2025, Art. 153.", aplicaSe: "Serviços com novas tecnologias emissoras", aplicaSeTipos: ["raio-x"] },
        { id: "24.22", crit: 'N', text: "Tecnologias e equipamentos de estudo, diagnóstico e planejamento digital regularizados na Anvisa e usados conforme sua finalidade e as instruções do fabricante. Base legal: RDC 1.002/2025, Art. 154.", aplicaSe: "Serviços com tecnologias digitais" },
        { id: "24.23", crit: 'N', text: "Softwares de planejamento cirúrgico, planejamento ortodôntico e simulação de tratamentos em conformidade com a RDC Anvisa nº 657/2022. Base legal: RDC 1.002/2025, Art. 155.", aplicaSe: "Serviços com softwares de planejamento" },
        { id: "24.24", crit: 'N', text: "Novas tecnologias incorporadas com base em relatórios ou testes do fabricante/distribuidor sobre ambiente, estrutura, dimensão e exposição seguras. Base legal: RDC 1.002/2025, Art. 156.", aplicaSe: "Serviços com novas tecnologias" },
      ]
    },
    {
      id: 'rdc1002-s25',
      titulo: "25. LABORATÓRIO DE PRÓTESE DENTÁRIA (LPD)",
      itens: [
        { id: "25.01", crit: 'N', text: "Acesso independente do serviço odontológico ao qual o laboratório está vinculado. Base legal: RDC 1.002/2025, Art. 157, parágrafo único.", aplicaSe: "LPD vinculado que atende terceiros", aplicaSeTipos: ["lpd-vinculado"] },
        { id: "25.02", crit: 'I', text: "Responsável técnico (cirurgião-dentista ou técnico em prótese dentária inscrito no CRO) presente durante todo o funcionamento. Base legal: RDC 1.002/2025, Art. 158.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"], orientacao: "O LPD é dispensado de licença sanitária e de análise de PBA, mas está sujeito à inspeção e às exigências do Capítulo VI (art. 10)." },
        { id: "25.03", crit: 'N', text: "Protocolos e rotinas da SDBPF do serviço odontológico seguidos pelo laboratório. Base legal: RDC 1.002/2025, Art. 159.", aplicaSe: "LPD vinculado", aplicaSeTipos: ["lpd-vinculado"] },
        { id: "25.04", crit: 'N', text: "Equipe auxiliar (TPD ou APD) inscrita no CRO. Base legal: RDC 1.002/2025, Art. 160.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.05", crit: 'N', text: "Equipe auxiliar treinada em boas práticas, com registro formal dos treinamentos. Base legal: RDC 1.002/2025, Art. 161.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.06", crit: 'N', text: "Área mínima de 10 m², incluindo instalações sanitárias e recepção. Base legal: RDC 1.002/2025, Art. 162; Art. 165.", aplicaSe: "LPD independente", aplicaSeTipos: ["lpd-independente"], orientacao: "A metragem pode ser reduzida quando o trabalho for exclusivamente digital (escaneamento e computador)." },
        { id: "25.07", crit: 'N', text: "Área de trabalho com largura mínima de 1,50 m, incluindo 0,60 m de bancada, e espaço mínimo de 1,0 m entre bancadas. Base legal: RDC 1.002/2025, Art. 163.", aplicaSe: "LPD vinculado", aplicaSeTipos: ["lpd-vinculado"] },
        { id: "25.08", crit: 'N', text: "Área de trabalho separada do serviço odontológico por parede ou divisória até o teto e porta que impeça a comunicação direta. Base legal: RDC 1.002/2025, Art. 163, §1º.", aplicaSe: "LPD vinculado", aplicaSeTipos: ["lpd-vinculado"] },
        { id: "25.09", crit: 'N', text: "Área de trabalho fora de corredores de acesso exclusivo a outras dependências. Base legal: RDC 1.002/2025, Art. 163, §2º.", aplicaSe: "LPD vinculado", aplicaSeTipos: ["lpd-vinculado"] },
        { id: "25.10", crit: 'R', text: "Área física suficiente para os equipamentos e com condições ergonômicas de trabalho. Base legal: RDC 1.002/2025, Art. 164.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.11", crit: 'N', text: "Iluminação, renovação de ar, pé-direito e instalações hidráulicas conforme a RDC Anvisa nº 50/2002. Base legal: RDC 1.002/2025, Art. 166.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.12", crit: 'N', text: "Piso, paredes, teto e bancadas com acabamento impermeável, de fácil limpeza, resistente à limpeza e desinfecção e sem rachaduras, trincas, infiltrações ou mofo. Base legal: RDC 1.002/2025, Art. 167.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"], orientacao: "Recomenda-se cor clara." },
        { id: "25.13", crit: 'N', text: "Lavatório exclusivo para higiene das mãos na área de trabalho, com água corrente, sabonete líquido em dispensador, papel toalha descartável e lixeira com tampa e pedal. Base legal: RDC 1.002/2025, Art. 168.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.14", crit: 'N', text: "Bancada de trabalho. Base legal: RDC 1.002/2025, Art. 169, I.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.15", crit: 'N', text: "Pia exclusiva para trabalhos com caixa de decantação para resíduos de gesso. Base legal: RDC 1.002/2025, Art. 169, II.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"], orientacao: "Dispensável em laboratório com fluxo totalmente digital, sem uso de gesso (Norma Comentada)." },
        { id: "25.16", crit: 'N', text: "Locais exclusivos para arquivo de requisições, guarda de instrumental e produtos, material de limpeza (DML) e EPI. Base legal: RDC 1.002/2025, Art. 169, III a VI.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.17", crit: 'N', text: "Copa exclusiva quando houver consumo ou preparo de alimentos, sem uso de equipamentos de prótese para preparar ou aquecer alimentos. Base legal: RDC 1.002/2025, Art. 169, VII e parágrafo único.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.18", crit: 'N', text: "Instalação sanitária para a equipe com lavatório, sabonete líquido, papel toalha, vaso com tampa, ralo com tampa rotativa e lixeira com tampa, pedal e saco plástico. Base legal: RDC 1.002/2025, Art. 170.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"], orientacao: "A instalação sanitária pode estar fora da área física do laboratório." },
        { id: "25.19", crit: 'N', text: "Ausência de equipamentos de atendimento a pacientes, como cadeira odontológica e cuspideira. Base legal: RDC 1.002/2025, Art. 171.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.20", crit: 'N', text: "Equipamentos de gases combustíveis afastados de fontes de calor e tubulações conforme as normas ABNT. Base legal: RDC 1.002/2025, Art. 172.", aplicaSe: "LPD com gases combustíveis", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.21", crit: 'N', text: "Sistema de exaustão de gases. Base legal: RDC 1.002/2025, Art. 173.", aplicaSe: "LPD que realiza fundição", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.22", crit: 'R', text: "Compressor instalado preferencialmente fora da área de trabalho e com proteção acústica quando interno. Base legal: RDC 1.002/2025, Art. 174.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.23", crit: 'N', text: "Protocolo de recepção que comprove a limpeza e desinfecção das moldagens e modelos pelo serviço odontológico de origem. Base legal: RDC 1.002/2025, Art. 175.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"], orientacao: "Referência: manual do CFO de biossegurança e desinfecção de materiais de moldagem e moldes." },
        { id: "25.24", crit: 'N', text: "Área de limpeza e desinfecção de moldagens, modelos e peças protéticas antes do envio, com pia, bancada, vaporizador e recipientes fechados resistentes aos desinfetantes. Base legal: RDC 1.002/2025, Art. 176.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.25", crit: 'N', text: "Registro de todos os serviços executados com cirurgião-dentista requisitante, paciente, descrição do serviço, materiais utilizados e datas de entrada e saída. Base legal: RDC 1.002/2025, Art. 177.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.26", crit: 'N', text: "EPI compatíveis com os processos de trabalho disponibilizados a toda a equipe, com registro de entrega. Base legal: RDC 1.002/2025, Art. 178.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.27", crit: 'N', text: "Materiais regularizados na Anvisa, quando aplicável, armazenados no estabelecimento conforme o fabricante e sob responsabilidade do RT. Base legal: RDC 1.002/2025, Art. 179; Art. 180.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
        { id: "25.28", crit: 'N', text: "Materiais fracionados rotulados com lote, data de fabricação, validade, fabricante, data do fracionamento e responsável. Base legal: RDC 1.002/2025, Art. 181.", aplicaSe: "LPD", aplicaSeTipos: ["lpd-vinculado","lpd-independente"] },
      ]
    },
  ]
};
