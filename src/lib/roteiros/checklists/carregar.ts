/**
 * Carrega SÓ o checklist do roteiro aberto. Antes os dados de todos os
 * roteiros (≈ 560 KB, com as tabelas do ROI) vinham embutidos na página e
 * eram baixados a cada roteiro aberto, qualquer que fosse — no celular eram
 * segundos de espera a cada toque. Cada import() abaixo vira um arquivo
 * separado no build.
 */
import type { ChecklistData } from './tipos';

const CARREGADORES: Record<string, () => Promise<ChecklistData>> = {
  'odontologia': () => import('./odontologiaChecklist').then((m) => m.odontologiaChecklist),
  'odontologia-prudentopolis': () => import('./odontologiaPrudentopolisChecklist').then((m) => m.odontologiaPrudentopolisChecklist),
  'alimentacao': () => import('./alimentacaoChecklist').then((m) => m.alimentacaoChecklist),
  'farmacia': () => import('./farmaciaChecklist').then((m) => m.farmaciaChecklist),
  'clinica-estetica-prudentopolis': () => import('./clinicaEsteticaPrudentopolisChecklist').then((m) => m.clinicaEsteticaPrudentopolisChecklist),
  'guia-clinica-estetica': () => import('./clinicaEsteticaPrudentopolisChecklist').then((m) => m.clinicaEsteticaPrudentopolisChecklist),
  'guia-clinicas-de-saude': () => import('./clinicasDeSaudeChecklist').then((m) => m.clinicasDeSaudeChecklist),
  'guia-supermercado': () => import('./supermercadoChecklist').then((m) => m.supermercadoChecklist),
  'resolucao-sesa-126-07': () => import('./tatuagemPiercingChecklist').then((m) => m.tatuagemPiercingChecklist),
  'roteiro-saa-subterraneo': () => import('./saaSubterraneoChecklist').then((m) => m.saaSubterraneoChecklist),
  'salao-beleza-barbearia-depilacao': () => import('./salaoBelezaChecklist').then((m) => m.salaoBelezaChecklist),
  'farmacia-resolucao-sesa-590-2014': () => import('./farmaciaResolucaoSesa5902014Checklist').then((m) => m.farmaciaResolucaoSesa5902014Checklist),
  'roteiro-dedetizadoras': () => import('./dedetizadorasChecklist').then((m) => m.dedetizadorasChecklist),
  'roteiro-unico-radiologia': () => import('./roteiroUnicoRadiologiaChecklist').then((m) => m.roteiroUnicoRadiologiaChecklist),
  'rdc-978-2025-eac': () => import('./rdc978Checklist').then((m) => m.rdc978Checklist),
  'rdc-1002-2025-odontologia': () => import('./rdc1002OdontologiaChecklist').then((m) => m.rdc1002OdontologiaChecklist),
};

export async function carregarChecklist(id: string): Promise<ChecklistData> {
  if (id.startsWith('roi-')) {
    const { ROIS } = await import('./roi');
    if (ROIS[id]) return ROIS[id];
  }
  const carregador = CARREGADORES[id] || CARREGADORES['odontologia'];
  return carregador();
}
