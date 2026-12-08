// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Transcrito do "Roteiro de Inspeção em Sistema de Abastecimento de Água -
// SAA e Soluções Alternativa Coletiva - SAC, Captação Subterrânea". O
// documento original só traz colunas SIM/NÃO/N.A., sem grau de criticidade —
// a classificação I/N/R abaixo segue o risco de cada exigência (segurança do
// trabalhador, potabilidade e proteção sanitária da captação viram 'I';
// documentação e organização administrativa viram 'N'). A numeração original
// do PDF tem itens duplicados (26 e 27 aparecem duas vezes) e números
// pulados (30, 34, 47, 48) — os itens abaixo foram renumerados de forma
// sequencial e sem lacunas, mantendo o texto e a base normativa de cada um.
export const saaSubterraneoChecklist: ChecklistData = {
  titulo: 'Roteiro de Inspeção de SAA Subterrâneo',
  subtitulo: 'Sistema de Abastecimento de Água (SAA) e Solução Alternativa Coletiva (SAC) — captação subterrânea',
  categoria: 'SAÚDE',
  lei: 'Portaria de Consolidação GM/MS nº 5/2017 (alterada pela Portaria GM/MS nº 888/2021), Decreto Estadual nº 5.711/2002 e normas ABNT/NR aplicáveis',
  especialidade: 'SISTEMA DE ABASTECIMENTO DE ÁGUA — CAPTAÇÃO SUBTERRÂNEA',
  secoes: [
    {
      id: 'saa-documentos',
      titulo: '1. DOCUMENTOS',
      itens: [
        { id: '1', crit: 'I', text: 'Apresentar a Licença Ambiental ou a comprovação de dispensa de licença.' },
        { id: '2', crit: 'I', text: 'Apresentar a outorga dos pontos de captação.' },
        { id: '3', crit: 'N', text: 'Apresentar o plano de contingência para a captação.' },
        { id: '4', crit: 'I', text: 'Realizar as análises de controle mensal da água. Base legal: Anexo XX da Portaria de Consolidação GM/MS nº 5/2017, alterada pela Portaria GM/MS nº 888/2021, art. 14, inciso XI.' },
        { id: '5', crit: 'I', text: 'Realizar as análises de controle semestral da água. Base legal: Anexo XX da Portaria de Consolidação GM/MS nº 5/2017, alterada pela Portaria GM/MS nº 888/2021, art. 14, inciso XI.' },
        { id: '6', crit: 'N', text: 'Apresentar comprovante de treinamentos e capacitações dos profissionais que atuam na produção, distribuição, armazenamento e controle da qualidade da água para consumo humano. Base legal: Portaria GM/MS nº 888/2021, art. 14, inciso VI.' },
        { id: '7', crit: 'N', text: 'Apresentar o Plano de Amostragem atualizado e avaliado pela vigilância sanitária/ambiental do município. Base legal: Portaria GM/MS nº 888/2021, art. 14, inciso IV, e art. 44.' },
        { id: '8', crit: 'I', text: 'Apresentar a Anotação de Responsabilidade Técnica (ART). Base legal: Portaria GM/MS nº 888/2021, art. 23.' },
        { id: '9', crit: 'I', text: 'Comprovar que os materiais utilizados na produção, no armazenamento e na distribuição não alteram a qualidade da água nem oferecem risco à saúde. Base legal: Portaria GM/MS nº 888/2021, art. 14, incisos VII e IX.' },
        { id: '10', crit: 'I', text: 'Apresentar o Laudo de Atendimento dos Requisitos de Saúde (LARS) e a Comprovação de Baixo Risco à Saúde (CBRS). Base legal: Portaria GM/MS nº 888/2021, art. 14, incisos VIII e IX.' },
        { id: '11', crit: 'I', text: 'Apresentar o Programa de Controle Médico de Saúde Ocupacional (PCMSO). Base legal: NR-7.' },
        { id: '12', crit: 'N', text: 'Apresentar o Programa de Prevenção de Riscos Ocupacionais (PPRO).' },
        { id: '13', crit: 'I', text: 'Apresentar o Programa de Prevenção de Riscos Ambientais (PPRA). Base legal: NR-9.' },
      ]
    },
    {
      id: 'saa-captacao',
      titulo: '2. CAPTAÇÃO',
      itens: [
        { id: '14', crit: 'I', text: 'Manter a área dos sistemas de poços com proteção sanitária e condições de segurança. Base legal: NBR 12212/1992, item 5.2.' },
        { id: '15', crit: 'I', text: 'Manter o poço com selo sanitário. Base legal: Portaria GM/MS nº 888/2021, art. 14-II; NBR 12212/1992, item 6.10; NBR 12244/1992, item 6.2.3.' },
        { id: '16', crit: 'I', text: 'Manter a laje de proteção do poço envolvendo o tubo de revestimento, com declividade do centro para a borda, espessura mínima de 15 cm e área não inferior a 1,0 m². Base legal: NBR 12244/1992, item 6.2.4.' },
        { id: '17', crit: 'I', text: 'Manter, na área de captação, placas de identificação e mecanismos de segurança que impeçam o acesso de pessoas não autorizadas e de animais. Base legal: Portaria GM/MS nº 888/2021, art. 14-II; NR-10; NBR 12212/1992, item 5.2.' },
        { id: '18', crit: 'N', text: 'Eliminar fontes de poluição que pressionem a microbacia do manancial. Base legal: NBR 12212/1992, item 5.2.' },
        { id: '19', crit: 'I', text: 'Manter os equipamentos de bombeamento em local livre de enchentes. Base legal: NBR 12214/1992, item 5.3.' },
        { id: '20', crit: 'I', text: 'Manter os equipamentos de bombeamento protegidos. Base legal: NR-12.' },
        { id: '21', crit: 'N', text: 'Dispor de equipamento de bombeamento reserva. Base legal: NBR 12214/1992, item 5.3.2.' },
        { id: '22', crit: 'N', text: 'Manter o local de captação de fácil acesso e uso permanente. Base legal: NBR 12214/1992, item 5.3.' },
        { id: '23', crit: 'I', text: 'Manter dispositivos de proteção que previnam ou neutralizem o risco de acidente de trabalho junto à captação. Base legal: NBR 12214/1992, item 5.13; NR-10; NR-12.' },
        { id: '24', crit: 'N', text: 'Manter as estruturas e os equipamentos da captação em condições de conservação satisfatórias. Base legal: NBR 12214/1992, itens 5.12 e 5.13.' },
      ]
    },
    {
      id: 'saa-tratamento',
      titulo: '3. TRATAMENTO',
      itens: [
        { id: '25', crit: 'N', text: 'Identificar a casa de química e as bombas dosadoras de acordo com o produto utilizado. Base legal: NBR 12216, item 5.15.10; NR-1; NR-26.' },
        { id: '26', crit: 'I', text: 'Identificar e proteger os painéis elétricos. Base legal: NR-10; NR-26.' },
        { id: '27', crit: 'I', text: 'Manter, na casa de química, dispositivos de segurança que garantam o acesso somente a pessoas autorizadas.' },
        { id: '28', crit: 'I', text: 'Identificar e armazenar em local adequado os produtos químicos utilizados no processo de tratamento. Base legal: NBR 12216, item 5.19.' },
        { id: '29', crit: 'I', text: 'Dispor, na sala de dosagem, de dispositivo de detecção de vazamento, quando o tratamento for feito com cloro gás. Base legal: NBR 12216, item 5.19.' },
        { id: '30', crit: 'I', text: 'Dispor, na sala de dosagem, de sistema de exaustão forçada, quando o tratamento for feito com cloro gás. Base legal: NBR 12216, item 5.19.6.' },
        { id: '31', crit: 'I', text: 'Dispor de kit de emergência para conter vazamentos, quando o tratamento for feito com cloro gás. Base legal: NBR 13295 (ABNT).' },
        { id: '32', crit: 'I', text: 'Dispor de EPI destinado a conter vazamentos, quando o tratamento for feito com cloro gás. Base legal: NR-6.' },
        { id: '33', crit: 'N', text: 'Manter as estruturas e os equipamentos da ETA/UTA, de forma geral, em condições satisfatórias.' },
      ]
    },
    {
      id: 'saa-laboratorio',
      titulo: '4. LABORATÓRIO',
      itens: [
        { id: '34', crit: 'N', text: 'Manter as instalações do laboratório adequadas às atividades realizadas. Base legal: RDC nº 512/2021, art. 29.' },
        { id: '35', crit: 'N', text: 'Manter a área do laboratório conforme a NBR 12216/1992, item 5.20 — mínimo de 8 m² para estações com capacidade inferior a 10.000 m³/dia dispensadas de ensaios bacteriológicos, 12 m² quando obrigadas a análises bacteriológicas, e 16 m² para estações com capacidade igual ou superior a 10.000 m³/dia.' },
        { id: '36', crit: 'N', text: 'Manter a iluminação e a ventilação do laboratório conforme a NBR 12216/1992, item 5.20.4 — aberturas naturais com área mínima de 25% do piso e proteção contra sol e chuva, ou iluminação artificial com no mínimo 250 lux para trabalhos correntes e 500 lux para análises, com espectro semelhante ao da luz solar.' },
        { id: '37', crit: 'N', text: 'Manter as bancadas e os demais móveis do laboratório conforme a NBR 12216/1992, item 5.20.5 — altura de 0,90 m, profundidade mínima de 0,60 m, comprimento mínimo de 5,0 m ou 10,0 m conforme a capacidade da estação, espaço livre entre bancadas de ao menos 1,40 m e armários modulados sob as bancadas.' },
        { id: '38', crit: 'I', text: 'Manter separação física efetiva entre as áreas que realizam atividades incompatíveis. Base legal: RDC nº 512/2021, art. 29.' },
        { id: '39', crit: 'N', text: 'Identificar as áreas de acordo com sua função. Base legal: RDC nº 512/2021, art. 29.' },
        { id: '40', crit: 'I', text: 'Manter controle de acesso nas áreas restritas. Base legal: RDC nº 512/2021, art. 29.' },
        { id: '41', crit: 'I', text: 'Realizar o descarte, a descontaminação e a lavagem adequados de material. Base legal: RDC nº 512/2021, art. 29.' },
        { id: '42', crit: 'N', text: 'Manter condições para a realização de limpeza e, quando pertinente, de desinfecção das áreas. Base legal: RDC nº 512/2021, art. 29.' },
        { id: '43', crit: 'N', text: 'Manter as instalações em bom estado de organização, conservação, higiene e limpeza. Base legal: RDC nº 512/2021, art. 31.' },
        { id: '44', crit: 'I', text: 'Manter os equipamentos usados nas análises de controle identificados, calibrados e etiquetados, de forma a permitir identificar prontamente a situação de calibração. Base legal: ISO/IEC 17025:2017, item 6.4.8; RDC nº 512/2021, art. 42.' },
        { id: '45', crit: 'N', text: 'Apresentar POP para todas as análises realizadas. Base legal: ISO/IEC 17025:2017, item 7.2.1.2.' },
        { id: '46', crit: 'I', text: 'Aplicar metodologia analítica para determinação dos parâmetros de acordo com a legislação vigente. Base legal: Portaria GM/MS nº 888/2021, art. 22.' },
        { id: '47', crit: 'N', text: 'Manter procedimentos adequados de especificação, aquisição, recebimento, armazenamento, guarda, controle de estoque, controle de validade, distribuição e descarte de reagentes, insumos e materiais de consumo, atendendo às normas de segurança à saúde humana, animal e ao meio ambiente. Base legal: RDC nº 512/2021, art. 36.' },
        { id: '48', crit: 'N', text: 'Rotular inequivocamente os frascos de reagentes e soluções, permitindo a correta identificação, utilização, armazenamento, controle do prazo de validade e descarte. Base legal: RDC nº 512/2021, art. 37.' },
      ]
    },
    {
      id: 'saa-reservacao',
      titulo: '5. RESERVAÇÃO',
      itens: [
        { id: '49', crit: 'I', text: 'Realizar a limpeza e a manutenção dos reservatórios no mínimo a cada seis meses. Base legal: Lei Estadual nº 13.331/2001; Decreto Estadual nº 5.711/2002, art. 188, VII.' },
        { id: '50', crit: 'N', text: 'Apresentar Instrução Normativa para Trabalho em Altura, com procedimentos de segurança e equipamentos disponíveis. Base legal: NR-35 (Ministério do Trabalho).' },
        { id: '51', crit: 'I', text: 'Manter os reservatórios protegidos e vedados. Base legal: Lei Estadual nº 13.331/2001; Decreto Estadual nº 5.711/2002, art. 183, IV, e art. 188, I.' },
        { id: '52', crit: 'I', text: 'Manter, nos reservatórios, dispositivo de segurança que restrinja o acesso de pessoas não autorizadas e de animais. Base legal: Lei Estadual nº 13.331/2001; Decreto Estadual nº 5.711/2002, art. 188, II.' },
      ]
    },
    {
      id: 'saa-condicoes-gerais',
      titulo: '6. CONDIÇÕES GERAIS DO ABASTECIMENTO',
      itens: [
        { id: '53', crit: 'N', text: 'Registrar e justificar a ocorrência de intermitência no abastecimento (desabastecimento superior a 6 horas) ou falta de água em horário de pico (11h–13h e/ou 17h–19h). Base legal: Portaria GM/MS nº 888/2021, art. 25.' },
      ]
    },
  ]
}
