"use client"

/**
 * PROGRAMAÇÃO DE INSPEÇÕES — lista compartilhada da Agenda.
 *
 * Cada item é um documento comum de `inspecoes` marcado com
 * `tipoAgenda: 'programacao'`. Isso reaproveita o que já existe:
 *  - o compartilhamento (`compartilhadoCom`, mesma regra do Firestore dos
 *    roteiros: o colega marcado lê e edita);
 *  - o cron de alertas (api/cron/verificar-alarmes), que avisa o dono e os
 *    colegas;
 *  - o calendário da Agenda, onde o item aparece no dia marcado.
 *
 * Visão por mês: cada mês mostra o que tem dia marcado (semana a semana)
 * e, à parte, o que está "a verificar" naquele mês sem dia definido
 * (`semData`), organizado em pastas — ex.: "janeiro: 3 fisioterapias".
 * Nesses itens `data` guarda só o mês (dia 1º, 00:00); calendário, painel e
 * alertas os ignoram. Atrasadas aparecem no topo do mês atual. Aba à parte:
 * Feitas.
 *
 * Ao gravar uma alteração (feito, remarcar), `fiscalId`, `fiscalNome` e
 * `data` do registro existente vão junto: saveInspecao preenche os que
 * faltam com o usuário atual e com "agora", o que faria o colega virar dono
 * ou zeraria a data.
 */

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { addDays, addMonths, addWeeks, endOfWeek, format, isSameMonth, startOfDay, startOfMonth, startOfWeek } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ArrowRight, Bell, BellOff, CalendarClock, CalendarPlus, Check, ChevronDown, ChevronLeft, ChevronRight, ClipboardCheck, Loader2, MapPin, Search, Trash2, Users } from "lucide-react"

import { auth as firebaseAuth } from "@/lib/firebase"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { cn, normalizeId } from "@/lib/utils"
import { roteirosCatalog, type RoteiroCatalogItem } from "@/lib/roteiros/catalog"
import { montarEnderecoCnpj } from "@/lib/endereco-cnpj"
import type { Inspecao } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapaEnderecoDialog } from "@/components/agenda/mapa-endereco"
import { IconeDente, type IconeTraco } from "@/components/ui/cartao-icone"
import { Accessibility, Bug, ClipboardList, Droplets, FlaskConical, Folder, FolderOpen, PenTool, Pill, Radiation, School, Scissors, Stethoscope, UtensilsCrossed } from "lucide-react"
import { SeletorColegas, compartilhamentoNovo, useColegas, type Colega } from "@/components/agenda/seletor-colegas"

/** Tipos de atividade, com ícone de traço (cartões de traço, ver components/ui/cartao-icone.tsx). */
export const ATIVIDADES: { id: string; icone: IconeTraco }[] = [
  { id: "Alimentos", icone: UtensilsCrossed },
  { id: "Farmácia", icone: Pill },
  { id: "Odontologia", icone: IconeDente },
  { id: "Serviços de saúde", icone: Stethoscope },
  { id: "Fisioterapia", icone: Accessibility },
  { id: "Laboratório", icone: FlaskConical },
  { id: "Radiologia", icone: Radiation },
  { id: "Beleza e estética", icone: Scissors },
  { id: "Tatuagem e piercing", icone: PenTool },
  { id: "Controle de pragas", icone: Bug },
  { id: "Água e saneamento", icone: Droplets },
  { id: "Escola e creche", icone: School },
]
const OUTRA = "Outra"
const SEM_PASTA = "Sem pasta"
const MOTIVOS = ["Rotina", "Denúncia", "Licença", "Retorno"]
const ALERTAS: { valor: number; rotulo: string; curto: string }[] = [
  { valor: -1, rotulo: "Sem alerta", curto: "" },
  { valor: 0, rotulo: "Na hora marcada", curto: "na hora" },
  { valor: 15, rotulo: "15 minutos antes", curto: "15 min" },
  { valor: 30, rotulo: "30 minutos antes", curto: "30 min" },
  { valor: 60, rotulo: "1 hora antes", curto: "1 h" },
  { valor: 120, rotulo: "2 horas antes", curto: "2 h" },
  { valor: 1440, rotulo: "1 dia antes", curto: "1 dia" },
]

const iconeDe = (atividade?: string): IconeTraco => ATIVIDADES.find((a) => a.id === atividade)?.icone || ClipboardList
const ehFeita = (i: Inspecao) => i.status === "concluido"
const primeiroNome = (nome?: string) => (nome || "").trim().split(/\s+/)[0] || "Colega"
const soDigitos = (s: string) => s.replace(/\D/g, "")
/** 00.000.000/0000-00 enquanto digita. */
const mascaraCnpj = (s: string) => {
  const d = soDigitos(s).slice(0, 14)
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2")
}
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]
const chaveMes = (d: Date) => format(d, "yyyy-MM")
const doMesmoMes = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

type Aba = "mes" | "feitas"

/** Pedido vindo da página: abrir o formulário vazio (sem id) ou o de um
 *  item. `n` muda a cada pedido, para repetir o mesmo funcionar. */
export type PedidoProgramacao = { n: number; id?: string }

type Props = {
  inspecoes: Inspecao[]
  saveInspecao: (data: Partial<Inspecao>, id?: string) => Promise<{ id: string; synced: boolean }>
  compartilharInspecao: (id: string, colegas: Colega[], modo?: "editar" | "assinar") => Promise<unknown>
  deleteInspecao: (id: string) => Promise<unknown>
  pedido?: PedidoProgramacao | null
}

export function ProgramacaoInspecoes({ inspecoes, saveInspecao, compartilharInspecao, deleteInspecao, pedido }: Props) {
  const { profile } = useAuth()
  const { toast } = useToast()
  const [aba, setAba] = useState<Aba>("mes")
  const [mes, setMes] = useState(() => startOfMonth(new Date()))
  const [editando, setEditando] = useState<Inspecao | null>(null)
  const [formAberto, setFormAberto] = useState(false)
  const [remarcando, setRemarcando] = useState<Inspecao | null>(null)
  const [noMapa, setNoMapa] = useState<Inspecao | null>(null)
  const [iniciando, setIniciando] = useState<Inspecao | null>(null)

  const itens = useMemo(
    () => inspecoes.filter((i) => i.tipoAgenda === "programacao" && !i.deleted && i.status !== "arquivado" && i.status !== "cancelada"),
    [inspecoes],
  )
  const abertos = useMemo(() => itens.filter((i) => !ehFeita(i)), [itens])

  // Pastas já usadas, para sugerir no formulário.
  const pastas = useMemo(
    () => Array.from(new Set(itens.map((i) => (i.pasta || "").trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b)),
    [itens],
  )

  const hoje = startOfDay(new Date())
  const ehMesAtual = doMesmoMes(mes, hoje)

  // Quantos itens em aberto cada mês tem (com e sem dia) — a régua de meses.
  const porMes = useMemo(() => {
    const m = new Map<string, number>()
    abertos.forEach((i) => {
      // Atrasado (com dia, já passou) conta no mês atual, onde aparece.
      const k = !i.semData && startOfDay(i.data) < hoje ? chaveMes(hoje) : chaveMes(i.data)
      m.set(k, (m.get(k) || 0) + 1)
    })
    return m
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abertos])

  // O que passou da data sem ser feito: no topo do mês atual.
  const atrasadas = useMemo(
    () => (ehMesAtual ? abertos.filter((i) => !i.semData && startOfDay(i.data) < hoje).sort((a, b) => a.data.getTime() - b.data.getTime()) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [abertos, ehMesAtual],
  )

  // Com dia marcado no mês, semana a semana (segunda a domingo).
  const semanas = useMemo(() => {
    const semanaAtual = startOfWeek(hoje, { weekStartsOn: 1 })
    const proxima = addWeeks(semanaAtual, 1)
    const mapa = new Map<string, { chave: string; titulo: string; itens: Inspecao[] }>()
    abertos
      .filter((i) => !i.semData && doMesmoMes(i.data, mes) && startOfDay(i.data) >= hoje)
      .sort((a, b) => a.data.getTime() - b.data.getTime())
      .forEach((i) => {
        const ini = startOfWeek(i.data, { weekStartsOn: 1 })
        const fim = endOfWeek(i.data, { weekStartsOn: 1 })
        const chave = format(ini, "yyyy-MM-dd")
        const periodo = isSameMonth(ini, fim)
          ? `${format(ini, "d")} a ${format(fim, "d 'de' MMMM", { locale: ptBR })}`
          : `${format(ini, "d 'de' MMM", { locale: ptBR })} a ${format(fim, "d 'de' MMM", { locale: ptBR })}`
        const titulo = ini.getTime() === semanaAtual.getTime() ? `Esta semana · ${periodo}`
          : ini.getTime() === proxima.getTime() ? `Próxima semana · ${periodo}`
          : `Semana de ${periodo}`
        if (!mapa.has(chave)) mapa.set(chave, { chave, titulo, itens: [] })
        mapa.get(chave)!.itens.push(i)
      })
    return Array.from(mapa.values())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abertos, mes])

  // Sem dia definido no mês, pasta a pasta ("Sem pasta" por último).
  const pastasDoMes = useMemo(() => {
    const mapa = new Map<string, Inspecao[]>()
    abertos
      .filter((i) => i.semData && doMesmoMes(i.data, mes))
      .sort((a, b) => a.titulo.localeCompare(b.titulo))
      .forEach((i) => {
        const p = (i.pasta || "").trim() || SEM_PASTA
        if (!mapa.has(p)) mapa.set(p, [])
        mapa.get(p)!.push(i)
      })
    return Array.from(mapa.entries()).sort(([a], [b]) =>
      a === SEM_PASTA ? 1 : b === SEM_PASTA ? -1 : a.localeCompare(b),
    )
  }, [abertos, mes])

  const feitas = useMemo(() => itens.filter(ehFeita).sort((a, b) => b.data.getTime() - a.data.getTime()), [itens])
  const totalComDia = semanas.reduce((n, s) => n + s.itens.length, 0)
  const totalSemDia = pastasDoMes.reduce((n, [, l]) => n + l.length, 0)

  const alternarFeito = async (i: Inspecao) => {
    const feita = !ehFeita(i)
    try {
      await saveInspecao({
        fiscalId: i.fiscalId,
        fiscalNome: i.fiscalNome,
        data: i.data,
        status: feita ? "concluido" : "pendente",
        concluidoPorNome: feita ? profile?.displayName || "Fiscal" : "",
        concluidoEm: feita ? new Date().toISOString() : "",
      }, i.id)
      if (feita) toast({ title: "Marcada como feita", description: i.titulo })
    } catch {
      toast({ variant: "destructive", title: "Não foi possível atualizar", description: "Verifique a conexão e tente de novo." })
    }
  }

  useEffect(() => {
    if (!pedido) return
    const alvo = pedido.id ? inspecoes.find((i) => i.id === pedido.id) : null
    if (alvo && ehFeita(alvo)) setAba("feitas")
    else if (alvo) { setAba("mes"); setMes(startOfMonth(alvo.data)) }
    setEditando(alvo || null)
    setFormAberto(true)
    // Só reage a um pedido novo, não a cada mudança da lista.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedido?.n])

  const linha = (i: Inspecao, extra: { atrasado?: boolean; mostrarData?: boolean; mostrarPasta?: boolean }) => (
    <LinhaProgramacao
      key={i.id}
      item={i}
      meuUid={profile?.uid}
      atrasado={!!extra.atrasado}
      mostrarData={!!extra.mostrarData}
      mostrarPasta={!!extra.mostrarPasta}
      onFeito={() => alternarFeito(i)}
      onRemarcar={() => setRemarcando(i)}
      onAbrir={() => { setEditando(i); setFormAberto(true) }}
      onMapa={() => setNoMapa(i)}
      onIniciar={() => setIniciando(i)}
    />
  )

  const tituloSecao = "mb-1 text-xs font-medium first-letter:uppercase"

  return (
    <div className="w-full">
      <div className="max-w-2xl mx-auto w-full pb-16">
        <div className="flex items-center gap-4 mb-5 text-[13px]" role="tablist">
          {([
            ["mes", "Por mês", abertos.length],
            ["feitas", "Feitas", feitas.length],
          ] as const).map(([id, rotulo, n]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={aba === id}
              onClick={() => setAba(id)}
              className={cn(
                "transition-colors",
                aba === id ? "text-tinta font-semibold" : "text-pedra hover:text-grafite",
              )}
            >
              {rotulo} <span className="tabular-nums font-normal text-pedra">{n}</span>
            </button>
          ))}
        </div>

        {aba === "feitas" ? (
          feitas.length === 0 ? (
            <p className="py-20 text-center text-sm text-pedra">Nenhuma inspeção feita ainda.</p>
          ) : (
            <ul className="divide-y divide-linha-suave">
              {feitas.map((i) => linha(i, { mostrarData: true, mostrarPasta: true }))}
            </ul>
          )
        ) : (
          <>
            {/* Régua de meses: o mês escolhido e os 12 do ano, com quantos itens cada um tem. */}
            <div className="mb-6 rounded-xl border border-linha bg-white/70 p-3">
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMes((m) => addMonths(m, -1))} aria-label="Mês anterior">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h3 className="flex-1 text-center font-serif text-xl text-tinta first-letter:uppercase">
                  {format(mes, "MMMM 'de' yyyy", { locale: ptBR })}
                </h3>
                <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMes((m) => addMonths(m, 1))} aria-label="Próximo mês">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-2 grid grid-cols-6 sm:grid-cols-12 gap-1">
                {MESES_CURTOS.map((rot, idx) => {
                  const d = new Date(mes.getFullYear(), idx, 1)
                  const n = porMes.get(chaveMes(d)) || 0
                  const ativo = idx === mes.getMonth()
                  return (
                    <button
                      key={rot}
                      type="button"
                      onClick={() => setMes(d)}
                      aria-pressed={ativo}
                      className={cn(
                        "flex flex-col items-center rounded-md py-1 text-[11px] uppercase tracking-wide transition-colors",
                        ativo ? "bg-petroleo text-white font-semibold" : "text-grafite hover:bg-papel",
                        !ativo && doMesmoMes(d, hoje) && "ring-1 ring-inset ring-petroleo/40",
                      )}
                    >
                      {rot}
                      <span className={cn("text-[10px] tabular-nums normal-case", ativo ? "text-white/80" : n ? "text-petroleo font-semibold" : "text-transparent")}>
                        {n || "·"}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {atrasadas.length + totalComDia + totalSemDia === 0 ? (
              <p className="py-16 text-center text-sm text-pedra">
                Nada programado para {format(mes, "MMMM", { locale: ptBR })}. Use “Programar” para incluir uma visita, com ou sem dia definido.
              </p>
            ) : (
              <div className="space-y-8">
                {atrasadas.length > 0 && (
                  <section>
                    <h3 className={cn(tituloSecao, "text-rose-700")}>Atrasadas</h3>
                    <ul className="divide-y divide-linha-suave">
                      {atrasadas.map((i) => linha(i, { atrasado: true, mostrarData: true, mostrarPasta: true }))}
                    </ul>
                  </section>
                )}

                {semanas.map((g) => (
                  <section key={g.chave}>
                    <h3 className={cn(tituloSecao, "text-pedra")}>{g.titulo}</h3>
                    <ul className="divide-y divide-linha-suave">
                      {g.itens.map((i) => linha(i, { mostrarData: true, mostrarPasta: true }))}
                    </ul>
                  </section>
                ))}

                {totalSemDia > 0 && (
                  <section>
                    <div className="mb-2 flex items-baseline gap-2">
                      <h3 className="font-serif text-lg text-tinta">A verificar em {format(mes, "MMMM", { locale: ptBR })}</h3>
                      <span className="text-xs text-pedra">sem dia definido · {totalSemDia}</span>
                    </div>
                    <div className="space-y-3">
                      {pastasDoMes.map(([pasta, lista]) => (
                        <details key={pasta} open className="group/pasta rounded-xl border border-linha bg-white/70 overflow-hidden">
                          <summary className="flex cursor-pointer list-none items-center gap-2.5 px-4 py-3 select-none hover:bg-papel [&::-webkit-details-marker]:hidden">
                            {pasta === SEM_PASTA
                              ? <FolderOpen aria-hidden strokeWidth={1.5} className="h-5 w-5 shrink-0 text-pedra" />
                              : <Folder aria-hidden strokeWidth={1.5} className="h-5 w-5 shrink-0 text-petroleo" />}
                            <span className={cn("font-semibold text-tinta", pasta === SEM_PASTA && "text-grafite font-medium")}>{pasta}</span>
                            <span className="rounded-full bg-papel px-2 py-0.5 text-[11px] tabular-nums text-grafite">{lista.length}</span>
                            <ChevronDown className="ml-auto h-4 w-4 text-pedra transition-transform group-open/pasta:rotate-180" />
                          </summary>
                          <ul className="divide-y divide-linha-suave border-t border-linha-suave px-4">
                            {lista.map((i) => linha(i, {}))}
                          </ul>
                        </details>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <FormProgramacao
        aberto={formAberto}
        onOpenChange={setFormAberto}
        item={editando}
        pastas={pastas}
        mesSugerido={mes}
        onIniciar={(i) => { setFormAberto(false); setIniciando(i) }}
        saveInspecao={saveInspecao}
        compartilharInspecao={compartilharInspecao}
        deleteInspecao={deleteInspecao}
      />
      <EscolherRoteiroDialog item={iniciando} onClose={() => setIniciando(null)} />
      <RemarcarDialog item={remarcando} onClose={() => setRemarcando(null)} saveInspecao={saveInspecao} />
      <MapaEnderecoDialog
        aberto={!!noMapa}
        onOpenChange={(o) => !o && setNoMapa(null)}
        titulo={noMapa?.titulo || ""}
        endereco={noMapa?.local || ""}
        municipio={profile?.municipioNome}
      />
    </div>
  )
}

function LinhaProgramacao({
  item, meuUid, atrasado, mostrarData, mostrarPasta, onFeito, onRemarcar, onAbrir, onMapa, onIniciar,
}: {
  item: Inspecao
  meuUid?: string
  atrasado: boolean
  mostrarData: boolean
  mostrarPasta: boolean
  onFeito: () => void
  onRemarcar: () => void
  onAbrir: () => void
  onMapa: () => void
  onIniciar: () => void
}) {
  const feita = ehFeita(item)
  const alerta = ALERTAS.find((a) => a.valor === (item.alertaMinutosAntes ?? 0))
  const souDono = item.fiscalId === meuUid
  // Quem mais está na visita, do ponto de vista de quem lê: o dono vê os
  // colegas; o colega vê o dono (e os demais colegas, menos ele mesmo).
  const outros = [
    ...(souDono ? [] : [item.fiscalNome]),
    ...(item.compartilhadoComNomes || []).filter((c) => c.uid !== meuUid).map((c) => c.nome),
  ].filter(Boolean).map(primeiroNome)
  const quando = item.semData
    ? ""
    : `${mostrarData ? format(item.data, "EEE dd/MM", { locale: ptBR }) : ""}${mostrarData && !item.semHorario ? " · " : ""}${item.semHorario ? (mostrarData ? "" : "dia todo") : format(item.data, "HH:mm")}`

  return (
    <li className="group flex items-start gap-3 py-3">
      <button
        type="button"
        onClick={onFeito}
        aria-pressed={feita}
        aria-label={feita ? `Desmarcar ${item.titulo}` : `Marcar ${item.titulo} como feita`}
        className={cn(
          "mt-0.5 h-6 w-6 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors",
          feita ? "bg-petroleo border-petroleo text-white" : "border-linha hover:border-petroleo text-transparent hover:text-petroleo/40",
        )}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <button type="button" onClick={onAbrir} className="block w-full text-left">
          <div className="flex items-baseline gap-2">
            {quando && (
              <span className={cn("text-xs font-semibold tabular-nums shrink-0 capitalize", atrasado ? "text-rose-700" : "text-grafite")}>
                {quando}
              </span>
            )}
            <span className={cn("truncate text-[15px] font-semibold text-tinta", feita && "line-through decoration-pedra/60 text-grafite")}>
              {item.titulo}
            </span>
          </div>
          {(item.razaoSocial || item.cnpj) && (
            <p className="mt-0.5 truncate text-[11px] uppercase tracking-wide text-pedra">
              {[item.razaoSocial !== item.titulo ? item.razaoSocial : "", item.cnpj].filter(Boolean).join(" · ")}
            </p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-grafite">
            <span className="inline-flex items-center gap-1">{(() => { const I = iconeDe(item.atividade); return <I aria-hidden strokeWidth={1.75} className="h-3.5 w-3.5 text-petroleo" /> })()} {item.atividade || OUTRA}</span>
            {item.motivo && <span>{item.motivo}</span>}
            {mostrarPasta && item.pasta && <span className="inline-flex items-center gap-1 text-pedra"><Folder aria-hidden strokeWidth={1.75} className="h-3.5 w-3.5" /> {item.pasta}</span>}
            {outros.length > 0 && (
              <span className="inline-flex items-center gap-1 text-colega">
                <Users className="h-3 w-3" /> com {outros.join(", ")}
              </span>
            )}
            {!feita && !item.semData && alerta && alerta.valor >= 0 && (
              <span className="inline-flex items-center gap-1 text-pedra" title={`Alerta: ${alerta.rotulo.toLowerCase()}`}>
                <Bell className="h-3 w-3" /> {alerta.curto}
              </span>
            )}
            {feita && item.concluidoPorNome && (
              <span className="text-pedra">feita por {primeiroNome(item.concluidoPorNome)}</span>
            )}
          </div>
        </button>
        {item.local && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-grafite">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-pedra" />
            <span className="truncate">{item.local}</span>
          </p>
        )}
        {(item.local || !feita || item.inspecaoVinculadaHref) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold">
            {item.local && (
              <button type="button" onClick={onMapa} className="inline-flex items-center gap-1 text-petroleo hover:underline underline-offset-2">
                <MapPin className="h-3.5 w-3.5" /> Ver no mapa
              </button>
            )}
            {(!feita || item.inspecaoVinculadaHref) && (
              <button type="button" onClick={onIniciar} className="inline-flex items-center gap-1 text-colega hover:underline underline-offset-2">
                <ClipboardCheck className="h-3.5 w-3.5" /> {item.inspecaoVinculadaHref ? "Abrir inspeção" : "Iniciar inspeção"}
              </button>
            )}
          </div>
        )}
      </div>

      {!feita && (
        <button
          type="button"
          onClick={onRemarcar}
          className={cn(
            "shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition",
            item.semData
              ? "text-petroleo hover:bg-petroleo/10"
              : "text-pedra opacity-100 sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-papel hover:text-tinta",
          )}
          aria-label={`${item.semData ? "Marcar data de" : "Remarcar"} ${item.titulo}`}
        >
          {item.semData ? <CalendarPlus className="h-4 w-4" /> : <CalendarClock className="h-4 w-4" />}
          <span className="hidden sm:inline">{item.semData ? "Marcar data" : "Remarcar"}</span>
        </button>
      )}
    </li>
  )
}

function RemarcarDialog({
  item, onClose, saveInspecao,
}: {
  item: Inspecao | null
  onClose: () => void
  saveInspecao: Props["saveInspecao"]
}) {
  const { toast } = useToast()
  const [dia, setDia] = useState("")
  const [hora, setHora] = useState("")
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!item) return
    setDia(item.semData ? "" : format(item.data, "yyyy-MM-dd"))
    setHora(item.semData || item.semHorario ? "" : format(item.data, "HH:mm"))
  }, [item])

  const atalhos = [
    { rotulo: "Amanhã", dias: 1 },
    { rotulo: "+1 semana", dias: 7 },
  ]

  const salvar = async () => {
    if (!item || !dia) return
    setSalvando(true)
    try {
      const [y, m, d] = dia.split("-").map(Number)
      const [h, mi] = hora ? hora.split(":").map(Number) : [0, 0]
      const nova = new Date(y, m - 1, d, h, mi)
      // Sem horário não há a que horas avisar; vindo de Pendentes (que não
      // tinha alerta), passa a avisar 1 h antes quando ganha horário.
      const alertaMinutosAntes = !hora ? -1 : item.semData || item.semHorario ? 60 : item.alertaMinutosAntes
      // alertaEnviadoEm zerado: o alerta volta a valer para a nova data.
      await saveInspecao({
        fiscalId: item.fiscalId, fiscalNome: item.fiscalNome, data: nova, alertaEnviadoEm: "",
        semData: false, semHorario: !hora, alertaMinutosAntes,
      }, item.id)
      toast({
        title: item.semData ? "Data marcada" : "Remarcada",
        description: `${item.titulo} · ${format(nova, hora ? "dd/MM 'às' HH:mm" : "dd/MM")}`,
      })
      onClose()
    } catch {
      toast({ variant: "destructive", title: "Não foi possível salvar a data" })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{item?.semData ? "Marcar data" : "Remarcar"}</DialogTitle>
          <DialogDescription className="truncate">{item?.titulo}</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          {atalhos.map((a) => (
            <button
              key={a.rotulo}
              type="button"
              onClick={() => item && setDia(format(addDays(new Date(), a.dias), "yyyy-MM-dd"))}
              className="rounded-md border border-linha px-2.5 py-1 text-xs text-grafite hover:border-petroleo hover:text-petroleo transition-colors"
            >
              {a.rotulo}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <div className="space-y-1">
            <Label htmlFor="remarcar-dia" className="text-xs text-grafite">Data</Label>
            <Input id="remarcar-dia" type="date" value={dia} onChange={(e) => setDia(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="remarcar-hora" className="text-xs text-grafite">Horário <span className="text-pedra">(opcional)</span></Label>
            <Input id="remarcar-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="w-28" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={salvar} disabled={salvando || !dia}>
            {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : item?.semData ? "Marcar data" : "Remarcar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function FormProgramacao({
  aberto, onOpenChange, item, pastas, mesSugerido, onIniciar, saveInspecao, compartilharInspecao, deleteInspecao,
}: {
  aberto: boolean
  onOpenChange: (o: boolean) => void
  item: Inspecao | null
  pastas: string[]
  /** Mês aberto na tela: item novo cai nele (sem dia, se não for o mês atual). */
  mesSugerido: Date
  onIniciar: (item: Inspecao) => void
  saveInspecao: Props["saveInspecao"]
  compartilharInspecao: Props["compartilharInspecao"]
  deleteInspecao: Props["deleteInspecao"]
}) {
  const { profile } = useAuth()
  const { toast } = useToast()
  const colegas = useColegas(aberto)
  // Só o dono mexe em quem participa: a lista de colegas exclui o próprio
  // usuário, então um colega que salvasse a seleção se tiraria da visita.
  const souDono = !item || item.fiscalId === profile?.uid

  const [estabelecimento, setEstabelecimento] = useState("")
  const [razaoSocial, setRazaoSocial] = useState("")
  const [cnpj, setCnpj] = useState("")
  const [endereco, setEndereco] = useState("")
  const [pasta, setPasta] = useState("")
  const [atividade, setAtividade] = useState(ATIVIDADES[0].id)
  const [atividadeOutra, setAtividadeOutra] = useState("")
  const [motivo, setMotivo] = useState("")
  const [dia, setDia] = useState("")
  const [hora, setHora] = useState("")
  const [mesPendente, setMesPendente] = useState(chaveMes(new Date()))
  const [alerta, setAlerta] = useState(60)
  const [obs, setObs] = useState("")
  const [selecionados, setSelecionados] = useState<string[]>([])
  const [salvando, setSalvando] = useState(false)
  const [buscandoCnpj, setBuscandoCnpj] = useState(false)
  const [mapaAberto, setMapaAberto] = useState(false)

  useEffect(() => {
    if (!aberto) return
    if (item) {
      const conhecida = ATIVIDADES.some((a) => a.id === item.atividade)
      setEstabelecimento(item.titulo || "")
      setRazaoSocial(item.razaoSocial || "")
      setCnpj(item.cnpj || "")
      setEndereco(item.local || "")
      setPasta(item.pasta || "")
      setAtividade(conhecida ? item.atividade! : OUTRA)
      setAtividadeOutra(conhecida ? "" : item.atividade || "")
      setMotivo(item.motivo || "")
      setDia(item.semData ? "" : format(item.data, "yyyy-MM-dd"))
      setHora(item.semData || item.semHorario ? "" : format(item.data, "HH:mm"))
      setMesPendente(chaveMes(item.data))
      setAlerta(item.alertaMinutosAntes ?? 0)
      setObs(item.descricao || "")
      setSelecionados(item.compartilhadoCom || [])
    } else {
      setEstabelecimento("")
      setRazaoSocial("")
      setCnpj("")
      setEndereco("")
      setPasta("")
      setAtividade(ATIVIDADES[0].id)
      setAtividadeOutra("")
      setMotivo("")
      // No mês atual o comum é marcar o dia (amanhã); planejando outro mês,
      // começa sem dia, guardado naquele mês.
      const noMesAtual = doMesmoMes(mesSugerido, new Date())
      setDia(noMesAtual ? format(addDays(new Date(), 1), "yyyy-MM-dd") : "")
      setHora(noMesAtual ? "08:00" : "")
      setMesPendente(chaveMes(mesSugerido))
      setAlerta(60)
      setObs("")
      setSelecionados([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, item])

  /** Preenche razão social, nome e endereço pela consulta de CNPJ (BrasilAPI,
   *  pela rota interna que exige login — mesmo caminho dos roteiros). */
  const buscarCnpj = async () => {
    const d = soDigitos(cnpj)
    if (d.length !== 14) {
      toast({ variant: "destructive", title: "CNPJ incompleto", description: "Digite os 14 números do CNPJ." })
      return
    }
    setBuscandoCnpj(true)
    try {
      const idToken = await firebaseAuth?.currentUser?.getIdToken()
      const res = await fetch(`/api/cnpj/${d}`, { headers: idToken ? { Authorization: `Bearer ${idToken}` } : undefined })
      const dados = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(dados?.message || "Não foi possível consultar o CNPJ.")
      const rua = montarEnderecoCnpj(dados)
      const completo = [rua, dados.bairro].filter(Boolean).join(" - ") + (dados.municipio ? `, ${dados.municipio}` : "")
      setRazaoSocial(dados.razao_social || "")
      if (!estabelecimento.trim()) setEstabelecimento(dados.nome_fantasia || dados.razao_social || "")
      if (completo.trim()) setEndereco(completo)
      toast({ title: "Empresa encontrada", description: dados.razao_social })
    } catch (err: any) {
      toast({ variant: "destructive", title: "CNPJ não encontrado", description: err?.message || "Confira o número e tente de novo." })
    } finally {
      setBuscandoCnpj(false)
    }
  }

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault()
    const nome = estabelecimento.trim()
    const ramo = atividade === OUTRA ? atividadeOutra.trim() : atividade
    if (!nome) return
    setSalvando(true)
    try {
      // Sem dia: fica "a verificar" no mês escolhido (data = dia 1º). Sem horário: dia inteiro.
      const semData = !dia
      const semHorario = !semData && !hora
      let data: Date
      if (semData) {
        const [y, m] = mesPendente.split("-").map(Number)
        data = new Date(y, m - 1, 1, 0, 0)
      }
      else {
        const [y, m, d] = dia.split("-").map(Number)
        const [h, mi] = hora ? hora.split(":").map(Number) : [0, 0]
        data = new Date(y, m - 1, d, h, mi)
      }
      const alertaFinal = semData || semHorario ? -1 : alerta
      const dataMudou = !item || item.data.getTime() !== data.getTime() || (item.alertaMinutosAntes ?? 0) !== alertaFinal
      const { id } = await saveInspecao({
        ...(item ? { fiscalId: item.fiscalId, fiscalNome: item.fiscalNome } : {}),
        tipoAgenda: "programacao",
        titulo: nome,
        razaoSocial: razaoSocial.trim(),
        cnpj: cnpj.trim(),
        local: endereco.trim(),
        pasta: pasta.trim(),
        atividade: ramo || OUTRA,
        motivo,
        descricao: obs.trim(),
        data,
        semData,
        semHorario,
        alertaMinutosAntes: alertaFinal,
        ...(dataMudou ? { alertaEnviadoEm: "" } : {}),
        ...(item ? {} : { status: "pendente" as const }),
      }, item?.id)

      if (souDono) {
        const novos = compartilhamentoNovo(item, colegas, selecionados)
        if (novos) await compartilharInspecao(id, novos, "editar")
      }

      toast({
        title: item ? "Programação atualizada" : semData ? "Incluída para verificar no mês" : "Inspeção programada",
        description: semData ? `${nome} · ${format(data, "MMMM 'de' yyyy", { locale: ptBR })}` : nome,
      })
      onOpenChange(false)
    } catch {
      toast({ variant: "destructive", title: "Não foi possível salvar", description: "Verifique a conexão e tente de novo." })
    } finally {
      setSalvando(false)
    }
  }

  const excluir = async () => {
    if (!item) return
    if (!window.confirm(`Excluir "${item.titulo}" da programação?`)) return
    await deleteInspecao(item.id)
    toast({ title: "Excluída da programação" })
    onOpenChange(false)
  }

  // Do mês atual até o fim do ano seguinte, mais o mês do item (se for outro).
  const mesesOpcoes = (() => {
    const ini = startOfMonth(new Date())
    const fim = new Date(ini.getFullYear() + 1, 11, 1)
    const lista: string[] = []
    for (let d = ini; d <= fim; d = addMonths(d, 1)) lista.push(chaveMes(d))
    if (!lista.includes(mesPendente)) lista.unshift(mesPendente)
    return lista
  })()
  const rotuloMes = (k: string) => {
    const [y, m] = k.split("-").map(Number)
    return format(new Date(y, m - 1, 1), "MMMM 'de' yyyy", { locale: ptBR })
  }
  const rotuloSecao = "text-[11px] font-semibold uppercase tracking-[0.12em] text-pedra"

  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[92dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Editar programação" : "Programar inspeção"}</DialogTitle>
          {item && !souDono && (
            <DialogDescription>Programada por {item.fiscalNome}.</DialogDescription>
          )}
        </DialogHeader>

        <form onSubmit={salvar} className="space-y-6">
          {/* ESTABELECIMENTO */}
          <section className="space-y-3">
            <h4 className={rotuloSecao}>Estabelecimento</h4>
            <div className="space-y-1.5">
              <Label htmlFor="prog-cnpj" className="text-xs text-grafite">CNPJ <span className="text-pedra">(preenche o resto)</span></Label>
              <div className="flex gap-2">
                <Input
                  id="prog-cnpj"
                  value={cnpj}
                  onChange={(e) => setCnpj(mascaraCnpj(e.target.value))}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); buscarCnpj() } }}
                  placeholder="00.000.000/0000-00"
                  inputMode="numeric"
                  className="tabular-nums"
                />
                <Button type="button" variant="outline" onClick={buscarCnpj} disabled={buscandoCnpj || soDigitos(cnpj).length !== 14} className="shrink-0 gap-1.5">
                  {buscandoCnpj ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Buscar
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prog-estab" className="text-xs text-grafite">Nome do estabelecimento</Label>
              <Input id="prog-estab" value={estabelecimento} onChange={(e) => setEstabelecimento(e.target.value)} placeholder="Como é conhecido" required autoFocus={!item} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prog-razao" className="text-xs text-grafite">Razão social</Label>
              <Input id="prog-razao" value={razaoSocial} onChange={(e) => setRazaoSocial(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prog-end" className="text-xs text-grafite">Endereço</Label>
              <div className="flex gap-2">
                <Input id="prog-end" value={endereco} onChange={(e) => setEndereco(e.target.value)} placeholder="Rua, número - bairro" />
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setMapaAberto(true)}
                  disabled={!endereco.trim()}
                  className="shrink-0 gap-1.5 text-petroleo"
                >
                  <MapPin className="h-4 w-4" /> <span className="hidden sm:inline">Ver no mapa</span>
                </Button>
              </div>
            </div>
          </section>

          {/* ORGANIZAÇÃO */}
          <section className="space-y-3">
            <h4 className={rotuloSecao}>Organização</h4>
            <div className="space-y-1.5">
              <Label htmlFor="prog-pasta" className="text-xs text-grafite">Pasta <span className="text-pedra">(opcional)</span></Label>
              <Input id="prog-pasta" value={pasta} onChange={(e) => setPasta(e.target.value)} placeholder="Ex.: Fisioterapias, Denúncias de março…" />
              {pastas.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {pastas.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPasta(pasta === p ? "" : p)}
                      aria-pressed={pasta === p}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs transition-colors",
                        pasta === p ? "border-petroleo bg-petroleo text-white font-semibold" : "border-cartao-borda bg-white text-grafite hover:border-petroleo",
                      )}
                    >
                      <Folder aria-hidden strokeWidth={1.75} className="h-3.5 w-3.5" /> {p}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-grafite mb-1.5">Tipo de atividade</legend>
              <div className="flex flex-wrap gap-1.5">
                {[...ATIVIDADES, { id: OUTRA, icone: ClipboardList as IconeTraco }].map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAtividade(a.id)}
                    aria-pressed={atividade === a.id}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors",
                      atividade === a.id ? "border-petroleo bg-petroleo text-white font-semibold" : "border-cartao-borda bg-white text-grafite hover:border-petroleo",
                    )}
                  >
                    <a.icone aria-hidden strokeWidth={1.75} className="h-3.5 w-3.5" /> {a.id}
                  </button>
                ))}
              </div>
              {atividade === OUTRA && (
                <Input value={atividadeOutra} onChange={(e) => setAtividadeOutra(e.target.value)} placeholder="Qual atividade?" className="mt-2" />
              )}
            </fieldset>

            <fieldset>
              <legend className="text-xs font-medium text-grafite mb-1.5">Motivo <span className="text-pedra font-normal">(opcional)</span></legend>
              <div className="flex flex-wrap gap-1.5">
                {MOTIVOS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMotivo(motivo === m ? "" : m)}
                    aria-pressed={motivo === m}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs transition-colors",
                      motivo === m ? "border-petroleo bg-petroleo/10 text-petroleo font-semibold" : "border-linha text-grafite hover:border-pedra",
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </fieldset>
          </section>

          {/* QUANDO */}
          <section className="space-y-3">
            <h4 className={rotuloSecao}>Quando</h4>
            <div className="grid grid-cols-2 sm:grid-cols-[1fr_auto_1fr] gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prog-dia" className="text-xs text-grafite">Data</Label>
                <Input id="prog-dia" type="date" value={dia} onChange={(e) => setDia(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prog-hora" className="text-xs text-grafite">Horário</Label>
                <Input id="prog-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} disabled={!dia} className="sm:w-28" />
              </div>
              {dia ? (
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <Label className="text-xs text-grafite">Alerta</Label>
                  <Select value={String(hora ? alerta : -1)} onValueChange={(v) => setAlerta(Number(v))} disabled={!hora}>
                    <SelectTrigger>
                      <span className="inline-flex items-center gap-1.5">
                        {!hora || alerta < 0 ? <BellOff className="h-3.5 w-3.5 text-pedra" /> : <Bell className="h-3.5 w-3.5 text-pedra" />}
                        <SelectValue />
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      {ALERTAS.map((a) => <SelectItem key={a.valor} value={String(a.valor)}>{a.rotulo}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <Label className="text-xs text-grafite">Verificar em</Label>
                  <Select value={mesPendente} onValueChange={setMesPendente}>
                    <SelectTrigger className="capitalize"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {mesesOpcoes.map((k) => <SelectItem key={k} value={k} className="capitalize">{rotuloMes(k)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <p className="text-xs text-pedra">
              {!dia
                ? "Sem dia definido: fica em “A verificar” no mês escolhido, na pasta, até você marcar o dia."
                : !hora ? "Sem horário: aparece no calendário como o dia todo, sem alerta." : ""}
              {dia && (
                <button type="button" onClick={() => { setDia(""); setHora("") }} className="ml-1 text-petroleo hover:underline underline-offset-2">
                  Deixar sem data
                </button>
              )}
            </p>
          </section>

          <SeletorColegas item={item} colegas={colegas} selecionados={selecionados} onChange={setSelecionados} souDono={souDono} />

          <div className="space-y-1.5">
            <Label htmlFor="prog-obs" className="text-xs text-grafite">Observações</Label>
            <Textarea id="prog-obs" value={obs} onChange={(e) => setObs(e.target.value)} rows={2} placeholder="Contato, o que verificar…" className="resize-none" />
          </div>

          <div className="flex items-center gap-2 pt-1">
            {item && souDono && (
              <Button type="button" variant="ghost" size="icon" onClick={excluir} aria-label="Excluir da programação" className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            {item && !ehFeita(item) && (
              <Button type="button" variant="ghost" onClick={() => onIniciar(item)} className="gap-1.5 text-colega">
                <ClipboardCheck className="h-4 w-4" /> <span className="hidden sm:inline">{item.inspecaoVinculadaHref ? "Abrir inspeção" : "Iniciar inspeção"}</span>
              </Button>
            )}
            <div className="flex-1" />
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={salvando || !estabelecimento.trim()}>
              {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : item ? "Salvar" : dia ? "Programar" : "Incluir no mês"}
            </Button>
          </div>
        </form>

        <MapaEnderecoDialog
          aberto={mapaAberto}
          onOpenChange={setMapaAberto}
          titulo={estabelecimento.trim() || "Endereço"}
          endereco={endereco}
          municipio={profile?.municipioNome}
        />
      </DialogContent>
    </Dialog>
  )
}

/** Roteiros que combinam com o tipo de atividade — aparecem primeiro. */
const SUGESTAO: Record<string, (r: RoteiroCatalogItem) => boolean> = {
  "Alimentos": (r) => r.grupo === "alimentos",
  "Farmácia": (r) => r.grupo === "medicamentos",
  "Odontologia": (r) => r.iconName === "tooth",
  "Serviços de saúde": (r) => r.id === "guia-clinicas-de-saude" || r.id === "roi-urgencia-e-emergencia",
  "Fisioterapia": (r) => r.id === "guia-clinicas-de-saude",
  "Laboratório": (r) => r.id.includes("laboratorio") || r.id.includes("eac"),
  "Radiologia": (r) => /radiolog|radiografia|mamografia/.test(r.id),
  "Beleza e estética": (r) => r.id.includes("estetica") || r.id.includes("salao"),
  "Tatuagem e piercing": (r) => r.id === "resolucao-sesa-126-07",
  "Controle de pragas": (r) => r.id === "roteiro-dedetizadoras",
  "Água e saneamento": (r) => r.grupo === "agua",
}

/**
 * "Iniciar inspeção": escolhe o roteiro e abre a vistoria já com os dados da
 * empresa (ver o efeito de ?daProgramacao= em roteiros/[id]). Se a inspeção
 * já foi começada a partir deste item, abre direto a que existe.
 */
function EscolherRoteiroDialog({ item, onClose }: { item: Inspecao | null; onClose: () => void }) {
  const router = useRouter()
  const { profile } = useAuth()
  const [busca, setBusca] = useState("")

  useEffect(() => {
    if (!item) return
    setBusca("")
    if (item.inspecaoVinculadaHref) { onClose(); router.push(item.inspecaoVinculadaHref) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item])

  const lista = useMemo(() => {
    const mun = profile?.municipioId ? normalizeId(profile.municipioId) : ""
    const disponiveis = roteirosCatalog.filter((r) => !r.municipioId || r.municipioId === mun || profile?.role === "root")
    const termo = busca.trim().toLowerCase()
    const filtrados = termo ? disponiveis.filter((r) => `${r.titulo} ${r.base}`.toLowerCase().includes(termo)) : disponiveis
    const sugere = (item?.atividade && SUGESTAO[item.atividade]) || (() => false)
    return { sugeridos: filtrados.filter(sugere), outros: filtrados.filter((r) => !sugere(r)) }
  }, [busca, item?.atividade, profile?.municipioId, profile?.role])

  const escolher = (r: RoteiroCatalogItem) => {
    if (!item) return
    onClose()
    router.push(`/roteiros/${r.id}?daProgramacao=${encodeURIComponent(item.id)}`)
  }

  const botao = (r: RoteiroCatalogItem, destaque: boolean) => (
    <li key={r.id}>
      <button
        type="button"
        onClick={() => escolher(r)}
        className={cn(
          "group flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
          destaque ? "border-colega/40 bg-colega/5 hover:bg-colega/10" : "border-linha hover:border-pedra hover:bg-papel",
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-snug text-tinta">{r.titulo}</span>
          <span className="block text-[11px] text-pedra">{r.base}</span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-pedra transition-transform group-hover:translate-x-0.5" />
      </button>
    </li>
  )

  return (
    <Dialog open={!!item && !item.inspecaoVinculadaHref} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[88dvh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Iniciar inspeção</DialogTitle>
          <DialogDescription>
            {item?.titulo}{item?.cnpj ? ` · ${item.cnpj}` : ""}. Os dados da empresa vão direto para o relatório.
          </DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pedra" />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar roteiro" className="pl-9" />
        </div>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-1 space-y-4">
          {lista.sugeridos.length > 0 && (
            <section>
              <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-colega">Sugeridos para {item?.atividade}</h4>
              <ul className="space-y-1.5">{lista.sugeridos.map((r) => botao(r, true))}</ul>
            </section>
          )}
          {lista.outros.length > 0 && (
            <section>
              {lista.sugeridos.length > 0 && <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-pedra">Outros roteiros</h4>}
              <ul className="space-y-1.5">{lista.outros.map((r) => botao(r, false))}</ul>
            </section>
          )}
          {lista.sugeridos.length + lista.outros.length === 0 && (
            <p className="py-8 text-center text-sm text-pedra">Nenhum roteiro com esse nome.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
