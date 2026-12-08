import { differenceInCalendarDays, startOfDay } from "date-fns";
import type { Inspecao, Intimacao, Pas } from "./types";
import { addPrazo } from "./prazo";
import { baseLegalDoMunicipio } from "./base-legal-municipal";

/**
 * PRAZOS DA AGENDA — um vencimento por documento, calculado direto da fonte
 * (relatório, autuação ou PAS), e não dos lembretes gravados na Agenda: o
 * lembrete só existe quando alguém o criou, o prazo existe sempre.
 *
 * A contagem (dias corridos/úteis) segue a base legal do município, a mesma
 * de calculateDeadline (prazo.ts) — nunca pode divergir do que aparece no
 * documento.
 */

export type OrigemPrazo = "relatorio" | "autuacao" | "pas";
export type SituacaoPrazo = "vencido" | "aguardando" | "concluido" | "arquivado";

export type ItemPrazo = {
  id: string;
  origem: OrigemPrazo;
  /** Estabelecimento. */
  titulo: string;
  /** Qual documento gerou o prazo (ex.: "Auto de Infração nº 12/2026"). */
  documento: string;
  vence: Date;
  /** Dias até o vencimento (negativo = vencido). */
  restam: number;
  situacao: SituacaoPrazo;
  /** Por que está concluído (ex.: "Defesa registrada"). */
  nota?: string;
  href: string;
};

function porData(vence: Date): { restam: number; situacao: "vencido" | "aguardando" } {
  const restam = differenceInCalendarDays(startOfDay(vence), startOfDay(new Date()));
  return { restam, situacao: restam < 0 ? "vencido" : "aguardando" };
}

function dataValida(v: unknown): Date | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v as any);
  return isNaN(d.getTime()) ? null : d;
}

/** Relatórios de inspeção concluídos que deram prazo de adequação. */
export function prazosDeRelatorios(inspecoes: Inspecao[]): ItemPrazo[] {
  const itens: ItemPrazo[] = [];
  for (const i of inspecoes) {
    if (i.deleted || i.tipoAgenda === "programacao") continue;
    if (i.status !== "concluido" && i.status !== "arquivado") continue;
    const id = (i as any).checklistData?.idData;
    const roteiroId = (i as any).checklistData?.roteiroId;
    if (!id || !roteiroId) continue;
    // "conforme" não deixa prazo; "interdição" é outro rito.
    if ((id.desfecho || "prazo") !== "prazo") continue;
    const dias = parseInt(String(id.prazoDias || "0"), 10);
    if (!dias) continue;
    const base = dataValida(id.dataHorario) || dataValida(i.data);
    if (!base) continue;
    const vence = addPrazo(base, dias, baseLegalDoMunicipio(i.municipioId).contagemPrazo);
    const { restam, situacao } = porData(vence);
    itens.push({
      id: i.id,
      origem: "relatorio",
      titulo: i.titulo || "Estabelecimento",
      documento: `Relatório de inspeção · ${dias} dias para adequação`,
      vence,
      restam,
      situacao: i.status === "arquivado" ? "arquivado" : situacao,
      href: `/roteiros/${roteiroId}?inspecaoId=${i.id}`,
    });
  }
  return itens;
}

/** Autuações finalizadas (o prazo corre da ciência). */
export function prazosDeAutuacoes(intimacoes: Intimacao[]): ItemPrazo[] {
  const itens: ItemPrazo[] = [];
  for (const d of intimacoes) {
    if (d.deleted || d.status !== "finalizado") continue;
    const base = dataValida(d.dataIntimacao);
    if (!base) continue;
    const dias = d.prazoDias || 15;
    const vence = addPrazo(base, dias, baseLegalDoMunicipio(d.municipioId).contagemPrazo);
    const { restam, situacao } = porData(vence);
    const tipo = (d.tipoTermo || "Autuação").toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()).replace(/\s(De|Do|Da|E)\s/g, (m) => m.toLowerCase());
    itens.push({
      id: d.id,
      origem: "autuacao",
      titulo: d.reu || "Estabelecimento",
      documento: `${tipo}${d.numeroProcesso ? ` nº ${d.numeroProcesso}` : ""}`,
      vence,
      restam,
      // Auto de Infração que já virou PAS: o prazo passa a ser acompanhado lá.
      situacao: d.pasId ? "concluido" : situacao,
      nota: d.pasId ? "Seguiu para o PAS" : undefined,
      href: `/intimacoes/${d.id}`,
    });
  }
  return itens;
}

/** PAS: o prazo de defesa, contado da ciência do Auto de Infração. */
export function prazosDePas(processos: Pas[]): ItemPrazo[] {
  const itens: ItemPrazo[] = [];
  for (const p of processos) {
    const base = dataValida(p.dataCienciaAI);
    const legal = baseLegalDoMunicipio(p.municipioId);
    const vence = dataValida(p.prazoDefesaData) || (base ? addPrazo(base, legal.defesa.dias, legal.contagemPrazo) : null);
    if (!vence) continue;
    const { restam, situacao } = porData(vence);
    const arquivado = p.arquivado || p.fase === "arquivamento";
    const respondido = !!p.defesa || (p.fase !== "instauracao");
    itens.push({
      id: p.id,
      origem: "pas",
      titulo: p.estabelecimento?.fantasia || "Estabelecimento",
      documento: `PAS · Auto de Infração nº ${p.numeroProcesso}`,
      vence,
      restam,
      situacao: arquivado ? "arquivado" : respondido ? "concluido" : situacao,
      nota: arquivado ? undefined : p.defesa ? "Defesa registrada" : respondido ? "Processo em andamento" : undefined,
      href: `/pas/${p.id}`,
    });
  }
  return itens;
}

/** Texto curto do quanto falta / quanto passou. */
export function textoRestam(restam: number): string {
  if (restam === 0) return "vence hoje";
  if (restam === 1) return "vence amanhã";
  if (restam > 1) return `faltam ${restam} dias`;
  if (restam === -1) return "venceu ontem";
  return `venceu há ${-restam} dias`;
}
