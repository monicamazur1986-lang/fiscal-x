// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Transcrito do "Roteiro de Inspeção Sanitária — Empresas especializadas em
// controle de vetores e pragas sinantrópicas" (modelo técnico anexado pela
// usuária, versão 1.0, baseado na RDC Anvisa nº 622/2022 e na Resolução SESA
// nº 1.153/2024). O original responde com quatro opções (S/N/P-parcialmente/
// N/A) e classifica cada item em quatro níveis (essencial/impeditivo,
// obrigatório condicionado, operacional/documental, não aplicável) — o motor
// de roteiros do sistema só tem três respostas (SIM/NÃO/ND) e três
// criticidades (I/N/R), mesmo padrão de todos os outros roteiros. "Parcialmente
// conforme" fica a critério do fiscal (SIM ou NÃO conforme o caso), e as
// quatro criticidades da fonte foram remapeadas em I/N/R pelo mesmo critério
// já usado nos demais roteiros (o que é condição de funcionamento/segurança
// vira I; a maior parte, que é dever jurídico mas não impeditivo, vira N; o
// que é boa prática sem exigência direta vira R).
export const dedetizadorasChecklist: ChecklistData = {
  titulo: 'Roteiro de Inspeção de Empresas de Controle de Vetores e Pragas (Dedetizadoras)',
  subtitulo: 'RDC Anvisa nº 622/2022 e Resolução SESA nº 1.153/2024',
  categoria: 'SAÚDE',
  lei: 'RDC Anvisa nº 622/2022',
  especialidade: 'CONTROLE DE VETORES E PRAGAS (DEDETIZADORAS)',
  secoes: [
    {
      id: 'ded-documentacao',
      titulo: '2. DOCUMENTAÇÃO, LICENCIAMENTO E CADASTRO',
      itens: [
        { id: '2.1', crit: 'N', text: 'A empresa está regularmente constituída e o CNPJ corresponde à razão social e ao endereço fiscal apresentados. Base legal: RDC 622/2022, arts. 3º e 4º; SESA 1.153/2024, art. 3º.' },
        { id: '2.2', crit: 'N', text: 'O CNAE 8122-2/00 – Imunização e controle de pragas urbanas ou outro CNAE compatível consta no cadastro, quando a atividade for efetivamente exercida. Base legal: SESA 1.034/2020; SESA 1.153/2024.' },
        { id: '2.3', crit: 'N', text: 'Os CNAEs correspondem às atividades realmente executadas, aos produtos utilizados e à estrutura existente. Base legal: SESA 1.034/2020; legislação cadastral aplicável.' },
        { id: '2.4', crit: 'I', text: 'A empresa possui Licença Sanitária vigente para a atividade. Base legal: RDC 622/2022, art. 4º; SESA 1.153/2024, art. 3º.' },
        { id: '2.5', crit: 'I', text: 'A empresa possui licença ambiental ou documento equivalente vigente, emitido pelo órgão ambiental competente. Base legal: RDC 622/2022, arts. 3º e 4º; SESA 1.153/2024, art. 3º.' },
        { id: '2.6', crit: 'N', text: 'As licenças e autorizações adicionais exigidas pelo município ou pelo órgão competente estão válidas. Base legal: SESA 1.153/2024, art. 3º.' },
        { id: '2.7', crit: 'N', text: 'A Licença Sanitária está afixada em local visível ao público. Base legal: RDC 622/2022, art. 10; SESA 1.153/2024.' },
        { id: '2.8', crit: 'N', text: 'A empresa comunica à Vigilância Sanitária alterações de responsável técnico, proprietário, controle societário, razão social, CNPJ, endereço, ramo de atividade ou instalações. Base legal: SESA 1.153/2024, art. 4º.' },
        { id: '2.9', crit: 'R', text: 'A fachada ou identificação externa informa o nome fantasia, os serviços prestados e o número da Licença Sanitária, quando exigido. Base legal: RDC 622/2022, art. 11; SESA 1.153/2024.' },
        { id: '2.10', crit: 'N', text: 'Quando a empresa presta serviço fora do município de origem, possui os documentos ou licenças exigidos pela autoridade local competente. Base legal: RDC 622/2022, art. 4º; SESA 1.153/2024, art. 1º, § 1º.' },
      ]
    },
    {
      id: 'ded-rt',
      titulo: '3. RESPONSÁVEL TÉCNICO E ORGANIZAÇÃO PROFISSIONAL',
      itens: [
        { id: '3.1', crit: 'I', text: 'A empresa possui responsável técnico formalmente vinculado e habilitado para as atividades realizadas. Base legal: RDC 622/2022, art. 7º; SESA 1.153/2024, art. 7º.' },
        { id: '3.2', crit: 'I', text: 'Há comprovação oficial da habilitação ou competência emitida pelo conselho ou órgão profissional competente. Base legal: RDC 622/2022, art. 7º, §1º; SESA 1.153/2024.' },
        { id: '3.3', crit: 'N', text: 'A empresa possui registro no conselho profissional do responsável técnico, quando exigido pelo sistema profissional aplicável. Base legal: RDC 622/2022, art. 7º, §2º; SESA 1.153/2024.' },
        { id: '3.4', crit: 'N', text: 'O ingresso, a baixa ou a substituição do responsável técnico foi comunicado à Vigilância Sanitária. Base legal: SESA 1.153/2024, art. 8º.' },
        { id: '3.5', crit: 'N', text: 'O responsável técnico participa da elaboração, revisão e implementação dos POPs. Base legal: RDC 622/2022, art. 12; SESA 1.153/2024.' },
        { id: '3.6', crit: 'I', text: 'O responsável técnico supervisiona a aquisição, o armazenamento, a diluição, a aplicação e a destinação dos produtos. Base legal: RDC 622/2022, art. 3º, X, e art. 7º; SESA 1.153/2024.' },
        { id: '3.7', crit: 'I', text: 'Os aplicadores e demais trabalhadores receberam capacitação compatível com suas funções e com os produtos utilizados. Base legal: RDC 622/2022, art. 3º, X; SESA 1.153/2024, arts. 11 a 15.' },
        { id: '3.8', crit: 'R', text: 'A empresa mantém registros de reclamações, ocorrências e providências adotadas. Base legal: SESA 1.153/2024, art. 57.' },
      ]
    },
    {
      id: 'ded-estrutura',
      titulo: '4. PROJETO, ESTRUTURA FÍSICA E INSTALAÇÕES',
      itens: [
        { id: '4.1', crit: 'I', text: 'O estabelecimento possui PBA aprovado, quando exigido pelo enquadramento da atividade. Base legal: SESA 1.034/2020; SESA 1.891/2024.' },
        { id: '4.2', crit: 'N', text: 'O PBA aprovado corresponde à atividade atual, ao layout, às áreas de manipulação, ao armazenamento e às reformas realizadas. Base legal: SESA 1.891/2024.' },
        { id: '4.3', crit: 'N', text: 'O estabelecimento possui documentação de conclusão das obras conforme a norma vigente. Base legal: SESA 1.891/2024.' },
        { id: '4.4', crit: 'I', text: 'As instalações operacionais são de uso exclusivo da empresa especializada. Base legal: RDC 622/2022, art. 8º; SESA 1.153/2024.' },
        { id: '4.5', crit: 'I', text: 'O estabelecimento não está instalado em edificação de uso coletivo incompatível com a atividade. Base legal: RDC 622/2022, art. 8º; legislação municipal de uso do solo.' },
        { id: '4.6', crit: 'N', text: 'Há ventilação e iluminação adequadas nas áreas de trabalho, armazenamento e manipulação. Base legal: RDC 622/2022, arts. 8º e 9º; SESA 1.153/2024.' },
        { id: '4.7', crit: 'N', text: 'As paredes, pisos, tetos e bancadas são íntegros, lisos, laváveis e resistentes aos produtos utilizados. Base legal: SESA 1.153/2024.' },
        { id: '4.8', crit: 'N', text: 'As áreas de circulação e os ambientes estão organizados, limpos e sem obstáculos. Base legal: SESA 1.153/2024.' },
        { id: '4.9', crit: 'N', text: 'Existe área ou sala específica para manipulação, diluição ou fracionamento autorizado de produtos. Base legal: RDC 622/2022, art. 9º; SESA 1.153/2024.' },
        { id: '4.10', crit: 'N', text: 'A área de manipulação possui identificação e sinalização de risco adequada. Base legal: RDC 622/2022, arts. 9º e 12; SESA 1.153/2024.' },
        { id: '4.11', crit: 'N', text: 'Existe bancada impermeável, resistente e de fácil higienização para as atividades permitidas. Base legal: SESA 1.153/2024.' },
        { id: '4.12', crit: 'N', text: 'Existe ponto de água e local adequado para lavagem de equipamentos e materiais. Base legal: SESA 1.153/2024.' },
        { id: '4.13', crit: 'I', text: 'Há chuveiro, lava-olhos ou recursos de emergência compatíveis com os riscos da operação. Base legal: SESA 1.153/2024; normas de segurança aplicáveis.' },
        { id: '4.14', crit: 'N', text: 'Há vestiário para aplicadores e manipuladores, com armários individuais ou identificação adequada. Base legal: RDC 622/2022, art. 9º; SESA 1.153/2024.' },
        { id: '4.15', crit: 'N', text: 'A empresa possui local adequado para higienização e guarda dos uniformes e EPIs. Base legal: RDC 622/2022, art. 9º; SESA 1.153/2024.' },
        { id: '4.16', crit: 'N', text: 'A lavagem é realizada internamente com procedimento e estrutura adequados ou há contrato com lavanderia industrial, quando necessário. Base legal: SESA 1.153/2024.' },
        { id: '4.17', crit: 'R', text: 'Existe área exclusiva para produtos de limpeza e materiais de higienização. Base legal: SESA 1.153/2024.' },
        { id: '4.18', crit: 'I', text: 'Existe depósito exclusivo para saneantes desinfestantes, com controle de acesso e sinalização de segurança. Base legal: RDC 622/2022, arts. 8º, 9º e 12; SESA 1.153/2024.' },
        { id: '4.19', crit: 'N', text: 'O depósito possui organização por compatibilidade, ventilação, proteção contra umidade, ausência de ralos inadequados e condições de emergência. Base legal: RDC 622/2022; SESA 1.153/2024.' },
        { id: '4.20', crit: 'I', text: 'Os produtos são armazenados separados de alimentos, medicamentos, objetos pessoais, roupas e materiais incompatíveis. Base legal: RDC 622/2022; SESA 1.153/2024.' },
        { id: '4.21', crit: 'N', text: 'Há controle de validade e sistema de rotação de estoque, como PEPS/FEFO. Base legal: SESA 1.153/2024.' },
      ]
    },
    {
      id: 'ded-pops',
      titulo: '5. PROCEDIMENTOS OPERACIONAIS PADRONIZADOS — POPs E REGISTROS',
      itens: [
        { id: '5.1', crit: 'I', text: 'Os POPs estão escritos, datados, aprovados pelo responsável técnico e disponíveis para consulta. Base legal: RDC 622/2022, art. 12; SESA 1.153/2024.' },
        { id: '5.2', crit: 'N', text: 'Os POPs são revisados periodicamente ou sempre que houver alteração de produto, equipamento, processo ou legislação. Base legal: SESA 1.153/2024.' },
        { id: '5.3', crit: 'N', text: 'Há POP para avaliação prévia do local. Base legal: SESA 1.153/2024, arts. 46 e 47.' },
        { id: '5.4', crit: 'N', text: 'Há POP para elaboração da ordem de serviço e do comprovante de execução. Base legal: RDC 622/2022, art. 12; SESA 1.153/2024.' },
        { id: '5.5', crit: 'N', text: 'Há POP para diluição, fracionamento ou outra manipulação autorizada. Base legal: RDC 622/2022, art. 12; SESA 1.153/2024.' },
        { id: '5.6', crit: 'N', text: 'Há POP para aplicação, manutenção e higienização dos equipamentos. Base legal: RDC 622/2022, art. 12; SESA 1.153/2024.' },
        { id: '5.7', crit: 'N', text: 'Há POP para armazenamento, transporte e controle de validade. Base legal: RDC 622/2022, arts. 9º, 12 e 13; SESA 1.153/2024.' },
        { id: '5.8', crit: 'I', text: 'Há POP para acidentes, derramamentos, intoxicações, emergência, primeiros cuidados e comunicação ao CIATox, quando aplicável. Base legal: RDC 622/2022, art. 12; SESA 1.153/2024.' },
        { id: '5.9', crit: 'N', text: 'Há POP para recolhimento, inutilização e destinação de embalagens e resíduos químicos. Base legal: RDC 622/2022, arts. 14 a 18; SESA 1.153/2024.' },
        { id: '5.10', crit: 'N', text: 'Há POP para higiene pessoal, lavagem de mãos, troca e higienização de uniformes e EPIs. Base legal: SESA 1.153/2024.' },
        { id: '5.11', crit: 'N', text: 'Os registros comprovam treinamento dos trabalhadores nos POPs. Base legal: RDC 622/2022, art. 3º, X; SESA 1.153/2024.' },
        { id: '5.12', crit: 'R', text: 'Os POPs descrevem medidas educativas, preventivas e uso de barreiras físicas antes da aplicação química, quando aplicável. Base legal: SESA 1.153/2024, art. 5º.' },
      ]
    },
    {
      id: 'ded-produtos',
      titulo: '6. PRODUTOS SANEANTES DESINFESTANTES',
      itens: [
        { id: '6.1', crit: 'I', text: 'São utilizados somente saneantes desinfestantes registrados ou regularizados na Anvisa, conforme a categoria do produto. Base legal: RDC 622/2022, art. 6º; RDC 682/2022.' },
        { id: '6.2', crit: 'I', text: 'Os produtos de venda restrita são adquiridos e utilizados somente por empresa especializada autorizada. Base legal: RDC 622/2022, art. 6º; RDC 682/2022; SESA 103/2023, quando aplicável.' },
        { id: '6.3', crit: 'N', text: 'As embalagens originais permanecem íntegras, fechadas, identificadas e com rótulo legível. Base legal: RDC 682/2022; SESA 1.153/2024.' },
        { id: '6.4', crit: 'N', text: 'Os produtos diluídos ou fracionados estão identificados com nome, lote, concentração, data, validade e responsável técnico, quando exigido. Base legal: SESA 1.153/2024.' },
        { id: '6.5', crit: 'N', text: 'A diluição segue o rótulo, a orientação do fabricante, a FDS e o POP. Base legal: RDC 622/2022, art. 12; RDC 682/2022; SESA 1.153/2024.' },
        { id: '6.6', crit: 'N', text: 'A empresa possui FDS dos produtos utilizados e informações de primeiros cuidados e intoxicação para orientar o contratante. Base legal: SESA 1.153/2024, art. 55; ABNT NBR 14.725-2023, quando aplicável.' },
        { id: '6.7', crit: 'N', text: 'Os rótulos contêm modo de uso, praga-alvo, precauções, advertências e tempo de reentrada, quando aplicável. Base legal: RDC 682/2022, arts. 47 a 51.' },
        { id: '6.8', crit: 'I', text: 'Rodenticidas são utilizados conforme o rótulo e, quando exigido, em caixas porta-iscas adequadas. Base legal: RDC 682/2022; SESA 1.153/2024.' },
        { id: '6.9', crit: 'I', text: 'Iscas e produtos não são confundidos com alimentos ou medicamentos. Base legal: RDC 682/2022; SESA 1.153/2024.' },
        { id: '6.10', crit: 'I', text: 'São respeitadas as restrições de acesso de crianças, animais e pessoas não autorizadas. Base legal: RDC 682/2022; SESA 1.153/2024.' },
        { id: '6.11', crit: 'N', text: 'A empresa mantém registro de lote, validade, aquisição, consumo e movimentação dos produtos utilizados. Base legal: SESA 1.153/2024.' },
        { id: '6.12', crit: 'N', text: 'A empresa não vende, empresta ou cede produtos de venda restrita, salvo se também estiver regularmente licenciada para comércio e cumprir a Resolução SESA nº 103/2023. Base legal: SESA 103/2023; RDC 682/2022.' },
      ]
    },
    {
      id: 'ded-equipamentos-epi',
      titulo: '7. EQUIPAMENTOS, EPIS E SAÚDE DO TRABALHADOR',
      itens: [
        { id: '7.1', crit: 'N', text: 'Os equipamentos de aplicação estão identificados, íntegros, limpos e em condições seguras de uso. Base legal: SESA 1.153/2024.' },
        { id: '7.2', crit: 'N', text: 'Há registros de manutenção preventiva e corretiva dos equipamentos. Base legal: SESA 1.153/2024.' },
        { id: '7.3', crit: 'I', text: 'Os EPIs são adequados ao produto e ao risco da atividade. Base legal: RDC 622/2022, art. 3º, IV; SESA 1.153/2024; normas de SST.' },
        { id: '7.4', crit: 'N', text: 'Existem registros de entrega, validade, substituição e higienização dos EPIs. Base legal: SESA 1.153/2024; normas de SST.' },
        { id: '7.5', crit: 'N', text: 'Há treinamento sobre colocação, retirada, uso, limpeza, guarda e descarte dos EPIs. Base legal: SESA 1.153/2024; normas de SST.' },
        { id: '7.6', crit: 'N', text: 'Os uniformes e EPIs impregnados são separados das roupas pessoais e armazenados de forma segura. Base legal: SESA 1.153/2024.' },
        { id: '7.7', crit: 'N', text: 'Existem PGR, PCMSO e demais documentos ocupacionais aplicáveis, sem prejuízo da competência dos órgãos trabalhistas. Base legal: SESA 1.153/2024; NR aplicáveis.' },
        { id: '7.8', crit: 'N', text: 'Há procedimento para higiene pessoal após a aplicação e troca de vestimenta. Base legal: SESA 1.153/2024.' },
        { id: '7.9', crit: 'I', text: 'É proibido fumar, comer ou beber durante a manipulação e aplicação dos produtos. Base legal: SESA 1.153/2024; POPs.' },
        { id: '7.10', crit: 'N', text: 'Os aplicadores são orientados a não remover resíduos de produto com a pele e a realizar higienização adequada. Base legal: SESA 1.153/2024.' },
      ]
    },
    {
      id: 'ded-execucao-servico',
      titulo: '8. AVALIAÇÃO PRÉVIA, EXECUÇÃO E COMPROVANTE DO SERVIÇO',
      itens: [
        { id: '8.1', crit: 'N', text: 'É realizada avaliação prévia do local antes da execução do serviço. Base legal: SESA 1.153/2024, arts. 46 e 47.' },
        { id: '8.2', crit: 'N', text: 'A avaliação prévia identifica contratante, endereço, ramo de atividade, características do local e áreas vizinhas. Base legal: SESA 1.153/2024, art. 46.' },
        { id: '8.3', crit: 'N', text: 'São registrados os indícios de infestação, vetores, pragas sinantrópicas, pontos de acesso e medidas preventivas recomendadas. Base legal: SESA 1.153/2024, art. 46.' },
        { id: '8.4', crit: 'N', text: 'A avaliação prévia é assinada pelo responsável pela avaliação e pelo responsável técnico. Base legal: SESA 1.153/2024, art. 46.' },
        { id: '8.5', crit: 'N', text: 'O contratante assina a avaliação prévia ou a ordem de serviço correspondente. Base legal: SESA 1.153/2024.' },
        { id: '8.6', crit: 'N', text: 'O serviço é executado somente após avaliação prévia e emissão da ordem de serviço. Base legal: SESA 1.153/2024, arts. 46 e 47.' },
        { id: '8.7', crit: 'N', text: 'A ordem de serviço descreve o serviço, o produto, a praga-alvo, o local, os riscos e as orientações ao contratante. Base legal: RDC 622/2022, art. 12; SESA 1.153/2024.' },
        { id: '8.8', crit: 'I', text: 'A aplicação química ocorre somente quando as medidas preventivas e educativas não forem suficientes ou não forem eficazes. Base legal: SESA 1.153/2024, art. 5º.' },
        { id: '8.9', crit: 'I', text: 'O controle químico é supervisionado ou orientado pelo responsável técnico. Base legal: SESA 1.153/2024.' },
        { id: '8.10', crit: 'N', text: 'O comprovante de execução é fornecido ao contratante ao final do serviço. Base legal: SESA 1.153/2024, art. 54; RDC 622/2022.' },
        { id: '8.11', crit: 'N', text: 'O comprovante de execução contém razão social, CNPJ, endereço, licenças, data, horário, produtos, grupo químico, registro na Anvisa, concentração e aplicadores. Base legal: SESA 1.153/2024, art. 54.' },
        { id: '8.12', crit: 'N', text: 'O comprovante contém prazo de assistência técnica e orientação em caso de intoxicação, incluindo o CIATox, quando aplicável. Base legal: SESA 1.153/2024, art. 54.' },
        { id: '8.13', crit: 'N', text: 'O comprovante é assinado pelo responsável técnico da empresa executora e pelo contratante. Base legal: SESA 1.153/2024.' },
        { id: '8.14', crit: 'I', text: 'Após o serviço, são fornecidas orientações sobre reentrada, ventilação, limpeza e cuidados com pessoas, animais, alimentos e utensílios. Base legal: RDC 682/2022; SESA 1.153/2024.' },
        { id: '8.15', crit: 'N', text: 'Em prédios de uso coletivo, são afixados avisos com data de aplicação, produto, grupo químico, telefone do CIATox e licenças, quando exigido. Base legal: RDC 622/2022, art. 20; SESA 1.153/2024.' },
      ]
    },
    {
      id: 'ded-residuos',
      titulo: '9. RESÍDUOS, EMBALAGENS E ACIDENTES AMBIENTAIS',
      itens: [
        { id: '9.1', crit: 'N', text: 'As embalagens vazias retornam ao estabelecimento operacional após o uso. Base legal: RDC 622/2022, art. 14; SESA 1.153/2024.' },
        { id: '9.2', crit: 'I', text: 'As embalagens são inutilizadas e devolvidas ao fornecedor, posto ou central de recebimento licenciada. Base legal: RDC 622/2022, arts. 15 a 17.' },
        { id: '9.3', crit: 'N', text: 'A empresa mantém comprovantes de recebimento e destinação das embalagens. Base legal: RDC 622/2022, art. 16; SESA 1.153/2024.' },
        { id: '9.4', crit: 'N', text: 'Produtos vencidos, resíduos de derramamento, uniformes e EPIs sem possibilidade de uso são classificados e destinados conforme a legislação aplicável. Base legal: SESA 1.153/2024; legislação ambiental aplicável.' },
        { id: '9.5', crit: 'I', text: 'Existe kit ou material absorvente para contenção de derramamentos. Base legal: SESA 1.153/2024.' },
        { id: '9.6', crit: 'N', text: 'Há procedimento para comunicação e atendimento de acidentes com produtos químicos. Base legal: RDC 622/2022, art. 12; SESA 1.153/2024.' },
        { id: '9.7', crit: 'N', text: 'A tríplice lavagem é realizada somente quando prevista nas instruções do fabricante, no rótulo ou na legislação aplicável. Base legal: SESA 1.153/2024; legislação ambiental aplicável.' },
        { id: '9.8', crit: 'N', text: 'Quando realizada, a água da lavagem é reaproveitada conforme permitido ou recebe destinação adequada. Base legal: SESA 1.153/2024; legislação ambiental aplicável.' },
      ]
    },
    {
      id: 'ded-transporte',
      titulo: '10. TRANSPORTE E VEÍCULOS',
      itens: [
        { id: '10.1', crit: 'I', text: 'O veículo é exclusivo para os produtos, equipamentos e materiais da atividade de controle de pragas. Base legal: RDC 622/2022, art. 13; SESA 1.153/2024.' },
        { id: '10.2', crit: 'I', text: 'O compartimento de carga é fechado e isolado dos ocupantes. Base legal: RDC 622/2022, art. 13; SESA 1.153/2024.' },
        { id: '10.3', crit: 'N', text: 'O veículo não é coletivo e não transporta pessoas sem separação segura da carga. Base legal: RDC 622/2022, art. 13.' },
        { id: '10.4', crit: 'N', text: 'O veículo está identificado com o nome da empresa e a sinalização de risco exigida. Base legal: SESA 1.153/2024.' },
        { id: '10.5', crit: 'N', text: 'O veículo possui recipiente fechado, compatível e identificado para resíduos químicos. Base legal: SESA 1.153/2024.' },
        { id: '10.6', crit: 'N', text: 'O veículo possui materiais de contenção e equipamentos para resposta a derramamentos. Base legal: RDC 622/2022, art. 13; SESA 1.153/2024.' },
        { id: '10.7', crit: 'N', text: 'Produtos e equipamentos estão acondicionados de forma a evitar tombamento, vazamento, contato e acidentes. Base legal: RDC 622/2022, art. 13; SESA 1.153/2024.' },
        { id: '10.8', crit: 'N', text: 'Há FDS e orientações de emergência disponíveis para os produtos transportados. Base legal: SESA 1.153/2024.' },
        { id: '10.9', crit: 'N', text: 'O veículo é higienizado e passa por manutenção periódica registrada. Base legal: SESA 1.153/2024.' },
      ]
    },
    {
      id: 'ded-publicidade',
      titulo: '11. PUBLICIDADE, COMÉRCIO E RASTREABILIDADE',
      itens: [
        { id: '11.1', crit: 'R', text: 'A publicidade informa razão social, endereço, telefone e número das licenças quando exigido. Base legal: SESA 1.153/2024, arts. 16 e 66.' },
        { id: '11.2', crit: 'N', text: 'A publicidade não promete aprovação oficial, certificação pública, ausência de risco, ausência de toxicidade ou eficácia não comprovada. Base legal: SESA 1.153/2024, art. 67; RDC 682/2022.' },
        { id: '11.3', crit: 'N', text: 'A empresa não utiliza expressões ou imagens que induzam o consumidor a erro sobre segurança, eficácia ou indicação do produto. Base legal: RDC 682/2022, arts. 47 a 51; SESA 1.153/2024.' },
        { id: '11.4', crit: 'N', text: 'Quando a empresa realiza comércio de saneantes desinfestantes de uso profissional, existe licença e CNAE compatíveis com a atividade comercial. Base legal: SESA 103/2023.' },
        { id: '11.5', crit: 'N', text: 'Quando há comércio, há registro de estoque, fornecedor, lote, validade, entrada, saída, perdas e destinatário. Base legal: SESA 103/2023.' },
        { id: '11.6', crit: 'N', text: 'Quando há comércio, a venda de produtos de uso profissional ocorre somente para empresas especializadas autorizadas. Base legal: SESA 103/2023; RDC 682/2022.' },
      ]
    },
  ]
}
