"use client"

import { useRef } from "react"
import { FolderOpen, ListChecks } from "lucide-react"

import type { IconeTraco } from "@/components/ui/cartao-icone"
import type { PasFase } from "@/lib/types"
import { cn } from "@/lib/utils"

export type AbaPas = 'andamento' | 'autos';

/** A aba que a tela abre: o que fazer ou, com o processo encerrado, os autos. */
export function abaInicialDaFase(fase: PasFase): AbaPas {
  return fase === 'arquivamento' ? 'autos' : 'andamento';
}

/** Abas da tela de um processo: o que fazer e o que já está nos autos.
 *  Setas do teclado trocam de aba, como em qualquer tablist. */
export function PasAbas({ ativa, onTrocar, totalPecas, pendenciaNosAutos }: {
  ativa: AbaPas;
  onTrocar: (aba: AbaPas) => void;
  totalPecas: number;
  pendenciaNosAutos: boolean;
}) {
  const refs = useRef<Partial<Record<AbaPas, HTMLButtonElement | null>>>({});
  const abas: { chave: AbaPas; rotulo: string; icone: IconeTraco }[] = [
    { chave: 'andamento', rotulo: 'Etapas', icone: ListChecks },
    { chave: 'autos', rotulo: 'Autos', icone: FolderOpen },
  ];

  const andar = (passo: number) => {
    const i = abas.findIndex((a) => a.chave === ativa);
    const proxima = abas[(i + passo + abas.length) % abas.length].chave;
    onTrocar(proxima);
    refs.current[proxima]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Seções do processo"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); andar(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); andar(-1); }
      }}
      className="flex gap-1 rounded-lg bg-faixa p-1"
    >
      {abas.map(({ chave, rotulo, icone: Icone }) => {
        const selecionada = chave === ativa;
        return (
          <button
            key={chave}
            ref={(el) => { refs.current[chave] = el; }}
            type="button"
            role="tab"
            id={`pas-aba-${chave}`}
            aria-controls={`pas-painel-${chave}`}
            aria-selected={selecionada}
            tabIndex={selecionada ? 0 : -1}
            onClick={() => onTrocar(chave)}
            className={cn(
              "flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-[13px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-petroleo/40 sm:gap-2 sm:text-sm",
              selecionada ? "bg-petroleo text-white" : "text-grafite hover:bg-white hover:text-tinta"
            )}
          >
            <Icone aria-hidden strokeWidth={1.5} className="hidden h-4 w-4 shrink-0 sm:block" />
            {rotulo}
            {chave === 'autos' && totalPecas > 0 && <span className="text-xs font-normal tabular-nums opacity-80">{totalPecas}</span>}
            {chave === 'autos' && pendenciaNosAutos && (
              <span title="Falta o documento de origem" className="h-2 w-2 shrink-0 rounded-full bg-amber-500"><span className="sr-only">Falta o documento de origem</span></span>
            )}
          </button>
        );
      })}
    </div>
  );
}
