"use client"

import { useEffect, useId, useState, type ReactNode } from "react"
import { Check, ChevronDown, Eye, Lock, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { PasPeca } from "@/lib/types"
import { cn } from "@/lib/utils"

/** O que a barra de etapas precisa saber de cada uma. */
export type ResumoEtapa = { rotulo: string; total: number; feitos: number; atual: boolean; passou: boolean };

/**
 * As etapas do processo, sempre à vista. Tocar numa delas mostra só os passos
 * dela — é o que mantém a tela com poucas coisas de cada vez.
 */
export function BarraEtapas({ etapas, vista, onVer }: {
  etapas: ResumoEtapa[];
  vista: number;
  onVer: (i: number) => void;
}) {
  return (
    <nav aria-label="Etapas do processo">
      <ol className="grid grid-cols-4">
        {etapas.map((e, i) => {
          const falta = e.total - e.feitos;
          const completa = falta === 0;
          return (
            <li key={e.rotulo} className="relative">
              {i > 0 && <span aria-hidden className={cn("absolute right-1/2 top-[21px] h-0.5 w-full", e.atual || e.passou || completa ? "bg-petroleo" : "bg-cartao-borda")} />}
              <button
                type="button"
                onClick={() => onVer(i)}
                aria-pressed={vista === i}
                aria-current={e.atual ? 'step' : undefined}
                className="relative z-[1] flex w-full flex-col items-center gap-1 rounded-lg px-0.5 pb-3 pt-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-petroleo/40"
              >
                <span className={cn(
                  "mb-0.5 flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold tabular-nums",
                  completa ? "border-petroleo bg-petroleo text-white"
                    : e.atual ? "border-petroleo bg-white text-petroleo"
                    : e.passou ? "border-amber-500 bg-white text-amber-700"
                    : "border-cartao-borda bg-white text-grafite"
                )}>
                  {completa ? <Check aria-hidden className="h-4 w-4" /> : i + 1}
                </span>
                <span className={cn("text-xs leading-tight sm:text-sm", vista === i ? "font-semibold text-tinta" : "text-grafite")}>{e.rotulo}</span>
                <span className={cn("text-xs leading-tight", !completa && !e.atual && e.passou ? "text-amber-700" : "text-grafite")}>
                  {completa ? 'Concluída' : e.atual || e.passou ? `${falta > 1 ? 'Faltam' : 'Falta'} ${falta}` : 'Depois'}
                </span>
                <span aria-hidden className={cn("absolute inset-x-3 bottom-0 h-[3px] rounded-full", vista === i && "bg-petroleo")} />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Um passo, num cartão só dele. Três aparências e nada além:
 *  - feito: uma linha, com a peça que o cumpriu;
 *  - agora: cartão destacado e já aberto;
 *  - depois: recolhido. Se ainda não dá para fazer, diz o que falta.
 */
export function EtapaPas({ titulo, descricao, quem, podeFazer, estado, bloqueio, espera, pecas = [], dica, onVer, onCorrigir, children }: {
  titulo: string;
  /** Uma frase: para que serve o passo. */
  descricao: string;
  quem: 'Fiscal' | 'Chefe';
  /** A pessoa logada pode cumprir este passo. */
  podeFazer: boolean;
  estado: 'feita' | 'atual' | 'pendente';
  /** O que falta antes. Ausente quando já dá para fazer. */
  bloqueio?: string;
  /** Documento que saiu para assinar e ainda não voltou. */
  espera?: string;
  pecas?: PasPeca[];
  dica?: ReactNode;
  onVer: (p: PasPeca) => void;
  /** Ausente quando a pessoa não pode corrigir essa peça. */
  onCorrigir: (p: PasPeca) => (() => void) | undefined;
  children?: ReactNode;
}) {
  const idCorpo = useId();
  const atual = estado === 'atual';
  const feita = estado === 'feita';
  const [aberta, setAberta] = useState(atual);
  // Depois de aberto uma vez, o corpo fica montado e só se esconde: fechar o
  // passo não pode descartar um texto ainda sem salvar.
  const [montada, setMontada] = useState(atual);
  useEffect(() => {
    setAberta(atual);
    if (atual) setMontada(true);
  }, [atual]);

  const temCorpo = !feita && !bloqueio && podeFazer && !!children;
  const podeAbrir = temCorpo && !atual;
  const aviso = feita ? '' : bloqueio || espera || (podeFazer ? '' : `Aguardando o ${quem.toLowerCase()}.`);
  const recuo = !atual && "pl-9";

  const cabecalho = (
    <>
      <span className="min-w-0 flex-1">
        <span className={cn("block leading-snug text-tinta", atual ? "text-lg font-semibold" : "text-[15px] font-medium")}>{titulo}</span>
        {!feita && <span className="mt-0.5 block text-sm leading-snug text-grafite">{descricao}</span>}
      </span>
      {podeAbrir && (
        <span className="flex shrink-0 items-center gap-1 text-sm text-petroleo">
          {aberta ? 'Fechar' : 'Abrir'} <ChevronDown aria-hidden className={cn("h-4 w-4 transition-transform", aberta && "rotate-180")} />
        </span>
      )}
    </>
  );

  return (
    <li className={cn("rounded-lg bg-white p-4", atual ? "border-2 border-petroleo sm:p-5" : "border border-cartao-borda")}>
      {atual && (
        <p className="mb-2.5 flex items-center justify-between gap-2 text-sm">
          <span className="rounded bg-dourado-claro px-2 py-0.5 font-semibold text-dourado">{podeFazer && !espera ? 'Fazer agora' : 'Em espera'}</span>
          <span className="text-grafite">Quem faz: {quem}</span>
        </p>
      )}
      <div className="flex items-start gap-3">
        {!atual && (
          <span className={cn("mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full", feita ? "bg-petroleo text-white" : "border border-cartao-borda text-grafite")}>
            {feita ? <Check aria-label="Feito" className="h-3.5 w-3.5" /> : bloqueio ? <Lock aria-label="Ainda não liberado" className="h-3 w-3" /> : null}
          </span>
        )}
        {podeAbrir ? (
          <button
            type="button"
            aria-expanded={aberta}
            aria-controls={idCorpo}
            onClick={() => { setAberta((a) => !a); setMontada(true); }}
            className="flex min-w-0 flex-1 items-start gap-2 rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-petroleo/40"
          >
            {cabecalho}
          </button>
        ) : <div className="flex min-w-0 flex-1 items-start gap-2">{cabecalho}</div>}
        {!feita && dica}
      </div>

      {pecas.map((p) => {
        const corrigir = onCorrigir(p);
        return (
          <div key={p.id} className={cn("mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-grafite", recuo)}>
            <span className="min-w-0 flex-1 basis-44">Peça nº {p.numero} — {p.titulo}</span>
            <span className="flex shrink-0 gap-1.5">
              <Button type="button" variant="outline" size="sm" onClick={() => onVer(p)} className="h-9 gap-1.5 rounded-md"><Eye className="h-4 w-4" /> Ver</Button>
              {corrigir && <Button type="button" variant="outline" size="sm" onClick={corrigir} className="h-9 gap-1.5 rounded-md"><Pencil className="h-4 w-4" /> Corrigir</Button>}
            </span>
          </div>
        );
      })}

      {aviso && <p className={cn("mt-1.5 text-sm font-medium text-tinta", recuo)}>{aviso}</p>}
      {temCorpo && montada && <div id={idCorpo} hidden={!aberta} className={cn("pt-4", !atual && "sm:pl-9")}>{children}</div>}
    </li>
  );
}
