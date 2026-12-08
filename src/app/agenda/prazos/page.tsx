"use client"

/**
 * PRAZOS — relatórios, autuações e PAS, cada um na sua aba, separados por
 * situação: vencidos, aguardando prazo e (recolhidos) concluídos e
 * arquivados. O cálculo mora em lib/agenda-prazos.ts.
 */

import { useMemo, useState } from "react"
import Link from "next/link"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ChevronDown, Loader2 } from "lucide-react"

import { useInspecoes } from "@/hooks/use-inspecoes"
import { useIntimacoes } from "@/hooks/use-intimacoes"
import { usePas } from "@/hooks/use-pas"
import { cn } from "@/lib/utils"
import {
  prazosDeAutuacoes, prazosDePas, prazosDeRelatorios, textoRestam,
  type ItemPrazo, type OrigemPrazo, type SituacaoPrazo,
} from "@/lib/agenda-prazos"

const ABAS: { id: OrigemPrazo; rotulo: string }[] = [
  { id: "relatorio", rotulo: "Relatórios" },
  { id: "autuacao", rotulo: "Autuações" },
  { id: "pas", rotulo: "PAS" },
]

const SECOES: { id: SituacaoPrazo; titulo: string; recolhida: boolean }[] = [
  { id: "vencido", titulo: "Vencidos", recolhida: false },
  { id: "aguardando", titulo: "Aguardando prazo", recolhida: false },
  { id: "concluido", titulo: "Concluídos", recolhida: true },
  { id: "arquivado", titulo: "Arquivados", recolhida: true },
]

export default function PrazosPage() {
  const { inspecoes, loading: l1 } = useInspecoes()
  const { intimacoes, loading: l2 } = useIntimacoes()
  const { processos, loading: l3 } = usePas()
  const [aba, setAba] = useState<OrigemPrazo>("autuacao")
  const [abertas, setAbertas] = useState<Record<string, boolean>>({})

  const porOrigem = useMemo(() => ({
    relatorio: prazosDeRelatorios(inspecoes),
    autuacao: prazosDeAutuacoes(intimacoes),
    pas: prazosDePas(processos),
  }), [inspecoes, intimacoes, processos])

  const abertos = (lista: ItemPrazo[]) => lista.filter((i) => i.situacao === "vencido" || i.situacao === "aguardando").length

  const secoes = useMemo(() => {
    const lista = porOrigem[aba]
    return SECOES.map((s) => {
      const itens = lista.filter((i) => i.situacao === s.id)
      // Abertos: o que vence primeiro no topo. Encerrados: o mais recente.
      itens.sort((a, b) => s.recolhida ? b.vence.getTime() - a.vence.getTime() : a.vence.getTime() - b.vence.getTime())
      return { ...s, itens }
    }).filter((s) => s.itens.length > 0)
  }, [porOrigem, aba])

  const carregando = l1 || l2 || l3

  return (
    <div className="flex flex-col flex-1 font-sans">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-4 mb-6 border-b border-linha">
        <h1 className="font-serif text-2xl text-tinta">Prazos</h1>
        <nav className="flex items-center gap-1 text-sm" role="tablist">
          {ABAS.map((a) => {
            const n = abertos(porOrigem[a.id])
            return (
              <button
                key={a.id}
                type="button"
                role="tab"
                aria-selected={aba === a.id}
                onClick={() => setAba(a.id)}
                className={cn(
                  "relative px-2.5 py-1.5 transition-colors",
                  aba === a.id
                    ? "text-tinta font-semibold after:absolute after:inset-x-2.5 after:-bottom-[1px] after:h-[2px] after:rounded-full after:bg-petroleo"
                    : "text-pedra hover:text-grafite"
                )}
              >
                {a.rotulo}
                {n > 0 && <span className="ml-1.5 tabular-nums font-normal text-pedra">{n}</span>}
              </button>
            )
          })}
        </nav>
      </header>

      <div className="max-w-2xl w-full mx-auto pb-16">
        {carregando && secoes.length === 0 ? (
          <div className="py-20 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-pedra" /></div>
        ) : secoes.length === 0 ? (
          <p className="py-20 text-center text-sm text-pedra">Nenhum prazo aqui.</p>
        ) : (
          <div className="space-y-8">
            {secoes.map((s) => {
              const fechada = s.recolhida && !abertas[s.id]
              return (
                <section key={s.id}>
                  {s.recolhida ? (
                    <button
                      type="button"
                      onClick={() => setAbertas((a) => ({ ...a, [s.id]: !a[s.id] }))}
                      aria-expanded={!fechada}
                      className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-pedra hover:text-grafite"
                    >
                      {s.titulo} <span className="tabular-nums font-normal">{s.itens.length}</span>
                      <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", !fechada && "rotate-180")} />
                    </button>
                  ) : (
                    <h2 className={cn("mb-1 text-xs font-medium", s.id === "vencido" ? "text-rose-700" : "text-pedra")}>
                      {s.titulo}
                    </h2>
                  )}
                  {!fechada && (
                    <ul className="divide-y divide-linha-suave">
                      {s.itens.map((i) => <LinhaPrazo key={`${i.origem}-${i.id}`} item={i} />)}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function LinhaPrazo({ item }: { item: ItemPrazo }) {
  const aberto = item.situacao === "vencido" || item.situacao === "aguardando"
  const urgente = item.situacao === "vencido"
  const perto = item.situacao === "aguardando" && item.restam <= 3
  return (
    <li>
      <Link href={item.href} className="group flex items-baseline gap-4 py-3">
        <div className="min-w-0 flex-1">
          <p className={cn("truncate text-[15px] group-hover:text-petroleo transition-colors", aberto ? "text-tinta" : "text-grafite")}>
            {item.titulo}
          </p>
          <p className="mt-0.5 truncate text-xs text-pedra">
            {item.documento}{item.nota ? ` · ${item.nota}` : ""}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className={cn("text-xs tabular-nums", urgente ? "text-rose-700" : "text-grafite")}>
            {format(item.vence, "dd MMM", { locale: ptBR })}
          </p>
          {aberto && (
            <p className={cn("text-[11px]", urgente ? "text-rose-700" : perto ? "text-dourado" : "text-pedra")}>
              {textoRestam(item.restam)}
            </p>
          )}
        </div>
      </Link>
    </li>
  )
}
