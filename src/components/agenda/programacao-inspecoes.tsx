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
 * Ao gravar uma alteração (feito, remarcar), `fiscalId`, `fiscalNome` e
 * `data` do registro existente vão junto: saveInspecao preenche os que
 * faltam com o usuário atual e com "agora", o que faria o colega virar dono
 * ou zeraria a data.
 */

import { useEffect, useMemo, useState } from "react"
import { collection, onSnapshot, query, where } from "firebase/firestore"
import { addDays, format, isSameDay, startOfDay } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Bell, BellOff, CalendarClock, Check, Loader2, Plus, Trash2, Users } from "lucide-react"

import { db } from "@/lib/firebase"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { cn, normalizeId } from "@/lib/utils"
import type { Inspecao } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export const ATIVIDADES: { id: string; emoji: string }[] = [
  { id: "Alimentos", emoji: "🍽️" },
  { id: "Farmácia", emoji: "💊" },
  { id: "Odontologia", emoji: "🦷" },
  { id: "Serviços de saúde", emoji: "🏥" },
  { id: "Laboratório", emoji: "🧪" },
  { id: "Radiologia", emoji: "☢️" },
  { id: "Beleza e estética", emoji: "💇" },
  { id: "Tatuagem e piercing", emoji: "🖋️" },
  { id: "Controle de pragas", emoji: "🐀" },
  { id: "Água e saneamento", emoji: "💧" },
  { id: "Escola e creche", emoji: "🏫" },
]
const OUTRA = "Outra"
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

const emojiDe = (atividade?: string) => ATIVIDADES.find((a) => a.id === atividade)?.emoji || "📋"
const ehFeita = (i: Inspecao) => i.status === "concluido"
const primeiroNome = (nome?: string) => (nome || "").trim().split(/\s+/)[0] || "Colega"

type Colega = { uid: string; nome: string }

type Props = {
  inspecoes: Inspecao[]
  saveInspecao: (data: Partial<Inspecao>, id?: string) => Promise<{ id: string; synced: boolean }>
  compartilharInspecao: (id: string, colegas: Colega[], modo?: "editar" | "assinar") => Promise<unknown>
  deleteInspecao: (id: string) => Promise<unknown>
}

/** Colegas do município (mesma consulta de compartilhar-edicao-dialog). */
function useColegas(ativo: boolean) {
  const { profile } = useAuth()
  const [colegas, setColegas] = useState<Colega[]>([])
  useEffect(() => {
    if (!ativo || !db || !profile?.municipioId) return
    const q = query(collection(db, "users"), where("municipioId", "==", normalizeId(profile.municipioId)))
    return onSnapshot(q, (snap) => {
      setColegas(
        snap.docs
          .map((d) => ({ uid: d.id, ...d.data() } as any))
          .filter((u) => u.isAuthorized && u.uid !== profile.uid && (u.role === "admin" || u.role === "fiscal"))
          .map((u) => ({ uid: u.uid, nome: u.displayName || u.email || "Sem nome" }))
          .sort((a, b) => a.nome.localeCompare(b.nome)),
      )
    }, (err) => console.warn("Não foi possível listar os colegas:", err?.code || err))
  }, [ativo, profile?.municipioId, profile?.uid])
  return colegas
}

export function ProgramacaoInspecoes({ inspecoes, saveInspecao, compartilharInspecao, deleteInspecao }: Props) {
  const { profile } = useAuth()
  const { toast } = useToast()
  const [aba, setAba] = useState<"afazer" | "feitas">("afazer")
  const [editando, setEditando] = useState<Inspecao | null>(null)
  const [formAberto, setFormAberto] = useState(false)
  const [remarcando, setRemarcando] = useState<Inspecao | null>(null)

  const itens = useMemo(
    () => inspecoes.filter((i) => i.tipoAgenda === "programacao" && !i.deleted && i.status !== "arquivado" && i.status !== "cancelada"),
    [inspecoes],
  )

  const grupos = useMemo(() => {
    if (aba === "feitas") {
      const feitas = itens.filter(ehFeita).sort((a, b) => b.data.getTime() - a.data.getTime())
      return feitas.length ? [{ chave: "feitas", titulo: "Concluídas", atrasado: false, itens: feitas }] : []
    }
    const hoje = startOfDay(new Date())
    const amanha = addDays(hoje, 1)
    const mapa = new Map<string, { chave: string; titulo: string; atrasado: boolean; itens: Inspecao[] }>()
    itens
      .filter((i) => !ehFeita(i))
      .sort((a, b) => a.data.getTime() - b.data.getTime())
      .forEach((i) => {
        const dia = startOfDay(i.data)
        let chave: string, titulo: string, atrasado = false
        if (dia < hoje) { chave = "atrasadas"; titulo = "Atrasadas"; atrasado = true }
        else if (isSameDay(dia, hoje)) { chave = "hoje"; titulo = "Hoje" }
        else if (isSameDay(dia, amanha)) { chave = "amanha"; titulo = "Amanhã" }
        else { chave = format(dia, "yyyy-MM-dd"); titulo = format(dia, "EEEE, d 'de' MMMM", { locale: ptBR }) }
        if (!mapa.has(chave)) mapa.set(chave, { chave, titulo, atrasado, itens: [] })
        mapa.get(chave)!.itens.push(i)
      })
    return Array.from(mapa.values())
  }, [itens, aba])

  const totalAFazer = itens.filter((i) => !ehFeita(i)).length
  const totalFeitas = itens.length - totalAFazer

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

  const abrirNova = () => { setEditando(null); setFormAberto(true) }

  return (
    <div className="flex-1 overflow-y-auto bg-papel p-3 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto w-full pb-24">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-serif text-xl text-tinta">Programação de inspeções</h2>
            <p className="text-sm text-grafite">Visitas planejadas com os colegas. Todos veem, marcam como feita e remarcam.</p>
          </div>
          <Button onClick={abrirNova} className="h-10 rounded-lg gap-1.5">
            <Plus className="h-4 w-4" /> Programar
          </Button>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-linha bg-white p-1 mb-6" role="tablist">
          {([
            ["afazer", "A fazer", totalAFazer],
            ["feitas", "Feitas", totalFeitas],
          ] as const).map(([id, rotulo, n]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={aba === id}
              onClick={() => setAba(id)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-semibold transition-colors",
                aba === id ? "bg-petroleo text-white" : "text-pedra hover:text-grafite",
              )}
            >
              {rotulo} <span className="tabular-nums opacity-70">{n}</span>
            </button>
          ))}
        </div>

        {grupos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-linha bg-white/60 px-6 py-14 text-center">
            <p className="text-sm text-grafite">
              {aba === "afazer" ? "Nenhuma inspeção programada." : "Nenhuma inspeção marcada como feita ainda."}
            </p>
            {aba === "afazer" && (
              <Button variant="outline" onClick={abrirNova} className="mt-4 h-9 rounded-lg gap-1.5">
                <Plus className="h-4 w-4" /> Programar a primeira
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-7">
            {grupos.map((g) => (
              <section key={g.chave}>
                <h3 className={cn(
                  "mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider first-letter:uppercase",
                  g.atrasado ? "text-rose-700" : "text-pedra",
                )}>
                  {g.titulo} <span className="tabular-nums font-normal">· {g.itens.length}</span>
                </h3>
                <ul className="divide-y divide-linha-suave rounded-xl border border-linha bg-white shadow-folha overflow-hidden">
                  {g.itens.map((i) => (
                    <LinhaProgramacao
                      key={i.id}
                      item={i}
                      meuUid={profile?.uid}
                      atrasado={g.atrasado}
                      mostrarData={g.chave === "atrasadas" || g.chave === "feitas"}
                      onFeito={() => alternarFeito(i)}
                      onRemarcar={() => setRemarcando(i)}
                      onAbrir={() => { setEditando(i); setFormAberto(true) }}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>

      <FormProgramacao
        aberto={formAberto}
        onOpenChange={setFormAberto}
        item={editando}
        saveInspecao={saveInspecao}
        compartilharInspecao={compartilharInspecao}
        deleteInspecao={deleteInspecao}
      />
      <RemarcarDialog item={remarcando} onClose={() => setRemarcando(null)} saveInspecao={saveInspecao} />
    </div>
  )
}

function LinhaProgramacao({
  item, meuUid, atrasado, mostrarData, onFeito, onRemarcar, onAbrir,
}: {
  item: Inspecao
  meuUid?: string
  atrasado: boolean
  mostrarData: boolean
  onFeito: () => void
  onRemarcar: () => void
  onAbrir: () => void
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

  return (
    <li className={cn("group flex items-start gap-3 px-3 py-3 sm:px-4 transition-colors hover:bg-papel-claro", feita && "bg-papel-claro/60")}>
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

      <button type="button" onClick={onAbrir} className="min-w-0 flex-1 text-left">
        <div className="flex items-baseline gap-2">
          <span className={cn("text-xs font-semibold tabular-nums shrink-0", atrasado ? "text-rose-700" : "text-grafite")}>
            {mostrarData && format(item.data, "dd/MM ", { locale: ptBR })}
            {format(item.data, "HH:mm")}
          </span>
          <span className={cn("truncate text-[15px] font-semibold text-tinta", feita && "line-through decoration-pedra/60 text-grafite")}>
            {item.titulo}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-grafite">
          <span><span aria-hidden>{emojiDe(item.atividade)}</span> {item.atividade || OUTRA}</span>
          {item.motivo && <span className="rounded bg-papel px-1.5 py-0.5 text-[11px] text-grafite">{item.motivo}</span>}
          {outros.length > 0 && (
            <span className="inline-flex items-center gap-1 text-colega">
              <Users className="h-3 w-3" /> com {outros.join(", ")}
            </span>
          )}
          {!feita && alerta && alerta.valor >= 0 && (
            <span className="inline-flex items-center gap-1 text-pedra" title={`Alerta: ${alerta.rotulo.toLowerCase()}`}>
              <Bell className="h-3 w-3" /> {alerta.curto}
            </span>
          )}
          {feita && item.concluidoPorNome && (
            <span className="text-pedra">feita por {primeiroNome(item.concluidoPorNome)}</span>
          )}
        </div>
      </button>

      {!feita && (
        <button
          type="button"
          onClick={onRemarcar}
          className="shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-grafite hover:bg-papel hover:text-tinta transition-colors"
          aria-label={`Remarcar ${item.titulo}`}
        >
          <CalendarClock className="h-4 w-4" />
          <span className="hidden sm:inline">Remarcar</span>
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
    setDia(format(item.data, "yyyy-MM-dd"))
    setHora(format(item.data, "HH:mm"))
  }, [item])

  const atalhos = [
    { rotulo: "Amanhã", dias: 1 },
    { rotulo: "+1 semana", dias: 7 },
  ]

  const salvar = async () => {
    if (!item || !dia || !hora) return
    setSalvando(true)
    try {
      const [y, m, d] = dia.split("-").map(Number)
      const [h, mi] = hora.split(":").map(Number)
      const nova = new Date(y, m - 1, d, h, mi)
      // alertaEnviadoEm zerado: o alerta volta a valer para a nova data.
      await saveInspecao({ fiscalId: item.fiscalId, fiscalNome: item.fiscalNome, data: nova, alertaEnviadoEm: "" }, item.id)
      toast({ title: "Remarcada", description: `${item.titulo} · ${format(nova, "dd/MM 'às' HH:mm")}` })
      onClose()
    } catch {
      toast({ variant: "destructive", title: "Não foi possível remarcar" })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Remarcar</DialogTitle>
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
            <Label htmlFor="remarcar-hora" className="text-xs text-grafite">Horário</Label>
            <Input id="remarcar-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="w-28" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={salvar} disabled={salvando || !dia || !hora}>
            {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Remarcar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function FormProgramacao({
  aberto, onOpenChange, item, saveInspecao, compartilharInspecao, deleteInspecao,
}: {
  aberto: boolean
  onOpenChange: (o: boolean) => void
  item: Inspecao | null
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
  const [atividade, setAtividade] = useState(ATIVIDADES[0].id)
  const [atividadeOutra, setAtividadeOutra] = useState("")
  const [motivo, setMotivo] = useState("")
  const [dia, setDia] = useState("")
  const [hora, setHora] = useState("08:00")
  const [alerta, setAlerta] = useState(60)
  const [obs, setObs] = useState("")
  const [selecionados, setSelecionados] = useState<string[]>([])
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!aberto) return
    if (item) {
      const conhecida = ATIVIDADES.some((a) => a.id === item.atividade)
      setEstabelecimento(item.titulo || "")
      setAtividade(conhecida ? item.atividade! : OUTRA)
      setAtividadeOutra(conhecida ? "" : item.atividade || "")
      setMotivo(item.motivo || "")
      setDia(format(item.data, "yyyy-MM-dd"))
      setHora(format(item.data, "HH:mm"))
      setAlerta(item.alertaMinutosAntes ?? 0)
      setObs(item.descricao || "")
      setSelecionados(item.compartilhadoCom || [])
    } else {
      setEstabelecimento("")
      setAtividade(ATIVIDADES[0].id)
      setAtividadeOutra("")
      setMotivo("")
      setDia(format(addDays(new Date(), 1), "yyyy-MM-dd"))
      setHora("08:00")
      setAlerta(60)
      setObs("")
      setSelecionados([])
    }
  }, [aberto, item])

  const alternarColega = (uid: string) =>
    setSelecionados((s) => (s.includes(uid) ? s.filter((u) => u !== uid) : [...s, uid]))

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault()
    const nome = estabelecimento.trim()
    const ramo = atividade === OUTRA ? atividadeOutra.trim() : atividade
    if (!nome || !dia || !hora) return
    setSalvando(true)
    try {
      const [y, m, d] = dia.split("-").map(Number)
      const [h, mi] = hora.split(":").map(Number)
      const data = new Date(y, m - 1, d, h, mi)
      const dataMudou = !item || item.data.getTime() !== data.getTime() || (item.alertaMinutosAntes ?? 0) !== alerta
      const { id } = await saveInspecao({
        ...(item ? { fiscalId: item.fiscalId, fiscalNome: item.fiscalNome } : {}),
        tipoAgenda: "programacao",
        titulo: nome,
        atividade: ramo || OUTRA,
        motivo,
        descricao: obs.trim(),
        data,
        alertaMinutosAntes: alerta,
        ...(dataMudou ? { alertaEnviadoEm: "" } : {}),
        ...(item ? {} : { status: "pendente" as const }),
      }, item?.id)

      if (souDono) {
        const escolhidos = colegas.filter((c) => selecionados.includes(c.uid))
        // Mantém quem já estava mas não veio na lista (ex.: colega que saiu
        // do município) — tirar alguém é só desmarcar quem aparece.
        const antigos = (item?.compartilhadoComNomes || []).filter(
          (c) => selecionados.includes(c.uid) && !escolhidos.some((e) => e.uid === c.uid),
        )
        const novos = [...escolhidos, ...antigos]
        const mudou = novos.map((c) => c.uid).sort().join() !== [...(item?.compartilhadoCom || [])].sort().join()
        if (mudou) await compartilharInspecao(id, novos, "editar")
      }

      toast({ title: item ? "Programação atualizada" : "Inspeção programada", description: nome })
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

  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? "Editar programação" : "Programar inspeção"}</DialogTitle>
          {item && !souDono && (
            <DialogDescription>Programada por {item.fiscalNome}.</DialogDescription>
          )}
        </DialogHeader>

        <form onSubmit={salvar} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="prog-estab" className="text-xs text-grafite">Estabelecimento</Label>
            <Input id="prog-estab" value={estabelecimento} onChange={(e) => setEstabelecimento(e.target.value)} placeholder="Nome ou razão social" required autoFocus={!item} />
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium text-grafite mb-1.5">Tipo de atividade</legend>
            <div className="flex flex-wrap gap-1.5">
              {[...ATIVIDADES, { id: OUTRA, emoji: "📋" }].map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAtividade(a.id)}
                  aria-pressed={atividade === a.id}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
                    atividade === a.id ? "border-petroleo bg-petroleo/10 text-petroleo font-semibold" : "border-linha text-grafite hover:border-pedra",
                  )}
                >
                  <span aria-hidden>{a.emoji}</span> {a.id}
                </button>
              ))}
            </div>
            {atividade === OUTRA && (
              <Input value={atividadeOutra} onChange={(e) => setAtividadeOutra(e.target.value)} placeholder="Qual atividade?" className="mt-2" />
            )}
          </fieldset>

          <div className="grid grid-cols-2 sm:grid-cols-[1fr_auto_1fr] gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="prog-dia" className="text-xs text-grafite">Data</Label>
              <Input id="prog-dia" type="date" value={dia} onChange={(e) => setDia(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prog-hora" className="text-xs text-grafite">Horário</Label>
              <Input id="prog-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} required className="sm:w-28" />
            </div>
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <Label className="text-xs text-grafite">Alerta</Label>
              <Select value={String(alerta)} onValueChange={(v) => setAlerta(Number(v))}>
                <SelectTrigger>
                  <span className="inline-flex items-center gap-1.5">
                    {alerta < 0 ? <BellOff className="h-3.5 w-3.5 text-pedra" /> : <Bell className="h-3.5 w-3.5 text-pedra" />}
                    <SelectValue />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  {ALERTAS.map((a) => <SelectItem key={a.valor} value={String(a.valor)}>{a.rotulo}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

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

          {souDono ? (
            <fieldset>
              <legend className="text-xs font-medium text-grafite mb-1.5 flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" /> Compartilhar com
              </legend>
              {colegas.length === 0 ? (
                <p className="text-xs text-pedra">Nenhum colega encontrado no município.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {colegas.map((c) => {
                    const ativo = selecionados.includes(c.uid)
                    return (
                      <button
                        key={c.uid}
                        type="button"
                        onClick={() => alternarColega(c.uid)}
                        aria-pressed={ativo}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors",
                          ativo ? "border-colega bg-colega/10 text-colega font-semibold" : "border-linha text-grafite hover:border-pedra",
                        )}
                      >
                        {ativo && <Check className="h-3 w-3" strokeWidth={3} />} {c.nome}
                      </button>
                    )
                  })}
                </div>
              )}
            </fieldset>
          ) : (
            (item?.compartilhadoComNomes?.length ?? 0) > 0 && (
              <p className="text-xs text-grafite flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Com {[item!.fiscalNome, ...item!.compartilhadoComNomes!.map((c) => c.nome)].filter(Boolean).join(", ")}
              </p>
            )
          )}

          <div className="space-y-1.5">
            <Label htmlFor="prog-obs" className="text-xs text-grafite">Observações</Label>
            <Textarea id="prog-obs" value={obs} onChange={(e) => setObs(e.target.value)} rows={2} placeholder="Endereço, contato, o que verificar…" className="resize-none" />
          </div>

          <div className="flex items-center gap-2 pt-1">
            {item && souDono && (
              <Button type="button" variant="ghost" size="icon" onClick={excluir} aria-label="Excluir da programação" className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <div className="flex-1" />
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={salvando || !estabelecimento.trim()}>
              {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : item ? "Salvar" : "Programar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
