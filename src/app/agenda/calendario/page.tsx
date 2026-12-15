"use client"

/**
 * AGENDAMENTOS — o calendário (mês/semana) e, ao lado, o dia escolhido.
 * Aqui se marca, altera e exclui compromisso. A Programação e os Prazos têm
 * telas próprias (ver agenda/page.tsx, a tela-menu do módulo).
 *
 * Só o essencial: sem cartões, sem etiquetas de status, sem contadores. A
 * cor de cada compromisso (corDoCompromisso) diz o tipo.
 */

import { useState, useMemo, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useInspecoes } from "@/hooks/use-inspecoes"
import { useAuth } from "@/hooks/use-auth"
import { Trash2, Loader2, Plus, BellRing, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { format, isSameDay, addHours } from "date-fns"
import { ptBR } from "date-fns/locale"
import type { SlotInfo } from "react-big-calendar"
import type { EventInteractionArgs } from "react-big-calendar/lib/addons/dragAndDrop"
import { AgendaCalendar, corDoCompromisso, type AgendaEvent } from "@/components/agenda-calendar"
import { ativarAlertasNesteDispositivo } from "@/lib/firebase-messaging"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Inspecao } from "@/lib/types"
import { Textarea } from "@/components/ui/textarea"
import { SeletorColegas, compartilhamentoNovo, useColegas } from "@/components/agenda/seletor-colegas"

const ehProgramacao = (i: Inspecao) => i.tipoAgenda === 'programacao';

function Ponto({ insp }: { insp: Inspecao }) {
  return <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: corDoCompromisso(insp) }} />
}

export default function AgendamentosPage() {
  const router = useRouter()
  const { profile } = useAuth()
  const { inspecoes, saveInspecao, deleteInspecao, compartilharInspecao, loading, pendingSyncCount } = useInspecoes()

  const [mounted, setMounted] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [viewMonth, setViewMonth] = useState<Date>(new Date())

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editingInspecao, setEditingInspecao] = useState<Inspecao | null>(null)
  const { toast } = useToast()

  const [titulo, setTitulo] = useState("")
  const [descricao, setDescricao] = useState("")
  const [hora, setHora] = useState("08:00")
  const [dataAgendamento, setDataAgendamento] = useState("")
  const [status, setStatus] = useState<Inspecao['status']>("pendente")
  const [alertaMinutosAntes, setAlertaMinutosAntes] = useState(0)
  const [isAtivandoAlertas, setIsAtivandoAlertas] = useState(false)
  const [alertasAtivos, setAlertasAtivos] = useState(true)
  // Compartilhar o compromisso — mesmo mecanismo da Programação: o colega
  // marcado vê, edita e recebe o alerta junto.
  const colegas = useColegas(isDialogOpen)
  const [selecionados, setSelecionados] = useState<string[]>([])
  const souDono = !editingInspecao || editingInspecao.fiscalId === profile?.uid

  useEffect(() => {
    setMounted(true)
    setDataAgendamento(format(new Date(), "yyyy-MM-dd"))
    setAlertasAtivos(window.localStorage.getItem('fiscal_x_alertas_ativados') === '1')
  }, [])

  const handleAtivarAlertas = useCallback(async () => {
    if (!profile?.uid) return
    setIsAtivandoAlertas(true)
    try {
      const resultado = await ativarAlertasNesteDispositivo(profile.uid)
      if (resultado.ok) {
        window.localStorage.setItem('fiscal_x_alertas_ativados', '1')
        setAlertasAtivos(true)
        toast({ title: "Alertas ativados", description: "Você vai receber notificação mesmo com o app fechado." })
      } else {
        toast({ variant: "destructive", title: "Não foi possível ativar", description: resultado.error })
      }
    } finally {
      setIsAtivandoAlertas(false)
    }
  }, [profile, toast])

  useEffect(() => {
    if (!isDialogOpen || !mounted) return
    if (editingInspecao) {
      setTitulo(editingInspecao.titulo)
      setDescricao(editingInspecao.descricao || "")
      setHora(format(editingInspecao.data, "HH:mm"))
      setDataAgendamento(format(editingInspecao.data, "yyyy-MM-dd"))
      setStatus(editingInspecao.status)
      setAlertaMinutosAntes(editingInspecao.alertaMinutosAntes ?? 0)
      setSelecionados(editingInspecao.compartilhadoCom || [])
    } else {
      setSelecionados([])
      setTitulo("")
      setDescricao("")
      // Clique com horário real (visão Semana) usa esse horário; clique num
      // dia da visão Mês cai em 08:00.
      const temHorarioReal = selectedDate.getHours() !== 0 || selectedDate.getMinutes() !== 0;
      setHora(temHorarioReal ? format(selectedDate, "HH:mm") : "08:00")
      setDataAgendamento(format(selectedDate, "yyyy-MM-dd"))
      setStatus("pendente")
      setAlertaMinutosAntes(0)
    }
  }, [isDialogOpen, editingInspecao, selectedDate, mounted])

  // Arquivados e excluídos saem da agenda; o resto aparece no calendário.
  const visiveis = useMemo(
    () => // Programação pendente (sem dia marcado) não tem lugar no calendário.
    inspecoes.filter(i => !i.deleted && !i.semData && i.status !== 'arquivado' && i.status !== 'cancelada'),
    [inspecoes]
  );

  const calendarEvents: AgendaEvent[] = useMemo(() => visiveis.map(i => ({
    id: i.id,
    title: i.titulo,
    start: i.data,
    end: addHours(i.data, 1),
    allDay: !!i.semHorario,
    resource: i,
  })), [visiveis]);

  /** Abre o que for o item: link de origem (prazo de PAS/autuação), a ficha
   *  da Programação ou o compromisso comum. */
  const abrir = useCallback((insp: Inspecao) => {
    if (insp.origemHref) { router.push(insp.origemHref); return; }
    // Vistoria de roteiro abre no roteiro — no formulário de compromisso,
    // salvar sobrescreveria título, data e situação da vistoria.
    const roteiroId = (insp as any).checklistData?.roteiroId;
    if (insp.checklistData) {
      if (roteiroId) router.push(`/roteiros/${roteiroId}?inspecaoId=${insp.id}`);
      return;
    }
    if (ehProgramacao(insp)) { router.push(`/agenda/programacao?abrir=${insp.id}`); return; }
    setEditingInspecao(insp);
    setIsDialogOpen(true);
  }, [router]);

  const novo = useCallback(() => {
    setEditingInspecao(null);
    setIsDialogOpen(true);
  }, []);

  const handleSelectSlot = useCallback((slotInfo: SlotInfo) => {
    // Um clique escolhe o dia; clicar de novo no dia já escolhido (ou
    // arrastar um horário) cria um compromisso.
    const mesmoDia = isSameDay(slotInfo.start, selectedDate);
    setSelectedDate(slotInfo.start);
    if (mesmoDia || slotInfo.action === 'select') {
      setEditingInspecao(null);
      setIsDialogOpen(true);
    }
  }, [selectedDate]);

  const handleSelectEvent = useCallback((event: AgendaEvent) => {
    setSelectedDate(event.start);
    abrir(event.resource);
  }, [abrir]);

  const handleEventDrop = useCallback(async ({ event, start }: EventInteractionArgs<AgendaEvent>) => {
    try {
      await saveInspecao({ ...event.resource, data: new Date(start), alertaEnviadoEm: '' }, event.resource.id);
      toast({ title: "Remarcado", description: `${event.resource.titulo} · ${format(new Date(start), "dd/MM")}` });
    } catch (e) {
      toast({ variant: "destructive", title: "Não foi possível remarcar" });
    }
  }, [saveInspecao, toast]);

  const doDia = useMemo(() => {
    return visiveis
      .filter(insp => isSameDay(insp.data, selectedDate))
      .sort((a, b) => a.data.getTime() - b.data.getTime());
  }, [visiveis, selectedDate]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const [h, m] = hora.split(":").map(Number)
      const [year, month, day] = dataAgendamento.split("-").map(Number)
      const dataCompleta = new Date(year, month - 1, day, h, m, 0, 0)

      // fiscalId = o DONO do registro (uid). Nunca o id de uma autoridade:
      // a consulta dos compromissos filtra por fiscalId igual ao uid (ver
      // use-inspecoes.ts), e um id de autoridade fazia o registro sumir.
      const resultado = await saveInspecao({
        titulo: titulo.trim(),
        descricao,
        data: dataCompleta,
        fiscalId: editingInspecao?.fiscalId || profile?.uid || "",
        fiscalNome: editingInspecao?.fiscalNome || profile?.displayName || "Fiscal",
        status,
        alertaMinutosAntes,
        // Qualquer edição rearma o alarme (relevante ao remarcar um
        // compromisso cujo alerta já tinha sido enviado).
        alertaEnviadoEm: '',
      }, editingInspecao?.id)

      if (souDono) {
        const novos = compartilhamentoNovo(editingInspecao, colegas, selecionados)
        if (novos) await compartilharInspecao(resultado.id, novos, "editar")
      }

      if (resultado.synced) {
        toast({ title: editingInspecao ? "Compromisso atualizado" : "Compromisso marcado" })
      } else {
        toast({
          title: "Salvo neste aparelho",
          description: "Sem conexão no momento — vai sincronizar automaticamente assim que a internet voltar."
        })
      }
      setIsDialogOpen(false)
      setEditingInspecao(null)
    } catch (error) {
      toast({ variant: "destructive", title: "Não foi possível salvar" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = useCallback(async () => {
    if (!editingInspecao?.id) return;
    if (!window.confirm(`Excluir "${editingInspecao.titulo}"?`)) return;
    setIsSaving(true);
    try {
      await deleteInspecao(editingInspecao.id);
      setIsDialogOpen(false);
      setEditingInspecao(null);
      toast({ title: "Compromisso excluído" });
    } catch (e) {
      toast({ variant: "destructive", title: "Não foi possível excluir" });
    } finally {
      setIsSaving(false);
    }
  }, [editingInspecao, deleteInspecao, toast]);

  if (!mounted || loading) {
    return (
      <div className="flex flex-1 min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-petroleo" />
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 font-sans lg:min-h-0">
      {/* Cabeçalho: título e uma única ação. */}
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-4 mb-4 border-b border-linha">
        <h1 className="font-serif text-2xl text-tinta">Agendamentos</h1>

        <div className="ml-auto flex items-center gap-2">
          {pendingSyncCount > 0 && (
            <span className="flex items-center gap-1.5 text-xs text-pedra" title="Gravado neste aparelho, aguardando conexão">
              <Loader2 className="h-3 w-3 animate-spin" /> Sincronizando
            </span>
          )}
          {!alertasAtivos && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleAtivarAlertas}
              disabled={isAtivandoAlertas}
              className="h-9 gap-1.5 text-grafite"
              title="Receber lembretes mesmo com o app fechado"
            >
              {isAtivandoAlertas ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}
              <span className="hidden sm:inline">Ativar alertas</span>
            </Button>
          )}
          <Button type="button" onClick={novo} className="h-9 gap-1.5 rounded-lg px-3.5">
            <Plus className="h-4 w-4" /> Novo
          </Button>
        </div>
      </header>

        <div className="flex flex-1 flex-col gap-6 lg:flex-row lg:min-h-0">
          {/* Altura definida: o react-big-calendar mede 100% do pai. */}
          <div className="h-[30rem] sm:h-[34rem] lg:h-[calc(100dvh-12rem)] lg:min-h-[30rem] flex-1 min-w-0">
            <AgendaCalendar
              events={calendarEvents}
              date={viewMonth}
              onNavigateDate={setViewMonth}
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              onEventDrop={handleEventDrop}
            />
          </div>

          {/* O dia escolhido: só horário e nome. */}
          <aside className="lg:w-72 shrink-0 lg:border-l lg:border-linha-suave lg:pl-6 pb-10">
            <p className="text-xs text-pedra first-letter:uppercase">{format(selectedDate, "EEEE", { locale: ptBR })}</p>
            <h2 className="font-serif text-xl text-tinta">{format(selectedDate, "d 'de' MMMM", { locale: ptBR })}</h2>

            {doDia.length > 0 ? (
              <ul className="mt-4 space-y-1">
                {doDia.map((insp) => (
                  <li key={insp.id}>
                    <button
                      type="button"
                      onClick={() => abrir(insp)}
                      className="group -mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-md px-2 py-2 text-left hover:bg-papel transition-colors"
                    >
                      <Ponto insp={insp} />
                      <span className="w-10 shrink-0 text-xs tabular-nums text-grafite pt-px">{insp.semHorario ? "dia" : format(insp.data, "HH:mm")}</span>
                      <span className={cn(
                        "min-w-0 flex-1 text-sm leading-snug text-tinta",
                        insp.status === 'concluido' && "text-pedra line-through decoration-pedra/50"
                      )}>
                        {insp.titulo}
                      </span>
                      {((insp.compartilhadoCom?.length ?? 0) > 0 || insp.fiscalId !== profile?.uid) && (
                        <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-colega" aria-label="Compartilhado" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-pedra">Nada marcado.</p>
            )}
          </aside>
        </div>

      <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setEditingInspecao(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl text-tinta">
              {editingInspecao ? "Compromisso" : "Novo compromisso"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ag-titulo" className="text-xs text-grafite">O quê</Label>
              <Input id="ag-titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Estabelecimento ou compromisso" required autoFocus={!editingInspecao} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ag-data" className="text-xs text-grafite">Data</Label>
                <Input id="ag-data" type="date" value={dataAgendamento} onChange={(e) => setDataAgendamento(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ag-hora" className="text-xs text-grafite">Horário</Label>
                <Input id="ag-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} required />
              </div>
            </div>
            <div className={cn("grid gap-3", editingInspecao ? "grid-cols-2" : "grid-cols-1")}>
              <div className="space-y-1.5">
                <Label className="text-xs text-grafite">Alerta</Label>
                <Select value={String(alertaMinutosAntes)} onValueChange={(v) => setAlertaMinutosAntes(Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Na hora marcada</SelectItem>
                    {/* 10 min: opção antiga — compromissos gravados com ela precisam aparecer. */}
                    <SelectItem value="10">10 minutos antes</SelectItem>
                    <SelectItem value="15">15 minutos antes</SelectItem>
                    <SelectItem value="30">30 minutos antes</SelectItem>
                    <SelectItem value="60">1 hora antes</SelectItem>
                    <SelectItem value="1440">1 dia antes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {editingInspecao && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-grafite">Situação</Label>
                  <Select value={status} onValueChange={(v: any) => setStatus(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="prazo">Prazo de adequação</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                      <SelectItem value="arquivado">Arquivado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <SeletorColegas item={editingInspecao} colegas={colegas} selecionados={selecionados} onChange={setSelecionados} souDono={souDono} />
            <Textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} rows={2} className="resize-none" placeholder="Observações (opcional)" />
            <div className="flex items-center gap-2 pt-1">
              {editingInspecao && souDono && (
                <Button type="button" variant="ghost" size="icon" onClick={handleDelete} aria-label="Excluir compromisso" className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              <div className="flex-1" />
              <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isSaving || !titulo.trim()}>
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
