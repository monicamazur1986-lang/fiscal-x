"use client"

/**
 * CAPA DA AGENDA — a tela de entrada do módulo, desenhada como uma agenda
 * de papel: capa (cor, textura, paisagem ou foto escolhida pelo fiscal),
 * etiqueta com o nome, elástico, e as três seções como abas de índice
 * saindo da lateral:
 *
 *   Agendamentos → /agenda/calendario   (marcar, alterar, excluir)
 *   Programação  → /agenda/programacao  (inspeções da semana com os colegas)
 *   Prazos       → /agenda/prazos       (relatórios, autuações e PAS)
 *
 * A capa usa o mesmo catálogo e o mesmo diálogo do fundo da tela inicial,
 * salva no perfil em `agendaCapa`.
 */

import { useMemo, useState } from "react"
import Link from "next/link"
import { isSameDay, startOfWeek, endOfWeek } from "date-fns"
import { ImageIcon, Palette } from "lucide-react"

import { useAuth } from "@/hooks/use-auth"
import { useInspecoes } from "@/hooks/use-inspecoes"
import { useIntimacoes } from "@/hooks/use-intimacoes"
import { usePas } from "@/hooks/use-pas"
import { useFundoPersonalizado } from "@/hooks/use-fundo-dashboard"
import { FundoDashboardCamada } from "@/components/fundo-dashboard"
import { PersonalizarInicioDialog } from "@/components/personalizar-inicio-dialog"
import { FUNDO_PADRAO, fundoEscuro, fundoPersonalizado, type FundoDashboard } from "@/lib/fundos-dashboard"
import { prazosDeAutuacoes, prazosDePas, prazosDeRelatorios } from "@/lib/agenda-prazos"
import { cn } from "@/lib/utils"

const CAPA_PADRAO: FundoDashboard = { tipo: "cor", id: "petroleo" }

export default function AgendaCapaPage() {
  const { profile } = useAuth()
  const { inspecoes } = useInspecoes()
  const { intimacoes } = useIntimacoes()
  const { processos } = usePas()
  const { fundo, salvar } = useFundoPersonalizado("agendaCapa", CAPA_PADRAO)
  const { fundo: parede, salvar: salvarParede } = useFundoPersonalizado("agendaFundo", FUNDO_PADRAO)
  const [personalizando, setPersonalizando] = useState(false)
  const [trocandoParede, setTrocandoParede] = useState(false)
  const paredeEscura = fundoEscuro(parede)

  const nome = (profile?.displayName || "").trim().split(/\s+/)[0] || ""
  const ano = new Date().getFullYear()
  const escura = fundoEscuro(fundo)

  // Uma informação por aba, só o que pede atenção.
  const resumo = useMemo(() => {
    const hoje = new Date()
    const ini = startOfWeek(hoje, { weekStartsOn: 1 })
    const fim = endOfWeek(hoje, { weekStartsOn: 1 })
    const todas = inspecoes.filter((i) => !i.deleted && i.status !== "arquivado" && i.status !== "cancelada")
    const vivas = todas.filter((i) => !i.semData)
    const pendentes = todas.filter((i) => i.semData && i.tipoAgenda === "programacao" && i.status !== "concluido").length
    const deHoje = vivas.filter((i) => isSameDay(i.data, hoje) && !i.checklistData && i.status !== "concluido").length
    const daSemana = vivas.filter((i) => i.tipoAgenda === "programacao" && i.status !== "concluido" && i.data >= ini && i.data <= fim).length
    const vencidos = [...prazosDeRelatorios(inspecoes), ...prazosDeAutuacoes(intimacoes), ...prazosDePas(processos)]
      .filter((p) => p.situacao === "vencido").length
    return { deHoje, daSemana, pendentes, vencidos }
  }, [inspecoes, intimacoes, processos])

  const abas = [
    { href: "/agenda/calendario", rotulo: "Agendamentos", papel: "#F7E9A0", giro: "-1.2deg", nota: resumo.deHoje ? `${resumo.deHoje} hoje` : "" },
    { href: "/agenda/programacao", rotulo: "Programação", papel: "#CFE6D6", giro: "0.8deg", nota: [resumo.daSemana && `${resumo.daSemana} na semana`, resumo.pendentes && `${resumo.pendentes} sem data`].filter(Boolean).join(" · ") },
    { href: "/agenda/prazos", rotulo: "Prazos", papel: "#F4D6CF", giro: "-0.6deg", nota: resumo.vencidos ? `${resumo.vencidos} vencido${resumo.vencidos > 1 ? "s" : ""}` : "" },
  ]

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center py-2 sm:py-4">
      {/* Papel de parede: atrás de tudo, preso à janela. */}
      {fundoPersonalizado(parede) && <FundoDashboardCamada fundo={parede} />}

      <button
        type="button"
        onClick={() => setTrocandoParede(true)}
        title="Trocar o papel de parede"
        className={cn(
          "absolute right-0 top-0 z-20 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium backdrop-blur-sm transition-colors",
          paredeEscura ? "bg-white/15 text-white hover:bg-white/25" : "bg-white/70 text-grafite ring-1 ring-linha hover:bg-white"
        )}
      >
        <ImageIcon className="h-4 w-4" />
        <span className="hidden sm:inline">Papel de parede</span>
      </button>

      {/* O livro + os post-its (que saem ~6–7rem pela direita). O tamanho vem da
          tela: a capa ocupa a altura disponível, sem passar da largura. */}
      <div
        className="relative -translate-x-12 sm:-translate-x-14"
        style={{ width: "min(calc(100vw - 8.5rem), calc((100dvh - 11rem) * 0.75), 680px)" }}
      >

        {/* Post-its colados por trás da capa, saindo pela borda, com o texto
            na horizontal. */}
        <nav aria-label="Seções da agenda" className="absolute left-full top-[12%] z-0 flex flex-col gap-3 sm:gap-4">
          {abas.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              style={{ backgroundColor: a.papel, transform: `rotate(${a.giro})` }}
              className="group -ml-3 flex w-[7rem] flex-col rounded-[2px] py-2.5 pl-5 pr-2.5 text-tinta shadow-[0_1px_1px_rgba(38,36,32,0.12),0_6px_12px_-6px_rgba(38,36,32,0.35)] transition-[margin] duration-150 hover:ml-[-0.5rem] focus-visible:ml-[-0.5rem] sm:w-[8.5rem] lg:w-[9.5rem] lg:py-3.5 lg:pl-6"
            >
              <span className="text-[13px] font-semibold leading-tight lg:text-[15px]">{a.rotulo}</span>
              <span className="mt-0.5 text-[11px] leading-snug text-grafite lg:text-xs">{a.nota || "Abrir"}</span>
            </Link>
          ))}
        </nav>

        {/* A capa. */}
        <div
          className="relative z-10 aspect-[3/4] w-full overflow-hidden rounded-l-md rounded-r-2xl [container-type:inline-size] shadow-[0_1px_2px_rgba(38,36,32,0.2),0_30px_60px_-24px_rgba(38,36,32,0.55)]"
        >
          <FundoDashboardCamada fundo={fundo} contido />

          {/* Material: grão fino e sombra interna, como capa de couro. */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[length:3px_3px] shadow-[inset_0_0_80px_rgba(0,0,0,0.28)]" />
          {/* Lombada. */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/40 via-black/15 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 left-6 w-px bg-white/10" />
          {/* Costura. */}
          <div className={cn(
            "pointer-events-none absolute inset-y-3.5 left-9 right-3.5 rounded-r-xl border border-dashed",
            escura ? "border-white/25" : "border-black/20"
          )} />
          {/* Elástico. */}
          <div className="pointer-events-none absolute inset-y-0 right-9 w-2.5 bg-[#1b1a18]/75 shadow-[1px_0_0_rgba(255,255,255,0.12),-1px_0_2px_rgba(0,0,0,0.3)]" />

          {/* Trocar capa. */}
          <button
            type="button"
            onClick={() => setPersonalizando(true)}
            aria-label="Trocar a capa da agenda"
            title="Trocar a capa"
            className="absolute left-10 top-6 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/40"
          >
            <Palette className="h-4 w-4" />
          </button>

          {/* Etiqueta. */}
          <div className="absolute left-[calc(50%+0.5rem)] top-[30%] w-[66%] -translate-x-1/2 rounded-sm bg-[#FBF8F1] px-[5cqw] py-[7cqw] text-center shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_20px_-10px_rgba(0,0,0,0.45)]">
            <p className="text-[clamp(10px,2.4cqw,15px)] font-semibold uppercase tracking-[0.32em] text-pedra">Agenda</p>
            <p className="mt-[2.5cqw] font-serif text-[clamp(2rem,10cqw,4.75rem)] leading-none text-tinta break-words">{nome || "Fiscal"}</p>
            <div className="mx-auto my-[3.5cqw] h-px w-[12cqw] bg-dourado/70" />
            <p className="text-[clamp(12px,3cqw,19px)] tabular-nums tracking-[0.2em] text-grafite">{ano}</p>
          </div>

          {/* Frase de rodapé da capa. */}
          <p className={cn(
            "absolute bottom-[9cqw] left-[13cqw] right-[16cqw] text-center font-serif text-[clamp(13px,3.5cqw,21px)] italic leading-snug",
            escura ? "text-white/80" : "text-tinta/70"
          )}>
            Agenda em dia é visita que não se esquece e prazo que não se perde.
          </p>
        </div>
      </div>

      <p className={cn("relative mt-4 text-center text-xs", paredeEscura ? "text-white/80" : "text-pedra")}>
        Abra pelos post-its ao lado da capa.
      </p>

      <PersonalizarInicioDialog
        aberto={personalizando}
        onAbertoChange={setPersonalizando}
        fundo={fundo}
        onEscolher={salvar}
        titulo="Capa da agenda"
        descricao="Escolha a capa: uma cor, uma textura, uma paisagem ou uma foto sua. Vale em todos os aparelhos em que você entrar."
        nomeArquivo="capa-agenda.jpg"
      />
      <PersonalizarInicioDialog
        aberto={trocandoParede}
        onAbertoChange={setTrocandoParede}
        fundo={parede}
        onEscolher={salvarParede}
        titulo="Papel de parede da agenda"
        descricao="O fundo atrás da agenda: uma foto sua, uma cor, uma textura ou uma paisagem. Vale em todos os aparelhos em que você entrar."
        nomeArquivo="fundo-agenda.jpg"
      />
    </div>
  )
}
