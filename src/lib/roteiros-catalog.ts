export type RoteiroCatalogItem = {
  id: string;
  titulo: string;
  categoria: string;
  iconName: 'tooth' | 'utensils' | 'pill' | 'syringe' | 'radiation';
  base: string;
  itens: number;
  municipioId?: string;
  tipo?: 'roi';
};

export const roteirosCatalog: RoteiroCatalogItem[] = [
  {
    id: 'rdc-1002-2025-odontologia',
    titulo: 'Roteiro de Inspeção Sanitária — Serviços Odontológicos e Laboratórios de Prótese Dentária',
    categoria: 'Saúde',
    iconName: 'tooth',
    base: 'RDC Anvisa nº 1.002/2025',
    itens: 286,
  },
  {
    id: 'clinica-estetica-prudentopolis',
    titulo: 'Guia de Inspeção para Clínica de Estética',
    categoria: 'Saúde',
    iconName: 'syringe',
    base: 'RDC 63/2011 e Dec. Est. 5.711/2002',
    municipioId: 'prudentopolis',
    itens: 60,
  },
  {
    id: 'alimentacao',
    titulo: 'Roteiro de Inspeção de Serviços de Alimentação',
    categoria: 'Saúde',
    iconName: 'utensils',
    base: 'RDC 275/2002 e RDC 216/2004',
    itens: 108,
  },
  {
    id: 'farmacia',
    titulo: 'Roteiro de Auto-Inspeção de Farmácias e Drogarias',
    categoria: 'Saúde',
    iconName: 'pill',
    base: 'Lei 5.991/1973 e RDC 44/2009',
    itens: 101,
  },
  {
    id: 'roi-radiografia-medica',
    titulo: 'ROI — Radiografia Médica',
    categoria: 'Saúde',
    iconName: 'radiation',
    base: 'RDC 611/2022 e RDC 63/2011',
    itens: 36,
    tipo: 'roi',
  },
];
