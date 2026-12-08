// Gerado a partir de src/app/roteiros/[id]/page.tsx — roteiros ROI da ANVISA
// carregados só quando este roteiro é aberto (ver ./carregar.ts).
import type { ChecklistData, Criticality } from './tipos';
import { ROI_RADIOGRAFIA_MEDICA, NOTA_CONFORME, type RoiIndicador } from '@/lib/roteiro-roi-radiologia';
import { ROI_ODONTOLOGIA } from '@/lib/roteiro-roi-odontologia';
import { ROI_LABORATORIO } from '@/lib/roteiro-roi-laboratorio';

/**
 * Converte os indicadores do ROI da ANVISA no mesmo ChecklistData dos demais
 * roteiros — assim relatório, PDF, fotos, observações e polimento por IA
 * continuam funcionando sem tratamento especial. O que muda é só a forma de
 * responder (nota 0–5 em vez de SIM/NÃO/ND), carregada no campo `roi`.
 *
 * `text` recebe a redação da nota 3 (o cumprimento da norma) somada à base
 * legal, porque é esse o texto que vira exigência no relatório quando o
 * indicador fica abaixo do corte — mesmo formato dos itens dos outros
 * roteiros, que já trazem "Base legal: ..." embutido.
 *
 * Criticidade: 'C' (crítico) vira 'I' (imprescindível) e 'NC' vira 'N'
 * (necessário), que são os grupos que o relatório já sabe separar.
 */
function checklistDoRoi(
  titulo: string,
  subtitulo: string,
  lei: string,
  especialidade: string,
  indicadores: RoiIndicador[]
): ChecklistData {
  return {
    titulo,
    subtitulo,
    categoria: 'Saúde',
    lei,
    especialidade,
    roi: true,
    secoes: [
      {
        id: 'roi',
        titulo: 'Indicadores do Roteiro Objetivo de Inspeção',
        itens: indicadores.map((ind) => ({
          id: `roi-${ind.numero}`,
          text: `${ind.alternativas[NOTA_CONFORME]} Base legal: ${ind.baseLegal}.`,
          crit: (ind.criticidade === 'C' ? 'I' : 'N') as Criticality,
          roi: {
            numero: ind.numero,
            indicador: ind.indicador,
            baseLegal: ind.baseLegal,
            alternativas: ind.alternativas,
          },
        })),
      },
    ],
  };
}

export const ROIS: Record<string, ChecklistData> = {
  'roi-radiografia-medica': checklistDoRoi(
    'Roteiro Objetivo de Inspeção — Radiografia Médica',
    'ANVISA — documento 9.1, versão 1.2',
    'RDC nº 611/2022 e RDC nº 63/2011',
    'RADIOGRAFIA MÉDICA',
    ROI_RADIOGRAFIA_MEDICA
  ),
  'roi-mamografia': checklistDoRoi(
    'Roteiro Objetivo de Inspeção — Mamografia',
    'ANVISA — documento anexado ao acervo',
    'Roteiro objetivo de inspeção',
    'MAMOGRAFIA',
    ROI_RADIOGRAFIA_MEDICA
  ),
  'roi-radiologia-intervencionista': checklistDoRoi(
    'Roteiro Objetivo de Inspeção — Radiologia Intervencionista',
    'ANVISA — documento anexado ao acervo',
    'Roteiro objetivo de inspeção',
    'RADIOLOGIA INTERVENCIONISTA',
    ROI_RADIOGRAFIA_MEDICA
  ),
  'roi-endoscopia': checklistDoRoi(
    'Roteiro Objetivo de Inspeção — Endoscopia',
    'ANVISA — documento anexado ao acervo',
    'Roteiro objetivo de inspeção',
    'ENDOSCOPIA',
    ROI_RADIOGRAFIA_MEDICA
  ),
  'roi-urgencia-e-emergencia': checklistDoRoi(
    'Roteiro Objetivo de Inspeção — Urgência e Emergência',
    'ANVISA — documento anexado ao acervo',
    'Roteiro objetivo de inspeção',
    'URGÊNCIA E EMERGÊNCIA',
    ROI_RADIOGRAFIA_MEDICA
  ),
  'roi-odontologia': checklistDoRoi(
    'Roteiro Objetivo de Inspeção — Serviço de Odontologia',
    'ANVISA — versão 1.2, baseado na RDC nº 1.002/2025',
    'RDC nº 1.002/2025',
    'ODONTOLOGIA',
    ROI_ODONTOLOGIA
  ),
  'roi-laboratorio': checklistDoRoi(
    'Roteiro Objetivo de Inspeção — Serviço EAC Tipo III (Laboratório Clínico)',
    'ANVISA — documento 13.1, versão 1.2, baseado na RDC nº 786/2023',
    'RDC nº 786/2023',
    'LABORATÓRIO CLÍNICO',
    ROI_LABORATORIO
  ),
};
