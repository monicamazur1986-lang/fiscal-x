// Gerado a partir de src/app/roteiros/[id]/page.tsx — dados do roteiro
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData } from './tipos';

// Transcrito do "Roteiro Único de Inspeção — RDC 611/2022 + INs 90-97/2021"
// (planilha consolidada e conferida em 24/09/2026, anexada pela usuária),
// que unifica num só roteiro Sim/Não/NA as abas antes separadas de estrutura
// física, condutas, salas e equipamentos de radiografia convencional,
// mamografia, tomografia computadorizada e ressonância magnética, mais os
// itens de gestão/proteção radiológica direto da RDC 611/2022. Diferente dos
// ROI da ANVISA (checklistDoRoi, nota 0-5), este roteiro já nasceu no mesmo
// formato Sim/Não/NA do resto do sistema — não precisou de adaptação.
//
// A planilha original tinha itens de tomografia e ressonância magnética
//arquivados nas abas erradas (RMN continha itens de TC da IN 93, e ETC
// continha itens de ressonância da IN 97); a própria planilha já documenta
// essa reclassificação (coluna "Nota de revisão"), e os itens abaixo já
// seguem a classificação corrigida. A fonte não traz coluna de criticidade
// (I/N/R) — a classificação abaixo é um julgamento próprio, mesmo critério
// usado no roteiro de dedetizadoras: o que é condição de funcionamento ou
// segurança direta do paciente/trabalhador vira I; a maior parte, dever
// jurídico mas não impeditivo, vira N; o que é boa prática sem exigência
// direta vira R.
export const roteiroUnicoRadiologiaChecklist: ChecklistData = {
  titulo: 'Roteiro Único de Inspeção — Radiologia Diagnóstica',
  subtitulo: 'RDC Anvisa nº 611/2022 e Instruções Normativas nº 90 a 97/2021',
  categoria: 'SAÚDE',
  lei: 'RDC Anvisa nº 611/2022',
  especialidade: 'RADIOLOGIA DIAGNÓSTICA (RX, MAMOGRAFIA, TOMOGRAFIA E RESSONÂNCIA)',
  secoes: [
    {
      id: 'ru-gestao',
      titulo: '1. GESTÃO, DOCUMENTAÇÃO E ESTRUTURA',
      itens: [
        { id: 'RU-001', crit: 'N', text: 'O serviço mantém um exemplar da Resolução 611/2022 Anvisa. Base legal: RDC 611/2022.' },
        { id: 'RU-002', crit: 'N', text: 'É assegurado que cada membro da equipe possa consultar a Resolução 611/2022 Anvisa. Base legal: RDC 611/2022.' },
        { id: 'RU-003', crit: 'I', text: 'Existe um profissional legalmente habilitado, formalmente designado pelo Responsável Legal (RT). Base legal: RDC 611/2022.' },
        { id: 'RU-004', crit: 'I', text: 'Existe um RT substituto legalmente habilitado, formalmente designado pelo Responsável Legal (RT). Base legal: RDC 611/2022.' },
        { id: 'RU-005', crit: 'I', text: 'Os resultados do Levantamento Radiométrico estão satisfatórios e atualizados, em conformidade com os níveis de restrição de dose estabelecidos na Resolução 611/2022 Anvisa e sua respectiva IN. Base legal: RDC 611/2022.' },
        { id: 'RU-006', crit: 'N', text: 'O serviço implementou o Programa da Garantia da Qualidade, que contempla, no mínimo, o gerenciamento das tecnologias, dos processos e dos riscos inerentes ao serviço de radiologia diagnóstica ou intervencionista, e o mesmo está atualizado. Base legal: RDC 611/2022.' },
        { id: 'RU-007', crit: 'I', text: 'Possui Programa de Proteção Radiológica que contemple no mínimo medida de prevenção, de controle, de vigilância e monitoramento, para garantir a segurança e a qualidade dos procedimentos radiológicos. Base legal: RDC 611/2022.' },
        { id: 'RU-008', crit: 'N', text: 'O serviço implementou o Programa de Educação Permanente para toda a equipe, em conformidade com o disposto na Resolução 611/2022 Anvisa. Base legal: RDC 611/2022.' },
        { id: 'RU-009', crit: 'I', text: 'A licença de funcionamento/alvará sanitário atualizado está afixado em local visível ao público. Base legal: RDC 611/2022.' },
        { id: 'RU-010', crit: 'I', text: 'Todas as pessoas que trabalham com radiação são monitoradas. Base legal: RDC 611/2022.' },
        { id: 'RU-011', crit: 'N', text: 'Os dados de monitoração individual estão devidamente assentados. Base legal: RDC 611/2022.' },
        { id: 'RU-012', crit: 'N', text: 'Os dados de monitoração individual são informados, e com ciência, ao pessoal monitorado. Base legal: RDC 611/2022.' },
        { id: 'RU-013', crit: 'I', text: 'No caso de doses efetivas elevadas (100 mSv ao ano ou 20 mSv ao mês), os resultados/relatório das investigações estão assentados. Base legal: RDC 611/2022.' },
        { id: 'RU-014', crit: 'N', text: 'O relatório de doses é arquivado e guardado por 30 anos após o término da ocupação, ou até atingir 75 anos de idade. Base legal: NR-32 (complementar).' },
        { id: 'RU-015', crit: 'N', text: 'Existe uma cópia do projeto básico de arquitetura aprovado pela VISA disponível no serviço. Base legal: RDC 50/2002 e norma estadual indicada.' },
        { id: 'RU-016', crit: 'N', text: 'A construção está de acordo com o projeto arquitetônico aprovado pela VISA. Base legal: RDC 50/2002 e norma estadual indicada.' },
        { id: 'RU-017', crit: 'N', text: 'A circulação do público é restrita às áreas livres. Base legal: RDC 611/2022.' },
      ]
    },
    {
      id: 'ru-protocolos',
      titulo: '2. PROTOCOLOS E CONDUTA',
      itens: [
        { id: 'RU-018', crit: 'I', text: 'O Responsável Técnico (ou seu substituto) permanece no serviço durante o período de atendimento, a fim de assegurar que os procedimentos radiológicos a que são submetidos os pacientes estão em conformidade com os princípios e requisitos de radioproteção. Base legal: RDC 611/2022.' },
        { id: 'RU-019', crit: 'N', text: 'O dosímetro individual é utilizado apenas nessa instituição. Base legal: RDC 611/2022.' },
        { id: 'RU-020', crit: 'N', text: 'Após a jornada de trabalho, os dosímetros são guardados em local seguro, isento de radiação, baixa umidade, temperatura amena, junto ao dosímetro padrão. Base legal: RDC 611/2022.' },
        { id: 'RU-021', crit: 'N', text: 'No caso de indivíduos que trabalham em mais de um serviço, os titulares tomam as medidas necessárias para que a soma das exposições ocupacionais não ultrapassem os limites previstos no regulamento. Base legal: RDC 611/2022.' },
        { id: 'RU-022', crit: 'N', text: 'Os procedimentos radiológicos realizados são assentados em livro próprio ou informatizado, com data da realização, identificação do paciente, indicação clínica do exame (motivo da solicitação) e a técnica utilizada. Base legal: RDC 611/2022.' },
        { id: 'RU-023', crit: 'N', text: 'Existem registros atualizados de manutenção preventiva/corretiva periódica dos equipamentos de RX e processadoras. Base legal: RDC 611/2022.' },
        { id: 'RU-024', crit: 'R', text: 'Estão afixadas na sala de espera orientações de proteção radiológica para pacientes e acompanhantes. Base legal: RDC 611/2022.' },
        { id: 'RU-025', crit: 'I', text: 'Todos os profissionais ocupacionalmente expostos são maiores de 18 anos. Base legal: RDC 611/2022.' },
      ]
    },
    {
      id: 'ru-salas-rx',
      titulo: '3. SALAS DE RADIOGRAFIA/FLUOROSCOPIA',
      itens: [
        { id: 'RU-026', crit: 'N', text: 'O layout da sala está de acordo com o projeto aprovado pela VISA. Base legal: RDC 50/2002 e norma estadual indicada.' },
        { id: 'RU-027', crit: 'I', text: 'As dimensões da sala estão de acordo com a RDC nº 50 (distância de 1,50 m do ponto focal até qualquer parede ou barreira de proteção, observando-se o limite de deslocamento máximo do tubo). Base legal: RDC 50/2002 e norma estadual indicada.' },
        { id: 'RU-028', crit: 'I', text: 'Existe apenas um equipamento de Raios X instalado na sala. Base legal: IN 90/2021.' },
        { id: 'RU-029', crit: 'I', text: 'A sala de Raios X oferece segurança radiológica ao público e profissionais não ocupacionalmente expostos (verificar por meio do Laudo de Radiometria). Base legal: IN 90/2021.' },
        { id: 'RU-030', crit: 'I', text: 'Existe cabine de comando, com dimensões e blindagem suficiente para proteção do operador. Base legal: RDC 611/2022.' },
        { id: 'RU-031', crit: 'N', text: 'A cabine de comando permite ao operador, na posição de disparo, eficaz comunicação e observação visual do paciente. Base legal: RDC 611/2022.' },
        { id: 'RU-032', crit: 'N', text: 'A localização da cabine de comando está posicionada de modo que, durante as exposições, nenhum indivíduo possa entrar na sala sem ser notado pelo operador. Base legal: RDC 611/2022.' },
        { id: 'RU-033', crit: 'N', text: 'Existe luz vermelha acima da porta de entrada com advertência: "Não entre quando a luz estiver acesa". Base legal: RDC 611/2022.' },
        { id: 'RU-034', crit: 'N', text: 'Existe na porta de acesso um símbolo internacional de presença da radiação e advertência de entrada restrita. Base legal: RDC 611/2022.' },
      ]
    },
    {
      id: 'ru-rx-equipamento',
      titulo: '4. RADIOGRAFIA CONVENCIONAL — EQUIPAMENTO',
      itens: [
        { id: 'RU-035', crit: 'N', text: 'A filtração nominal total permanente do feixe útil de radiação é de, no mínimo, equivalente a 2,5 mm de alumínio. Base legal: IN 90/2021.' },
        { id: 'RU-036', crit: 'I', text: 'A blindagem do cabeçote apresenta nível mínimo de radiação de fuga, restringida à taxa de kerma no ar de 1 mGy/h a 1 metro do ponto focal, quando operado em condições de ensaio de fuga, comprovado por certificado de adequação emitido pelo fabricante na instalação do tubo de raio X. Base legal: IN 90/2021.' },
        { id: 'RU-037', crit: 'N', text: 'Possui diafragma com localização luminosa para limitar o campo de radiação à região de interesse clínico, e abre simetricamente (para equipamentos com distância foco-filme variável). Base legal: IN 90/2021.' },
        { id: 'RU-038', crit: 'N', text: 'Possui sistema para identificar a perpendicularidade do feixe de radiação ao plano do receptor de imagem e para ajustar o centro do feixe ao centro do receptor. Base legal: IN 90/2021.' },
        { id: 'RU-039', crit: 'N', text: 'O cabeçote apresenta-se estável e íntegro, sem movimento em falso, sem rachaduras e sem vazamento de óleo, e a instalação elétrica está intacta (lâmpadas indicadoras, cabos, conectores etc.). Base legal: IN 90/2021.' },
        { id: 'RU-040', crit: 'N', text: 'No painel de comando os parâmetros operacionais (tensão do tubo, filtração inerente e adicional, posição do ponto focal, distância fonte-receptor de imagem, tamanho de campo, tempo e corrente do tubo ou seu produto) estão claramente indicados no equipamento. Base legal: IN 90/2021.' },
        { id: 'RU-041', crit: 'N', text: 'Ocorre emissão de sinal luminoso e/ou sonoro no painel de comando quando o feixe de raios X é acionado. Base legal: IN 90/2021.' },
        { id: 'RU-042', crit: 'I', text: 'A emissão do feixe de raios X ocorre somente enquanto durar a pressão intencional sobre o botão disparador, exige alívio e nova pressão para repetir a exposição, ou está instalado de forma que dificulte exposição acidental. Base legal: IN 90/2021.' },
        { id: 'RU-043', crit: 'I', text: 'Existem vestimentas plumbíferas para pacientes, equipe e acompanhantes. Base legal: RDC 611/2022.' },
        { id: 'RU-044', crit: 'N', text: 'As vestimentas plumbíferas estão em bom estado de conservação e higiene. Base legal: RDC 611/2022.' },
        { id: 'RU-045', crit: 'N', text: 'O comprimento do cabo disparador é de no mínimo 2 m (equipamento móvel). Base legal: IN 90/2021.' },
      ]
    },
    {
      id: 'ru-mamografia',
      titulo: '5. MAMOGRAFIA — EQUIPAMENTO',
      itens: [
        { id: 'RU-046', crit: 'N', text: 'A filtração total permanente do feixe útil de radiação atende ao mínimo exigido conforme a combinação alvo/filtro utilizada (Mo/Mo, Mo/Rh, Rh/Rh, W/Mo ou W/Rh). Base legal: RDC 611/2022.' },
        { id: 'RU-047', crit: 'I', text: 'A blindagem do cabeçote apresenta nível mínimo de radiação de fuga, restringida à taxa de kerma no ar de 1 mGy/h a 1 metro do ponto focal, comprovado por certificado de adequação emitido pelo fabricante na instalação do tubo de raio X. Base legal: RDC 611/2022.' },
        { id: 'RU-048', crit: 'N', text: 'O equipamento possui sistema de filtração adicional. Base legal: IN 92/2021.' },
        { id: 'RU-049', crit: 'N', text: 'O equipamento possui suporte de receptor de imagem (bucky) com grade antidifusora. Base legal: IN 92/2021.' },
        { id: 'RU-050', crit: 'N', text: 'O equipamento possui bandeja de compressão com fixação adequada. Base legal: RDC 611/2022.' },
        { id: 'RU-051', crit: 'N', text: 'O equipamento possui sistema de colimação. Base legal: IN 92/2021.' },
        { id: 'RU-052', crit: 'N', text: 'O tamanho nominal do ponto focal não é superior a 0,4 mm. Base legal: RDC 611/2022.' },
        { id: 'RU-053', crit: 'N', text: 'Observa-se sinal luminoso ou sonoro no painel de comando quando o feixe de raios X é emitido. Base legal: IN 92/2021.' },
        { id: 'RU-054', crit: 'N', text: 'O equipamento tem indicação no painel de controle dos parâmetros básicos (Tensão kVp, Corrente mA, e Tempo s ou o produto corrente x tempo mAs). Base legal: IN 92/2021.' },
        { id: 'RU-055', crit: 'I', text: 'Existe sistema para impedir que a distância foco-pele seja não inferior a 50 cm. Base legal: IN 92/2021.' },
        { id: 'RU-056', crit: 'N', text: 'O dispositivo para manter compressão firme na mama movimenta-se adequadamente (força de compressão entre 15 a 20 kg). Base legal: RDC 611/2022.' },
        { id: 'RU-057', crit: 'N', text: 'O equipamento dispõe de Controle Automático de Exposição. Base legal: IN 92/2021.' },
        { id: 'RU-058', crit: 'N', text: 'Existe uma indicação no painel de comando quando o controle automático de exposição é utilizado. Base legal: IN 92/2021.' },
        { id: 'RU-059', crit: 'N', text: 'O serviço possui monitor (3 a 5 MP) específico para laudos em mamografia. Base legal: IN 92/2021.' },
        { id: 'RU-060', crit: 'N', text: 'O serviço possui processadora específica e exclusiva para mamografia convencional. Base legal: IN 92/2021.' },
        { id: 'RU-061', crit: 'N', text: 'O serviço possui negatoscópio específico para mamografia. Base legal: IN 92/2021.' },
        { id: 'RU-062', crit: 'N', text: 'O setor dispõe de fantoma de mama para testes de qualidade de imagem. Base legal: IN 92/2021.' },
        { id: 'RU-063', crit: 'I', text: 'A qualidade de imagem do fantoma mamográfico é avaliada diariamente e alcança o critério mínimo (fibra e massa de 0,75 mm, microcalcificação de 0,32 mm), verificado nas radiografias. Base legal: IN 92/2021.' },
      ]
    },
    {
      id: 'ru-sala-tomografia',
      titulo: '6. SALA DE TOMOGRAFIA',
      itens: [
        { id: 'RU-064', crit: 'N', text: 'As dimensões da sala estão de acordo com a RDC nº 50 (distância de 1,0 m das laterais da mesa às paredes e 0,60 m das laterais do gantry até a parede mais próxima). Base legal: RDC 50/2002 e norma estadual indicada.' },
        { id: 'RU-065', crit: 'I', text: 'A sala de TC oferece segurança radiológica ao público e profissionais não ocupacionalmente expostos (verificar por meio do Laudo de Radiometria). Base legal: IN 93/2021.' },
        { id: 'RU-066', crit: 'I', text: 'Existe sala de comando, com dimensões e blindagem suficiente para proteção do operador. Base legal: RDC 611/2022.' },
        { id: 'RU-067', crit: 'N', text: 'A sala de comando permite ao operador, na posição de disparo, eficaz comunicação e observação visual do paciente. Base legal: RDC 611/2022.' },
        { id: 'RU-068', crit: 'N', text: 'A localização da sala de comando está posicionada de modo que, durante as exposições, nenhum indivíduo possa entrar na sala sem ser notado pelo operador. Base legal: RDC 611/2022.' },
      ]
    },
    {
      id: 'ru-tomografia-equipamento',
      titulo: '7. TOMOGRAFIA COMPUTADORIZADA — EQUIPAMENTO',
      itens: [
        { id: 'RU-069', crit: 'N', text: 'A filtração total permanente do feixe útil de radiação é de, no mínimo, o equivalente a 2,5 mm de alumínio. Base legal: RDC 611/2022.' },
        { id: 'RU-070', crit: 'N', text: 'Existem meios que permitam a determinação visual do plano de referência. Base legal: RDC 611/2022.' },
        { id: 'RU-071', crit: 'I', text: 'Existe dispositivo que permita ao operador interromper, a qualquer instante, qualquer varredura de duração maior que 0,5 segundos. Base legal: RDC 611/2022.' },
        { id: 'RU-072', crit: 'N', text: 'É possível visualizar, no painel de controle, os parâmetros de técnica, incluindo espessura de corte, colimação e incremento de varredura, antes do início de uma série. Base legal: RDC 611/2022.' },
        { id: 'RU-073', crit: 'N', text: 'O equipamento possui meios para ajustar os números de CT, de modo que os dados de calibração do fantoma com água ou material equivalente produzam números iguais a 0 (zero). Base legal: IN 93/2021.' },
        { id: 'RU-074', crit: 'N', text: 'Possui modulação automática de corrente (aparelhos novos, a partir de 27/05/2021). Base legal: IN 93/2021.' },
        { id: 'RU-075', crit: 'N', text: 'Possui protocolos pediátricos. Base legal: IN 93/2021.' },
        { id: 'RU-076', crit: 'N', text: 'Possui tecnologia helicoidal (aparelhos novos a partir de 27/05/2021). Base legal: IN 93/2021.' },
        { id: 'RU-077', crit: 'N', text: 'O aparelho possui indicação do Índice de Dose em Tomografia Computadorizada Ponderado (CTDIW) ou Volumétrico (CTDIVOL) e do Produto Dose x Comprimento (DLP), para equipamentos comercializados após a publicação desta Instrução Normativa (27/05/2021). Base legal: IN 93/2021.' },
        { id: 'RU-078', crit: 'N', text: 'O aparelho apresenta o relatório de dose em padrão DICOM, para equipamentos comercializados após a publicação desta Instrução Normativa. Base legal: IN 93/2021.' },
        { id: 'RU-079', crit: 'N', text: 'Existe a emissão de sinal sonoro e luminoso localizado no painel de controle do equipamento, enquanto durar a exposição radiográfica. Base legal: IN 93/2021.' },
        { id: 'RU-080', crit: 'N', text: 'O setor dispõe de fantomas para calibrações e testes de constância. Base legal: IN 93/2021.' },
        { id: 'RU-081', crit: 'I', text: 'Existem vestimentas plumbíferas para pacientes, equipe e acompanhantes. Base legal: RDC 611/2022.' },
        { id: 'RU-082', crit: 'N', text: 'As vestimentas plumbíferas estão em bom estado de conservação e higiene. Base legal: RDC 611/2022.' },
      ]
    },
    {
      id: 'ru-ressonancia',
      titulo: '8. RESSONÂNCIA MAGNÉTICA — SALA/PROCESSO',
      itens: [
        { id: 'RU-083', crit: 'N', text: 'As salas do sistema de ressonância magnética dispõem de isolamento acústico, de forma a atender os limites de exposição a níveis de ruído acústico estabelecidos nas normativas aplicáveis. Base legal: IN 97/2021.' },
        { id: 'RU-084', crit: 'N', text: 'O leiaute da sala está de acordo com o Projeto Básico de Arquitetura aprovado. Base legal: RDC 50/2002 e norma estadual indicada.' },
        { id: 'RU-085', crit: 'I', text: 'As salas de exames de equipamentos que utilizam líquidos criogênicos com tubo Quench possuem a abertura da porta de acesso para fora do ambiente. Base legal: IN 97/2021.' },
        { id: 'RU-086', crit: 'I', text: 'A sala de exames possui sinalização nas portas de acesso, informando os riscos e a proibição da entrada de pessoas com implantes ou outros objetos incompatíveis com a tecnologia, em linguagem ou simbologia internacionalmente aceita, compreensível para os indivíduos do público. Base legal: IN 97/2021.' },
        { id: 'RU-087', crit: 'I', text: 'Possui sistema de evacuação massiva de gases criogênicos. Base legal: IN 97/2021.' },
        { id: 'RU-088', crit: 'N', text: 'O serviço dispõe de sistema de comunicação entre a sala de comando e a sala de exames, que permita manter contato audiovisual com o paciente durante toda a realização do procedimento. Base legal: IN 97/2021.' },
        { id: 'RU-089', crit: 'N', text: 'O serviço de saúde classifica seus ambientes conforme os critérios da IN (zonas I, II, III e IV). Base legal: IN 97/2021.' },
        { id: 'RU-090', crit: 'I', text: 'O serviço de saúde possui sistema de detecção de metais para monitoramento do acesso de pessoas e objetos às zonas III e IV, em quantidade compatível com o número de salas de exame. Base legal: IN 97/2021.' },
        { id: 'RU-091', crit: 'I', text: 'O serviço garante que nenhuma pessoa entre nas zonas III ou IV com o magneto gerando campo magnético, portando implantes ou objetos incompatíveis que comprometam a segurança ou qualidade do procedimento. Base legal: IN 97/2021.' },
        { id: 'RU-092', crit: 'N', text: 'O serviço garante que nenhum paciente seja submetido a procedimento radiológico sem que atenda aos critérios clínicos e de segurança estabelecidos nas normativas aplicáveis. Base legal: IN 97/2021.' },
        { id: 'RU-093', crit: 'N', text: 'O serviço implementou medidas para mitigar os riscos de eventos adversos relacionados ao procedimento radiológico. Base legal: IN 97/2021.' },
        { id: 'RU-094', crit: 'N', text: 'O serviço de saúde provê proteção auditiva para o paciente e para o acompanhante ou profissional que precisar permanecer dentro da sala de exames, de modo a não exceder os limites de ruído acústico estabelecidos nas normativas aplicáveis. Base legal: IN 97/2021.' },
      ]
    },
    {
      id: 'ru-procedimentos',
      titulo: '9. PROCEDIMENTOS RADIOLÓGICOS',
      itens: [
        { id: 'RU-095', crit: 'I', text: 'É proibida a permanência de pessoas alheias ao exame na sala de RX. Base legal: RDC 611/2022.' },
        { id: 'RU-096', crit: 'N', text: 'O técnico mantém-se dentro da cabine e costuma observar o paciente durante os disparos. Base legal: RDC 611/2022.' },
        { id: 'RU-097', crit: 'N', text: 'Quando necessário, quem segura ou conforta o paciente é o acompanhante, em caráter voluntário. Base legal: RDC 611/2022.' },
        { id: 'RU-098', crit: 'I', text: 'É obrigatória ao acompanhante, durante as exposições, a utilização de equipamento de proteção individual compatível com o tipo de procedimento radiológico e com a energia da radiação, com atenuação maior ou igual a 0,25 mm equivalente de chumbo. Base legal: RDC 611/2022.' },
        { id: 'RU-099', crit: 'N', text: 'O técnico utiliza tabela de técnicas radiográficas de acordo com o rendimento de cada equipamento. Base legal: RDC 611/2022.' },
        { id: 'RU-100', crit: 'N', text: 'O técnico colima o feixe somente à região de interesse. Base legal: IN 90/2021.' },
        { id: 'RU-101', crit: 'N', text: 'As portas são mantidas fechadas durante os exames. Base legal: RDC 611/2022.' },
        { id: 'RU-102', crit: 'I', text: 'Os profissionais ocupacionalmente expostos utilizam sempre os dosímetros individuais. Base legal: RDC 611/2022.' },
        { id: 'RU-103', crit: 'N', text: 'Quando não estiver em uso, o dosímetro é mantido junto ao dosímetro padrão em local seguro da área livre. Base legal: RDC 611/2022.' },
        { id: 'RU-104', crit: 'N', text: 'Os dosímetros individuais de corpo inteiro são utilizados no tronco. Base legal: RDC 611/2022.' },
        { id: 'RU-105', crit: 'I', text: 'O técnico protege-se da radiação espalhada por vestimenta ou barreiras protetoras. Base legal: RDC 611/2022.' },
        { id: 'RU-106', crit: 'N', text: 'Quando é necessário o técnico operador usar avental plumbífero, o dosímetro individual é colocado na parte externa. Base legal: RDC 611/2022.' },
        { id: 'RU-107', crit: 'I', text: 'Quando possível, os órgãos mais sensíveis do paciente são protegidos com blindagem adequada (0,5 mm de Pb) quando expostos diretamente ao feixe de RX. Base legal: RDC 611/2022.' },
        { id: 'RU-108', crit: 'I', text: 'Em exames em leitos, em ambientes coletivos, os demais pacientes são protegidos por barreiras protetoras (0,50 mm Pb) ou afastados a pelo menos 2 metros do cabeçote, no caso de RX transportável. Base legal: RDC 611/2022.' },
        { id: 'RU-109', crit: 'N', text: 'O técnico protege-se da radiação espalhada afastando-se pelo menos 2 m do ponto de radiação e por vestimentas ou barreiras protetoras, no caso de RX transportável. Base legal: RDC 611/2022.' },
      ]
    },
    {
      id: 'ru-camara-escura',
      titulo: '10. SALA DE LAUDOS/CÂMARA ESCURA',
      itens: [
        { id: 'RU-110', crit: 'N', text: 'O leiaute da câmara escura está de acordo com o projeto aprovado pela VISA. Base legal: RDC 50/2002 e norma estadual indicada.' },
        { id: 'RU-111', crit: 'N', text: 'Existe vedação suficiente contra entrada de luz (se necessário, revelar filme virgem). Base legal: RDC 611/2022.' },
        { id: 'RU-112', crit: 'N', text: 'Existe sistema de exaustão de ar em funcionamento. Base legal: RDC 611/2022.' },
        { id: 'RU-113', crit: 'N', text: 'As paredes possuem revestimento resistente à ação das substâncias químicas utilizadas. Base legal: RDC 611/2022.' },
        { id: 'RU-114', crit: 'N', text: 'O piso é anticorrosivo, impermeável e antiderrapante. Base legal: RDC 611/2022.' },
        { id: 'RU-115', crit: 'N', text: 'Existe sistema de iluminação de segurança, localizado à distância não inferior a 1,2 m do ponto de manipulação dos filmes e chassis. Base legal: RDC 611/2022.' },
        { id: 'RU-116', crit: 'N', text: 'Os chassis e écrans estão íntegros (chassis sem travas quebradas, amassados etc.; écrans limpos, sem manchas, sem pontos de pressão prematura etc.). Base legal: RDC 611/2022.' },
        { id: 'RU-117', crit: 'N', text: 'A processadora é específica e exclusiva para mamografia. Base legal: IN 92/2021.' },
        { id: 'RU-118', crit: 'N', text: 'A câmara escura e a(s) processadora(s) são mantidas limpas (processadora automática). Base legal: RDC 611/2022.' },
        { id: 'RU-119', crit: 'N', text: 'Na câmara escura para revelação manual estão disponíveis cronômetro, termômetro e tabela de tempos e temperatura de revelação. Base legal: RDC 611/2022.' },
        { id: 'RU-120', crit: 'N', text: 'Os negatoscópios apresentam iluminação intensa e uniforme, na câmara clara. Base legal: RDC 611/2022.' },
        { id: 'RU-121', crit: 'N', text: 'A posição da iluminação da sala evita reflexos nos negatoscópios. Base legal: RDC 611/2022.' },
      ]
    },
    {
      id: 'ru-gestao-pessoal',
      titulo: '11. GESTÃO, DOCUMENTAÇÃO E PESSOAL (RDC 611/2022)',
      itens: [
        { id: 'RU-122', crit: 'N', text: 'O serviço possui estrutura organizacional com cadeia hierárquica, responsabilidades definidas, cultura de segurança e melhoria contínua. Base legal: RDC 611/2022, art. 4º.' },
        { id: 'RU-123', crit: 'N', text: 'O Projeto Básico de Arquitetura contém relação de equipamentos, leiaute, salas de controle, posicionamento, visores, limites de deslocamento, janelas, mobiliário e dispositivos de segurança. Base legal: RDC 611/2022, art. 6º.' },
        { id: 'RU-124', crit: 'I', text: 'O projeto de blindagem foi elaborado e assinado por profissional habilitado, aprovado pelo responsável legal e pela autoridade sanitária antes dos demais itens, quando aplicável. Base legal: RDC 611/2022, art. 7º e 8º.' },
        { id: 'RU-125', crit: 'N', text: 'A iluminação da sala de interpretação/laudos é adequada, e qualquer alteração de instalação, equipamento ou parâmetro de blindagem é previamente aprovada ou comunicada à autoridade sanitária. Base legal: RDC 611/2022, art. 9º a 11.' },
        { id: 'RU-126', crit: 'N', text: 'A equipe multiprofissional está dimensionada de acordo com o perfil de demanda e as normas aplicáveis. Base legal: RDC 611/2022, art. 12.' },
        { id: 'RU-127', crit: 'I', text: 'Existe supervisor de proteção radiológica formalmente designado, legalmente habilitado, com substituto(s), atribuições definidas e autoridade para interromper atividade insegura. Base legal: RDC 611/2022, art. 14.' },
        { id: 'RU-128', crit: 'N', text: 'O Programa de Educação Permanente contempla treinamento inicial e anual, treinamento antes de novos processos/pessoas, avaliação de eficácia e registros completos. Base legal: RDC 611/2022, art. 15, §1º a §3º.' },
        { id: 'RU-129', crit: 'N', text: 'A documentação é rastreável e arquivada pelo prazo aplicável, incluindo PBA, procedimentos, inventário regularizado, relação nominal da equipe e evidências dos três programas. Base legal: RDC 611/2022, art. 16 e 17.' },
        { id: 'RU-130', crit: 'N', text: 'Existem procedimentos para comunicação, baixa, destino, guarda e descarte seguro de serviços ou equipamentos desativados. Base legal: RDC 611/2022, art. 18 a 20.' },
        { id: 'RU-131', crit: 'N', text: 'O responsável legal assegura recursos, acesso da autoridade sanitária e cumprimento da RDC; a equipe conhece suas responsabilidades e comunica eventos, gravidez e riscos. Base legal: RDC 611/2022, art. 21 a 23.' },
      ]
    },
    {
      id: 'ru-qualidade',
      titulo: '12. GARANTIA DA QUALIDADE E TECNOLOGIA',
      itens: [
        { id: 'RU-132', crit: 'N', text: 'Os produtos estão regularizados, são usados conforme finalidade e fabricante, e o gerenciamento tecnológico cobre seleção, aquisição, instalação, manutenção, descarte e rastreabilidade. Base legal: RDC 611/2022, art. 25 a 31.' },
        { id: 'RU-133', crit: 'I', text: 'Existem padrões de qualidade de imagem, testes de aceitação e constância, manutenção, calibração rastreável dos instrumentos e repetição dos testes após ajustes ou alterações. Base legal: RDC 611/2022, art. 28 a 31.' },
        { id: 'RU-134', crit: 'I', text: 'Quando há nível de restrição, o equipamento é suspenso ou usado apenas em urgência com parecer formal, e existe plano documentado de adequação e prevenção de recorrência. Base legal: RDC 611/2022, art. 33.' },
      ]
    },
    {
      id: 'ru-riscos',
      titulo: '13. PROCESSOS E GERENCIAMENTO DE RISCOS',
      itens: [
        { id: 'RU-135', crit: 'N', text: 'Os procedimentos são realizados por profissionais habilitados e solicitados por profissional habilitado, com técnicas adequadas e protocolos escritos, atualizados, acessíveis e conhecidos pela equipe. Base legal: RDC 611/2022, art. 34 a 38.' },
        { id: 'RU-136', crit: 'N', text: 'O serviço identifica, analisa, trata, monitora, comunica e investiga riscos, falhas e incidentes, executando ações preventivas/corretivas documentadas. Base legal: RDC 611/2022, art. 39 a 41.' },
      ]
    },
    {
      id: 'ru-protecao-radiologica',
      titulo: '14. PROTEÇÃO RADIOLÓGICA (RDC 611/2022)',
      itens: [
        { id: 'RU-137', crit: 'I', text: 'Os procedimentos observam justificação e otimização, considerando técnica, equipamento, qualidade de imagem e níveis de referência de diagnóstico para adultos e pediatria. Base legal: RDC 611/2022, art. 43 e 44.' },
        { id: 'RU-138', crit: 'I', text: 'As exposições ocupacionais, de gestantes e do público são controladas dentro dos limites aplicáveis, com restrições de 0,5 mSv/ano para áreas livres e 5 mSv/ano para áreas controladas. Base legal: RDC 611/2022, art. 45 a 49.' },
        { id: 'RU-139', crit: 'I', text: 'Os ambientes são classificados, sinalizados e controlados, com barreiras físicas adequadas, acesso restrito e somente equipamentos indispensáveis. Base legal: RDC 611/2022, art. 50 e 51.' },
        { id: 'RU-140', crit: 'I', text: 'São controlados acompanhantes, imobilização, EPIs/EPCs, quantidade e integridade das vestimentas, distância/posicionamento da equipe, exames móveis e proteção de órgãos radiossensíveis. Base legal: RDC 611/2022, art. 55 a 61.' },
        { id: 'RU-141', crit: 'N', text: 'O levantamento radiométrico contém croqui, identificação, instrumentação/calibração, fatores de operação, pontos de leitura, estimativas, conclusões, assinaturas, e é renovado a cada quatro anos ou após alterações relevantes. Base legal: RDC 611/2022, art. 62 a 64.' },
        { id: 'RU-142', crit: 'N', text: 'A monitoração individual é realizada durante a jornada/área controlada, com guarda correta, registros, comunicação dos resultados, investigação de doses elevadas e manutenção dos históricos ocupacionais. Base legal: RDC 611/2022, art. 65 a 70.' },
        { id: 'RU-143', crit: 'N', text: 'O serviço mantém programa e registros de vigilância da saúde ocupacional, investigação e resposta a exposições acidentais, incluindo comunicação à autoridade sanitária quando aplicável. Base legal: RDC 611/2022, art. 71 a 76.' },
      ]
    },
    {
      id: 'ru-procedimentos-rdc',
      titulo: '15. PROCEDIMENTOS RADIOLÓGICOS (RDC 611/2022)',
      itens: [
        { id: 'RU-144', crit: 'N', text: 'Os procedimentos são justificados, otimizados e registrados; o paciente é identificado, recebe informações, e há prevenção de repetição desnecessária e de eventos adversos. Base legal: RDC 611/2022, art. 77 a 80.' },
        { id: 'RU-145', crit: 'I', text: 'O serviço possui critérios e registros para exposições médicas de crianças, gestantes, acompanhantes e situações de exposição acidental ou não intencional. Base legal: RDC 611/2022, art. 81 a 84.' },
        { id: 'RU-146', crit: 'I', text: 'O serviço possui plano de ação para incidentes/acidentes, análise de causa, comunicação, registro e medidas corretivas, inclusive quando houver suspeita de exposição não intencional. Base legal: RDC 611/2022, art. 85 a 90.' },
      ]
    },
  ]
}
