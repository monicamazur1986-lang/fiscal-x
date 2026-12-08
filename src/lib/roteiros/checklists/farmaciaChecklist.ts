// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Roteiro de nível estadual (sem município vinculado), transcrito do
// "Roteiro de Auto-Inspeção de Farmácias/Drogarias" fornecido pela usuária,
// baseado na Lei Federal nº 5.991/1973 e na RDC nº 44/2009 da Anvisa. Ao
// contrário dos outros roteiros, esta fonte JÁ classifica cada item por
// criticidade (I/N/R) — usei essa classificação original em vez do padrão
// 'N' genérico. Itens marcados como "Inf" (informativo) na fonte não são
// desvios em si, só perguntas de triagem que abrem um ou mais itens reais
// de verificação — viraram cabeçalhos (isHeader) com os itens de
// verificação como filhos, igual ao padrão já usado nos outros roteiros;
// os poucos itens puramente descritivos sem nenhum desdobramento de
// verificação (ex.: "1.12 Outro(s)", "8.1.1 Quais?") não entraram. Alguns
// itens da fonte não têm artigo de lei citado — nesses casos não inventei
// nenhuma citação, só deixei sem "Base legal". Dois itens da fonte vieram
// com o mesmo número "3.14" por engano; o segundo foi renumerado para
// "3.15" pra evitar duplicidade.
export const farmaciaChecklist: ChecklistData = {
  titulo: 'Roteiro de Auto-Inspeção de Farmácias e Drogarias',
  subtitulo: 'Lei Federal nº 5.991/1973 e RDC nº 44/2009 (ANVISA)',
  categoria: 'SAÚDE',
  lei: 'Lei Federal nº 5.991/1973 e RDC nº 44/2009 (ANVISA)',
  especialidade: 'FARMÁCIAS E DROGARIAS',
  secoes: [
    {
      id: 'fd-documentos',
      titulo: '1. DOCUMENTOS APRESENTADOS',
      itens: [
        { id: '1.1', crit: 'N', text: 'Apresentar a AFE (Autorização de Funcionamento da Anvisa) atualizada.' },
        { id: '1.2', crit: 'N', text: 'Apresentar o Alvará de Localização e Funcionamento.' },
        { id: '1.3', crit: 'N', text: 'Manter o Alvará Sanitário anterior afixado em lugar visível ao público (em caso de renovação).' },
        { id: '1.4', crit: 'N', text: 'Manter a Certidão de Regularidade Técnica (CRF) afixada em lugar visível ao público.' },
        { id: '1.5', crit: 'N', text: 'Apresentar os Procedimentos Operacionais Padrão (POPs).' },
        { id: '1.6', crit: 'N', text: 'Apresentar o registro dos treinamentos dos POPs.' },
        { id: '1.7', crit: 'N', text: 'Apresentar o Manual de Boas Práticas Farmacêuticas.' },
        { id: '1.8', crit: 'I', text: 'Apresentar o certificado de limpeza da caixa d\'água, dentro da validade.' },
        { id: '1.9', crit: 'N', text: 'Apresentar o habite-se sanitário ou certificado de conclusão de obras (no caso de alvará inicial).' },
        { id: '1.10', crit: 'N', text: 'Apresentar o contrato social e a última alteração contratual.' },
        { id: '1.11', crit: 'I', text: 'Apresentar o Programa de Gerenciamento de Resíduos Sólidos (PGRS), com empresa responsável e validade indicadas. Base legal: Art. 20, Inciso I, c/c Inciso I, alínea g – Lei Federal nº 12.305/2010.' },
      ]
    },
    {
      id: 'fd-rt-rh',
      titulo: '2. RESPONSABILIDADE TÉCNICA E RECURSOS HUMANOS',
      itens: [
        { id: '2.1', crit: 'I', text: 'Manter responsável técnico inscrito no CRF no estabelecimento. Base legal: Art. 15 – Lei Federal nº 5.991/1973, c/c Art. 3º – RDC nº 44/2009 (Anvisa).' },
        { id: '2.2', crit: 'I', text: 'Garantir a presença do farmacêutico desde o início do horário de funcionamento. Base legal: Art. 15, §1º e §2º – Lei Federal nº 5.991/1973, c/c Art. 3º – RDC nº 44/2009.' },
        { id: '2.3', crit: 'I', text: 'Manter o farmacêutico identificado, de forma que o usuário o distinga dos demais funcionários. Base legal: Art. 17 – RDC nº 44/2009.' },
        { id: '2.4', crit: 'I', text: 'Afixar o nome, a função e o horário de assistência de cada farmacêutico, além do horário de funcionamento do estabelecimento. Base legal: Cap. II, Art. 2º, itens I e VI – RDC nº 44/2009.' },
        { id: '2.5', crit: 'R', text: 'Identificar e/ou uniformizar os funcionários. Base legal: Art. 17 – RDC nº 44/2009.' },
        { id: '2.5.1', crit: 'I', text: 'Manter os uniformes limpos e em boas condições. Base legal: Cap. IV, Seção I, Art. 17 – RDC nº 44/2009.' },
        { id: '2.6', crit: 'N', text: 'Manter registros de capacitação periódica dos funcionários. Base legal: Art. 24 a 28 – RDC nº 44/2009.' },
        { id: '2.7', crit: 'I', text: 'Disponibilizar EPIs em quantidade suficiente, com reposição periódica, aos funcionários envolvidos na prestação de serviços farmacêuticos. Base legal: Cap. IV, Seção I, Art. 18 – RDC nº 44/2009.' },
        { id: '2.8', crit: 'N', text: 'Descrever no Manual de Boas Práticas as atribuições e responsabilidades individuais de cada função. Base legal: Cap. IV, Seção II, Art. 19 – RDC nº 44/2009.' },
        { id: '2.9', crit: 'N', text: 'Treinar os funcionários sobre os riscos relacionados às atividades, suas causas e medidas preventivas. Base legal: Cap. IV, Seção III, Art. 27 – RDC nº 44/2009.' },
        { id: '2.10', crit: 'I', text: 'Garantir que os treinamentos abordem, para toda a equipe, os princípios de Boas Práticas Farmacêuticas e os POPs. Base legal: Cap. IV, Seção III, Art. 24 – RDC nº 44/2009.' },
        { id: '2.11', crit: 'I', text: 'Assegurar a todos os funcionários a promoção da saúde e a prevenção de acidentes, conforme as Normas Regulamentadoras de Segurança e Medicina do Trabalho. Base legal: Cap. IV, Seção I, Art. 18 – RDC nº 44/2009.' },
        { id: '2.12', crit: 'I', text: 'Realizar exames médicos admissionais e periódicos dos funcionários e mantê-los disponíveis à autoridade sanitária.' },
      ]
    },
    {
      id: 'fd-edificacao',
      titulo: '3. EDIFICAÇÃO E INSTALAÇÕES FÍSICAS GERAIS',
      itens: [
        { id: '3.1', crit: 'N', text: 'Manter estrutura física compatível com as atividades desenvolvidas. Base legal: Art. 5º – RDC nº 44/2009.' },
        { id: '3.2', crit: 'N', text: 'Garantir acesso independente, sem comunicação com residências ou outros estabelecimentos. Base legal: Art. 23 – Lei Federal nº 5.991/1973, c/c Art. 13 – RDC nº 44/2009.' },
        { id: '3.3', crit: 'N', text: 'Manter ambientes distintos para atividades administrativas, armazenamento, dispensação, banheiro e depósito de material de limpeza (DML). Base legal: Art. 5º – RDC nº 44/2009.' },
        { id: '3.4', crit: 'N', text: 'Manter as instalações internas em boas condições higiênico-sanitárias e protegidas contra a entrada de insetos e roedores. Base legal: Art. 6º – RDC nº 44/2009.' },
        { id: '3.5', crit: 'N', text: 'Usar piso, parede e teto lisos, impermeáveis, sem rachaduras e de fácil higienização. Base legal: Art. 6º – RDC nº 44/2009.' },
        { id: '3.6', crit: 'N', text: 'Garantir ventilação e iluminação compatíveis com as atividades desenvolvidas. Base legal: Art. 6º – RDC nº 44/2009.' },
        { id: '3.7', crit: 'N', text: 'Manter sanitário de fácil acesso, com pia, água corrente, sabão líquido e lixeira, em boas condições de limpeza e higiene. Base legal: Art. 9º – RDC nº 44/2009.' },
        { id: '3.8', crit: 'N', text: 'Disponibilizar toalha de uso individual e descartável, detergente líquido e lixeira identificada com pedal e tampa. Base legal: Cap. III, Seção I, Art. 9º – RDC nº 44/2009.' },
        { id: '3.9', crit: 'R', text: 'Disponibilizar local para guarda de pertences dos funcionários, fora da área de vendas. Base legal: Art. 10 – RDC nº 44/2009.' },
        { id: '3.10', crit: 'N', text: 'Usar materiais de limpeza regularizados na Anvisa e armazená-los em local designado para essa finalidade. Base legal: Art. 8º – RDC nº 44/2009.' },
        { id: '3.11', crit: 'N', text: 'Manter equipamentos de combate a incêndio dentro da validade e em locais de fácil acesso. Base legal: Art. 6º, §4º – RDC nº 44/2009.' },
        { id: '3.12', crit: 'R', text: 'Manter em local visível ao público o Alvará Sanitário, o CRT e o cartaz complementar de identificação. Base legal: Art. 2º, §1º e §2º – RDC nº 44/2009.' },
        { id: '3.13', crit: 'N', text: 'Usar as dependências exclusivamente para as atividades licenciadas. Base legal: Art. 55 – Lei Federal nº 5.991/1973, c/c Art. 90 – RDC nº 44/2009.' },
        { id: '3.14', crit: 'N', text: 'Manter extintores válidos e apropriados para as áreas onde se encontram.' },
        { id: '3.15', crit: 'I', text: 'Apresentar o certificado de controle de pragas e vetores (desratização, desinsetização etc.), dentro da validade. Base legal: Cap. III, Art. 5º, §2º – RDC nº 44/2009.' },
      ]
    },
    {
      id: 'fd-aquisicao',
      titulo: '4. AQUISIÇÃO E RECEBIMENTO',
      itens: [
        { id: '4.1', crit: 'N', text: 'Estabelecer e documentar critérios para qualificação de fornecedores. Base legal: Cap. V, Seção II, Art. 30 – RDC nº 44/2009.' },
        { id: '4.2', crit: 'I', text: 'Adquirir somente produtos industrializados com registro, notificação ou cadastro na Anvisa, ou legalmente dispensados desses requisitos. Base legal: Cap. V, Seção II, Art. 30 – RDC nº 44/2009.' },
        { id: '4.3', crit: 'I', text: 'Apresentar nota fiscal de compra com nome do medicamento, número de lote e fabricante do produto.' },
        { id: '4.4', crit: 'I', text: 'Apresentar o POP de aquisição, recebimento e conferência dos produtos.' },
        { id: '4.5', crit: 'N', text: 'Realizar a aquisição e o recebimento conforme o POP e registrar sua execução.' },
        { id: '4.6', crit: 'I', text: 'Conferir, no recebimento, as notas fiscais de compra quanto ao nome, número do lote e fabricante dos produtos. Base legal: Cap. V, Seção II, Art. 31, §2º – RDC nº 44/2009.' },
        { id: '4.7', crit: 'N', text: 'Designar pessoa comprovadamente treinada para o recebimento de produtos sujeitos às normas de vigilância sanitária. Base legal: Cap. V, Seção II, Art. 32 – RDC nº 44/2009.' },
        { id: '4.8', crit: 'I', text: 'Receber somente produtos sujeitos às normas de vigilância sanitária que atendam aos critérios de aquisição e tenham sido transportados conforme as especificações do fabricante e a legislação sanitária. Base legal: Cap. V, Seção II, Art. 33 – RDC nº 44/2009.' },
        { id: '4.8.1', crit: 'I', text: 'Separar imediatamente os produtos adulterados ou com suspeita de falsificação dos demais, evitando confusões. Base legal: Cap. V, Seção II, Art. 34, §1º – RDC nº 44/2009.' },
        { id: '4.8.2', crit: 'I', text: 'Identificar claramente esses produtos como não destinados ao uso ou comercialização. Base legal: Cap. V, Seção II, Art. 34, §1º – RDC nº 44/2009.' },
        { id: '4.8.3', crit: 'I', text: 'Notificar imediatamente a autoridade sanitária competente, informando os dados de identificação do produto. Base legal: Cap. V, Seção II, Art. 34, §2º – RDC nº 44/2009.' },
        { id: '4.9', crit: 'N', text: 'Apresentar o POP das medidas adotadas nesses casos.' },
        { id: '4.10', crit: 'N', text: 'Adotar as medidas conforme o POP e registrar sua execução.' },
      ]
    },
    {
      id: 'fd-armazenagem',
      titulo: '5. ARMAZENAGEM E EXPOSIÇÃO DOS PRODUTOS',
      itens: [
        { id: '5.1', crit: 'N', text: 'Armazenar os produtos em gavetas, prateleiras ou suporte equivalente, afastados do piso, parede e teto, para permitir fácil limpeza e inspeção. Base legal: Art. 35 e Art. 36 – RDC nº 44/2009.' },
        { id: '5.2', crit: 'I', text: 'Garantir capacidade suficiente no ambiente de armazenamento para manter as diversas categorias de produtos organizadas. Base legal: Cap. V, Seção III, Art. 35, §1º – RDC nº 44/2009.' },
        { id: '5.3', crit: 'I', text: 'Proteger os produtos da ação direta da luz solar, da umidade e do calor. Base legal: Cap. V, Seção III, Art. 35, §2º – RDC nº 44/2009.' },
        { id: '5.4', crit: 'N', text: 'Armazenar com segurança os produtos inflamáveis, explosivos e afins. Base legal: Art. 39 – RDC nº 44/2009.' },
        { id: '5.5', crit: 'N', text: 'Registrar a temperatura e a umidade do ambiente de armazenamento. Base legal: Art. 35, §2º – RDC nº 44/2009.' },
        { id: '5.6-h', crit: 'N', text: 'Medicamentos com Armazenagem entre 2ºC e 8ºC', isHeader: true },
        { id: '5.6.1', crit: 'I', text: 'Manter esses medicamentos em condições adequadas de armazenagem. Base legal: Art. 35, §3º – RDC nº 44/2009.' },
        { id: '5.6.2', crit: 'I', text: 'Manter termômetros calibrados nos refrigeradores de medicamentos. Base legal: Art. 35, §3º – RDC nº 44/2009.' },
        { id: '5.6.3', crit: 'I', text: 'Registrar diariamente a temperatura dos refrigeradores. Base legal: Art. 35, §3º – RDC nº 44/2009.' },
        { id: '5.7', crit: 'I', text: 'Manter os medicamentos sujeitos a prescrição em local de acesso restrito aos funcionários, em armário com chave. Base legal: Art. 40, §1º – RDC nº 44/2009.' },
        { id: '5.8', crit: 'I', text: 'Segregar, em ambiente separado da área de dispensação, os produtos violados, vencidos ou impróprios para uso, identificando sua condição e destino. Base legal: Cap. V, Seção III, Art. 38, §2º – RDC nº 44/2009.' },
        { id: '5.9', crit: 'I', text: 'Descartar esses produtos conforme a legislação de Gerenciamento de Resíduos de Serviços de Saúde. Base legal: Cap. V, Seção III, Art. 38, §2º – RDC nº 44/2009.' },
        { id: '5.10', crit: 'I', text: 'Descrever no Manual de Boas Práticas a política da empresa para produtos próximos ao vencimento, de forma clara a todos os funcionários. Base legal: Cap. V, Seção III, Art. 38, §4º – RDC nº 44/2009.' },
        { id: '5.11-h', crit: 'N', text: 'Medicamentos em Sistema de Autosserviço', isHeader: true },
        { id: '5.11.1', crit: 'N', text: 'Expor em sistema de autosserviço somente os medicamentos permitidos pela RDC nº 41/2012. Base legal: RDC nº 41/2012 (Anvisa).' },
      ]
    },
    {
      id: 'fd-produtos',
      titulo: '6. PRODUTOS',
      itens: [
        { id: '6.1', crit: 'I', text: 'Rotular e acondicionar adequadamente as ervas e plantas medicinais. Base legal: Art. 7º – Lei Federal nº 5.991/1973.' },
        { id: '6.2', crit: 'I', text: 'Manter os medicamentos em suas embalagens originais, com registro no Ministério da Saúde. Base legal: Art. 11 e Art. 12 – Lei Federal nº 6.360/1976, c/c Art. 30 – RDC nº 44/2009.' },
        { id: '6.3', crit: 'I', text: 'Manter rotulagem adequada nos produtos, com lote, validade, data de fabricação, regularidade junto ao órgão competente e nacionalização. Base legal: Art. 11, §2º, e Art. 25 – Lei Federal nº 6.360/1976, c/c Art. 30 e Art. 34 – RDC nº 44/2009.' },
        { id: '6.4', crit: 'I', text: 'Manter na validade todos os produtos expostos para venda. Base legal: Art. 8º – Lei Federal nº 5.991/1973, c/c Art. 38 – RDC nº 44/2009.' },
        { id: '6.5', crit: 'N', text: 'Dar tratamento diferenciado aos produtos pré-vencidos. Base legal: Art. 38 – RDC nº 44/2009.' },
        { id: '6.6-h', crit: 'N', text: 'Fracionamento de Medicamentos', isHeader: true },
        { id: '6.6.1', crit: 'I', text: 'Realizar o fracionamento de medicamentos conforme a legislação específica. Base legal: RDC nº 80/2006 (Anvisa).' },
        { id: '6.7', crit: 'I', text: 'Não vender medicamentos em embalagem hospitalar. Base legal: RDC nº 333/2003 (Anvisa).' },
        { id: '6.8', crit: 'N', text: 'Manter a lista de medicamentos genéricos à disposição dos usuários. Base legal: Art. 42, §1º – RDC nº 44/2009.' },
        { id: '6.9', crit: 'I', text: 'Não captar receitas médicas para fins de manipulação. Base legal: Art. 1º – Lei Federal nº 11.951/2009, c/c Art. 50 – RDC nº 44/2009.' },
        { id: '6.10', crit: 'N', text: 'Expor à venda somente produtos permitidos ao ramo farmacêutico. Base legal: Art. 5º, §1º – Lei Federal nº 5.991/1973, c/c Art. 29 – RDC nº 44/2009, c/c IN nº 09/2009.' },
        { id: '6.11-h', crit: 'N', text: 'Dispensação por Meio Remoto', isHeader: true },
        { id: '6.11.1', crit: 'N', text: 'Cumprir as normas de dispensação de medicamentos por meio remoto. Base legal: Art. 52 a Art. 59 – RDC nº 44/2009.' },
      ]
    },
    {
      id: 'fd-controle-especial',
      titulo: '7. MEDICAMENTOS SUJEITOS A CONTROLE ESPECIAL',
      itens: [
        { id: '7.1-h', crit: 'N', text: 'Medicamentos Sujeitos a Controle Especial', isHeader: true },
        { id: '7.1.1', crit: 'I', text: 'Regularizar o estabelecimento para o comércio de medicamentos sujeitos a controle especial. Base legal: Art. 49 – RDC nº 44/2009, e RDC nº 22/2014, c/c Portaria nº 344/1998.' },
        { id: '7.2', crit: 'I', text: 'Guardar os medicamentos controlados conforme a legislação vigente. Base legal: Art. 67 – Portaria nº 344/1998, c/c Art. 37 – RDC nº 44/2009.' },
        { id: '7.3', crit: 'I', text: 'Manter a escrituração atualizada perante o SNGPC. Base legal: Art. 10 – RDC nº 22/2014, e RDC nº 20/2011.' },
        { id: '7.4', crit: 'I', text: 'Transmitir os dados ao SNGPC nos intervalos estabelecidos em legislação (a cada 7 dias). Base legal: Art. 10, §3º e §4º, Art. 11 e Art. 12, §1º e §2º – RDC nº 22/2014.' },
        { id: '7.5', crit: 'I', text: 'Manter os registros de entrada e saída conferentes com o estoque físico. Base legal: Art. 64 – Portaria nº 344/1998, c/c Art. 15 e Art. 16 – RDC nº 22/2014, e RDC nº 20/2011.' },
        { id: '7.6', crit: 'I', text: 'Dispensar os medicamentos controlados mediante retenção da receita. Base legal: Art. 25, Art. 52 a Art. 55 – Portaria nº 344/1998, e RDC nº 20/2011.' },
        { id: '7.7', crit: 'I', text: 'Cumprir as normas vigentes nas prescrições e notificações de receitas. Base legal: Art. 35, Art. 36, Art. 52, Art. 53 e Art. 55 – Portaria nº 344/1998, c/c RDC nº 58/2007, RDC nº 52/2011 e RDC nº 20/2011.' },
        { id: '7.8', crit: 'I', text: 'Enviar os balanços de medicamentos controlados nos prazos vigentes. Base legal: Art. 69 – Portaria nº 344/1998.' },
        { id: '7.9', crit: 'I', text: 'Não dispensar medicamentos controlados por meio remoto. Base legal: Art. 52, §2º – RDC nº 44/2009.' },
        { id: '7.10', crit: 'I', text: 'Conferir e dispensar as prescrições médicas exclusivamente pelo profissional farmacêutico. Base legal: Art. 37 – Resolução CFF nº 357/2001.' },
      ]
    },
    {
      id: 'fd-servicos',
      titulo: '8. PRESTAÇÃO DE SERVIÇOS FARMACÊUTICOS',
      itens: [
        { id: '8.1-h', crit: 'N', text: 'Serviços Farmacêuticos Além da Dispensação', isHeader: true },
        { id: '8.2', crit: 'I', text: 'Indicar no licenciamento do estabelecimento todos os serviços farmacêuticos prestados. Base legal: Cap. VI, Seção VI, Art. 61, §3º – RDC nº 44/2009.' },
        { id: '8.3', crit: 'N', text: 'Manter local específico para a prestação de serviços farmacêuticos, separado da dispensação e da circulação de pessoas. Base legal: Art. 18, §1º – Lei Federal nº 5.991/1973, c/c Art. 15 – RDC nº 44/2009.' },
        { id: '8.4', crit: 'N', text: 'Manter condições higiênico-sanitárias satisfatórias no local de prestação de serviços farmacêuticos. Base legal: Art. 18 – Lei Federal nº 5.991/1973, c/c Art. 15, §1º, e Art. 16, §1º – RDC nº 44/2009.' },
        { id: '8.5', crit: 'N', text: 'Prover a sala com pia, água corrente, sabonete líquido, toalhas descartáveis, gel bactericida e lixeira com pedal e tampa. Base legal: Art. 15, §2º – RDC nº 44/2009.' },
        { id: '8.6', crit: 'I', text: 'Descartar os perfurocortantes e materiais contaminados em local adequado. Base legal: Art. 73 e Art. 83 – RDC nº 44/2009.' },
        { id: '8.7', crit: 'I', text: 'Realizar a assepsia dos acessórios e equipamentos conforme as normas. Base legal: Art. 80 e Art. 83 – RDC nº 44/2009.' },
        { id: '8.8', crit: 'I', text: 'Manter agulhas, seringas, fitas de autoteste e brincos dentro da validade. Base legal: Art. 38, §1º – RDC nº 44/2009.' },
        { id: '8.9', crit: 'N', text: 'Não utilizar aparelhos de uso médico-ambulatorial.' },
        { id: '8.10', crit: 'N', text: 'Não prestar serviços não permitidos ao estabelecimento, como coleta de materiais biológicos ou xerox.' },
        { id: '8.11', crit: 'N', text: 'Manter profissional habilitado e/ou capacitado para aplicação de injetáveis.' },
        { id: '8.12', crit: 'N', text: 'Manter disponível lista atualizada com a identificação dos estabelecimentos públicos de saúde mais próximos, com endereço e telefone. Base legal: Art. 62 – RDC nº 44/2009.' },
        { id: '8.13', crit: 'I', text: 'Administrar medicamentos sujeitos a prescrição somente mediante apresentação da receita. Base legal: Cap. VI, Subseção II, Art. 75 – RDC nº 44/2009.' },
        { id: '8.14', crit: 'I', text: 'Manter condições adequadas para o descarte de perfurocortantes, conforme a legislação de Gerenciamento de Resíduos de Serviços de Saúde. Base legal: Cap. VI, Subseção II, Art. 73 – RDC nº 44/2009.' },
        { id: '8.15', crit: 'I', text: 'Manter registros das manutenções e calibrações periódicas dos aparelhos. Base legal: Cap. VI, Subseção II, Art. 77 – RDC nº 44/2009.' },
        { id: '8.16-h', crit: 'N', text: 'Perfuração de Lóbulo Auricular', isHeader: true },
        { id: '8.16.1', crit: 'I', text: 'Realizar a perfuração do lóbulo auricular com aparelho específico para esse fim, utilizando o brinco como material perfurante. Base legal: Cap. VI, Seção II, Art. 78 – RDC nº 44/2009.' },
      ]
    },
  ]
}
