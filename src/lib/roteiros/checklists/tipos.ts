// Gerado a partir de src/app/roteiros/[id]/page.tsx — tipos dos roteiros
// carregados só quando este roteiro é aberto (ver ./carregar.ts).

export type Criticality = 'I' | 'N' | 'R'

export interface ChecklistItem {
  id: string;
  text: string;
  crit: Criticality;
  /** Linha de agrupamento (ex.: "Sistema de sucção.") sem resposta própria — vem do roteiro oficial para organizar os itens seguintes, sem SIM/NÃO/ND. */
  isHeader?: boolean;
  /** Tipo de serviço a que o item se aplica (ex.: "Classe II, CCO"), quando não vale para todos — orienta a marcação de ND. Só na tela, não vai ao relatório. */
  aplicaSe?: string;
  /** Orientação de interpretação do item (ex.: Norma Comentada da ANVISA). Na tela; vai ao relatório só se o fiscal marcar. */
  orientacao?: string;
  /** Ids de ChecklistData.perfisServico a que o item se aplica. Ausente = vale para todos (nunca sai pelo filtro). */
  aplicaSeTipos?: string[];
  /**
   * Presente só nos roteiros ROI da ANVISA, que não se respondem com
   * SIM/NÃO/ND e sim com uma nota de 0 a 5, cada uma com a descrição do que
   * caracteriza aquele nível. Quando existe, a tela troca os três botões pela
   * lista de alternativas — ver src/lib/roteiro-roi-radiologia.ts.
   */
  roi?: {
    numero: number;
    indicador: string;
    baseLegal: string;
    alternativas: string[];
  };
}

export interface ChecklistSection {
  id: string;
  titulo: string;
  itens: ChecklistItem[];
}

export interface ChecklistData {
  titulo: string;
  subtitulo: string;
  categoria: string;
  lei: string;
  /** Especialidade exibida no cabeçalho do relatório (ex.: "ODONTOLOGIA"). */
  especialidade: string;
  /**
   * Roteiro Objetivo de Inspeção da ANVISA: respondido por nota 0–5 e SEM os
   * textos narrativos de "Considerações Gerais"/"Conclusão e Prazo Legal" —
   * o ROI é um instrumento de pontuação por indicador, a redação corrida dos
   * demais roteiros não se aplica a ele.
   */
  roi?: boolean;
  /**
   * Perfil do serviço marcado no início da vistoria (tipo de consultório,
   * atividades, estrutura). Com algo marcado, saem do roteiro — tela,
   * progresso, relatório e conformidade — os itens cujo aplicaSeTipos não
   * cruza com a seleção. Sem nada marcado, o roteiro aparece inteiro.
   */
  perfisServico?: {
    grupo: string;
    /** Pergunta que abre um bloco de grupos (ex.: "1. Quais ambientes existem?"). */
    pergunta?: string;
    /** Só uma opção por vez (ex.: estrutura de processamento). */
    exclusivo?: boolean;
    /** Grupo só aparece com esta opção marcada; desmarcá-la limpa o grupo. */
    dependeDe?: string;
    /** label = texto curto do botão; resumo = nome completo, usado no resumo do quadro e no relatório. */
    opcoes: { id: string; label: string; resumo?: string }[];
  }[];
  secoes: ChecklistSection[];
}

