"use client"

/**
 * PROGRAMAÇÃO — as inspeções combinadas com os colegas, semana a semana.
 * `?abrir=<id>` abre direto a ficha de um item (vindo do calendário).
 */

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Loader2, Plus } from "lucide-react"

import { useInspecoes } from "@/hooks/use-inspecoes"
import { Button } from "@/components/ui/button"
import { ProgramacaoInspecoes, type PedidoProgramacao } from "@/components/agenda/programacao-inspecoes"

function Conteudo() {
  const { inspecoes, saveInspecao, deleteInspecao, compartilharInspecao, loading } = useInspecoes()
  const params = useSearchParams()
  const abrir = params.get("abrir")
  const [pedido, setPedido] = useState<PedidoProgramacao | null>(null)

  // Só depois de a lista carregar: antes disso o item ainda não existe.
  useEffect(() => {
    if (abrir && !loading) setPedido({ n: Date.now(), id: abrir })
  }, [abrir, loading])

  return (
    <div className="flex flex-col flex-1 font-sans">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-4 mb-6 border-b border-linha">
        <h1 className="font-serif text-2xl text-tinta">Programação</h1>
        <p className="hidden sm:block text-sm text-pedra">Inspeções combinadas com os colegas, semana a semana.</p>
        <Button type="button" onClick={() => setPedido({ n: Date.now() })} className="ml-auto h-9 gap-1.5 rounded-lg px-3.5">
          <Plus className="h-4 w-4" /> Programar
        </Button>
      </header>

      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-pedra" /></div>
      ) : (
        <ProgramacaoInspecoes
          inspecoes={inspecoes}
          saveInspecao={saveInspecao}
          compartilharInspecao={compartilharInspecao}
          deleteInspecao={deleteInspecao}
          pedido={pedido}
        />
      )}
    </div>
  )
}

export default function ProgramacaoPage() {
  return (
    <Suspense fallback={null}>
      <Conteudo />
    </Suspense>
  )
}
