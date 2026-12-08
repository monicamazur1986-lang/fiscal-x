// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Roteiro de nível estadual (sem município vinculado — visível a qualquer
// fiscal), transcrito do Apêndice A ("Lista de Verificação para Serviços de
// Alimentação") fornecido pela usuária, baseado na RDC nº 275/2002 e na RDC
// nº 216/2004 da Anvisa. O Apêndice B do mesmo documento (questionário
// socioeconômico de pesquisa acadêmica) não entrou — não é um item de
// fiscalização. Assim como no roteiro de Prudentópolis, a fonte original não
// classifica os itens por criticidade (I/N/R), então todos entram como 'N'
// por padrão.
export const alimentacaoChecklist: ChecklistData = {
  titulo: 'Roteiro de Inspeção de Serviços de Alimentação',
  subtitulo: 'RDC nº 275/2002 e RDC nº 216/2004 (ANVISA)',
  categoria: 'SAÚDE',
  lei: 'RDC nº 275/2002 e RDC nº 216/2004 (ANVISA)',
  especialidade: 'SERVIÇOS DE ALIMENTAÇÃO',
  secoes: [
    {
      id: 'al-instalacoes',
      titulo: '1. INSTALAÇÕES',
      itens: [
        { id: '1', crit: 'N', text: 'Manter as imediações, o local e as dependências anexas limpos e livres de focos de insalubridade (sem objetos em desuso, animais domésticos, insetos ou roedores). Base legal: Item 4.1.7 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '2', crit: 'N', text: 'Garantir acesso controlado, direto e independente ao estabelecimento, sem uso comum com outras atividades. Base legal: Item 4.1.1 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '3', crit: 'N', text: 'Manter as edificações e instalações organizadas de forma a garantir um fluxo ordenado, sem cruzamentos, facilitando a manutenção e a limpeza. Base legal: Item 4.1.1 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '4', crit: 'N', text: 'Separar, por meios físicos ou técnicos, as áreas de preparo de diferentes categorias de alimentos, evitando a contaminação cruzada. Base legal: Item 4.1.2 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '5-h', crit: 'N', text: 'Piso', isHeader: true },
        { id: '5.1', crit: 'N', text: 'Usar piso com revestimento liso, impermeável e lavável. Base legal: Item 4.1.3 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '5.2', crit: 'N', text: 'Manter o piso em bom estado de conservação, sem rachaduras, trincas ou outros defeitos que possam contaminar os alimentos. Base legal: Item 4.1.3 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '5.3', crit: 'N', text: 'Manter o piso limpo e higienizado. Base legal: Item 4.1.3 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '6-h', crit: 'N', text: 'Parede', isHeader: true },
        { id: '6.1', crit: 'N', text: 'Usar paredes com revestimento liso, impermeável e lavável. Base legal: Item 4.1.3 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '6.2', crit: 'N', text: 'Manter as paredes em bom estado de conservação, sem rachaduras, trincas ou outros defeitos que possam contaminar os alimentos. Base legal: Item 4.1.3 – RDC 275/2002 (também no item correspondente da RDC 216/2004).' },
        { id: '6.3', crit: 'N', text: 'Manter as paredes limpas e higienizadas. Base legal: Item 4.1.3 – RDC 275/2002.' },
        { id: '7-h', crit: 'N', text: 'Teto', isHeader: true },
        { id: '7.1', crit: 'N', text: 'Usar teto com revestimento liso, impermeável e lavável. Base legal: Item 4.1.3 – RDC 275/2002.' },
        { id: '7.2', crit: 'N', text: 'Manter o teto em bom estado de conservação, sem rachaduras, trincas ou outros defeitos que possam contaminar os alimentos. Base legal: Item 4.1.3 – RDC 275/2002.' },
        { id: '7.3', crit: 'N', text: 'Manter o teto limpo e higienizado. Base legal: Item 4.1.3 – RDC 275/2002.' },
        { id: '8-h', crit: 'N', text: 'Portas', isHeader: true },
        { id: '8.1', crit: 'N', text: 'Manter as portas em bom estado de conservação e bem ajustadas ao batente. Base legal: Item 4.1.4 – RDC 275/2002.' },
        { id: '8.2', crit: 'N', text: 'Instalar fechamento automático nas portas da área de preparação e armazenamento de alimentos. Base legal: Item 4.1.4 – RDC 275/2002.' },
        { id: '9-h', crit: 'N', text: 'Janelas', isHeader: true },
        { id: '9.1', crit: 'N', text: 'Manter as janelas em bom estado de conservação, ajustadas ao batente e com vidros íntegros. Base legal: Item 4.1.4 – RDC 275/2002.' },
        { id: '9.2', crit: 'N', text: 'Instalar telas milimétricas removíveis nas janelas e outras aberturas externas, incluindo o sistema de exaustão, para facilitar a limpeza periódica. Base legal: Item 4.1.4 – RDC 275/2002.' },
        { id: '10-h', crit: 'N', text: 'Iluminação', isHeader: true },
        { id: '10.1', crit: 'N', text: 'Garantir iluminação adequada, sem sombras ou contrastes excessivos. Base legal: Item 4.1.8 – RDC 275/2002.' },
        { id: '10.2', crit: 'N', text: 'Proteger contra explosão ou queda acidental as luminárias localizadas sobre a área de preparação dos alimentos. Base legal: Item 4.1.8 – RDC 275/2002.' },
        { id: '10.3', crit: 'N', text: 'Manter as instalações elétricas embutidas ou protegidas em tubulações externas, íntegras e de fácil higienização. Base legal: Item 4.1.9 – RDC 275/2002.' },
        { id: '11-h', crit: 'N', text: 'Ventilação', isHeader: true },
        { id: '11.1', crit: 'N', text: 'Garantir ventilação natural ou artificial adequada, evitando gases, fumaça, condensação de vapores e o surgimento de fungos ou bolores. Base legal: Item 4.1.10 – RDC 275/2002.' },
        { id: '11.2', crit: 'N', text: 'Evitar que o fluxo de ar incida diretamente sobre os alimentos. Base legal: Item 4.1.10 – RDC 275/2002.' },
        { id: '11.3', crit: 'N', text: 'Manter os equipamentos de ventilação em bom estado de conservação e limpeza. Base legal: Item 4.1.11 – RDC 275/2002.' },
        { id: '11.4', crit: 'N', text: 'Apresentar o registro de manutenção, limpeza e troca dos filtros dos equipamentos de climatização, quando houver. Base legal: Item 4.1.11 – RDC 275/2002.' },
        { id: '12', crit: 'N', text: 'Eliminar adequadamente as águas servidas e esgotos na rede pública, mantendo a caixa de gordura em bom estado de conservação e funcionamento, com ralo sifonado e tampa giratória. Base legal: Item 4.1.6 – RDC 275/2002.' },
        { id: '13-h', crit: 'N', text: 'Água', isHeader: true },
        { id: '13.1', crit: 'N', text: 'Usar água potável, de rede pública tratada, poço raso ou poço profundo tratado. Base legal: Item 4.1.5 – RDC 275/2002.' },
        { id: '13.2', crit: 'N', text: 'Garantir água em volume e pressão adequados. Base legal: Item 4.1.5 – RDC 275/2002.' },
        { id: '13.3', crit: 'N', text: 'Manter a caixa d\'água tampada e limpa. Base legal: Item 4.1.5 – RDC 275/2002.' },
        { id: '14-h', crit: 'N', text: 'Instalações Sanitárias', isHeader: true },
        { id: '14.1', crit: 'N', text: 'Manter as instalações sanitárias e vestiários sem comunicação direta com a área de preparação e armazenamento de alimentos ou refeitórios. Base legal: Item 4.1.12 – RDC 275/2002.' },
        { id: '14.2', crit: 'N', text: 'Manter as instalações sanitárias em bom estado de conservação e organizadas. Base legal: Item 4.1.12 – RDC 275/2002.' },
        { id: '14.3', crit: 'N', text: 'Manter as instalações sanitárias limpas e higienizadas. Base legal: Item 4.1.12 – RDC 275/2002.' },
        { id: '14.4', crit: 'N', text: 'Instalar fechamento automático nas portas externas das instalações sanitárias. Base legal: Item 4.1.12 – RDC 275/2002.' },
        { id: '14.5', crit: 'N', text: 'Instalar lavatório nas instalações sanitárias, com sabonete líquido anti-séptico (ou sabonete líquido e produto anti-séptico) e toalhas de papel não reciclado. Base legal: Item 4.1.13 – RDC 275/2002.' },
        { id: '14.6', crit: 'N', text: 'Instalar lixeira com saco plástico e tampa de acionamento por pedal nas instalações sanitárias. Base legal: Item 4.1.13 – RDC 275/2002.' },
        { id: '15-h', crit: 'N', text: 'Lavatórios Exclusivos para Higienização das Mãos na Área de Manipulação de Alimentos', isHeader: true },
        { id: '15.1', crit: 'N', text: 'Instalar os lavatórios em posição estratégica ao fluxo de preparo dos alimentos, em número suficiente. Base legal: Item 4.1.14 – RDC 275/2002.' },
        { id: '15.2', crit: 'N', text: 'Prover os lavatórios com sabonete líquido anti-séptico (ou sabonete líquido e produto anti-séptico) e toalhas de papel não reciclado. Base legal: Item 4.1.13 – RDC 275/2002.' },
        { id: '15.3', crit: 'N', text: 'Instalar lixeira com saco plástico e tampa de acionamento por pedal junto aos lavatórios. Base legal: Item 4.1.13 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-equipamentos',
      titulo: '2. EQUIPAMENTOS',
      itens: [
        { id: '16', crit: 'N', text: 'Usar equipamentos, móveis e utensílios de materiais resistentes à corrosão e a repetidas limpezas e desinfecções. Base legal: Item 4.1.15 – RDC 275/2002.' },
        { id: '17', crit: 'N', text: 'Usar equipamentos, móveis e utensílios com superfícies lisas, impermeáveis e laváveis. Base legal: Item 4.1.17 – RDC 275/2002.' },
        { id: '18', crit: 'N', text: 'Manter essas superfícies sem rugosidades, frestas ou outras imperfeições que dificultem a higienização ou contaminem os alimentos. Base legal: Item 4.1.17 – RDC 275/2002.' },
        { id: '19', crit: 'N', text: 'Apresentar o registro de manutenção programada e periódica dos equipamentos e utensílios. Base legal: Item 4.1.16 – RDC 275/2002.' },
        { id: '20', crit: 'N', text: 'Apresentar o registro de calibração dos instrumentos e equipamentos de medição. Base legal: Item 4.1.16 – RDC 275/2002.' },
        { id: '21-h', crit: 'N', text: 'Higienização das Instalações, Equipamentos, Móveis e Utensílios', isHeader: true },
        { id: '21.1', crit: 'N', text: 'Apresentar o registro de limpeza dos equipamentos, móveis e utensílios, quando não realizada rotineiramente. Base legal: Item 4.2.3 – RDC 275/2002.' },
        { id: '21.2', crit: 'N', text: 'Apresentar o registro de limpeza periódica das caixas de gordura. Base legal: Item 4.2.2 – RDC 275/2002.' },
        { id: '21.3', crit: 'N', text: 'Usar produtos saneantes regularizados pelo Ministério da Saúde. Base legal: Item 4.2.5 – RDC 275/2002.' },
        { id: '21.4', crit: 'N', text: 'Manter local adequado e protegido para o depósito de material de limpeza. Base legal: Item 4.2.5 – RDC 275/2002.' },
        { id: '21.5', crit: 'N', text: 'Usar utensílios diferentes para higienizar as instalações e para higienizar as partes dos equipamentos/utensílios que entram em contato com o alimento. Base legal: Item 4.2.6 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-vetores',
      titulo: '3. CONTROLE INTEGRADO DE VETORES E PRAGAS URBANAS',
      itens: [
        { id: '22', crit: 'N', text: 'Manter a edificação, instalações, equipamentos, móveis e utensílios livres de vetores e pragas urbanas. Base legal: Item 4.3.1 – RDC 275/2002.' },
        { id: '23', crit: 'N', text: 'Adotar medidas preventivas contra a atração, o abrigo, o acesso e a proliferação de vetores e pragas urbanas. Base legal: Item 4.3.1 – RDC 275/2002.' },
        { id: '24', crit: 'N', text: 'Contratar empresa especializada e registrada na Vigilância Sanitária para o controle químico de pragas. Base legal: Item 4.3.2 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-abastecimento',
      titulo: '4. ABASTECIMENTO DE ÁGUA',
      itens: [
        { id: '25', crit: 'N', text: 'Apresentar laudo laboratorial semestral que ateste a potabilidade da água, quando usada solução alternativa de abastecimento. Base legal: Item 4.4.1 – RDC 275/2002.' },
        { id: '26', crit: 'N', text: 'Fabricar o gelo usado em alimentos a partir de água potável. Base legal: Item 4.4.2 – RDC 275/2002.' },
        { id: '27', crit: 'N', text: 'Produzir a partir de água potável o vapor que entrar em contato direto com alimentos ou com superfícies que os toquem. Base legal: Item 4.4.3 – RDC 275/2002.' },
        { id: '28', crit: 'N', text: 'Apresentar comprovante de limpeza do reservatório de água. Base legal: Item 4.4.4 – RDC 275/2002.' },
        { id: '29', crit: 'N', text: 'Higienizar o reservatório de água a cada seis meses, no máximo. Base legal: Item 4.4.4 – RDC 275/2002.' },
        { id: '30', crit: 'N', text: 'Manter o reservatório de água livre de rachaduras, vazamentos, infiltrações e descascamentos. Base legal: Item 4.4.4 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-residuos',
      titulo: '5. MANEJO DE RESÍDUOS',
      itens: [
        { id: '31', crit: 'N', text: 'Usar recipientes identificados e íntegros para os resíduos, de fácil higienização e transporte, em número e capacidade suficientes. Base legal: Item 4.5.1 – RDC 275/2002.' },
        { id: '32', crit: 'N', text: 'Usar recipientes com tampa de acionamento sem contato manual. Base legal: Item 4.5.2 – RDC 275/2002.' },
        { id: '33', crit: 'N', text: 'Coletar os resíduos com frequência, evitando acúmulos. Base legal: Item 4.5.3 – RDC 275/2002.' },
        { id: '34', crit: 'N', text: 'Estocar os resíduos em local fechado e isolado da área de preparação e armazenamento de alimentos. Base legal: Item 4.5.3 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-manipuladores',
      titulo: '6. MANIPULADORES',
      itens: [
        { id: '35', crit: 'N', text: 'Realizar e registrar o controle de saúde dos funcionários, conforme a legislação específica. Base legal: Item 4.6.1 – RDC 275/2002.' },
        { id: '36', crit: 'N', text: 'Afastar da preparação de alimentos qualquer manipulador com lesões ou sintomas de enfermidade que comprometam a qualidade higiênico-sanitária, enquanto durar a condição. Base legal: Item 4.6.2 – RDC 275/2002.' },
        { id: '37', crit: 'N', text: 'Manter boa apresentação e asseio pessoal, usando uniforme de trabalho completo, de cor clara, limpo e em bom estado. Base legal: Item 4.6.3 – RDC 275/2002.' },
        { id: '38', crit: 'N', text: 'Lavar cuidadosamente as mãos antes e depois de manipular alimentos, após interrupções do serviço, depois de usar os sanitários e sempre que necessário. Base legal: Item 4.6.4 – RDC 275/2002.' },
        { id: '39', crit: 'N', text: 'Afixar cartazes de orientação sobre a lavagem e anti-sepsia das mãos e demais hábitos de higiene, em locais de fácil visualização, inclusive nas instalações sanitárias e lavatórios. Base legal: Item 4.6.4 – RDC 275/2002.' },
        { id: '40', crit: 'N', text: 'Não espirrar, tossir, fumar, falar em excesso, cantar, assobiar ou manipular dinheiro durante o preparo dos alimentos, nem praticar outros atos que possam contaminá-los. Base legal: Item 4.6.5 – RDC 275/2002.' },
        { id: '41', crit: 'N', text: 'Manter os cabelos presos e protegidos por redes, toucas ou acessório apropriado; estar sem barba, com unhas curtas e sem esmalte, adornos ou maquiagem. Base legal: Item 4.6.6 – RDC 275/2002.' },
        { id: '42', crit: 'N', text: 'Realizar e registrar capacitações periódicas dos manipuladores em higiene pessoal, manipulação higiênica dos alimentos e doenças transmitidas por alimentos. Base legal: Item 4.6.7 – RDC 275/2002.' },
        { id: '43', crit: 'N', text: 'Exigir dos visitantes os mesmos requisitos de higiene e saúde estabelecidos para os manipuladores. Base legal: Item 4.6.8 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-materias-primas',
      titulo: '7. MATÉRIAS-PRIMAS, INGREDIENTES E EMBALAGENS',
      itens: [
        { id: '44', crit: 'N', text: 'Definir critérios para avaliação e seleção dos fornecedores de matérias-primas, ingredientes e embalagens. Base legal: Item 4.7.1 – RDC 275/2002.' },
        { id: '45', crit: 'N', text: 'Receber as matérias-primas, ingredientes e embalagens em área protegida e limpa. Base legal: Item 4.7.2 – RDC 275/2002.' },
        { id: '46', crit: 'N', text: 'Registrar a inspeção das matérias-primas e ingredientes no recebimento, verificando a integridade das embalagens e a temperatura dos produtos que precisem de conservação especial. Base legal: Item 4.7.3 – RDC 275/2002.' },
        { id: '47', crit: 'N', text: 'Devolver ao fornecedor as matérias-primas, ingredientes ou embalagens reprovadas na inspeção de recepção ou, se não for possível, identificá-las e armazená-las separadamente. Base legal: Item 4.7.4 – RDC 275/2002.' },
        { id: '48', crit: 'N', text: 'Armazenar as matérias-primas, ingredientes e embalagens em local limpo e organizado, protegidos contra contaminação. Base legal: Item 4.7.5 – RDC 275/2002.' },
        { id: '49', crit: 'N', text: 'Usar as matérias-primas e ingredientes dentro do prazo de validade. Base legal: Item 4.7.5 – RDC 275/2002.' },
        { id: '50', crit: 'N', text: 'Armazenar as matérias-primas, ingredientes e embalagens sobre paletes, estrados ou prateleiras, com no mínimo 30 cm de altura do piso e 40 cm de afastamento das paredes. Base legal: Item 4.7.6 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-preparacao',
      titulo: '8. PREPARAÇÃO DO ALIMENTO',
      itens: [
        { id: '51', crit: 'N', text: 'Adotar medidas durante o preparo dos alimentos para evitar contato direto ou indireto entre alimentos crus, semi-preparados e prontos para consumo, minimizando a contaminação cruzada. Base legal: Item 4.8.3 – RDC 275/2002.' },
        { id: '52', crit: 'N', text: 'Lavar e higienizar as mãos após manipular alimentos crus e antes de manusear alimentos já preparados. Base legal: Item 4.8.4 – RDC 275/2002.' },
        { id: '53', crit: 'N', text: 'Expor as matérias-primas e ingredientes perecíveis à temperatura ambiente apenas pelo tempo mínimo necessário ao preparo. Base legal: Item 4.8.5 – RDC 275/2002.' },
        { id: '54', crit: 'N', text: 'Acondicionar e identificar as matérias-primas e ingredientes não usados por completo, indicando ao menos o nome do produto, a data de fracionamento e o prazo de validade após aberta a embalagem original. Base legal: Item 4.8.6 – RDC 275/2002.' },
        { id: '55', crit: 'N', text: 'Avaliar a eficácia do tratamento térmico verificando a temperatura e o tempo usados ou, quando aplicável, a mudança de textura e cor na parte central do alimento. Base legal: Item 4.8.9 – RDC 275/2002.' },
        { id: '56', crit: 'N', text: 'Manter o óleo e a gordura usados para fritura em boas condições, sem se tornarem fonte de contaminação química. Base legal: Item 4.8.10 – RDC 275/2002.' },
        { id: '57', crit: 'N', text: 'Substituir o óleo e a gordura quando apresentarem aroma e sabor alterados, ou formação intensa de espuma e fumaça. Base legal: Item 4.8.11 – RDC 275/2002.' },
        { id: '58', crit: 'N', text: 'Não descongelar os alimentos congelados antes do tratamento térmico, exceto quando o fabricante recomendar o tratamento ainda congelado. Base legal: Item 4.8.12 – RDC 275/2002.' },
        { id: '59', crit: 'N', text: 'Descongelar os alimentos sob refrigeração a temperatura inferior a 5ºC, ou em forno de micro-ondas quando forem cozidos em seguida. Base legal: Item 4.8.13 – RDC 275/2002.' },
        { id: '60', crit: 'N', text: 'Não recongelar alimentos já descongelados; manter a parte não usada sob refrigeração a temperatura inferior a 5ºC. Base legal: Item 4.8.14 – RDC 275/2002.' },
        { id: '61', crit: 'N', text: 'Manter os alimentos cozidos e prontos para consumo em temperatura superior a 60ºC por, no máximo, 6 horas. Base legal: Item 4.8.15 – RDC 275/2002.' },
        { id: '62', crit: 'N', text: 'Resfriar os alimentos cozidos, quando necessário, de 60ºC para 10ºC em no máximo 2 horas, armazenando-os em seguida sob refrigeração abaixo de 5ºC ou congelamento abaixo de -18ºC. Base legal: Item 4.8.16 – RDC 275/2002.' },
        { id: '63', crit: 'N', text: 'Utilizar em até 5 dias os alimentos preparados e conservados a temperatura inferior a 4ºC. Base legal: Item 4.8.17 – RDC 275/2002.' },
        { id: '64', crit: 'N', text: 'Identificar os alimentos preparados e conservados sob refrigeração ou congelamento com, no mínimo, nome, data de preparo e prazo de validade. Base legal: Item 4.8.18 – RDC 275/2002.' },
        { id: '65', crit: 'N', text: 'Monitorar e registrar em mapa de controle a temperatura dos equipamentos de frio (geladeiras, freezers etc.). Base legal: Item 4.8.18 – RDC 275/2002.' },
        { id: '66', crit: 'N', text: 'Higienizar os alimentos consumidos crus com produtos registrados no órgão competente do Ministério da Saúde. Base legal: Item 4.8.19 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-armazenamento',
      titulo: '9. ARMAZENAMENTO E TRANSPORTE DO ALIMENTO PREPARADO',
      itens: [
        { id: '67', crit: 'N', text: 'Proteger contra contaminação e identificar (nome, data de preparo e validade) os alimentos preparados que aguardam armazenamento ou transporte. Base legal: Item 4.9.1 – RDC 275/2002.' },
        { id: '68', crit: 'N', text: 'Respeitar as condições de tempo e temperatura que garantam a qualidade higiênico-sanitária no armazenamento e na distribuição do alimento preparado. Base legal: Item 4.9.2 – RDC 275/2002.' },
        { id: '69', crit: 'N', text: 'Usar meios de transporte higienizados, com cobertura de proteção da carga e de uso exclusivo para alimentos. Base legal: Item 4.9.3 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-exposicao',
      titulo: '10. EXPOSIÇÃO AO CONSUMO DO ALIMENTO PREPARADO',
      itens: [
        { id: '70', crit: 'N', text: 'Manter organizada e em condições higiênico-sanitárias adequadas a área de exposição do alimento e o refeitório. Base legal: Item 4.10.1 – RDC 275/2002.' },
        { id: '71', crit: 'N', text: 'Fazer anti-sepsia das mãos e usar utensílios ou luvas descartáveis na exposição do alimento. Base legal: Item 4.10.2 – RDC 275/2002.' },
        { id: '72', crit: 'N', text: 'Instalar barreiras de proteção nos equipamentos de exposição do alimento, evitando contaminação por proximidade ou ação do consumidor. Base legal: Item 4.10.4 – RDC 275/2002.' },
        { id: '73', crit: 'N', text: 'Usar utensílios (pratos, copos, talheres) descartáveis ou, se reutilizáveis, higienizá-los e guardá-los em local protegido. Base legal: Item 4.10.5 – RDC 275/2002.' },
        { id: '74', crit: 'N', text: 'Reservar área exclusiva para o recebimento de pagamentos, sem que o funcionário responsável também manipule alimentos. Base legal: Item 4.10.7 – RDC 275/2002.' },
      ]
    },
    {
      id: 'al-documentacao',
      titulo: '11. DOCUMENTAÇÃO E REGISTRO',
      itens: [
        { id: '75', crit: 'N', text: 'Apresentar o manual de boas práticas e os procedimentos operacionais padronizados (POPs), disponíveis aos funcionários e às autoridades sanitárias. Base legal: Item 4.11.1 – RDC 275/2002.' },
        { id: '76', crit: 'N', text: 'Elaborar os POPs com as instruções sequenciais, a frequência de execução e o responsável por cada atividade, aprovados, datados e assinados pelo responsável do estabelecimento. Base legal: Item 4.11.2 – RDC 275/2002.' },
        { id: '77', crit: 'N', text: 'Manter os registros arquivados por no mínimo 30 dias, contados do preparo dos alimentos. Base legal: Item 4.11.3 – RDC 275/2002.' },
        { id: '78', crit: 'N', text: 'Apresentar o POP de higienização de instalações, equipamentos e móveis. Base legal: Item 4.11.4 – RDC 275/2002.' },
        { id: '79', crit: 'N', text: 'Apresentar o POP de controle integrado de vetores e pragas urbanas. Base legal: Item 4.11.4 – RDC 275/2002.' },
        { id: '80', crit: 'N', text: 'Apresentar o POP de higienização do reservatório de água. Base legal: Item 4.11.4 – RDC 275/2002.' },
        { id: '81', crit: 'N', text: 'Apresentar o POP de higiene e saúde dos manipuladores. Base legal: Item 4.11.4 – RDC 275/2002.' },
        { id: '82', crit: 'N', text: 'Comprovar a capacitação do responsável e dos manipuladores em contaminantes alimentares, doenças transmitidas por alimentos, manipulação higiênica e boas práticas. Base legal: Item 4.12.2 – RDC 275/2002.' },
      ]
    },
  ]
}
