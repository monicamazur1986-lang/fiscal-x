/**
 * ROL DE INFRAÇÕES POR ATIVIDADE (Fiscal AI). Gerado da planilha
 * "Fiscal-X - Rol de infrações por atividade", revisada e aprovada pela
 * coordenação em 21/12/2026. Para corrigir, altere a planilha e gere de novo
 * (ou ajuste aqui à mão, com o mesmo cuidado).
 *
 * GERAL vale para todas as atividades. TRAB, IMO e OUT só entram quando o
 * fiscal escolhe essa atividade ou "Todas".
 */
export type CodigoAtividade = 'GERAL' | 'FAR' | 'RAD' | 'LAB' | 'TAT' | 'ALF' | 'ALC' | 'ALS' | 'BEL' | 'CLI' | 'DED' | 'AGU' | 'ESC' | 'ILPI' | 'TRAB' | 'IMO' | 'OUT';

export const ATIVIDADES: { codigo: CodigoAtividade; nome: string; abrange: string }[] = [
  {
    codigo: "GERAL",
    nome: "Geral (vale para todos)",
    abrange: "Licença, intimação, embaraço à fiscalização, higiene, validade, inciso \"coringa\""
  },
  {
    codigo: "FAR",
    nome: "Farmácia e drogaria",
    abrange: "Farmácia, drogaria, manipulação, ervanário, distribuidora"
  },
  {
    codigo: "RAD",
    nome: "Radiologia (raio-X)",
    abrange: "Raio-X médico e odontológico, tomografia"
  },
  {
    codigo: "LAB",
    nome: "Laboratório clínico",
    abrange: "Laboratório de análises, posto de coleta"
  },
  {
    codigo: "TAT",
    nome: "Tatuagem e piercing",
    abrange: "Estúdio de tatuagem, piercing"
  },
  {
    codigo: "ALF",
    nome: "Alimentos — fabricação",
    abrange: "Indústria, laticínio, panificadora (produção), agroindústria"
  },
  {
    codigo: "ALC",
    nome: "Alimentos — comércio",
    abrange: "Mercado, açougue, mercearia, feira, ambulante"
  },
  {
    codigo: "ALS",
    nome: "Alimentos — serviço de alimentação",
    abrange: "Restaurante, lanchonete, cozinha industrial, cantina"
  },
  {
    codigo: "BEL",
    nome: "Salão de beleza e estética",
    abrange: "Salão, barbearia, manicure, clínica de estética"
  },
  {
    codigo: "CLI",
    nome: "Clínicas, consultórios e odontologia",
    abrange: "Clínica médica, consultório, odontologia, fisioterapia, veterinária, hospital"
  },
  {
    codigo: "DED",
    nome: "Dedetizadora e saneantes",
    abrange: "Controle de pragas, limpeza de caixa-d'água"
  },
  {
    codigo: "AGU",
    nome: "Água e abastecimento",
    abrange: "Poço, sistema de abastecimento, solução alternativa"
  },
  {
    codigo: "ESC",
    nome: "Escolas e creches",
    abrange: "CMEI, escola, educandário"
  },
  {
    codigo: "ILPI",
    nome: "Instituição para idosos",
    abrange: "ILPI, casa de repouso"
  },
  {
    codigo: "TRAB",
    nome: "Saúde do trabalhador",
    abrange: "EPI, exames admissionais, condições de trabalho, obras"
  },
  {
    codigo: "IMO",
    nome: "Imóveis, animais e saneamento",
    abrange: "Denúncias: imóvel sujo, criação de animais, esgoto, vetores"
  },
  {
    codigo: "OUT",
    nome: "Raros no município",
    abrange: "Portos, aeroportos, sangue, cartório, SUS, pesquisa clínica"
  }
];

/** Atividades de cada inciso (id do inciso → códigos). */
export const ATIVIDADES_DO_INCISO: Record<string, CodigoAtividade[]> = {
  'mun-18-I': ['GERAL'],
  'mun-18-II': ['FAR', 'ALF', 'ALC', 'ALS', 'DED'],
  'mun-18-III': ['FAR', 'RAD', 'LAB'],
  'mun-18-IV': ['BEL', 'CLI'],
  'mun-18-V': ['ESC'],
  'mun-18-VI': ['ILPI'],
  'mun-18-VII': ['DED'],
  'mun-18-VIII': ['FAR', 'ALF', 'ALC', 'ALS', 'BEL', 'DED'],
  'mun-18-IX': ['FAR', 'RAD', 'LAB', 'ALF', 'CLI', 'ILPI'],
  'mun-18-X': ['FAR', 'RAD', 'LAB', 'CLI', 'ILPI'],
  'mun-18-XI': ['GERAL'],
  'mun-18-XII': ['FAR', 'LAB', 'ALF', 'ALC', 'ALS'],
  'mun-18-XIII': ['FAR', 'RAD', 'LAB', 'ALF', 'CLI'],
  'mun-18-XIV': ['FAR', 'RAD', 'LAB', 'TAT', 'BEL', 'CLI'],
  'mun-18-XV': ['FAR', 'RAD', 'LAB', 'TAT', 'BEL', 'CLI'],
  'mun-18-XVI': ['FAR', 'RAD', 'LAB', 'CLI'],
  'mun-18-XVII': ['LAB', 'TAT', 'BEL', 'CLI'],
  'mun-18-XVIII': ['LAB', 'TAT', 'BEL', 'CLI', 'ILPI'],
  'mun-18-XIX': ['GERAL'],
  'mun-18-XX': ['DED'],
  'mun-18-XXI': ['GERAL'],
  'mun-18-XXII': ['GERAL'],
  'mun-18-XXIII': ['FAR', 'TAT', 'ALF', 'BEL', 'CLI'],
  'mun-18-XXIV': ['FAR', 'ALF', 'ALC', 'BEL'],
  'mun-18-XXV': ['FAR', 'ALF', 'ALC', 'BEL'],
  'mun-18-XXVI': ['OUT'],
  'mun-18-XXVII': ['ESC'],
  'mun-18-XXVIII': ['OUT'],
  'mun-18-XXIX': ['ALF'],
  'mun-18-XXX': ['FAR', 'CLI'],
  'mun-18-XXXI': ['LAB', 'CLI', 'ESC', 'ILPI'],
  'mun-18-XXXII': ['IMO'],
  'mun-18-XXXIII': ['CLI', 'ESC'],
  'mun-18-XXXIV': ['IMO'],
  'mun-18-XXXV': ['OUT'],
  'mun-18-XXXVI': ['GERAL'],
  'mun-18-XXXVII': ['FAR'],
  'mun-18-XXXVIII': ['FAR'],
  'mun-18-XXXIX': ['FAR', 'CLI'],
  'mun-18-XL': ['CLI'],
  'mun-18-XLI': ['CLI'],
  'mun-18-XLII': ['FAR'],
  'mun-18-XLIII': ['OUT'],
  'mun-18-XLIV': ['OUT'],
  'mun-18-XLV': ['FAR', 'ALF', 'ALC', 'BEL', 'DED'],
  'mun-18-XLVI': ['ALF'],
  'mun-18-XLVII': ['GERAL'],
  'mun-18-XLVIII': ['FAR', 'ALF', 'ALC', 'ALS', 'DED'],
  'mun-18-XLIX': ['GERAL'],
  'mun-18-L': ['FAR', 'ALF', 'ALC', 'ALS'],
  'mun-18-LI': ['ALF', 'ALC', 'ALS'],
  'mun-18-LII': ['FAR', 'LAB', 'CLI'],
  'mun-18-LIII': ['DED'],
  'mun-18-LIV': ['OUT'],
  'mun-18-LV': ['GERAL'],
  'mun-18-LVI': ['IMO'],
  'mun-18-LVII': ['OUT'],
  'mun-18-LVIII': ['FAR', 'ALF', 'ALC', 'ALS', 'BEL'],
  'mun-18-LIX': ['GERAL'],
  'mun-18-LX': ['FAR', 'ALF', 'ALC', 'ALS'],
  'mun-18-LXI': ['ALC', 'ALS'],
  'mun-18-LXII': ['ALF', 'ALC', 'ALS'],
  'mun-18-LXIII': ['TAT', 'BEL', 'CLI'],
  'mun-18-LXIV': ['TAT', 'BEL', 'CLI'],
  'mun-18-LXV': ['LAB', 'TAT', 'BEL', 'CLI'],
  'mun-18-LXVI': ['TAT', 'BEL', 'CLI'],
  'mun-18-LXVII': ['FAR', 'RAD', 'LAB', 'TAT', 'ALF', 'ALS', 'BEL', 'CLI', 'ILPI'],
  'mun-18-LXVIII': ['TAT', 'BEL', 'CLI'],
  'mun-18-LXIX': ['BEL'],
  'mun-18-LXX': ['RAD', 'LAB', 'CLI', 'ILPI'],
  'mun-18-LXXI': ['OUT'],
  'mun-18-LXXII': ['DED'],
  'mun-18-LXXIII': ['RAD'],
  'mun-18-LXXIV': ['ALF'],
  'mun-18-LXXV': ['TRAB'],
  'mun-18-LXXVI': ['GERAL'],
  'mun-18-LXXVII': ['TRAB'],
  'mun-18-LXXVIII': ['TRAB'],
  'mun-18-LXXIX': ['TRAB'],
  'mun-18-LXXX': ['TRAB'],
  'mun-18-LXXXI': ['TRAB'],
  'mun-18-LXXXII': ['GERAL'],
  'mun-18-LXXXIII': ['GERAL'],
  'mun-18-LXXXIV': ['LAB', 'TAT', 'ALF', 'ALS', 'BEL', 'CLI'],
  'mun-18-LXXXV': ['FAR'],
  'mun-18-LXXXVI': ['FAR'],
  'mun-18-LXXXVII': ['FAR', 'ALF', 'ALS'],
  'mun-18-LXXXVIII': ['GERAL'],
  'mun-18-LXXXIX': ['AGU'],
  'mun-18-XC': ['AGU'],
  'mun-18-XCI': ['AGU', 'IMO'],
  'mun-18-XCII': ['IMO'],
  'mun-18-XCIII': ['IMO'],
  'mun-18-XCIV': ['GERAL'],
  'mun-18-XCV': ['ESC'],
  'mun-18-XCVI': ['OUT'],
  'mun-18-XCVII': ['OUT'],
  'mun-18-XCVIII': ['OUT'],
  'mun-18-XCIX': ['AGU', 'IMO'],
  'mun-18-C': ['IMO'],
  'mun-18-CI': ['IMO'],
  'mun-18-CII': ['LAB', 'CLI'],
  'mun-18-CIII': ['FAR', 'ALF', 'ALC', 'ALS'],
  'mun-18-CIV': ['FAR'],
  'mun-18-CV': ['ALF'],
  'mun-18-CVI': ['FAR'],
  'mun-18-CVII': ['CLI', 'ILPI'],
  'mun-18-CVIII': ['OUT'],
  'mun-18-CIX': ['LAB', 'CLI'],
  'mun-18-CX': ['LAB', 'CLI', 'TRAB'],
  'mun-18-CXI': ['IMO'],
  'mun-18-CXII': ['GERAL'],
  'mun-18-CXIII': ['GERAL'],
  'mun-18-CXIV': ['GERAL'],
  'mun-18-CXV': ['GERAL'],
  'mun-18-CXVI': ['GERAL'],
  'est-63-I': ['CLI', 'ILPI'],
  'est-63-II': ['FAR', 'ALF', 'DED'],
  'est-63-III': ['FAR', 'LAB', 'ALF'],
  'est-63-IV': ['FAR', 'ALF', 'ALC', 'ALS', 'BEL', 'DED'],
  'est-63-V': ['OUT'],
  'est-63-VI': ['OUT'],
  'est-63-VII': ['FAR', 'ALF', 'ALC', 'ALS'],
  'est-63-VIII': ['GERAL'],
  'est-63-IX': ['FAR', 'ALF', 'ALC', 'BEL', 'DED'],
  'est-63-X': ['LAB', 'TAT', 'BEL', 'CLI', 'ILPI'],
  'est-63-XI': ['GERAL'],
  'est-63-XII': ['FAR'],
  'est-63-XIII': ['FAR', 'LAB', 'ALF', 'ALC', 'CLI'],
  'est-63-XIV': ['FAR', 'TAT', 'ALF', 'BEL', 'CLI'],
  'est-63-XV': ['FAR'],
  'est-63-XVI': ['GERAL'],
  'est-63-XVII': ['IMO'],
  'est-63-XVIII': ['FAR', 'ALF', 'ALC', 'ALS', 'DED'],
  'est-63-XIX': ['ALF', 'ALC', 'ALS'],
  'est-63-XX': ['OUT'],
  'est-63-XXI': ['OUT'],
  'est-63-XXII': ['OUT'],
  'est-63-XXIII': ['LAB', 'CLI', 'ESC', 'ILPI'],
  'est-63-XXIV': ['LAB', 'CLI', 'ESC', 'ILPI'],
  'est-63-XXV': ['OUT'],
  'est-63-XXVI': ['OUT'],
  'est-63-XXVII': ['CLI', 'ESC', 'IMO'],
  'est-63-XXVIII': ['OUT'],
  'est-63-XXIX': ['DED'],
  'est-63-XXX': ['LAB', 'CLI'],
  'est-63-XXXI': ['OUT'],
  'est-63-XXXII': ['IMO'],
  'est-63-XXXIII': ['TRAB'],
  'est-63-XXXIV': ['TRAB'],
  'est-63-XXXV': ['AGU', 'IMO'],
  'est-63-XXXVI': ['AGU'],
  'est-63-XXXVII': ['GERAL'],
  'est-63-XXXVIII': ['FAR'],
  'est-63-XXXIX': ['DED', 'TRAB'],
  'est-63-XL': ['FAR', 'ALF', 'ALC', 'ALS'],
  'est-63-XLI': ['TRAB'],
  'est-63-XLII': ['OUT'],
  'est-63-XLIII': ['IMO'],
  'est-63-XLIV': ['GERAL'],
  'est-63-XLV': ['FAR'],
  'est-63-XLVI': ['FAR', 'RAD', 'LAB', 'TAT', 'BEL', 'CLI'],
  'est-63-XLVII': ['DED', 'IMO'],
  'est-63-XLVIII': ['OUT'],
  'est-63-XLIX': ['OUT'],
  'est-63-L': ['OUT'],
  'est-63-LI': ['FAR', 'ALF'],
  'est-63-LII': ['OUT'],
  'est-63-LIII': ['OUT'],
  'est-63-LIV': ['OUT'],
};

/** O inciso serve para a atividade escolhida? Sem atividade, vale tudo. */
export function incisoDaAtividade(id: string, atividade: CodigoAtividade | null): boolean {
  if (!atividade) return true;
  const l = ATIVIDADES_DO_INCISO[id];
  if (!l) return true; // inciso fora da planilha (ex.: outro município): não esconder
  return l.includes(atividade) || l.includes('GERAL');
}
