// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Transcrito do "Guia de Inspeção em Supermercados" (Fundação Municipal de
// Saúde de Ponta Grossa/PR), baseado na RDC ANVISA nº 216/2004. É um roteiro
// próprio para supermercados (área externa, câmaras frigoríficas, área de
// exposição para venda etc.) — não o mesmo documento do roteiro genérico de
// Serviços de Alimentação (alimentacaoChecklist, RDC 275/2002 e 216/2004).
// O original só traz colunas Sim/Não/N.A.; a redação imperativa e o grau de
// criticidade (I/N/R) seguem o mesmo padrão dos demais roteiros.
export const supermercadoChecklist: ChecklistData = {
  titulo: 'Guia de Inspeção para Supermercado',
  subtitulo: 'RDC ANVISA nº 216/2004',
  categoria: 'SAÚDE',
  lei: 'RDC ANVISA nº 216/2004',
  especialidade: 'SUPERMERCADO',
  secoes: [
    {
      id: 'sup-area-externa',
      titulo: '1. ÁREA EXTERNA',
      itens: [
        { id: '1', crit: 'N', text: 'Manter a área externa livre de focos de insalubridade, lixo, objetos em desuso, pragas e animais. Base legal: Item 4.1.7 – RDC nº 216/2004 (Anvisa).' },
      ]
    },
    {
      id: 'sup-agua',
      titulo: '2. ÁGUA',
      itens: [
        { id: '2', crit: 'I', text: 'Usar água de abastecimento público. Base legal: Art. 45 – Lei Federal nº 11.445/2007; Item 4.4.1 – RDC nº 216/2004.' },
        { id: '3', crit: 'I', text: 'Apresentar, quando utilizada solução alternativa de abastecimento, o registro da potabilidade da água, atestada semestralmente por laudo laboratorial. Base legal: Item 4.4.1 – RDC nº 216/2004.' },
        { id: '4', crit: 'I', text: 'Fabricar o gelo destinado a alimentos a partir de água potável. Base legal: Item 4.4.2 – RDC nº 216/2004.' },
        { id: '5', crit: 'N', text: 'Manter o reservatório de água com superfície lisa, sem rachaduras e com tampa íntegra. Base legal: Item 4.4.4 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-residuos',
      titulo: '3. RESÍDUOS',
      itens: [
        { id: '6', crit: 'N', text: 'Usar recipientes de coleta de resíduos de fácil higienização e transporte, identificados, tampados e limpos. Base legal: Item 4.5.1 – RDC nº 216/2004.' },
        { id: '7', crit: 'N', text: 'Manter os recipientes de coleta de resíduos em número e capacidade adequados ao volume gerado. Base legal: Item 4.5.2 – RDC nº 216/2004.' },
        { id: '8', crit: 'N', text: 'Usar, nas áreas de preparação e armazenamento, lixeiras com tampa acionada sem contato manual. Base legal: Item 4.5.2 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-pragas',
      titulo: '4. CONTROLE INTEGRADO DE PRAGAS E VETORES',
      itens: [
        { id: '9', crit: 'I', text: 'Instalar telas milimétricas nas aberturas das áreas de armazenamento e manipulação, inclusive no sistema de exaustão. Base legal: Item 4.1.4 – RDC nº 216/2004.' },
        { id: '10', crit: 'N', text: 'Instalar ralos e grelhas sifonados, dotados de dispositivo que permita seu fechamento. Base legal: Item 4.1.5 – RDC nº 216/2004.' },
        { id: '11', crit: 'N', text: 'Manter as portas ajustadas aos batentes e com fechamento automático. Base legal: Item 4.1.4 – RDC nº 216/2004.' },
        { id: '12', crit: 'I', text: 'Manter o estabelecimento livre de vetores e pragas urbanas e de indícios de sua presença. Base legal: Item 4.3.1 – RDC nº 216/2004.' },
        { id: '13', crit: 'N', text: 'Contratar empresa especializada e licenciada para o controle químico de pragas. Base legal: Item 4.3.2 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-sanit-func',
      titulo: '5. SANITÁRIOS E VESTIÁRIOS DOS FUNCIONÁRIOS',
      itens: [
        { id: '14', crit: 'I', text: 'Manter as instalações sanitárias sem comunicação direta com as áreas de produção, manipulação ou armazenamento de alimentos. Base legal: Item 4.1.12 – RDC nº 216/2004.' },
        { id: '15', crit: 'N', text: 'Manter piso, paredes e teto de material liso, resistente e impermeável, em bom estado de conservação e higiene. Base legal: Item 4.1.3 – RDC nº 216/2004.' },
        { id: '16', crit: 'I', text: 'Disponibilizar pia com sabonete líquido antisséptico (ou sabonete líquido inodoro e produto antisséptico) e toalha de papel não reciclado, ou outro método de secagem que não recontamine as mãos. Base legal: Item 4.1.13 – RDC nº 216/2004.' },
        { id: '17', crit: 'N', text: 'Disponibilizar armários individuais para a guarda de pertences dos funcionários. Base legal: Art. 139 – Decreto Estadual nº 5.711/2002.' },
        { id: '18', crit: 'N', text: 'Disponibilizar lixeiras com tampa acionada sem contato manual. Base legal: Item 4.1.13 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-sanit-publico',
      titulo: '6. SANITÁRIOS DESTINADOS AO PÚBLICO',
      itens: [
        { id: '19', crit: 'N', text: 'Manter piso, paredes e teto de material liso, resistente e impermeável, em bom estado de conservação e higiene. Base legal: Item 4.1.3 – RDC nº 216/2004.' },
        { id: '20', crit: 'N', text: 'Disponibilizar pia, sabão líquido e toalha de papel ou outro método de secagem das mãos. Base legal: Item 4.1.13 – RDC nº 216/2004.' },
        { id: '21', crit: 'N', text: 'Disponibilizar lixeiras com tampa acionada sem contato manual. Base legal: Item 4.1.13 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-instalacoes',
      titulo: '7. INSTALAÇÕES E EDIFICAÇÃO (Depósito, Padaria, Área de Fracionamento de Vegetais, Área de Manipulação de Queijos, Lanchonete/Quiosques)',
      itens: [
        { id: '22', crit: 'N', text: 'Manter piso, paredes e teto de material liso, resistente e impermeável, em bom estado de conservação e higiene. Base legal: Item 4.1.3 – RDC nº 216/2004.' },
        { id: '23', crit: 'N', text: 'Manter iluminação suficiente, com luminárias protegidas contra queda e explosão, em adequado estado de conservação e higiene. Base legal: Item 4.1.8 – RDC nº 216/2004.' },
        { id: '24', crit: 'I', text: 'Manter as instalações elétricas embutidas ou protegidas em tubulações externas e íntegras. Base legal: Item 4.1.9 – RDC nº 216/2004.' },
        { id: '25', crit: 'I', text: 'Manter o ambiente livre de fungos, gases, fumaça, pó, partículas em suspensão e condensação de vapores, sem incidência direta do fluxo de ar sobre os alimentos. Base legal: Item 4.1.10 – RDC nº 216/2004.' },
        { id: '26', crit: 'N', text: 'Realizar manutenção programada e periódica dos equipamentos e utensílios, e calibração dos instrumentos de medição, com registro dessas operações. Base legal: Item 4.1.16 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-recebimento',
      titulo: '8. RECEBIMENTO DE PRODUTOS',
      itens: [
        { id: '27', crit: 'N', text: 'Receber as matérias-primas, ingredientes e embalagens em área protegida e limpa. Base legal: Item 4.7.2 – RDC nº 216/2004.' },
        { id: '28', crit: 'I', text: 'Dispor de termômetro calibrado para o recebimento de produtos. Base legal: Item 4.7.3 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-deposito',
      titulo: '9. DEPÓSITO DE PRODUTOS',
      itens: [
        { id: '29', crit: 'N', text: 'Manter o depósito organizado, limpo e arejado, com espaço para ventilação e limpeza. Base legal: Art. 369 – Decreto Estadual nº 5.711/2002.' },
        { id: '30', crit: 'I', text: 'Armazenar saneantes, cosméticos e outros produtos separadamente dos alimentos e das embalagens. Base legal: Art. 369, XVIII – Decreto Estadual nº 5.711/2002.' },
        { id: '31', crit: 'N', text: 'Manter íntegras as embalagens primárias dos produtos. Base legal: Item 4.7.3 – RDC nº 216/2004.' },
        { id: '32', crit: 'N', text: 'Armazenar separadamente, em local apropriado e identificado, os produtos destinados à devolução ou ao descarte. Base legal: Item 4.7.4 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-refrigeracao',
      titulo: '10. REFRIGERADOR/FREEZER/BALCÃO FRIGORÍFICO/CÂMARAS FRIGORÍFICAS (Hortifruti, Laticínios, Frios, Panificados, Aves, Carnes, Sorvetes)',
      itens: [
        { id: '33', crit: 'N', text: 'Manter iluminação suficiente, com luminárias protegidas contra queda acidental e explosão, em adequado estado de conservação e higiene. Base legal: Item 4.1.8 – RDC nº 216/2004.' },
        { id: '34', crit: 'N', text: 'Usar paletes, estrados e prateleiras de material liso, resistente, impermeável e lavável. Base legal: Item 4.7.6 – RDC nº 216/2004.' },
        { id: '35', crit: 'I', text: 'Disponibilizar pia exclusiva para a higienização das mãos na área de manipulação, em posição estratégica em relação ao fluxo. Base legal: Item 4.1.14 – RDC nº 216/2004.' },
        { id: '36', crit: 'I', text: 'Abastecer os lavatórios com sabonete líquido inodoro antisséptico (ou sabonete líquido inodoro e produto antisséptico), toalha de papel não reciclado ou outro sistema seguro de secagem das mãos, e coletor de papel acionado sem contato manual. Base legal: Item 4.1.14 – RDC nº 216/2004.' },
        { id: '37', crit: 'R', text: 'Afixar cartazes orientando a higienização das mãos. Base legal: Item 4.6.4 – RDC nº 216/2004.' },
        { id: '38', crit: 'I', text: 'Manter os manipuladores com asseio pessoal e uniformes compatíveis com a atividade, conservados e limpos. Base legal: Item 4.6.3 – RDC nº 216/2004.' },
        { id: '39', crit: 'N', text: 'Manter lisas, impermeáveis e laváveis as superfícies dos equipamentos, móveis e utensílios usados na distribuição e exposição dos alimentos. Base legal: Item 4.1.17 – RDC nº 216/2004.' },
      ]
    },
    {
      id: 'sup-exposicao',
      titulo: '11. ÁREA DE EXPOSIÇÃO PARA A VENDA',
      itens: [
        { id: '40', crit: 'N', text: 'Manter lisas, impermeáveis e laváveis as superfícies dos equipamentos, móveis e utensílios. Base legal: Item 4.1.17 – RDC nº 216/2004.' },
        { id: '41', crit: 'I', text: 'Apresentar, nos produtos embalados na ausência do consumidor, a lista de ingredientes, o conteúdo líquido, a identificação da origem, o nome/razão social e o endereço do importador (quando importado), a identificação do lote, o prazo de validade e as instruções de preparo e uso, quando necessário. Base legal: Item 5 – RDC nº 259/2002 (Anvisa).' },
      ]
    },
    {
      id: 'sup-funcionarios',
      titulo: '12. FUNCIONÁRIOS/MANIPULADORES',
      itens: [
        { id: '42', crit: 'I', text: 'Manter os manipuladores com asseio pessoal e uniformes compatíveis com a atividade, conservados e limpos. Base legal: Item 4.6.3 – RDC nº 216/2004.' },
        { id: '43', crit: 'I', text: 'Usar os EPIs adequados à função (uniforme, avental, botas, luvas, capas etc.). Base legal: NR-6 (Portaria MTb nº 3.214/1978).' },
        { id: '44', crit: 'I', text: 'Usar vestimentas adequadas para o trabalho em câmaras frias. Base legal: NR-6 (Portaria MTb nº 3.214/1978).' },
      ]
    },
    {
      id: 'sup-documentacao',
      titulo: '13. DOCUMENTAÇÃO E REGISTRO',
      itens: [
        { id: '45', crit: 'N', text: 'Manter o Manual de Boas Práticas e os Procedimentos Operacionais Padronizados acessíveis aos funcionários e disponíveis à autoridade sanitária, quando solicitados. Base legal: Item 4.11.1 – RDC nº 216/2004.' },
        { id: '46', crit: 'N', text: 'Apresentar e cumprir os Procedimentos Operacionais Padronizados (POP) de higienização de instalações, equipamentos e móveis; controle integrado de vetores e pragas urbanas; higienização do reservatório; e higiene e saúde dos manipuladores. Base legal: Item 4.11.4 – RDC nº 216/2004.' },
        { id: '47', crit: 'N', text: 'Comprovar que o responsável pelas atividades de manipulação de alimentos concluiu curso de capacitação sobre contaminantes alimentares, doenças transmitidas por alimentos, manipulação higiênica dos alimentos e Boas Práticas. Base legal: Item 4.12.2 – RDC nº 216/2004.' },
        { id: '48', crit: 'N', text: 'Capacitar periodicamente os manipuladores de alimentos em higiene pessoal, manipulação higiênica dos alimentos e doenças transmitidas por alimentos, com a capacitação comprovada por documentação. Base legal: Item 4.6.7 – RDC nº 216/2004.' },
        { id: '49', crit: 'R', text: 'Apresentar a especificação dos critérios de avaliação e seleção dos fornecedores de matérias-primas, ingredientes e embalagens. Base legal: Item 4.7.1 – RDC nº 216/2004.' },
        { id: '50', crit: 'I', text: 'Apresentar o PPRA, o PCMSO e os ASOs atualizados. Base legal: Art. 116 e 147 – Decreto Estadual nº 5.711/2002.' },
        { id: '51', crit: 'I', text: 'Apresentar o comprovante de higienização do reservatório de água, realizada semestralmente (por POP próprio ou empresa especializada). Base legal: Item 4.4.4 – RDC nº 216/2004.' },
        { id: '52', crit: 'N', text: 'Apresentar o comprovante de execução do serviço de controle de pragas. Base legal: Item 4.3.2 – RDC nº 216/2004.' },
      ]
    },
  ]
}
