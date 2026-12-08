// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Transcrito do Anexo II (Roteiro de Inspeção) da Resolução SESA nº 700/2013,
// que trata de salão de beleza, barbearia e/ou depilação — disponível para
// todos os municípios do Paraná (sem `municipioId`). Itens reescritos na
// redação imperativa já adotada nos demais roteiros (ex.: farmaciaChecklist),
// com a base legal (item do Anexo II) ao final de cada um.
export const salaoBelezaChecklist: ChecklistData = {
  titulo: 'Roteiro de Inspeção de Salão de Beleza, Barbearia e Depilação',
  subtitulo: 'Resolução SESA nº 700/2013',
  categoria: 'SAÚDE',
  lei: 'Resolução SESA nº 700/2013',
  especialidade: 'SALÃO DE BELEZA, BARBEARIA E DEPILAÇÃO',
  secoes: [
    {
      id: 'sb-infraestrutura',
      titulo: '1. INFRAESTRUTURA',
      itens: [
        { id: '1.1', crit: 'I', text: 'Disponibilizar iluminação natural e/ou artificial, com luminárias providas de proteção. Base legal: Anexo II, item 1.1 – Res. SESA 700/2013.' },
        { id: '1.2', crit: 'I', text: 'Disponibilizar ventilação natural e/ou artificial que garanta troca efetiva de ar e conforto ambiental. Base legal: Anexo II, item 1.2 – Res. SESA 700/2013.' },
        { id: '1.3', crit: 'I', text: 'Manter acesso independente de residência ou de outro estabelecimento. Base legal: Anexo II, item 1.3 – Res. SESA 700/2013.' },
        { id: '1.4', crit: 'I', text: 'Disponibilizar lavatório de mãos com sabonete líquido, papel-toalha e lixeira sem tampa ou com tampa de acionamento por pedal ou automático na área de atendimento, com a rotina de lavagem das mãos afixada. Base legal: Anexo II, item 1.4 – Res. SESA 700/2013.' },
        { id: '1.5', crit: 'I', text: 'Disponibilizar área exclusiva para limpeza, embalagem e esterilização de materiais, com pia, ponto de água e bancada. Base legal: Anexo II, item 1.5 – Res. SESA 700/2013.' },
        { id: '1.6', crit: 'I', text: 'Disponibilizar tanque com profundidade superior a 35 cm, exclusivo para a lavagem de materiais usados na limpeza e higienização dos ambientes, e local/armário exclusivo e fechado para os produtos de limpeza. Base legal: Anexo II, item 1.6 – Res. SESA 700/2013.' },
        { id: '1.7', crit: 'N', text: 'Disponibilizar área privativa para refeições dos profissionais e/ou funcionários. Base legal: Anexo II, item 1.7 – Res. SESA 700/2013.' },
        { id: '1.8', crit: 'I', text: 'Manter instalação elétrica sem fiação exposta, com tomadas em número suficiente para evitar sobrecarga. Base legal: Anexo II, item 1.8 – Res. SESA 700/2013.' },
        { id: '1.9', crit: 'N', text: 'Depositar os resíduos sólidos, já embalados, em local apropriado, protegido do acesso de roedores e outros animais, fora da área de atendimento, enquanto aguardam o recolhimento. Base legal: Anexo II, item 1.9 – Res. SESA 700/2013.' },
        { id: '1.10', crit: 'I', text: 'Acondicionar os resíduos perfurocortantes em recipientes rígidos e vedados, identificados como material perfurocortante, com destinação final conforme determinação do município. Base legal: Anexo II, item 1.10 – Res. SESA 700/2013.' },
        { id: '1.11', crit: 'I', text: 'Acondicionar as embalagens dos produtos químicos e seus resíduos em recipientes vedados e compatíveis, identificados como material químico, com destinação final conforme determinação do município. Base legal: Anexo II, item 1.11 – Res. SESA 700/2013.' },
        { id: '1.12', crit: 'I', text: 'Realizar a limpeza semestral da caixa d\'água, com registro do procedimento e da data. Base legal: Anexo II, item 1.12 – Res. SESA 700/2013.' },
        { id: '1.13', crit: 'R', text: 'Manter cadastro dos clientes com nome, endereço, telefone e o procedimento realizado. Base legal: Anexo II, item 1.13 – Res. SESA 700/2013.' },
        { id: '1.14', crit: 'I', text: 'Apresentar o registro de limpeza/troca dos filtros do ar-condicionado e da manutenção preventiva, conforme especificação do fabricante. Base legal: Anexo II, item 1.14 – Res. SESA 700/2013.' },
        { id: '1.15', crit: 'I', text: 'Disponibilizar água potável e copos descartáveis. Base legal: Anexo II, item 1.15 – Res. SESA 700/2013.' },
      ]
    },
    {
      id: 'sb-procedimentos',
      titulo: '2. PROCEDIMENTOS',
      itens: [
        { id: '2.1', crit: 'I', text: 'Lavar as mãos com água e sabonete líquido, ou realizar antissepsia com álcool 70%, a cada cliente atendido, com lavagem obrigatória sempre que houver sujidade visível. Base legal: Anexo II, item 2.1 – Res. SESA 700/2013.' },
        { id: '2.2', crit: 'R', text: 'Usar luvas na atividade de manicure/pedicure. Base legal: Anexo II, item 2.2 – Res. SESA 700/2013.' },
        { id: '2.3', crit: 'I', text: 'Trocar as luvas usadas por manicures/pedicures a cada cliente, com prévia higienização das mãos. Base legal: Anexo II, item 2.3 – Res. SESA 700/2013.' },
        { id: '2.4', crit: 'I', text: 'Manter todos os produtos cosméticos e saneantes regularizados junto à ANVISA/Ministério da Saúde e dentro do prazo de validade. Base legal: Anexo II, item 2.4 – Res. SESA 700/2013.' },
        { id: '2.5', crit: 'I', text: 'Manter os utensílios de maquiagem (pincéis, esponjas etc.) em bom estado de conservação e higienizados após cada uso. Base legal: Anexo II, item 2.5 – Res. SESA 700/2013.' },
        { id: '2.6', crit: 'I', text: 'Acondicionar as soluções reenvasadas em recipientes previamente higienizados, identificados com o nome do produto, o lote e o prazo de validade. Base legal: Anexo II, item 2.6 – Res. SESA 700/2013.' },
        { id: '2.7', crit: 'R', text: 'Manter registro das orientações e/ou treinamentos periódicos dados aos profissionais sobre as rotinas de trabalho, com data, assunto, nome e assinatura do profissional. Base legal: Anexo II, item 2.7 – Res. SESA 700/2013.' },
        { id: '2.8', crit: 'R', text: 'Apresentar o certificado de formação dos profissionais na atividade desenvolvida. Base legal: Anexo II, item 2.8 – Res. SESA 700/2013.' },
        { id: '2.9', crit: 'I', text: 'Usar toalhas e lençóis limpos e secos, exclusivos para cada procedimento realizado. Base legal: Anexo II, item 2.9 – Res. SESA 700/2013.' },
        { id: '2.10', crit: 'I', text: 'Descartar imediatamente após o uso as toalhas e lençóis descartáveis, quando utilizados. Base legal: Anexo II, item 2.10 – Res. SESA 700/2013.' },
        { id: '2.11', crit: 'N', text: 'Acondicionar as roupas, toalhas e lençóis usados em recipiente liso, lavável e impermeável, identificado como "roupa suja". Base legal: Anexo II, item 2.11 – Res. SESA 700/2013.' },
        { id: '2.12', crit: 'N', text: 'Armazenar as toalhas limpas e secas em sacos plásticos, recipientes ou armário próprio. Base legal: Anexo II, item 2.12 – Res. SESA 700/2013.' },
        { id: '2.13', crit: 'I', text: 'Disponibilizar toalhas limpas em quantidade suficiente para cada procedimento. Base legal: Anexo II, item 2.13 – Res. SESA 700/2013.' },
        { id: '2.14', crit: 'N', text: 'Disponibilizar local e equipamento exclusivos para a higienização das toalhas, ou apresentar contrato e licença sanitária da empresa terceirizada. Base legal: Anexo II, item 2.14 – Res. SESA 700/2013.' },
      ]
    },
    {
      id: 'sb-esterilizacao',
      titulo: '3. ESTERILIZAÇÃO',
      itens: [
        { id: '3.1', crit: 'N', text: 'Apresentar os POPs (Procedimentos Operacionais Padrão), por escrito, dos processos de limpeza, embalagem e esterilização dos materiais. Base legal: Anexo II, item 3.1 – Res. SESA 700/2013.' },
        { id: '3.2', crit: 'I', text: 'Possuir autoclave para a esterilização dos materiais — proibidos fornos elétricos, estufas, equipamentos à base de radiação ultravioleta e a esterilização química por imersão:', isHeader: true },
        { id: '3.2.1', crit: 'I', text: 'Manter os equipamentos com registro/notificação na ANVISA. Base legal: Anexo II, item 3.2 – Res. SESA 700/2013.' },
        { id: '3.2.2', crit: 'I', text: 'Respeitar a relação tempo de exposição/temperatura conforme especificação do fabricante. Base legal: Anexo II, item 3.2 – Res. SESA 700/2013.' },
        { id: '3.2.3', crit: 'I', text: 'Realizar monitoramento biológico com frequência mínima mensal, anexado ao registro da esterilização. Base legal: Anexo II, item 3.2 – Res. SESA 700/2013.' },
        { id: '3.2.4', crit: 'I', text: 'Realizar monitoramento químico (multiparamétrico, no mínimo classe IV) a cada processo, anexado ao registro da esterilização. Base legal: Anexo II, item 3.2 – Res. SESA 700/2013.' },
        { id: '3.3', crit: 'I', text: 'Registrar a manutenção da autoclave, conforme orientação do fabricante. Base legal: Anexo II, item 3.3 – Res. SESA 700/2013.' },
        { id: '3.4', crit: 'N', text: 'Apresentar, quando utilizar outro processo de esterilização e/ou terceirização, a regularização do processo perante os órgãos sanitários, o contrato de prestação de serviço e a licença sanitária atualizada e válida da empresa contratada. Base legal: Anexo II, item 3.4 – Res. SESA 700/2013.' },
        { id: '3.5', crit: 'I', text: 'Realizar a limpeza prévia dos instrumentos (alicates, espátulas etc.) com água, detergente e escovinha exclusiva, com enxágue, secagem e acondicionamento para a esterilização, conforme rotina escrita. Base legal: Anexo II, item 3.5 – Res. SESA 700/2013.' },
        { id: '3.6', crit: 'I', text: 'Usar embalagem regulamentada pela ANVISA, íntegra, de uso único, com data de esterilização e indicador químico (termofísico) externo — proibidos papel kraft, papel manilha, papel jornal, papel-toalha, lâmina de papel-alumínio e embalagens de plástico transparente. Base legal: Anexo II, item 3.6 – Res. SESA 700/2013.' },
        { id: '3.7', crit: 'N', text: 'Registrar todas as cargas de esterilização, com data, quantidade de kits de instrumentos, horário de início e término, temperatura e assinatura do responsável. Base legal: Anexo II, item 3.7 – Res. SESA 700/2013.' },
      ]
    },
    {
      id: 'sb-manicure-pedicure',
      titulo: '4. MANICURE/PEDICURE',
      itens: [
        { id: '4.1', crit: 'I', text: 'Abrir as embalagens dos materiais esterilizados e do kit descartável (luva, protetor de bacia e cuba, lixa, palito) na frente do cliente. Base legal: Anexo II, item 4.1 – Res. SESA 700/2013.' },
        { id: '4.2', crit: 'I', text: 'Inutilizar e descartar os materiais de uso único (algodão, lixa de unha, lixa de pé, palito de madeira, protetor de bacia e cuba) ou fornecê-los ao cliente. Base legal: Anexo II, item 4.2 – Res. SESA 700/2013.' },
        { id: '4.3', crit: 'N', text: 'Responsabilizar-se pela esterilização e pelo acondicionamento, conforme a rotina do estabelecimento, quando o material do próprio cliente permanecer no local. Base legal: Anexo II, item 4.3 – Res. SESA 700/2013.' },
        { id: '4.4', crit: 'R', text: 'Manter o material de trabalho (algodão, esmaltes, removedor de esmalte etc.) organizado em recipientes, maletas ou gavetas. Base legal: Anexo II, item 4.4 – Res. SESA 700/2013.' },
        { id: '4.5', crit: 'I', text: 'Acondicionar os instrumentos já utilizados em recipiente lavável, exclusivo e sinalizado como "Instrumentos utilizados". Base legal: Anexo II, item 4.5 – Res. SESA 700/2013.' },
        { id: '4.6', crit: 'I', text: 'Acondicionar os instrumentos esterilizados em recipiente lavável, exclusivo e sinalizado como "Instrumentos limpos". Base legal: Anexo II, item 4.6 – Res. SESA 700/2013.' },
        { id: '4.7', crit: 'N', text: 'Lavar as bacias e cubas com água e sabão líquido ou detergente após o atendimento de cada cliente. Base legal: Anexo II, item 4.7 – Res. SESA 700/2013.' },
        { id: '4.8', crit: 'I', text: 'Usar hemostático somente em apresentação spray, quando utilizado. Base legal: Anexo II, item 4.8 – Res. SESA 700/2013.' },
      ]
    },
    {
      id: 'sb-cabeleireiro-barbeiro',
      titulo: '5. CABELEIREIRO/BARBEIRO',
      itens: [
        { id: '5.1', crit: 'I', text: 'Descartar as lâminas/navalhas após cada uso. Base legal: Anexo II, item 5.1 – Res. SESA 700/2013.' },
        { id: '5.2', crit: 'N', text: 'Manter escovas, pentes, bobs e utensílios semelhantes limpos. Base legal: Anexo II, item 5.2 – Res. SESA 700/2013.' },
        { id: '5.3', crit: 'I', text: 'Limpar e desinfetar as lâminas da máquina de aparar cabelo após o uso, com solução alcoólica a 70%. Base legal: Anexo II, item 5.3 – Res. SESA 700/2013.' },
      ]
    },
    {
      id: 'sb-saude-ocupacional',
      titulo: '6. SAÚDE OCUPACIONAL',
      itens: [
        { id: '6.1', crit: 'R', text: 'Apresentar a carteira de vacinação dos profissionais, com o calendário de vacinas em dia (Hepatite B, tétano e outras). Base legal: Anexo II, item 6.1 – Res. SESA 700/2013.' },
        { id: '6.2', crit: 'I', text: 'Usar os EPIs adequados a cada procedimento (máscara descartável, luva descartável, avental e calçado fechado). Base legal: Anexo II, item 6.2 – Res. SESA 700/2013.' },
        { id: '6.3', crit: 'I', text: 'Usar luvas de borracha na limpeza dos instrumentos cortantes. Base legal: Anexo II, item 6.3 – Res. SESA 700/2013.' },
        { id: '6.4', crit: 'N', text: 'Afixar em local visível ao público os cartazes educativos sobre prevenção de Hepatite B e C, proibição do uso de formol, esterilização de materiais e demais orientações fornecidas pela Secretaria Estadual de Saúde. Base legal: Anexo II, item 6.4 – Res. SESA 700/2013.' },
      ]
    },
    {
      id: 'sb-depilacao',
      titulo: '7. DEPILAÇÃO',
      itens: [
        { id: '7.1', crit: 'I', text: 'Disponibilizar local privativo para a depilação. Base legal: Anexo II, item 7.1 – Res. SESA 700/2013.' },
        { id: '7.2', crit: 'I', text: 'Usar maca de material íntegro, lavável e impermeável. Base legal: Anexo II, item 7.2 – Res. SESA 700/2013.' },
        { id: '7.3', crit: 'I', text: 'Disponibilizar lixeira com saco plástico para o descarte da cera usada. Base legal: Anexo II, item 7.3 – Res. SESA 700/2013.' },
        { id: '7.4', crit: 'N', text: 'Usar mesa auxiliar de superfície íntegra, lisa, lavável e resistente ao calor, para acomodar produtos e instrumentos/equipamentos. Base legal: Anexo II, item 7.4 – Res. SESA 700/2013.' },
        { id: '7.5', crit: 'I', text: 'Usar uma espátula exclusiva para preparar a cera e outra para aplicá-la, trocadas a cada cliente. Base legal: Anexo II, item 7.5 – Res. SESA 700/2013.' },
        { id: '7.6', crit: 'I', text: 'Usar espátulas descartáveis, ou passíveis de limpeza e desinfecção. Base legal: Anexo II, item 7.6 – Res. SESA 700/2013.' },
        { id: '7.7', crit: 'I', text: 'Usar cera de depilação identificada no rótulo, dentro do prazo de validade e regularizada conforme a legislação vigente. Base legal: Anexo II, item 7.7 – Res. SESA 700/2013.' },
        { id: '7.8', crit: 'I', text: 'Descartar a cera depilatória após cada uso, sendo proibida a sua reutilização. Base legal: Anexo II, item 7.8 – Res. SESA 700/2013.' },
        { id: '7.9', crit: 'I', text: 'Usar pinça acessória esterilizada ou descartável. Base legal: Anexo II, item 7.9 – Res. SESA 700/2013.' },
        { id: '7.10', crit: 'I', text: 'Usar a cera roll-on de forma única, ou de modo que o aplicador não entre em contato direto com a pele do cliente. Base legal: Anexo II, item 7.10 – Res. SESA 700/2013.' },
        { id: '7.11', crit: 'N', text: 'Manter higienizado o recipiente/equipamento usado para derreter a cera. Base legal: Anexo II, item 7.11 – Res. SESA 700/2013.' },
      ]
    },
    {
      id: 'sb-condicoes-gerais',
      titulo: '8. CONDIÇÕES GERAIS',
      itens: [
        { id: '8.1', crit: 'I', text: 'Manter o estabelecimento e as áreas externas em condições satisfatórias de limpeza e higiene. Base legal: Anexo II, item 8.1 – Res. SESA 700/2013.' },
        { id: '8.2', crit: 'I', text: 'Manter a estrutura física, os móveis e os equipamentos íntegros e em bom estado de conservação e limpeza. Base legal: Anexo II, item 8.2 – Res. SESA 700/2013.' },
        { id: '8.3', crit: 'I', text: 'Manter piso, teto e paredes com revestimento liso e lavável, limpos e conservados. Base legal: Anexo II, item 8.3 – Res. SESA 700/2013.' },
        { id: '8.4', crit: 'R', text: 'Organizar e empilhar caixas, fardos e materiais semelhantes de modo a permitir fácil limpeza e o controle de vetores. Base legal: Anexo II, item 8.4 – Res. SESA 700/2013.' },
      ]
    },
    {
      id: 'sb-servicos-domiciliares',
      titulo: '9. SERVIÇOS DOMICILIARES DE EMBELEZAMENTO (empresas que prestam atendimento domiciliar de manicure/pedicure e demais procedimentos — sujeitas integralmente a esta Resolução)',
      itens: [
        { id: '9.1', crit: 'I', text: 'Apresentar a licença sanitária da empresa prestadora de serviço domiciliar de manicure/pedicure. Base legal: Anexo II, item 9.1 – Res. SESA 700/2013.' },
        { id: '9.2', crit: 'I', text: 'Manter sede com ambiente exclusivo para esterilização dos materiais, com fluxo correto e controle/registro de entrada e saída de materiais, atendendo às exigências do item 3 (Esterilização). Base legal: Anexo II, item 9.2 – Res. SESA 700/2013.' },
        { id: '9.3', crit: 'I', text: 'Usar recipientes exclusivos, com tampa, laváveis e identificados como "material limpo" e "material sujo" para o transporte dos materiais. Base legal: Anexo II, item 9.3 – Res. SESA 700/2013.' },
        { id: '9.4', crit: 'N', text: 'Realizar capacitação prévia dos profissionais sobre higienização das mãos, transporte de materiais limpos e sujos, biossegurança, limpeza, preparo, esterilização e acondicionamento de materiais, e descarte de resíduos. Base legal: Anexo II, item 9.4 – Res. SESA 700/2013.' },
        { id: '9.5', crit: 'I', text: 'Disponibilizar vestiário para funcionários e/ou profissionais autônomos. Base legal: Anexo II, item 9.5 – Res. SESA 700/2013.' },
      ]
    },
  ]
}
