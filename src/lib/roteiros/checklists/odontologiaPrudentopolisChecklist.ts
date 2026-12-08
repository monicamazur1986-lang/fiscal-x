// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Roteiro próprio de Prudentópolis — versão simplificada ("o que fazer"),
// transcrita do "Roteiro de Inspeção — Consultórios e Clínicas
// Odontológicas" fornecido pela usuária em julho de 2026. A base legal de
// cada item é a mesma da versão anterior (conferida item a item, incluindo
// os artigos que a tabela do PDF cortava por falta de espaço na coluna) —
// só a redação de cada item mudou, pra ficar em linguagem mais direta e
// simples. Não existe classificação de criticidade (I/N/R) na fonte
// original, então todos os itens entram como 'N' (Necessário) por padrão;
// ajuste item a item depois se algum precisar de outra criticidade.
export const odontologiaPrudentopolisChecklist: ChecklistData = {
  titulo: 'Roteiro de Inspeção — Consultórios e Clínicas Odontológicas',
  subtitulo: 'Versão detalhada, em linguagem simples — o que apresentar, providenciar ou manter',
  categoria: 'SAÚDE',
  lei: 'RDC nº 063/11 (ANVISA) e Resoluções SESA/PR',
  especialidade: 'ODONTOLOGIA',
  secoes: [
    {
      id: 'pg-doc',
      titulo: '1. DOCUMENTOS E REGISTROS',
      itens: [
        { id: '1', crit: 'N', text: 'Apresentar o PBA (Projeto Básico de Arquitetura) atualizado e aprovado pela Vigilância Sanitária (VISA). Base legal: Art. 23, I – RDC 063/11; Art. 9º, §1º, 2º e 3º – Res. SESA 1034/20.' },
        { id: '2', crit: 'N', text: 'Apresentar o certificado de dedetização (controle de pragas) atualizado, emitido por empresa habilitada. Base legal: Art. 23, VIII – RDC 063/11; Art. 320 – Dec. Est. nº 5.711/02.' },
        { id: '3', crit: 'N', text: 'Apresentar o certificado ou registro de limpeza e desinfecção do reservatório de água. Base legal: Art. 39, §1º – RDC 063/11; Art. 187 e 191 – Dec. Est. nº 5.711/02.' },
        { id: '4', crit: 'N', text: 'Apresentar o PMOC do ar-condicionado, ou o registro de manutenção e limpeza dos equipamentos de climatização. Base legal: Lei Federal nº 13.589/18; Art. 5º e 6º, "a" – Portaria nº 3.523/98.' },
        { id: '5', crit: 'N', text: 'Apresentar o PGRSS (Plano de Gerenciamento de Resíduos de Serviços de Saúde) atualizado e aprovado. Base legal: Art. 226 – Dec. Est. nº 5.711/02.' },
        { id: '6', crit: 'N', text: 'Apresentar o contrato e/ou certificado de coleta, transporte e destinação dos resíduos de saúde. Base legal: Art. 11 e Art. 23, V – RDC 063/11.' },
        { id: '7', crit: 'N', text: 'Manter os POPs (Procedimentos Operacionais Padrão) escritos, atualizados e acessíveis a toda a equipe. Base legal: Art. 23, XVIII e Art. 51 – RDC 063/11.' },
        { id: '8', crit: 'N', text: 'Apresentar o programa de manutenção preventiva dos equipamentos odontológicos e os respectivos registros. Base legal: Art. 23, IX – RDC 063/11; Art. 426, § Único – Dec. Est. nº 5.711/02.' },
        { id: '9', crit: 'N', text: '(*) Apresentar o certificado do responsável técnico no Conselho de Classe e o Certificado de Responsabilidade Técnica (CRT). Base legal: Art. 14 – RDC 063/11; Art. 422 – Dec. Est. nº 5.711/02.' },
      ]
    },
    {
      id: 'pg-trab',
      titulo: '2. CONDIÇÕES DE TRABALHO E SAÚDE DO TRABALHADOR',
      itens: [
        { id: '10', crit: 'N', text: 'Apresentar os certificados de habilitação da Equipe de Saúde Bucal (ASB/TSB) e o registro no Conselho de Classe. Base legal: Cap. VII, 16 – Res. SESA 496/05.' },
        { id: '11', crit: 'N', text: '(*) Apresentar o PGR, o PCMSO e os ASOs (atestados de saúde ocupacional) dos trabalhadores. Base legal: Art. 23, II – RDC 063/11.' },
        { id: '12', crit: 'N', text: 'Apresentar o registro de entrega de EPIs, em quantidade suficiente e compatível com o risco de cada função. Base legal: Art. 47 – RDC 063/11; Art. 122 – Dec. Est. nº 5.711/02.' },
        { id: '13', crit: 'N', text: 'Apresentar os registros ou certificados de Educação Continuada da equipe. Base legal: Art. 32, §Único e Art. 33 – RDC 063/11.' },
        { id: '14', crit: 'N', text: 'Manter, por escrito, a rotina para acidentes com material perfurocortante ou biológico. Base legal: Itens 4.4 e 4.6 – Res. SESA 0414/01.' },
        { id: '15', crit: 'N', text: 'Apresentar o registro de imunização da equipe (Hepatite B, Tétano, Difteria, Caxumba, Rubéola, Varicela e Sarampo). Base legal: Cap. XVI, 63.2 – Res. SESA 496/05.' },
        { id: '16', crit: 'N', text: 'Fornecer água potável e fresca aos trabalhadores, por bebedouro de jato inclinado ou equivalente. Base legal: Art. 136 – Dec. Est. nº 5.711/02.' },
      ]
    },
    {
      id: 'pg-infra',
      titulo: '3. INFRAESTRUTURA E AMBIENTES DE APOIO',
      itens: [
        { id: '17', crit: 'N', text: 'Manter a estrutura física conforme o projeto aprovado, inclusive após reformas. Base legal: Item 3.2 – Res. SESA 0414/01.' },
        { id: '18', crit: 'N', text: 'Manter os ambientes internos e externos limpos, organizados e conservados. Base legal: Item 3.3 – Res. SESA 0414/01.' },
        { id: '19', crit: 'N', text: 'Manter a rede elétrica sem fios expostos e com capacidade suficiente para os equipamentos. Base legal: Item 6.7 – Res. SESA 0414/01.' },
        { id: '20', crit: 'N', text: 'Manter a instalação hidráulica adequada, sem tubulação aparente e sem vazamentos. Base legal: Item 6.8 – Res. SESA 0414/01.' },
        { id: '21', crit: 'N', text: 'Usar piso e paredes de material liso, resistente e lavável. Base legal: Itens 7.4 e 7.5 – Res. SESA 0414/01.' },
        { id: '22', crit: 'N', text: 'Manter o forro/teto liso, sem trincas, rachaduras ou umidade. Base legal: Item 7.6 – Res. SESA 0414/01.' },
        { id: '23', crit: 'N', text: 'Manter mobiliários e equipamentos conservados e higienizados. Base legal: Item 7.15 – Res. SESA 0414/01.' },
        { id: '24-h', crit: 'N', text: 'Área de atendimento', isHeader: true },
        { id: '24', crit: 'N', text: 'Garantir iluminação e ventilação adequadas na área de atendimento e manter, por escrito, a rotina de limpeza dos filtros (ventilação artificial). Base legal: Itens 7.8, 7.9 e 7.10 – Res. SESA 0414/01.' },
        { id: '25', crit: 'N', text: 'Instalar lavatório exclusivo para higienizar as mãos, com fechamento sem contato manual, sabão líquido, anti-séptico, papel-toalha e lixeira com pedal. Base legal: Cap. VIII, 20.1 – Res. SESA 496/05; Item 7.13 – Res. SESA 0414/01; Item 32.10.15 – NR 32.' },
        { id: '26', crit: 'N', text: 'Em consultórios isolados, separar a área suja da área limpa por barreira técnica e manter a distância mínima entre as cubas. Base legal: Cap. VIII, 21.2 – Res. SESA 496/05; Itens 7.13, 7.14 e 8.6 – Res. SESA 0414/01.' },
        { id: '27-h', crit: 'N', text: '(*) CME – Central de Materiais e Esterilização', isHeader: true },
        { id: '27', crit: 'N', text: '(*) Na CME simplificada, separar a área suja da área limpa por guichê de passagem. Base legal: Cap. VIII, 21.1 – Res. SESA 496/05.' },
        { id: '28', crit: 'N', text: '(*) Na CME completa, manter vestiário exclusivo, lavatório na recepção de artigos limpos, controle de temperatura/umidade e distribuição por guichê. Base legal: Cap. VIII, 22 – Res. SESA 496/05; Itens 8.10.4, 8.11.1 e 8.14 – Res. SESA 0414/01.' },
        { id: '29', crit: 'N', text: 'Manter portas e guichês fechados. Base legal: Item 8.5 – Res. SESA 0414/01.' },
        { id: '30', crit: 'N', text: 'Garantir, na área suja, iluminação e ventilação natural ou sistema de ventilação artificial. Base legal: Itens 8.7 e 8.10.1 – Res. SESA 0414/01.' },
        { id: '31-h', crit: 'N', text: 'Sanitários', isHeader: true },
        { id: '31', crit: 'N', text: 'Manter os sanitários equipados (vaso, lavatório, lixeira com tampa, papel-toalha, sabonete líquido) e higienizados. Base legal: Cap. VIII, 27 – Res. SESA 496/05.' },
        { id: '32', crit: 'N', text: 'Separar os sanitários por sexo quando houver mais de 10 pessoas simultâneas e disponibilizar sanitário adaptado para pessoa com deficiência. Base legal: Cap. VIII, 27.5 – Res. SESA 496/05.' },
        { id: '33', crit: 'N', text: 'Instalar fechamento automático na porta do sanitário quando houver comunicação direta com a área de trabalho. Base legal: Cap. VIII, 27.6 – Res. SESA 496/05.' },
        { id: '34', crit: 'N', text: 'Disponibilizar copa própria para refeições, caso os trabalhadores comam no estabelecimento. Base legal: Art. 137 – Dec. Est. nº 5.711/02.' },
        { id: '35', crit: 'N', text: 'Disponibilizar DML (Depósito de Material de Limpeza) com tanque. Base legal: Cap. VIII, 28 – Res. SESA 496/05.' },
        { id: '36', crit: 'N', text: 'Instalar o compressor fora da área do consultório, ou com proteção acústica, garantindo ar limpo, frio e seco. Base legal: Cap. IX, 37.7 – Res. SESA 496/05.' },
      ]
    },
    {
      id: 'pg-limpeza',
      titulo: '4. LIMPEZA, DESINFECÇÃO E PROCESSAMENTO DE ARTIGOS',
      itens: [
        { id: '37', crit: 'N', text: 'Disponibilizar todos os EPIs necessários: luvas, sobreluvas, avental, máscara, óculos de proteção, gorro e sapato fechado. Base legal: Cap. IX, 35 – Res. SESA 496/05; Itens 4.1 e 4.2 – Res. SESA 0414/01.' },
        { id: '38-h', crit: 'N', text: 'Desinfecção de superfícies', isHeader: true },
        { id: '38', crit: 'N', text: 'Limpar as superfícies com água e detergente neutro após cada atendimento e no final do dia, antes da desinfecção química. Base legal: Itens 7.17 e 7.28 – Res. SESA 0414/01.' },
        { id: '39', crit: 'N', text: 'Usar barreiras descartáveis (como filme de PVC) e trocá-las após cada paciente. Base legal: Itens 7.17 e 7.28 – Res. SESA 0414/01.' },
        { id: '40', crit: 'N', text: 'Identificar as soluções desinfetantes e antissépticas e controlar o prazo de validade. Base legal: Item 7.25 – Res. SESA 0414/01.' },
        { id: '41-h', crit: 'N', text: 'Limpeza dos artigos', isHeader: true },
        { id: '41', crit: 'N', text: 'Transportar os artigos contaminados em recipientes fechados até a área suja. Base legal: Item 8.9 – Res. SESA 0414/01.' },
        { id: '42', crit: 'N', text: 'Imergir os artigos em água imediatamente após o uso, quando não for possível processá-los de imediato. Base legal: Item 7.29.4 – Res. SESA 0414/01.' },
        { id: '43', crit: 'N', text: 'Limpar, enxaguar em água corrente, secar e inspecionar os artigos, verificando resíduos e corrosão. Base legal: Item 7.29.5 – Res. SESA 0414/01.' },
        { id: '44-h', crit: 'N', text: 'Esterilização dos artigos', isHeader: true },
        { id: '44', crit: 'N', text: 'Fazer o monitoramento biológico da esterilização semanalmente. Base legal: Cap. XI, 50 – Res. SESA 496/05.' },
        { id: '45', crit: 'N', text: 'Fazer o monitoramento químico externo (por embalagem) e interno (por ciclo). Base legal: Item 7.29.7.1 – Res. SESA 0414/01.' },
        { id: '46', crit: 'N', text: 'Fazer o monitoramento físico (tempo, temperatura e pressão) em cada ciclo. Base legal: Item 7.29.7.1 – Res. SESA 0414/01.' },
        { id: '47', crit: 'N', text: 'Registrar todos os monitoramentos biológicos, químicos e físicos realizados. Base legal: Cap. XI, 50 – Res. SESA 496/05.' },
        { id: '48-h', crit: 'N', text: 'Acondicionamento dos artigos', isHeader: true },
        { id: '48', crit: 'N', text: 'Guardar os artigos esterilizados em área limpa e exclusiva, seca e afastada de fontes de água. Base legal: Cap. X, 42 – Res. SESA 496/05.' },
        { id: '49', crit: 'N', text: 'Acondicionar os artigos esterilizados em pacotes individuais, com selagem íntegra. Base legal: Cap. X, 41.4 – Res. SESA 496/05.' },
        { id: '50', crit: 'N', text: 'Usar embalagens indicadas pelo Ministério da Saúde, identificadas com data, validade e responsável pelo preparo. Base legal: Cap. X, 43 – Res. SESA 496/05.' },
        { id: '51', crit: 'N', text: 'Não reprocessar produtos de uso único. Base legal: RDC 156/2006; RE nº 2.605/2006.' },
      ]
    },
    {
      id: 'pg-residuos',
      titulo: '5. GERENCIAMENTO DE RESÍDUOS DE SERVIÇOS DE SAÚDE',
      itens: [
        { id: '52', crit: 'N', text: 'Acondicionar os resíduos infectantes em recipiente identificado, com simbologia de risco biológico e tampa sem contato manual. Base legal: Art. 14 e 17 – RDC 222/18; Item 6.5 – Res. SESA 0414/01.' },
        { id: '53', crit: 'N', text: 'Acondicionar os perfurocortantes em recipiente rígido e identificado, sem passar de 3/4 da capacidade. Base legal: Art. 86 – RDC 222/18; Cap. XVIII, 68 – Res. SESA 496/05.' },
        { id: '54', crit: 'N', text: 'Instalar suporte exclusivo para o coletor de perfurocortantes, em altura que permita ver a abertura de descarte. Base legal: Item 32.5.3.2.1 – NR 32.' },
        { id: '55', crit: 'N', text: 'Acondicionar os resíduos químicos com identificação de símbolo e frase de risco. Base legal: Anexo II – RDC 222/18; Cap. XVIII, 69 – Res. SESA 496/05.' },
        { id: '56', crit: 'N', text: 'Acondicionar os resíduos com mercúrio (amálgama) em recipiente rígido, vedado e sob selo d\'água. Base legal: Cap. XVIII, 70 – Res. SESA 496/05; Item 6.6 – Res. SESA 0414/01.' },
      ]
    },
    {
      id: 'pg-outras',
      titulo: '6. OUTRAS NÃO CONFORMIDADES',
      itens: [
        { id: '57', crit: 'N', text: 'Manter os medicamentos e materiais odontológicos dentro do prazo de validade. Base legal: Cap. XV, 60 – Res. SESA 496/05.' },
      ]
    },
  ]
}
