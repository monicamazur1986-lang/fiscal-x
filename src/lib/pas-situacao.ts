import type { Pas } from "@/lib/types"

/** As quatro gavetas do menu PAS. Cada processo mora em uma das três
 *  primeiras; "encaminhados" é um recorte que cruza andamento e julgamento. */
export type SituacaoPas = 'andamento' | 'julgamento' | 'arquivados' | 'encaminhados';

/** Encerrado = arquivado à mão (tirado da vista) OU com o rito concluído. */
export const pasEncerrado = (p: Pas) => !!p.arquivado || p.fase === 'arquivamento';

export function pasNaSituacao(p: Pas, situacao: SituacaoPas, meuUid?: string): boolean {
  if (situacao === 'arquivados') return pasEncerrado(p);
  if (pasEncerrado(p)) return false;
  const emJulgamento = p.fase === 'aguardando_julgamento' || p.fase === 'julgamento';
  if (situacao === 'julgamento') return emJulgamento;
  if (situacao === 'encaminhados') return !!meuUid && p.responsavelAtualUid === meuUid;
  return !emJulgamento;
}

/** Há quantos dias (de calendário) algo espera. */
export function diasDesde(iso: string): number {
  const dia = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.max(0, Math.round((dia(new Date()) - dia(new Date(iso))) / 86400000));
}

export const haDias = (n: number) => (n === 0 ? 'desde hoje' : n === 1 ? 'há 1 dia' : `há ${n} dias`);

/** Documento que saiu para o chefe assinar e ainda não voltou: o mais antigo. */
export function esperaDoChefe(p: Pas) {
  return Object.values(p.rascunhosPecas || {}).flatMap((r) => r?.paraAssinar || []).sort((a, b) => a.desde.localeCompare(b.desde))[0];
}

/** Busca por empresa, número do processo ou CNPJ (com ou sem pontuação). */
export function pasCombinaComBusca(p: Pas, busca: string): boolean {
  const normalizar = (s?: string) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const termo = normalizar(busca).trim();
  if (!termo) return true;
  if (normalizar(p.estabelecimento?.fantasia).includes(termo)) return true;
  if (normalizar(p.numeroProcesso).includes(termo)) return true;
  const digitos = /^[\d.\-/\s]+$/.test(termo) ? termo.replace(/\D/g, '') : '';
  return digitos.length >= 3 && (p.estabelecimento?.cnpj || '').replace(/\D/g, '').includes(digitos);
}
