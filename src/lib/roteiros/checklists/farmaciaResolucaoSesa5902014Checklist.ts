// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Transcrito da Resolução SESA nº 590/2014 (Norma Técnica de Estabelecimentos
// Farmacêuticos do Paraná — Anexo I). Diferente das demais resoluções
// transcritas neste arquivo, este instrumento não traz um Anexo com roteiro
// de inspeção pronto em tabela — é só o texto normativo, organizado em 15
// capítulos. Os itens abaixo foram extraídos das obrigações concretas e
// verificáveis em campo (documentos, estrutura física, dispensação,
// armazenamento, serviços farmacêuticos etc.), na mesma redação imperativa e
// com a base legal (artigo) ao final de cada um; capítulos só definicionais,
// de trâmite de responsabilidade técnica (Cap. VI) ou de encerramento de
// estabelecimento (Cap. VII) não geram item de inspeção de rotina. É um
// instrumento próprio e complementar ao roteiro "farmacia" (Lei 5.991/1973 e
// RDC 44/2009) já existente — não o substitui.
export const farmaciaResolucaoSesa5902014Checklist: ChecklistData = {
  titulo: 'Norma Técnica de Farmácias e Drogarias — Resolução SESA nº 590/2014',
  subtitulo: 'Resolução SESA nº 590/2014',
  categoria: 'SAÚDE',
  lei: 'Resolução SESA nº 590/2014',
  especialidade: 'FARMÁCIA E DROGARIA',
  secoes: [
    {
      id: 'fs590-estrutura',
      titulo: '1. ESTRUTURA FÍSICA',
      itens: [
        { id: '1', crit: 'I', text: 'Manter edifício de alvenaria, com ventilação e iluminação que atendam às normas técnicas da ABNT e às Normas Regulamentadoras do Ministério do Trabalho em todas as salas. Base legal: Art. 4º, I – Res. SESA 590/2014.' },
        { id: '2', crit: 'N', text: 'Manter piso, paredes, teto e mobiliários de material liso, resistente, impermeável e de fácil limpeza e desinfecção. Base legal: Art. 4º, II – Res. SESA 590/2014.' },
        { id: '3', crit: 'I', text: 'Manter acesso independente às instalações, sem comunicação com residências ou outro local distinto do estabelecimento farmacêutico, com acessibilidade para pessoas com deficiência. Base legal: Art. 4º, III – Res. SESA 590/2014.' },
        { id: '4', crit: 'N', text: 'Disponibilizar, para o mostruário e a dispensação de produtos e medicamentos industrializados, área física mínima de 30 m². Base legal: Art. 4º, IV – Res. SESA 590/2014.' },
        { id: '5', crit: 'N', text: 'Disponibilizar sanitários, Depósito de Material de Limpeza (DML) com tanque e água corrente, sala/área para guarda de pertences pessoais e sala/área administrativa. Base legal: Art. 4º, V – Res. SESA 590/2014.' },
        { id: '6', crit: 'I', text: 'Disponibilizar, na farmácia com manipulação, laboratório de manipulação de medicamentos com área mínima de 10 m² por atividade (mínimo de 3 m² para salas de hormônios, antibióticos e citostáticos, e 1,5 m² para a antecâmara, quando houver). Base legal: Art. 5º – Res. SESA 590/2014.' },
        { id: '7', crit: 'I', text: 'Não utilizar qualquer dependência da farmácia ou drogaria para consultório médico, odontológico ou outro fim diverso do licenciamento. Base legal: Art. 8º – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-assistencia-documentos',
      titulo: '2. ASSISTÊNCIA FARMACÊUTICA E DOCUMENTOS',
      itens: [
        { id: '8', crit: 'I', text: 'Garantir a presença de farmacêutico durante todo o horário de funcionamento do estabelecimento, inclusive plantões. Base legal: Art. 9º e 10 – Res. SESA 590/2014.' },
        { id: '9', crit: 'N', text: 'Descrever as atribuições e responsabilidades individuais no Manual de Boas Práticas Farmacêuticas, de forma compreensível e disponível a todos os funcionários. Base legal: Art. 11 – Res. SESA 590/2014.' },
        { id: '10', crit: 'N', text: 'Manter organograma que demonstre a estrutura organizacional e o pessoal suficiente do estabelecimento. Base legal: Art. 17 – Res. SESA 590/2014.' },
        { id: '11', crit: 'I', text: 'Apresentar a Licença Sanitária atualizada, expedida pela Autoridade Sanitária competente. Base legal: Art. 24, I – Res. SESA 590/2014.' },
        { id: '12', crit: 'I', text: 'Apresentar a Certidão de Regularidade atualizada, expedida pelo Conselho Regional de Farmácia. Base legal: Art. 24, II – Res. SESA 590/2014.' },
        { id: '13', crit: 'I', text: 'Apresentar a Autorização de Funcionamento de Empresa (AFE) atualizada, expedida pela ANVISA. Base legal: Art. 24, III – Res. SESA 590/2014.' },
        { id: '14', crit: 'I', text: 'Apresentar a Autorização Especial de Funcionamento (AE), expedida pela ANVISA, quando o estabelecimento manipular substâncias sujeitas a controle especial. Base legal: Art. 24, IV – Res. SESA 590/2014.' },
        { id: '15', crit: 'N', text: 'Apresentar o Manual de Boas Práticas em Farmácia ou Drogaria e/ou de Manipulação de Medicamentos, de fácil acesso aos técnicos. Base legal: Art. 24, V – Res. SESA 590/2014.' },
        { id: '16', crit: 'N', text: 'Manter procedimentos escritos para todas as atividades desenvolvidas, inclusive limpeza e sanitização de ambientes, mobiliários e equipamentos. Base legal: Art. 24, VI – Res. SESA 590/2014.' },
        { id: '17', crit: 'R', text: 'Afixar em local visível ao público lista com números atualizados de telefone do CRF, dos órgãos de Vigilância Sanitária Estadual e Municipal e de defesa do consumidor. Base legal: Art. 24, VII – Res. SESA 590/2014.' },
        { id: '18', crit: 'I', text: 'Afixar em local visível ao público a Licença Sanitária e a Certidão de Regularidade do CRF-PR. Base legal: Art. 24, VIII – Res. SESA 590/2014.' },
        { id: '19', crit: 'N', text: 'Afixar, dentro da sala de prestação de serviços farmacêuticos, em local visível ao público, o nome e a identidade dos responsáveis pela aplicação de injetáveis. Base legal: Art. 24, IX – Res. SESA 590/2014.' },
        { id: '20', crit: 'N', text: 'Afixar em local visível ao público placa com nome, foto, número e inscrição no CRF-PR do responsável técnico farmacêutico, dos farmacêuticos substitutos e assistentes, e o respectivo horário de trabalho. Base legal: Art. 24, X – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-saude-higiene',
      titulo: '3. SAÚDE, HIGIENE E VESTUÁRIO',
      itens: [
        { id: '21', crit: 'I', text: 'Realizar exames médicos admissionais e avaliações médicas periódicas de todos os funcionários, atendendo ao PCMSO. Base legal: Art. 19, §1º – Res. SESA 590/2014.' },
        { id: '22', crit: 'N', text: 'Não permitir comer, beber, manter plantas, alimentos, bebidas, produtos fumígenos, medicamentos e objetos pessoais fora das salas específicas ou previamente definidas para esse fim. Base legal: Art. 19, §3º – Res. SESA 590/2014.' },
        { id: '23', crit: 'I', text: 'Fornecer gratuitamente os EPIs aos trabalhadores, em quantidade suficiente e com reposição periódica, com orientação de uso, manutenção, conservação e descarte. Base legal: Art. 19, §5º – Res. SESA 590/2014.' },
        { id: '24', crit: 'I', text: 'Manter os funcionários envolvidos na prestação de serviços farmacêuticos adequadamente paramentados, com troca do EPI sempre que necessário. Base legal: Art. 19, §6º – Res. SESA 590/2014.' },
        { id: '25', crit: 'N', text: 'Definir por escrito o que é uniforme e o que é EPI no estabelecimento. Base legal: Art. 19, §7º – Res. SESA 590/2014.' },
        { id: '26', crit: 'I', text: 'Realizar a paramentação e a higiene das mãos e antebraços antes do início da prestação de serviços. Base legal: Art. 19, §8º – Res. SESA 590/2014.' },
        { id: '27', crit: 'N', text: 'Disponibilizar, na farmácia com manipulação, sala de vestiário para a guarda dos pertences dos funcionários e a colocação de uniformes. Base legal: Art. 19, §9º – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-condicoes-gerais',
      titulo: '4. CONDIÇÕES GERAIS DE FUNCIONAMENTO',
      itens: [
        { id: '28', crit: 'N', text: 'Manter as áreas internas e externas em boas condições físicas e estruturais, sem risco ao usuário e aos funcionários. Base legal: Art. 25, I – Res. SESA 590/2014.' },
        { id: '29', crit: 'N', text: 'Manter as superfícies internas (piso, paredes, teto) lisas, impermeáveis, resistentes a agentes sanitizantes e facilmente laváveis. Base legal: Art. 25, II – Res. SESA 590/2014.' },
        { id: '30', crit: 'N', text: 'Manter os ambientes em boas condições de higiene e limpeza, protegidos contra a entrada de insetos, roedores ou outros animais. Base legal: Art. 25, III – Res. SESA 590/2014.' },
        { id: '31', crit: 'N', text: 'Garantir ventilação e iluminação compatíveis com as atividades desenvolvidas em cada ambiente, conforme normas da ABNT e do Ministério do Trabalho. Base legal: Art. 25, IV – Res. SESA 590/2014.' },
        { id: '32', crit: 'I', text: 'Disponibilizar sanitários com vaso sanitário e/ou mictório, pia com água corrente, toalhas de uso individual descartável, sabonete líquido e lixeira sem tampa ou com acionamento por pedal, sem comunicação direta com salas de serviços farmacêuticos, de manipulação ou de circulação restrita. Base legal: Art. 25, V – Res. SESA 590/2014.' },
        { id: '33', crit: 'N', text: 'Manter os mobiliários revestidos interna e externamente de material liso e impermeável, resistente a agentes sanitizantes e facilmente lavável. Base legal: Art. 25, VI – Res. SESA 590/2014.' },
        { id: '34', crit: 'N', text: 'Identificar todos os funcionários que realizam atendimento ao público, com nome e função. Base legal: Art. 25, VII – Res. SESA 590/2014.' },
        { id: '35', crit: 'I', text: 'Fornecer, para os serviços farmacêuticos, EPI de acordo com a atividade desenvolvida, em quantidade suficiente e com reposição periódica. Base legal: Art. 25, VIII – Res. SESA 590/2014.' },
        { id: '36', crit: 'I', text: 'Manter água potável tratada, com limpeza dos reservatórios e cisternas no mínimo a cada seis meses, comprovada por meio de registros. Base legal: Art. 25, IX – Res. SESA 590/2014.' },
        { id: '37', crit: 'N', text: 'Usar, no processamento de limpeza e desinfecção de artigos e superfícies, produtos devidamente regularizados pela ANVISA para a finalidade a que se destinam. Base legal: Art. 25, X – Res. SESA 590/2014.' },
        { id: '38', crit: 'I', text: 'Não realizar coleta de material biológico nas dependências do estabelecimento, salvo em farmácia que manipule medicamentos homeopáticos autorizados, com sala exclusiva para esse fim. Base legal: Art. 25, XI – Res. SESA 590/2014.' },
        { id: '39', crit: 'N', text: 'Instituir e manter Controle e/ou Manejo Integrado de Vetores e Pragas Urbanas, com os registros da execução mantidos no estabelecimento. Base legal: Art. 25, XII – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-condicoes-tecnicas',
      titulo: '5. CONDIÇÕES TÉCNICAS E HIGIÊNICAS ESPECÍFICAS',
      itens: [
        { id: '40', crit: 'N', text: 'Armazenar os materiais de limpeza e germicidas em área ou local identificado e especificamente designado para esse fim. Base legal: Art. 26 – Res. SESA 590/2014.' },
        { id: '41', crit: 'N', text: 'Definir local específico para a guarda dos pertences dos funcionários. Base legal: Art. 27 – Res. SESA 590/2014.' },
        { id: '42', crit: 'N', text: 'Manter as salas de descanso e copa ou refeitório, quando existentes, separadas fisicamente dos demais ambientes, com o consumo de alimentos restrito a esses locais. Base legal: Art. 28 – Res. SESA 590/2014.' },
        { id: '43', crit: 'I', text: 'Manter a caixa d\'água protegida contra a entrada de animais, sujidades ou outros contaminantes, com a limpeza realizada conforme procedimento escrito e registro que comprove sua execução. Base legal: Art. 29 – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-aquisicao-armazenamento-dispensacao',
      titulo: '6. AQUISIÇÃO, ARMAZENAMENTO E DISPENSAÇÃO',
      itens: [
        { id: '44', crit: 'I', text: 'Verificar, na aquisição, se o fornecedor possui Licença Sanitária atualizada, expedida pela Autoridade Sanitária local. Base legal: Art. 30, I – Res. SESA 590/2014.' },
        { id: '45', crit: 'N', text: 'Verificar as notas fiscais de aquisição de medicamentos, com o número de lote, quando aplicável. Base legal: Art. 30, II – Res. SESA 590/2014.' },
        { id: '46', crit: 'I', text: 'Verificar, no recebimento, o registro/notificação, o número de lote, a data de validade e a rotulagem dos produtos, mantendo íntegros embalagens, rótulos e bulas. Base legal: Art. 30, III e IV – Res. SESA 590/2014.' },
        { id: '47', crit: 'N', text: 'Manter espaços reservados, prateleiras e/ou estrados em número adequado ao volume de estoque, de material liso, lavável e impermeável. Base legal: Art. 31, I – Res. SESA 590/2014.' },
        { id: '48', crit: 'N', text: 'Manter boas condições sanitárias de conservação, limpeza e higiene no armazenamento dos medicamentos e produtos. Base legal: Art. 31, II – Res. SESA 590/2014.' },
        { id: '49', crit: 'I', text: 'Armazenar os medicamentos e produtos ao abrigo da luz solar direta, em temperatura e umidade conforme especificação do fabricante, sobre prateleiras ou estrados, sem contato direto com as paredes. Base legal: Art. 31, IV – Res. SESA 590/2014.' },
        { id: '50', crit: 'I', text: 'Não colocar etiquetas sobre os prazos de validade e o número de lote, nem dispensar ao público produtos e medicamentos com prazo de validade expirado. Base legal: Art. 31, V – Res. SESA 590/2014.' },
        { id: '51', crit: 'I', text: 'Retirar da área de venda e segregar, em local próprio e identificado, os produtos violados, vencidos, ou com suspeita de falsificação, corrupção ou adulteração. Base legal: Art. 31, VI e VII – Res. SESA 590/2014.' },
        { id: '52', crit: 'N', text: 'Determinar procedimento para os produtos com prazo de validade próximo ao vencimento, inclusive insumos utilizados na manipulação. Base legal: Art. 31, XI – Res. SESA 590/2014.' },
        { id: '53', crit: 'I', text: 'Justificar em Procedimento Operacional Padrão (POP) o armazenamento de produtos corrosivos, inflamáveis ou explosivos, guardados longe de fontes de calor e de materiais que provoquem faíscas. Base legal: Art. 31, XII – Res. SESA 590/2014.' },
        { id: '54', crit: 'I', text: 'Manter os medicamentos em área de circulação restrita aos funcionários, sem exposição direta ao alcance dos usuários do estabelecimento. Base legal: Art. 31, XIV – Res. SESA 590/2014.' },
        { id: '55', crit: 'I', text: 'Não dispensar medicamentos ao público pelo sistema de autoatendimento. Base legal: Art. 32 – Res. SESA 590/2014.' },
        { id: '56', crit: 'I', text: 'Não dispensar ao público medicamentos tarjados e/ou sujeitos a controle especial sem a devida prescrição de profissional habilitado. Base legal: Art. 33, I – Res. SESA 590/2014.' },
        { id: '57', crit: 'I', text: 'Não distribuir sem valor pecuniário nem vender medicamentos amostra grátis, de distribuição gratuita, com a inscrição "PROIBIDA A VENDA NO COMÉRCIO", em embalagem hospitalar (ou fracionados desta) e de uso exclusivo hospitalar. Base legal: Art. 33, II – Res. SESA 590/2014.' },
        { id: '58', crit: 'N', text: 'Manter, nos medicamentos comercializados fora da embalagem secundária (embalagens múltiplas ou fracionáveis), as informações obrigatórias de rotulagem na embalagem primária. Base legal: Art. 33, III – Res. SESA 590/2014.' },
        { id: '59', crit: 'N', text: 'Manter à disposição dos usuários, em local de fácil visualização, lista atualizada dos medicamentos genéricos comercializados no país. Base legal: Art. 34, VI – Res. SESA 590/2014.' },
        { id: '60', crit: 'I', text: 'Não aviar receitas ilegíveis, em código, siglas e/ou números, ou que possam induzir a erro ou troca na dispensação. Base legal: Art. 34, I e II – Res. SESA 590/2014.' },
        { id: '61', crit: 'N', text: 'Verificar se a receita contém o nome do paciente, a denominação do medicamento, o modo de usar, e a identificação, o registro e a assinatura do prescritor, com local e data de emissão. Base legal: Art. 34, III – Res. SESA 590/2014.' },
        { id: '62', crit: 'N', text: 'Identificar com carimbo do farmacêutico, número do CRF-PR, data e assinatura a substituição do medicamento prescrito pelo genérico correspondente. Base legal: Art. 34, IV, "b" – Res. SESA 590/2014.' },
        { id: '63', crit: 'I', text: 'Seguir as normas da Portaria nº 344/1998 na dispensação e guarda de medicamentos sujeitos a controle especial, realizando inspeção visual da identificação, do prazo de validade e da integridade da embalagem no momento da dispensação. Base legal: Art. 36 – Res. SESA 590/2014.' },
        { id: '64', crit: 'N', text: 'Realizar o fracionamento de medicamentos conforme a Resolução RDC nº 80/2006. Base legal: Art. 38 – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-termolabeis-mcea',
      titulo: '7. MEDICAMENTOS TERMOLÁBEIS E MCEA',
      itens: [
        { id: '65', crit: 'I', text: 'Usar geladeira apropriada para a guarda dos MCEA, com temperatura entre 2º e 8ºC, sendo vedado o uso de geladeira tipo "duplex", "frost-free" ou frigobar. Base legal: Art. 40, I – Res. SESA 590/2014.' },
        { id: '66', crit: 'I', text: 'Manter os medicamentos termolábeis fora da exposição ao sol ou a temperaturas elevadas, mesmo que liofilizados. Base legal: Art. 40, III – Res. SESA 590/2014.' },
        { id: '67', crit: 'N', text: 'Observar o sistema PVPS (primeiro a vencer, primeiro a sair) no armazenamento do estoque de medicamentos termolábeis e MCEA. Base legal: Art. 40, IV – Res. SESA 590/2014.' },
        { id: '68', crit: 'I', text: 'Não guardar alimentos, bebidas e outros materiais na geladeira destinada a medicamentos. Base legal: Art. 42, I – Res. SESA 590/2014.' },
        { id: '69', crit: 'I', text: 'Realizar e registrar a leitura da temperatura da geladeira no mínimo duas vezes ao dia, por meio de termômetro digital de máxima e mínima. Base legal: Art. 42, II – Res. SESA 590/2014.' },
        { id: '70', crit: 'N', text: 'Manter afixado na porta da geladeira aviso de que esta não deve ser aberta fora do horário de retirada e/ou guarda dos medicamentos. Base legal: Art. 42, III – Res. SESA 590/2014.' },
        { id: '71', crit: 'N', text: 'Usar tomada exclusiva para cada geladeira, instalada a 1,20 m de altura do piso. Base legal: Art. 42, IV – Res. SESA 590/2014.' },
        { id: '72', crit: 'N', text: 'Instalar a geladeira em local arejado, distante de fonte de calor, sem incidência de luz solar direta, nivelada e afastada 20 cm da parede. Base legal: Art. 42, V – Res. SESA 590/2014.' },
        { id: '73', crit: 'I', text: 'Armazenar os diferentes tipos de insulina de modo a evitar troca entre si, assegurando a conservação em temperatura de 2º a 8ºC, sem congelamento. Base legal: Art. 43 – Res. SESA 590/2014.' },
        { id: '74', crit: 'I', text: 'Transferir os MCEA para outra geladeira ou caixa térmica com controle de temperatura antes de realizar a limpeza rotineira da geladeira de guarda. Base legal: Art. 44 – Res. SESA 590/2014.' },
        { id: '75', crit: 'I', text: 'Verificar, no recebimento de medicamentos termolábeis e MCEA, se a temperatura chegou adequada e se há registro de temperatura de saída e chegada do transporte. Base legal: Art. 45 – Res. SESA 590/2014.' },
        { id: '76', crit: 'N', text: 'Orientar o paciente, preferencialmente por escrito, quanto à forma de conservação dos medicamentos termolábeis e/ou MCEA dispensados. Base legal: Art. 46, I – Res. SESA 590/2014.' },
        { id: '77', crit: 'I', text: 'Dispor de sistema de geração de energia de emergência para a comercialização de vacinas. Base legal: Art. 47 – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-ervas-chas',
      titulo: '8. ERVAS/PLANTAS MEDICINAIS — CHÁS MEDICINAIS',
      itens: [
        { id: '78', crit: 'N', text: 'Comercializar somente ervas/plantas medicinais (chás medicinais) notificadas junto à ANVISA, conforme a RDC nº 26/2014. Base legal: Art. 48 – Res. SESA 590/2014.' },
        { id: '79', crit: 'N', text: 'Realizar análise de controle de qualidade, própria ou terceirizada, das ervas/plantas medicinais a granel comercializadas. Base legal: Art. 49 – Res. SESA 590/2014.' },
        { id: '80', crit: 'N', text: 'Comercializar ervas/plantas medicinais a granel somente em sala específica, com equipamentos que permitam a pesagem e o armazenamento corretos. Base legal: Art. 49, §2º – Res. SESA 590/2014.' },
        { id: '81', crit: 'I', text: 'Não veicular, na embalagem das ervas/plantas medicinais, indicação terapêutica nem expressões como "inócuo", "não tóxico", "inofensivo" ou "produto natural". Base legal: Art. 49, §5º e §6º – Res. SESA 590/2014.' },
        { id: '82', crit: 'N', text: 'Identificar no rótulo das ervas/plantas medicinais a granel embaladas a razão social, o CNPJ, o endereço, o nome da planta, a classificação farmacopêica e o responsável técnico com o número do CRF. Base legal: Art. 49, §7º – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-servicos-farmaceuticos',
      titulo: '9. SERVIÇOS FARMACÊUTICOS',
      itens: [
        { id: '83', crit: 'I', text: 'Realizar a prestação de serviços farmacêuticos (atenção farmacêutica, perfuração de lóbulo auricular) em sala exclusiva, com área mínima de 3 m², cadeira ou poltrona, lavatório para as mãos, toalhas descartáveis e sabão líquido. Base legal: Art. 60, I – Res. SESA 590/2014.' },
        { id: '84', crit: 'N', text: 'Executar em salas separadas, ou com barreira técnica quando em sala única, as atividades de administração de medicamentos, inalação e perfuração do lóbulo auricular. Base legal: Art. 60, II e IV – Res. SESA 590/2014.' },
        { id: '85', crit: 'I', text: 'Disponibilizar maca na sala de prestação de serviços farmacêuticos quando houver aplicação de medicamentos injetáveis por via endovenosa. Base legal: Art. 60, III – Res. SESA 590/2014.' },
        { id: '86', crit: 'I', text: 'Disponibilizar, na sala de serviços farmacêuticos, lixeira sem tampa ou com acionamento por pedal, coletor rígido para perfurocortantes e uso exclusivo de materiais perfurocortantes conforme a NR-32. Base legal: Art. 61, III a V – Res. SESA 590/2014.' },
        { id: '87', crit: 'R', text: 'Afixar, em local de fácil visualização, lista com telefones e endereços de serviços de atendimento médico de emergência. Base legal: Art. 61, VI – Res. SESA 590/2014.' },
        { id: '88', crit: 'N', text: 'Manter procedimentos e registros do monitoramento realizado para garantir a qualidade dos antissépticos/produtos fracionados. Base legal: Art. 61, XII – Res. SESA 590/2014.' },
        { id: '89', crit: 'N', text: 'Elaborar protocolos para as atividades de atenção farmacêutica, com registro sistemático e consentimento expresso do usuário. Base legal: Art. 67 – Res. SESA 590/2014.' },
        { id: '90', crit: 'I', text: 'Verificar a data de validade do medicamento antes de sua administração. Base legal: Art. 78, §4º – Res. SESA 590/2014.' },
        { id: '91', crit: 'I', text: 'Não armazenar ou guardar na farmácia medicamentos de terceiros ou já dispensados. Base legal: Art. 79 – Res. SESA 590/2014.' },
        { id: '92', crit: 'I', text: 'Usar, para cada inalação, conjunto de máscara e cachimbo vaporizador desinfetado, com desinfecção rigorosa após cada uso e troca da solução desinfetante a cada 12 horas. Base legal: Art. 81, I e III-IV – Res. SESA 590/2014.' },
        { id: '93', crit: 'N', text: 'Individualizar as soluções utilizadas para inalação a cada procedimento, sendo vedada a guarda de sobras para inalações consecutivas. Base legal: Art. 81, V – Res. SESA 590/2014.' },
        { id: '94', crit: 'I', text: 'Realizar a aplicação de medicamento por via endovenosa em maca, com o paciente deitado, observando técnica adequada. Base legal: Art. 83, I e II – Res. SESA 590/2014.' },
        { id: '95', crit: 'I', text: 'Realizar a perfuração do lóbulo auricular com aparelho específico que utilize o brinco como material perfurante, sendo vedado o uso de agulhas de injeção, de sutura ou outros objetos. Base legal: Art. 84 – Res. SESA 590/2014.' },
        { id: '96', crit: 'I', text: 'Manter os brincos e a pistola de perfuração regularizados junto à ANVISA, com a embalagem do brinco aberta somente no ambiente de perfuração, sob observação do usuário. Base legal: Art. 85 – Res. SESA 590/2014.' },
        { id: '97', crit: 'I', text: 'Realizar a antissepsia das mãos do profissional antes da execução de qualquer serviço farmacêutico, independentemente do uso de EPI. Base legal: Art. 91 – Res. SESA 590/2014.' },
        { id: '98', crit: 'N', text: 'Entregar ao usuário a Declaração de Serviço Farmacêutico após a prestação do serviço, com nome, endereço, telefone, CNPJ e os dados do serviço prestado. Base legal: Art. 87 e 88 – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-equipamentos',
      titulo: '10. EQUIPAMENTOS, INSTRUMENTOS E CALIBRAÇÃO',
      itens: [
        { id: '99', crit: 'I', text: 'Calibrar os instrumentos de medição no mínimo uma vez ao ano, por laboratório acreditado pela CGCRE/INMETRO, com registro das calibrações realizadas. Base legal: Art. 92 – Res. SESA 590/2014.' },
        { id: '100', crit: 'N', text: 'Realizar a verificação metrológica dos equipamentos não passíveis de calibração (ex.: esfigmomanômetros) pelo INMETRO ou órgão delegado. Base legal: Art. 93 – Res. SESA 590/2014.' },
        { id: '101', crit: 'N', text: 'Realizar a verificação/checagem diária dos equipamentos por pessoal do estabelecimento treinado e autorizado, com registro. Base legal: Art. 94 – Res. SESA 590/2014.' },
        { id: '102', crit: 'N', text: 'Manter Programa de Manutenção Periódica e Corretiva dos equipamentos, instrumentos e aparelhos, com os respectivos registros. Base legal: Art. 95 – Res. SESA 590/2014.' },
      ]
    },
    {
      id: 'fs590-procedimentos-documentacao',
      titulo: '11. PROCEDIMENTOS E DOCUMENTAÇÃO',
      itens: [
        { id: '103', crit: 'R', text: 'Regular o horário de funcionamento conforme a legislação municipal, participando do sistema de rodízio de plantão do município. Base legal: Art. 96 – Res. SESA 590/2014.' },
        { id: '104', crit: 'N', text: 'Manter Manual de Boas Práticas Farmacêuticas e/ou de Manipulação em Farmácias, de acordo com as atividades realizadas. Base legal: Art. 97 – Res. SESA 590/2014.' },
        { id: '105', crit: 'N', text: 'Manter Procedimentos Operacionais Padrão (POP) sobre higienização, aquisição/armazenamento/dispensação de produtos, destino de produtos vencidos, serviços farmacêuticos prestados e uso de materiais descartáveis. Base legal: Art. 98 – Res. SESA 590/2014.' },
        { id: '106', crit: 'N', text: 'Manter os POPs aprovados, assinados individualmente e datados pelo profissional farmacêutico, com revisão periódica prevista. Base legal: Art. 99 – Res. SESA 590/2014.' },
        { id: '107', crit: 'N', text: 'Manter registros de treinamento de pessoal, serviço farmacêutico prestado, divulgação dos POPs, execução do controle de pragas e manutenção/calibração de equipamentos. Base legal: Art. 100 – Res. SESA 590/2014.' },
        { id: '108', crit: 'N', text: 'Manter toda a documentação exigida por esta Resolução no estabelecimento por no mínimo 5 anos, à disposição do órgão de Vigilância Sanitária competente. Base legal: Art. 101 – Res. SESA 590/2014.' },
      ]
    },
  ]
}
