// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Transcrito do Anexo II (Roteiro de Inspeção) da Resolução SESA nº 126/2007,
// que trata de tatuagem, colocação de piercing e congêneres. O Anexo II só
// traz colunas SIM/NÃO, sem grau de criticidade (I/N/R) — a classificação
// abaixo segue o critério das Proibições/Rotinas do Anexo I: itens ligados a
// esterilização, biossegurança e proibições expressas viram 'I', itens
// documentais/administrativos viram 'N', e o único item marcado
// "(Recomendável)" no próprio formulário vira 'R'.
export const tatuagemPiercingChecklist: ChecklistData = {
  titulo: 'Roteiro de Inspeção de Tatuagem, Piercing e Congêneres',
  subtitulo: 'Resolução SESA nº 0126/2007',
  categoria: 'SAÚDE',
  lei: 'Resolução SESA nº 0126/2007',
  especialidade: 'TATUAGEM, PIERCING E CONGÊNERES',
  secoes: [
    {
      id: 'tp-administracao',
      titulo: '1. ADMINISTRAÇÃO',
      itens: [
        { id: '1.1', crit: 'N', text: 'Manter cadastro dos clientes com nome, idade, sexo, endereço, telefone, procedimento (com data e topografia), eventos adversos e observações pertinentes. Base legal: Anexo II, item 1.1 – Res. SESA 126/2007.' },
        { id: '1.2', crit: 'I', text: 'Apresentar autorização por escrito dos pais ou do responsável legal para o atendimento de menores de 18 anos. Base legal: Anexo II, item 1.2 – Res. SESA 126/2007.' },
        { id: '1.3', crit: 'I', text: 'Apresentar o termo de consentimento livre e esclarecido, assinado pelo responsável legal quando o cliente for menor de idade. Base legal: Anexo II, item 1.3 – Res. SESA 126/2007.' },
        { id: '1.4', crit: 'N', text: 'Afixar, em local de fácil visualização e leitura, informativos sobre os riscos do procedimento, dos materiais e/ou substâncias utilizadas e sobre a dificuldade ou impossibilidade de remoção da tatuagem. Base legal: Anexo II, item 1.4 – Res. SESA 126/2007.' },
      ]
    },
    {
      id: 'tp-tatuagem',
      titulo: '2. TATUAGEM',
      itens: [
        { id: '2.1', crit: 'I', text: 'Proteger as bisnagas, frascos de tinta, equipamentos e pontas dos fios conectados à máquina de tatuar nas áreas de contato, trocando a proteção a cada cliente. Base legal: Anexo II, item 2.1 – Res. SESA 126/2007.' },
        { id: '2.2', crit: 'I', text: 'Usar agulhas descartáveis de uso único, embaladas adequadamente e dentro do prazo de validade da esterilização. Base legal: Anexo II, item 2.2 – Res. SESA 126/2007.' },
        { id: '2.3', crit: 'I', text: 'Esterilizar as agulhas soldadas à haste após a solda. Base legal: Anexo II, item 2.3 – Res. SESA 126/2007.' },
        { id: '2.4', crit: 'I', text: 'Lavar, secar, embalar individualmente e esterilizar as ponteiras/biqueiras reprocessadas. Base legal: Anexo II, item 2.4 – Res. SESA 126/2007.' },
        { id: '2.5', crit: 'I', text: 'Conectar as agulhas descartáveis à máquina na presença do cliente. Base legal: Anexo II, item 2.5 – Res. SESA 126/2007.' },
        { id: '2.6', crit: 'I', text: 'Fracionar as tintas para uso exclusivo de cada cliente e desprezá-las após o uso. Base legal: Anexo II, item 2.6 – Res. SESA 126/2007.' },
        { id: '2.7', crit: 'N', text: 'Desprezar os recipientes utilizados no fracionamento das tintas após o uso. Base legal: Anexo II, item 2.7 – Res. SESA 126/2007.' },
        { id: '2.8', crit: 'I', text: 'Usar dispositivos descartáveis de uso único para a retirada de pelos. Base legal: Anexo II, item 2.8 – Res. SESA 126/2007.' },
        { id: '2.9', crit: 'I', text: 'Realizar a antissepsia da pele com produto registrado no Ministério da Saúde. Base legal: Anexo II, item 2.9 – Res. SESA 126/2007.' },
        { id: '2.10', crit: 'N', text: 'Usar produto de uso individual para fixar o desenho na pele. Base legal: Anexo II, item 2.10 – Res. SESA 126/2007.' },
        { id: '2.11', crit: 'N', text: 'Identificar todas as soluções com o nome do produto, o lote e o prazo de validade. Base legal: Anexo II, item 2.11 – Res. SESA 126/2007.' },
        { id: '2.12', crit: 'I', text: 'Limpar e desinfetar a máquina de tatuar a cada uso. Base legal: Anexo II, item 2.12 – Res. SESA 126/2007.' },
        { id: '2.13', crit: 'I', text: 'Higienizar as mãos antes e depois de cada procedimento. Base legal: Anexo II, item 2.13 – Res. SESA 126/2007.' },
      ]
    },
    {
      id: 'tp-adornos',
      titulo: '3. ADORNOS (PIERCING, ALARGADOR E CONGÊNERES)',
      itens: [
        { id: '3.1', crit: 'I', text: 'Higienizar as mãos antes e depois de cada procedimento de colocação de adornos. Base legal: Anexo II, item 3.1 – Res. SESA 126/2007.' },
        { id: '3.2', crit: 'I', text: 'Realizar a antissepsia da pele e da mucosa com produto registrado no Ministério da Saúde. Base legal: Anexo II, item 3.2 – Res. SESA 126/2007.' },
        { id: '3.3', crit: 'I', text: 'Usar cateter estéril de uso único para a perfuração, com registro no Ministério da Saúde e dentro do prazo de validade — proibido usar produto para lubrificação do cateter que possa contaminá-lo. Base legal: Anexo II, item 3.3 – Res. SESA 126/2007.' },
        { id: '3.4', crit: 'I', text: 'Manter os adornos estéreis no momento da perfuração. Base legal: Anexo II, item 3.4 – Res. SESA 126/2007.' },
        { id: '3.5', crit: 'I', text: 'Não realizar procedimentos caracterizados como cirúrgicos (tunelização, bifurcação de língua, implantes, entre outros). Base legal: Anexo II, item 3.5 – Res. SESA 126/2007.' },
      ]
    },
    {
      id: 'tp-residuos',
      titulo: '4. RESÍDUOS',
      itens: [
        { id: '4.1', crit: 'I', text: 'Acondicionar os resíduos infectantes e perfurocortantes em recipientes rígidos, estanques e vedados. Base legal: Anexo II, item 4.1 – Res. SESA 126/2007.' },
        { id: '4.2', crit: 'N', text: 'Apresentar o contrato com empresa autorizada para a coleta de resíduos. Base legal: Anexo II, item 4.2 – Res. SESA 126/2007.' },
        { id: '4.3', crit: 'N', text: 'Disponibilizar lixeira com tampa e pedal para o descarte de luvas, algodão, gaze e materiais semelhantes. Base legal: Anexo II, item 4.3 – Res. SESA 126/2007.' },
      ]
    },
    {
      id: 'tp-estrutura-fisica',
      titulo: '5. ESTRUTURA FÍSICA',
      itens: [
        { id: '5.1', crit: 'N', text: 'Manter o ambiente claro, limpo e ventilado. Base legal: Anexo II, item 5.1 – Res. SESA 126/2007.' },
        { id: '5.2', crit: 'N', text: 'Revestir piso, parede e mobiliários com material liso, íntegro, lavável e impermeável. Base legal: Anexo II, item 5.2 – Res. SESA 126/2007.' },
        { id: '5.3', crit: 'I', text: 'Manter o estabelecimento sem vínculo com residência. Base legal: Anexo II, item 5.3 – Res. SESA 126/2007.' },
        { id: '5.4', crit: 'N', text: 'Manter barreira física entre as áreas de recepção/espera e a sala/área de procedimentos. Base legal: Anexo II, item 5.4 – Res. SESA 126/2007.' },
        { id: '5.5', crit: 'I', text: 'Disponibilizar, na área/sala de procedimento, lavatório com água corrente potável exclusivo para higienização das mãos. Base legal: Anexo II, item 5.5 – Res. SESA 126/2007.' },
        { id: '5.6', crit: 'I', text: 'Disponibilizar sabão líquido, antisséptico, papel-toalha e lixeira sem tampa ou com tampa de acionamento por pedal. Base legal: Anexo II, item 5.6 – Res. SESA 126/2007.' },
        { id: '5.7', crit: 'I', text: 'Disponibilizar, na CME, pia para a limpeza dos materiais em local exclusivo ou na área de procedimentos, desde que estabelecida barreira técnica. Base legal: Anexo II, item 5.7 – Res. SESA 126/2007.' },
        { id: '5.8', crit: 'N', text: 'Disponibilizar, no DML/sanitário, tanque ou ponto de água para a higienização dos panos de limpeza. Base legal: Anexo II, item 5.8 – Res. SESA 126/2007.' },
        { id: '5.9', crit: 'N', text: 'Disponibilizar na instalação sanitária: lavatório, lixeira com tampa e pedal, papel-toalha descartável e sabonete líquido. Base legal: Anexo II, item 5.9 – Res. SESA 126/2007.' },
      ]
    },
    {
      id: 'tp-saude-seguranca',
      titulo: '6. SAÚDE E SEGURANÇA DO TRABALHADOR',
      itens: [
        { id: '6.1', crit: 'R', text: 'Apresentar comprovante de vacinação contra Hepatite B do tatuador ou colocador de adornos. Base legal: Anexo II, item 6.1 – Res. SESA 126/2007.' },
        { id: '6.2', crit: 'N', text: 'Usar luvas de borracha na limpeza do material. Base legal: Anexo II, item 6.2 – Res. SESA 126/2007.' },
        { id: '6.3', crit: 'I', text: 'Usar os EPIs necessários — luvas descartáveis, máscara descartável, avental e sapato fechado — durante o procedimento. Base legal: Anexo II, item 6.3 – Res. SESA 126/2007.' },
      ]
    },
    {
      id: 'tp-esterilizacao',
      titulo: '7. ESTERILIZAÇÃO',
      itens: [
        { id: '7.1', crit: 'I', text: 'Disponibilizar autoclave e/ou estufa. Base legal: Anexo II, item 7.1 – Res. SESA 126/2007.' },
        { id: '7.2', crit: 'N', text: 'Apresentar o registro que comprove a manutenção preventiva e corretiva da autoclave e/ou estufa. Base legal: Anexo II, item 7.2 – Res. SESA 126/2007.' },
        { id: '7.3', crit: 'I', text: 'Usar invólucros indicados pelo Ministério da Saúde, íntegros e identificados com o tipo de produto, a data de esterilização, o prazo de validade e o indicador químico. Base legal: Anexo II, item 7.3 – Res. SESA 126/2007.' },
        { id: '7.4', crit: 'I', text: 'Realizar o controle biológico do processo de esterilização. Base legal: Anexo II, item 7.4 – Res. SESA 126/2007.' },
        { id: '7.5', crit: 'I', text: 'Acondicionar e armazenar os materiais esterilizados de forma a assegurar a manutenção da esterilização. Base legal: Anexo II, item 7.5 – Res. SESA 126/2007.' },
      ]
    },
    {
      id: 'tp-itens-gerais',
      titulo: '8. ITENS GERAIS',
      itens: [
        { id: '8.1', crit: 'I', text: 'Manter os produtos utilizados com registro no Ministério da Saúde, dentro do prazo de validade e acondicionados/armazenados conforme orientação do fabricante. Base legal: Anexo II, item 8.1 – Res. SESA 126/2007.' },
        { id: '8.2', crit: 'N', text: 'Limpar e desinfetar os mobiliários diariamente e entre os procedimentos. Base legal: Anexo II, item 8.2 – Res. SESA 126/2007.' },
        { id: '8.3', crit: 'N', text: 'Fornecer por escrito aos clientes os cuidados especiais e/ou as precauções necessárias após a realização de tatuagens, colocação de adornos e congêneres. Base legal: Anexo II, item 8.3 – Res. SESA 126/2007.' },
        { id: '8.4', crit: 'I', text: 'Não indicar uso de medicamentos — a prescrição é restrita a médico registrado no Conselho Regional de Medicina. Base legal: Anexo II, item 8.4 – Res. SESA 126/2007.' },
      ]
    },
  ]
}
