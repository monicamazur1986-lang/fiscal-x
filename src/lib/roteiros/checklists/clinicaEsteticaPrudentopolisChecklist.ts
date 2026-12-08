// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Exclusivo de Prudentópolis (municipioId: 'prudentopolis' em roteiros/page.tsx)
// — transcrito do "Roteiro de Orientação e Adequação Sanitária: Clínicas de
// Estética — Procedimentos Invasivos" fornecido pela usuária. As 10 seções e
// 60 itens seguem a ordem e a redação já imperativa do documento original
// (coluna "O que providenciar/apresentar"), só reformatados pra incluir a
// base legal ao final de cada item, no mesmo padrão dos demais roteiros.
export const clinicaEsteticaPrudentopolisChecklist: ChecklistData = {
  titulo: 'Guia de Inspeção para Clínica de Estética',
  subtitulo: 'Procedimentos invasivos — versão em linguagem simples, o que apresentar, providenciar ou manter',
  categoria: 'SAÚDE',
  lei: 'RDC nº 63/2011 (ANVISA) e Decreto Estadual nº 5.711/2002',
  especialidade: 'CLÍNICA DE ESTÉTICA',
  secoes: [
    {
      id: 'ce-doc',
      titulo: '1. DOCUMENTOS',
      itens: [
        { id: '1', crit: 'I', text: 'Providenciar o Projeto Arquitetônico adequado à legislação sanitária, devidamente aprovado pela Vigilância Sanitária (VISA). Base legal: Art. 23, I e Art. 34 – RDC nº 63/2011 (Anvisa); Art. 456 – Decreto Estadual nº 5.711/2002.' },
        { id: '2', crit: 'I', text: 'Apresentar o PGR, o PCMSO, os ASOs dos funcionários e o comprovante de vacinação (hepatite B e tétano). Base legal: Art. 116 e 147 – Decreto Estadual nº 5.711/2002; Item 32.2.4.17 – NR 32; Art. 23, II e Art. 44 – RDC nº 63/2011; Nota Técnica nº 001/2018 – SESA.' },
        { id: '3', crit: 'N', text: 'Manter disponíveis os manuais técnicos dos equipamentos em português e o registro de manutenção preventiva e corretiva. Base legal: Art. 454 – Decreto Estadual nº 5.711/2002; Nota Técnica nº 001/2018 – SESA.' },
        { id: '4', crit: 'I', text: 'Apresentar a Certidão de Inclusão de Responsabilidade Técnica e o Certificado de inscrição no conselho de classe do(s) responsável(is) técnico(s). Base legal: Art. 2º, I – Decreto Federal nº 77.052/1976; Art. 14 e Art. 29, Parágrafo único – RDC nº 63/2011; Art. 414 e 422 – Decreto Estadual nº 5.711/2002; Nota Técnica nº 001/2018 – SESA.' },
        { id: '5', crit: 'N', text: 'Providenciar o Certificado de controle integrado de pragas atualizado, emitido por empresa legalmente habilitada. Base legal: Art. 320 – Decreto Estadual nº 5.711/2002; Art. 23, VIII e Art. 63, Parágrafo único – RDC nº 63/2011.' },
        { id: '6', crit: 'I', text: 'Providenciar a limpeza e desinfecção do reservatório de água, com certificado ou registro emitido por empresa legalmente habilitada. Base legal: Art. 188, VII – Decreto Estadual nº 5.711/2002; Art. 39, §1º – RDC nº 63/2011.' },
        { id: '7', crit: 'N', text: 'Apresentar o PMOC (Plano de Manutenção, Operação e Controle) do sistema de climatização, se acima de 60.000 BTU/H, ou o registro de manutenção e limpeza do equipamento, se abaixo desse valor. Base legal: Lei Federal nº 13.589/2018; Art. 5º e Art. 6º, alínea "a" – Portaria nº 3.523/1998.' },
        { id: '8', crit: 'I', text: 'Apresentar o certificado e/ou contrato de coleta, transporte e destinação dos resíduos de serviços de saúde. Base legal: Art. 6º, XI – RDC nº 222/2018; Art. 23, V – RDC nº 63/2011.' },
        { id: '9', crit: 'N', text: 'Elaborar e manter atualizadas as normas, procedimentos e rotinas técnicas escritas (POPs) de todos os processos de trabalho — procedimentos realizados, higienização das mãos e limpeza/desinfecção de superfícies. Base legal: Art. 454 – Decreto Estadual nº 5.711/2002; Nota Técnica nº 001/2018 – SESA.' },
        { id: '10', crit: 'N', text: 'Estabelecer procedimento para registro e notificação de eventos adversos e queixas técnicas associadas a produtos e serviços. Base legal: Art. 23, XIV e XVI – RDC nº 63/2011.' },
        { id: '11', crit: 'R', text: 'Apresentar o contrato de prestação de serviços das atividades terceirizadas. Base legal: Art. 11 e Art. 23, V – RDC nº 63/2011.' },
        { id: '12', crit: 'N', text: 'Comprovar a capacitação dos profissionais, com registro de data, horário, carga horária, conteúdo ministrado, e nome e formação do instrutor e dos trabalhadores envolvidos. Base legal: Art. 454 – Decreto Estadual nº 5.711/2002; Art. 32, Parágrafo único – RDC nº 63/2011; Nota Técnica nº 001/2018 – SESA.' },
        { id: '13', crit: 'I', text: 'Elaborar protocolo de encaminhamento a serviço de maior complexidade em caso de intercorrências. Base legal: Art. 448 e 545 – Decreto Estadual nº 5.711/2002 c/c Nota Técnica nº 001/2018 – SESA.' },
        { id: '14', crit: 'N', text: 'Elaborar protocolo de encaminhamento em caso de acidente de trabalho. Base legal: Art. 448 e 545 – Decreto Estadual nº 5.711/2002 c/c Nota Técnica nº 001/2018 – SESA.' },
      ]
    },
    {
      id: 'ce-trab',
      titulo: '2. CONDIÇÕES DE TRABALHO',
      itens: [
        { id: '15', crit: 'R', text: 'Disponibilizar aos trabalhadores água potável e fresca, por meio de bebedouro de jato inclinado ou dispositivo equivalente. Base legal: Art. 136 – Decreto Estadual nº 5.711/2002.' },
        { id: '16', crit: 'R', text: 'Caso sejam realizadas refeições nas dependências, destinar local específico, com iluminação e ventilação suficientes. Base legal: Art. 137 – Decreto Estadual nº 5.711/2002.' },
        { id: '17', crit: 'R', text: 'Disponibilizar vestiário com armários individuais, separados por sexo. Base legal: Art. 139 – Decreto Estadual nº 5.711/2002.' },
        { id: '18', crit: 'I', text: 'Comprovar a entrega de EPI adequado ao risco e compatível com as atividades desenvolvidas pelos trabalhadores. Base legal: Art. 122 – Decreto Estadual nº 5.711/2002; Art. 47 – RDC nº 63/2011; Item 6.3 e 6.6.1 – NR-06.' },
        { id: '19', crit: 'N', text: 'Instalar guarda-corpo em escadas e rampas. Base legal: Art. 115, II e Art. 133, II – Decreto Estadual nº 5.711/2002; NR 8; Art. 173 – CLT.' },
      ]
    },
    {
      id: 'ce-infra',
      titulo: '3. INFRAESTRUTURA',
      itens: [
        { id: '20', crit: 'N', text: 'Manter a estrutura física conforme o projeto aprovado pela VISA. Base legal: Art. 294 – Decreto Estadual nº 5.711/2002.' },
        { id: '21', crit: 'N', text: 'Adequar a infraestrutura — recursos humanos, equipamentos e materiais — à demanda e à modalidade de assistência prestada. Base legal: Art. 17 – RDC nº 63/2011.' },
        { id: '22', crit: 'N', text: 'Garantir que piso, paredes, teto e mobiliários tenham superfícies íntegras, lisas, laváveis e impermeáveis. Base legal: Art. 36 e 42 – RDC nº 63/2011; RDC nº 50/2002.' },
        { id: '23', crit: 'N', text: 'Garantir iluminação e ventilação compatíveis com as atividades desenvolvidas nos ambientes. Base legal: Art. 38 – RDC nº 63/2011.' },
        { id: '24', crit: 'N', text: 'Utilizar colchonetes, colchões e demais estofados revestidos de material lavável e impermeável, sem furos, rasgos, sulcos ou reentrâncias. Base legal: Art. 56 – RDC nº 63/2011.' },
        { id: '25', crit: 'R', text: 'Manter portas com abertura fácil e corredores/passagens internas livres. Base legal: Art. 132 – Decreto Estadual nº 5.711/2002.' },
        { id: '26', crit: 'N', text: 'Disponibilizar instalações sanitárias independentes para ambos os sexos, com acesso independente e paredes/pisos impermeáveis e laváveis. Base legal: Art. 286 – Decreto Estadual nº 5.711/2002.' },
        { id: '27', crit: 'I', text: 'Disponibilizar lavatório/pia exclusiva para higienização das mãos dos profissionais nas áreas onde o paciente é examinado, manipulado ou medicado, com acionamento automático. Base legal: Decreto Federal nº 77.052/1976, Art. 2º, II e IV; Item B.4 – RDC nº 50/2002; NR 32, Item 32.2.4.3.' },
        { id: '28', crit: 'N', text: 'Abastecer os lavatórios/pias com dispensadores de sabonete líquido, papel toalha e lixeira com tampa acionada sem uso das mãos. Base legal: Decreto Federal nº 77.052/1976, Art. 2º, II e IV; Art. 326 e 327 – Decreto Estadual nº 5.711/2002; Item B.4 – RDC nº 50/2002; NR 32, Item 32.2.4.3.' },
        { id: '29', crit: 'I', text: 'Disponibilizar dispensadores abastecidos com solução alcoólica a 70% para profissionais, pacientes e acompanhantes. Base legal: Art. 59 – RDC nº 63/2011; RDC nº 42/2010.' },
        { id: '30', crit: 'N', text: 'Garantir iluminação e ventilação adequadas nas construções, por aberturas naturais ou sistemas artificiais — banheiros e cozinhas precisam de ventilação com tomada de ar externa. Base legal: Art. 282 – Decreto Estadual nº 5.711/2002.' },
      ]
    },
    {
      id: 'ce-apoio',
      titulo: '4. AMBIENTES DE APOIO',
      itens: [
        { id: '31', crit: 'R', text: 'Manter sala de espera com registro de pacientes/agendamento. Base legal: Art. 447 – Decreto Estadual nº 5.711/2002 c/c RDC nº 50/2002.' },
        { id: '32', crit: 'N', text: 'Disponibilizar sanitário para pacientes. Base legal: Art. 447 – Decreto Estadual nº 5.711/2002 c/c RDC nº 50/2002.' },
        { id: '33', crit: 'N', text: 'Disponibilizar DML (Depósito de Material de Limpeza) com tanque. Base legal: Art. 447 – Decreto Estadual nº 5.711/2002 c/c RDC nº 50/2002.' },
        { id: '34', crit: 'N', text: 'Disponibilizar sala de utilidades/expurgo com pia para lavagem. Base legal: Art. 447 – Decreto Estadual nº 5.711/2002 c/c RDC nº 50/2002.' },
        { id: '35', crit: 'R', text: 'Disponibilizar depósito de materiais e equipamentos/almoxarifado. Base legal: Art. 447 – Decreto Estadual nº 5.711/2002 c/c RDC nº 50/2002.' },
      ]
    },
    {
      id: 'ce-esteril',
      titulo: '5. ESTERILIZAÇÃO',
      itens: [
        { id: '36', crit: 'I', text: 'Organizar o fluxo de processamento de materiais — recepção, limpeza, inspeção, preparo, esterilização, armazenamento e distribuição — com estrutura física adequada. Base legal: Art. 447 – Decreto Estadual nº 5.711/2002 c/c RDC nº 50/2002; RDC nº 15/2012.' },
        { id: '37', crit: 'N', text: 'Utilizar materiais de limpeza e saneantes registrados na Anvisa e adequados à finalidade; na limpeza manual, usar acessórios não abrasivos que não liberem partículas. Base legal: Art. 66 e 89 – RDC nº 15/2012.' },
        { id: '38', crit: 'I', text: 'Identificar as embalagens com rótulos ou etiquetas contendo nome do produto, número do lote, data de esterilização, data limite de uso e nome do responsável pelo processo. Base legal: Art. 83, 84 e 85 – RDC nº 15/2012.' },
        { id: '39', crit: 'N', text: 'Garantir que as embalagens utilizadas estejam regularizadas junto à Anvisa. Base legal: Art. 78 – RDC nº 15/2012.' },
        { id: '40', crit: 'N', text: 'Armazenar os produtos esterilizados em local livre de poeira e sujidade, sem incidência solar, com manipulação mínima. Base legal: Art. 101 – RDC nº 15/2012.' },
        { id: '41', crit: 'I', text: 'Manter registro de monitoramento do processo de esterilização — testes químicos a cada ciclo da autoclave, físicos e biológicos diários. Base legal: Art. 96, 97, 98 e § único, Art. 99 e 100 – RDC nº 15/2012.' },
        { id: '42', crit: 'N', text: 'Autoclavar a ampola teste utilizada no monitoramento biológico antes do descarte. Base legal: Art. 111 – RDC nº 15/2012.' },
      ]
    },
    {
      id: 'ce-residuos',
      titulo: '6. RESÍDUOS',
      itens: [
        { id: '43', crit: 'I', text: 'Implantar o PGRSS (Plano de Gerenciamento de Resíduos de Serviços de Saúde). Base legal: Capítulo II, Art. 5º e § 3º – RDC nº 222/2018; Art. 226, II – Decreto Estadual nº 5.711/2002.' },
        { id: '44', crit: 'N', text: 'Utilizar recipientes/lixeiras resistentes à punctura, ruptura e vazamento, com tampa e sistema de abertura sem contato com as mãos, resistentes a tombamento. Base legal: Capítulo I, Seção III, Art. 3º, III – RDC nº 222/2018.' },
        { id: '45', crit: 'N', text: 'Identificar os recipientes/lixeiras de acordo com o grupo de resíduo a que pertencem. Base legal: Capítulo III, Seção I, Art. 22, §1º, §2º e §3º – RDC nº 222/2018.' },
      ]
    },
    {
      id: 'ce-residuo-infectante',
      titulo: '7. RESÍDUO INFECTANTE',
      itens: [
        { id: '46', crit: 'N', text: 'Acondicionar em saco branco leitoso os resíduos do Grupo A que não precisam ser obrigatoriamente tratados e os que já passaram por tratamento. Base legal: Capítulo III, Seção I, Art. 15 – RDC nº 222/2018.' },
        { id: '47', crit: 'I', text: 'Acondicionar em saco vermelho os resíduos que precisam de tratamento antes do destino final. Base legal: Capítulo IV, Seção V, Art. 55 e Parágrafo único – RDC nº 222/2018.' },
        { id: '48', crit: 'I', text: 'Descartar perfurocortantes em recipientes específicos, com suporte para fixação, em altura que permita visualização, em local protegido de umidade e respingos. Base legal: Capítulo IV, Seção IX, Art. 86, 87, 88 e 89 – RDC nº 222/2018; RDC nº 306/2004.' },
      ]
    },
    {
      id: 'ce-residuo-quimico',
      titulo: '8. RESÍDUO QUÍMICO',
      itens: [
        { id: '49', crit: 'N', text: 'Acondicionar resíduos líquidos em recipientes compatíveis com o material armazenado, com tampa rosqueada e vedante. Base legal: Capítulo III, Seção I, Art. 18 – RDC nº 222/2018.' },
        { id: '50', crit: 'N', text: 'Acondicionar resíduos sólidos em recipientes de material rígido e resistente, compatíveis com as características do produto químico. Base legal: Capítulo III, Seção I, Art. 19 – RDC nº 222/2018.' },
      ]
    },
    {
      id: 'ce-armazenamento-residuos',
      titulo: '9. ARMAZENAMENTO DE RESÍDUOS',
      itens: [
        { id: '51', crit: 'N', text: 'Realizar o armazenamento temporário dos resíduos na sala de utilidades/expurgo. Base legal: Capítulo III, Seção II e III – RDC nº 222/2018.' },
        { id: '52', crit: 'N', text: 'Disponibilizar abrigo externo de resíduos com acesso facilitado à coleta, lavável e com dimensão compatível com o volume gerado. Base legal: Capítulo III, Seção II e III – RDC nº 222/2018.' },
        { id: '53', crit: 'R', text: 'Manter área específica para limpeza e desinfecção dos recipientes coletores (carrinhos) utilizados no manejo de resíduos. Base legal: Capítulo III, Seção II e III – RDC nº 222/2018.' },
      ]
    },
    {
      id: 'ce-controle-especial',
      titulo: '10. AMOSTRAS GRÁTIS E MEDICAMENTOS PSICOTRÓPICOS, ENTORPECENTES OU OUTROS SUJEITOS A CONTROLE ESPECIAL',
      itens: [
        { id: '54', crit: 'N', text: 'Verificar se comercializa ou utiliza medicamentos previstos no Anexo I da Portaria SVS/MS nº 344/1998; em caso positivo, atender às exigências específicas para esses medicamentos. Base legal: Portaria SVS/MS nº 344/1998.' },
        { id: '55', crit: 'N', text: 'Manter os livros de escrituração protocolados junto à Vigilância Sanitária (CVS/FMS). Base legal: Art. 63 – Portaria SVS/MS nº 344/1998.' },
        { id: '56', crit: 'I', text: 'Manter o local de armazenamento dos medicamentos do Anexo I com chave e permanentemente fechado. Base legal: Art. 67 – Portaria SVS/MS nº 344/1998.' },
        { id: '57', crit: 'N', text: 'Realizar o BSPO (Balanço de Substâncias Psicoativas e Outras de Controle Especial) trimestralmente. Base legal: Art. 68 – Portaria SVS/MS nº 344/1998; Art. 1º – Resolução Estadual SESA/PR nº 225/1999.' },
        { id: '58', crit: 'N', text: 'Apresentar o Certificado de Regularidade para Substâncias e Medicamentos Psicotrópicos, carimbado. Base legal: Art. 3º, Parágrafo 2º – Resolução Estadual SESA/PR nº 225/1999.' },
        { id: '59', crit: 'R', text: 'Designar o profissional prescritor como responsável pela conservação das amostras grátis, e verificar condições de conservação, integridade, armazenamento, validade e distribuição. Base legal: Art. 8º, § 2º – RDC/Anvisa nº 60/2009.' },
        { id: '60', crit: 'N', text: 'Garantir que os medicamentos manipulados constem no rótulo com os dados da clínica. Base legal: Item 5.10.3.1 – RDC nº 67/2007.' },
      ]
    },
  ]
}
