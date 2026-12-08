
"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useInspecoes } from "@/hooks/use-inspecoes"
import { useAuth } from "@/hooks/use-auth"
import { useAutoridades } from "@/hooks/use-autoridades"
import { 
  Trash2, 
  CheckCircle2, 
  CalendarDays,
  Loader2,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Timer,
  Archive,
  Plus,
  Clock,
  ListTodo,
  Activity,
  LayoutGrid,
  Calendar as CalendarIcon,
  Filter,
  Check,
  BellRing,
  AlertTriangle,
  ExternalLink,
  ClipboardCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { format, isSameDay, addHours } from "date-fns"
import { ptBR } from "date-fns/locale"
import type { SlotInfo } from "react-big-calendar"
import type { EventInteractionArgs } from "react-big-calendar/lib/addons/dragAndDrop"
import { AgendaCalendar, type AgendaEvent } from "@/components/agenda-calendar"
import { ProgramacaoInspecoes } from "@/components/agenda/programacao-inspecoes"
import { ativarAlertasNesteDispositivo } from "@/lib/firebase-messaging"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Inspecao } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"

type CategoryFilter = 'all' | 'pendente' | 'prazo' | 'concluido' | 'arquivado';
type ViewMode = 'calendario' | 'lista' | 'programacao';

/** Todo prazo pendente é um `pendente` ou `prazo` (ver criarLembretePrazo em
 * prazo-lembrete.ts — um lembrete de prazo sempre nasce 'pendente'; 'prazo'
 * cobre o compromisso manual marcado nesse estágio). Concluído/arquivado já
 * saiu do que precisa de atenção. */
const STATUSES_PENDENTES: Inspecao['status'][] = ['pendente', 'prazo'];

const TOM_PILULA_PRAZO: Record<string, string> = {
  urgente: "bg-rose-50 text-rose-700",
  hoje: "bg-amber-50 text-amber-700",
  proximo: "bg-violet-50 text-violet-700",
  neutro: "text-[#6B6659]",
};

export default function AgendaPage() {
  const router = useRouter()
  const { profile } = useAuth()
  const { inspecoes, saveInspecao, deleteInspecao, compartilharInspecao, loading, pendingSyncCount } = useInspecoes()
  const { autoridades } = useAutoridades()
  
  const [mounted, setMounted] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [viewMonth, setViewMonth] = useState<Date>(new Date())
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('calendario')
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editingInspecao, setEditingInspecao] = useState<Inspecao | null>(null)
  const { toast } = useToast()

  const [titulo, setTitulo] = useState("")
  const [descricao, setDescricao] = useState("")
  const [hora, setHora] = useState("08:00")
  const [dataAgendamento, setDataAgendamento] = useState("")
  const [selectedFiscalId, setSelectedFiscalId] = useState("")
  const [status, setStatus] = useState<Inspecao['status']>("pendente")
  const [alertaMinutosAntes, setAlertaMinutosAntes] = useState(0)
  const [isAtivandoAlertas, setIsAtivandoAlertas] = useState(false)
  const [alertasAtivos, setAlertasAtivos] = useState(true)

  useEffect(() => {
    setMounted(true)
    setDataAgendamento(format(new Date(), "yyyy-MM-dd"))
    setSelectedFiscalId(profile?.uid || "")
    setAlertasAtivos(window.localStorage.getItem('fiscal_x_alertas_ativados') === '1')
  }, [profile])

  const handleAtivarAlertas = useCallback(async () => {
    if (!profile?.uid) return
    setIsAtivandoAlertas(true)
    try {
      const resultado = await ativarAlertasNesteDispositivo(profile.uid)
      if (resultado.ok) {
        window.localStorage.setItem('fiscal_x_alertas_ativados', '1')
        setAlertasAtivos(true)
        toast({ title: "Alertas Ativados", description: "Você vai receber notificação mesmo com o app fechado." })
      } else {
        toast({ variant: "destructive", title: "Não foi possível ativar", description: resultado.error })
      }
    } finally {
      setIsAtivandoAlertas(false)
    }
  }, [profile, toast])

  useEffect(() => {
    if (isDialogOpen && mounted) {
      if (editingInspecao) {
        setTitulo(editingInspecao.titulo)
        setDescricao(editingInspecao.descricao || "")
        setHora(format(editingInspecao.data, "HH:mm"))
        setDataAgendamento(format(editingInspecao.data, "yyyy-MM-dd"))
        setSelectedFiscalId(editingInspecao.fiscalId)
        setStatus(editingInspecao.status)
        setAlertaMinutosAntes(editingInspecao.alertaMinutosAntes ?? 0)
      } else {
        setTitulo("")
        setDescricao("")
        // Se a data selecionada veio de um clique com horário real (visão Semana/Dia
        // do calendário), usa esse horário; senão (clique num dia da visão Mês), 08:00.
        const temHorarioReal = selectedDate.getHours() !== 0 || selectedDate.getMinutes() !== 0;
        setHora(temHorarioReal ? format(selectedDate, "HH:mm") : "08:00")
        setDataAgendamento(format(selectedDate, "yyyy-MM-dd"))
        setSelectedFiscalId(profile?.uid || "")
        setStatus("pendente")
        setAlertaMinutosAntes(0)
      }
    }
  }, [isDialogOpen, editingInspecao, selectedDate, profile, mounted])

  const filteredInspecoes = useMemo(() => {
    return inspecoes.filter(i => {
      const matchCategory = activeCategory === 'all' || i.status === activeCategory;
      return matchCategory;
    });
  }, [inspecoes, activeCategory]);

  const calendarEvents: AgendaEvent[] = useMemo(() => filteredInspecoes.map(i => ({
    id: i.id,
    title: i.titulo,
    start: i.data,
    end: addHours(i.data, 1),
    resource: i,
  })), [filteredInspecoes]);

  const handleSelectSlot = useCallback((slotInfo: SlotInfo) => {
    setSelectedDate(slotInfo.start);
    setEditingInspecao(null);
    setIsDialogOpen(true);
  }, []);

  const handleSelectEvent = useCallback((event: AgendaEvent) => {
    setSelectedDate(event.start);
    setEditingInspecao(event.resource);
    setIsDialogOpen(true);
  }, []);

  const handleEventDrop = useCallback(async ({ event, start }: EventInteractionArgs<AgendaEvent>) => {
    try {
      await saveInspecao({ ...event.resource, data: new Date(start), alertaEnviadoEm: '' }, event.resource.id);
      toast({ title: "Reagendado" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao reagendar" });
    }
  }, [saveInspecao, toast]);

  const dailyInspecoes = useMemo(() => {
    return filteredInspecoes
      .filter(insp => isSameDay(insp.data, selectedDate))
      .sort((a, b) => a.data.getTime() - b.data.getTime());
  }, [filteredInspecoes, selectedDate]);

  const handleAbrirInspecao = useCallback((insp: Inspecao) => {
    if (insp.origemHref) { router.push(insp.origemHref); return; }
    setEditingInspecao(insp);
    setIsDialogOpen(true);
  }, [router]);

  // TODOS OS PRAZOS PENDENTES, NUM LUGAR SÓ.
  //
  // O calendário mostra um mês por vez — pra saber o que está vencido ou
  // vencendo esta semana, era preciso navegar mês a mês procurando. Aqui
  // é uma lista só, ordenada por urgência (vencido primeiro), com QUALQUER
  // prazo pendente de QUALQUER data — mesmo critério de agrupamento já
  // usado na lista do PAS (vermelho pra vencido, e por aí). Com um filtro
  // de status diferente de "Todos"/"Pendentes"/"Em Prazo" selecionado
  // (Concluídos/Arquivados), a urgência perde sentido — cai num grupo só,
  // sem cor, já que não é mais algo pendente de atenção.
  const prazosGrupos = useMemo(() => {
    const ehVisaoPendente = activeCategory === 'all' || activeCategory === 'pendente' || activeCategory === 'prazo';
    const base = ehVisaoPendente
      ? inspecoes.filter((i) => STATUSES_PENDENTES.includes(i.status) && (activeCategory === 'all' || i.status === activeCategory))
      : filteredInspecoes;

    if (!ehVisaoPendente) {
      return [{ chave: 'outros', titulo: 'Registros', tom: 'neutro' as const, itens: [...base].sort((a, b) => a.data.getTime() - b.data.getTime()) }]
        .filter((g) => g.itens.length > 0);
    }

    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const em7dias = new Date(hoje); em7dias.setDate(em7dias.getDate() + 7);
    const grupos: { chave: string; titulo: string; tom: keyof typeof TOM_PILULA_PRAZO; itens: Inspecao[] }[] = [
      { chave: 'vencidos', titulo: 'Vencidos', tom: 'urgente', itens: [] },
      { chave: 'hoje', titulo: 'Vencem hoje', tom: 'hoje', itens: [] },
      { chave: 'semana', titulo: 'Próximos 7 dias', tom: 'proximo', itens: [] },
      { chave: 'depois', titulo: 'Mais adiante', tom: 'neutro', itens: [] },
    ];
    base.forEach((i) => {
      const d = new Date(i.data); d.setHours(0, 0, 0, 0);
      if (d.getTime() < hoje.getTime()) grupos[0].itens.push(i);
      else if (d.getTime() === hoje.getTime()) grupos[1].itens.push(i);
      else if (d.getTime() <= em7dias.getTime()) grupos[2].itens.push(i);
      else grupos[3].itens.push(i);
    });
    grupos.forEach((g) => g.itens.sort((a, b) => a.data.getTime() - b.data.getTime()));
    return grupos.filter((g) => g.itens.length > 0);
  }, [inspecoes, filteredInspecoes, activeCategory]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const [h, m] = hora.split(":").map(Number)
      const [year, month, day] = dataAgendamento.split("-").map(Number)
      const dataCompleta = new Date(year, month - 1, day, h, m, 0, 0)
      const fiscal = autoridades.find(a => a.id === selectedFiscalId);

      // ATENÇÃO ao que vai em cada campo:
      //
      //   fiscalNome = quem vai fazer a inspeção (a autoridade escolhida);
      //   fiscalId   = o DONO do registro, sempre o uid de quem salvou.
      //
      // Aqui ia o id da autoridade, que é um documento
      // aleatório da coleção de autoridades e nunca coincide com o uid. A
      // consulta que devolve os compromissos filtra por fiscalId igual ao uid (ver
      // use-inspecoes.ts), o agendamento era gravado, aparecia por um
      // instante vindo do estado local e sumia assim que o onSnapshot
      // respondia sem ele. Daí o "não grava e não mostra".
      const resultado = await saveInspecao({
        titulo,
        descricao,
        data: dataCompleta,
        fiscalId: profile?.uid || "",
        fiscalNome: fiscal?.nome || profile?.displayName || "Fiscal",
        status: status,
        alertaMinutosAntes,
        // Qualquer edição rearma o alarme (relevante ao reagendar um compromisso
        // cujo alerta já tinha sido enviado).
        alertaEnviadoEm: '',
      }, editingInspecao?.id)

      if (resultado.synced) {
        toast({ title: editingInspecao ? "Registro Atualizado" : "Agendamento Salvo" })
      } else {
        toast({
          title: "Salvo neste aparelho",
          description: "Sem conexão no momento — vai sincronizar automaticamente assim que a internet voltar."
        })
      }
      setIsDialogOpen(false)
      setEditingInspecao(null)
    } catch (error) {
      toast({ variant: "destructive", title: "Erro ao salvar" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = useCallback(async () => {
    if (!editingInspecao?.id) return;
    if (!window.confirm("CONFIRMAR EXCLUSÃO PERMANENTE?")) return;
    setIsSaving(true);
    try {
      await deleteInspecao(editingInspecao.id);
      setIsDialogOpen(false);
      setEditingInspecao(null);
      toast({ title: "Agendamento Excluído" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao Excluir" });
    } finally {
      setIsSaving(false);
    }
  }, [editingInspecao, deleteInspecao, toast]);

  const getStatusConfig = (status: Inspecao['status']) => {
    switch (status) {
      case 'pendente': return { label: 'Pendente', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', dot: 'bg-emerald-500' };
      case 'prazo': return { label: 'Em Prazo', color: 'bg-amber-50 text-amber-600 border-amber-100', dot: 'bg-amber-500' };
      case 'concluido': return { label: 'Concluido', color: 'bg-cyan-50 text-cyan-600 border-cyan-100', dot: 'bg-cyan-500' };
      case 'arquivado': return { label: 'Arquivado', color: 'bg-stone-100 text-stone-500 border-stone-200', dot: 'bg-stone-400' };
      default: return { label: 'Pendente', color: 'bg-stone-50 text-stone-600', dot: 'bg-stone-400' };
    }
  }

  if (!mounted || loading) {
    return (
      <div className="flex flex-1 min-h-[60vh] items-center justify-center bg-[#F5F2EA]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const menuCategories = [
    { id: 'all', label: 'Todos', icon: LayoutGrid, color: 'text-stone-600' },
    { id: 'pendente', label: 'Pendentes', icon: AlertCircle, color: 'text-emerald-600' },
    { id: 'prazo', label: 'Em Prazo', icon: Timer, color: 'text-amber-600' },
    { id: 'concluido', label: 'Concluídos', icon: CheckCircle2, color: 'text-cyan-600' },
    { id: 'arquivado', label: 'Arquivados', icon: Archive, color: 'text-stone-400' },
  ];

  return (
    <div className="flex flex-col flex-1 lg:h-screen bg-[#F5F2EA] font-sans lg:overflow-hidden">
      <header className="bg-white border-b border-[#E4DFD1] z-30 shrink-0">
        <div className="flex flex-col lg:flex-row items-center justify-between p-4 lg:px-10 gap-6">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-primary rounded-xl text-white shadow-lg">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <h1 className="font-serif text-xl lg:text-2xl text-[#262420]">Gestão de Agenda</h1>
            {pendingSyncCount > 0 && (
              <span className="flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold px-3 py-1">
                <Loader2 className="h-3 w-3 animate-spin" />
                {pendingSyncCount === 1 ? '1 agendamento sincronizando...' : `${pendingSyncCount} agendamentos sincronizando...`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto">
            {!alertasAtivos && (
              <Button
                type="button"
                onClick={handleAtivarAlertas}
                disabled={isAtivandoAlertas}
                variant="outline"
                className="h-11 px-5 text-sm font-semibold rounded-xl border-primary/30 text-primary gap-2"
              >
                {isAtivandoAlertas ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />} Ativar Alertas
              </Button>
            )}

          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) setEditingInspecao(null); }}>
            <DialogTrigger asChild>
              <Button className="w-full lg:w-auto h-11 px-6 text-sm font-semibold bg-primary text-white rounded-xl shadow-lg hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" /> Novo Registro
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-xl sm:max-w-md border border-[#E4DFD1] shadow-flutuante p-0 overflow-hidden bg-[#FCFAF5]">
              <DialogHeader className="p-6 border-b border-[#F1EEE4]">
                <DialogTitle className="font-serif text-xl text-[#262420]">
                  {editingInspecao ? "Configurar Agendamento" : "Novo Agendamento"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSave} className="p-8 space-y-6">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#6B6659] ml-1">Estabelecimento</Label>
                  <Input value={titulo} onChange={(e) => setTitulo(e.target.value.toUpperCase())} className="rounded-xl h-12 text-xs font-bold bg-white border-[#E4DFD1] uppercase" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#6B6659] ml-1">Data</Label>
                    <Input type="date" value={dataAgendamento} onChange={(e) => setDataAgendamento(e.target.value)} className="rounded-xl h-12 text-xs font-bold bg-white border-[#E4DFD1]" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#6B6659] ml-1">Hora</Label>
                    <Input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="rounded-xl h-12 text-xs font-bold bg-white border-[#E4DFD1]" required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#6B6659] ml-1">Estágio Operacional</Label>
                  <Select value={status} onValueChange={(v: any) => setStatus(v)}>
                    <SelectTrigger className="h-12 rounded-xl text-xs font-bold bg-white border-[#E4DFD1] uppercase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="prazo">Prazo Adequação</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                      <SelectItem value="arquivado">Arquivado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#6B6659] ml-1">Alertar</Label>
                  <Select value={String(alertaMinutosAntes)} onValueChange={(v) => setAlertaMinutosAntes(Number(v))}>
                    <SelectTrigger className="h-12 rounded-xl text-xs font-bold bg-white border-[#E4DFD1] uppercase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Na hora marcada</SelectItem>
                      <SelectItem value="10">10 minutos antes</SelectItem>
                      <SelectItem value="15">15 minutos antes</SelectItem>
                      <SelectItem value="30">30 minutos antes</SelectItem>
                      <SelectItem value="60">1 hora antes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} className="rounded-xl min-h-[100px] text-xs font-medium bg-white border-[#E4DFD1] resize-none" placeholder="Observações de campo..." />
                <div className="flex gap-3 pt-4">
                   {editingInspecao && <Button type="button" variant="ghost" onClick={handleDelete} className="h-12 w-12 rounded-xl text-rose-500 bg-rose-50"><Trash2 className="h-5 w-5" /></Button>}
                   <Button type="submit" disabled={isSaving} className="flex-1 h-12 rounded-xl bg-primary text-white font-semibold text-sm shadow-lg">{isSaving ? <Loader2 className="animate-spin h-4 w-4" /> : "Confirmar"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        <div className="bg-[#FAF8F3] px-4 lg:px-10 py-1.5 border-t border-[#F1EEE4] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {/* Calendário mostra um mês por vez — pra saber o que está vencido
              ou vencendo esta semana, era preciso navegar mês a mês. "Prazos"
              troca pra uma lista só, com todo prazo pendente de qualquer
              data, ordenada por urgência. */}
          <div className="flex items-center gap-1 bg-white rounded-xl p-1 border border-[#E4DFD1] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('calendario')}
              className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors", viewMode === 'calendario' ? "bg-primary text-white" : "text-[#A39D8C] hover:text-[#6B6659]")}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              <span className="text-[11px] font-semibold">Calendário</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('lista')}
              className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors", viewMode === 'lista' ? "bg-primary text-white" : "text-[#A39D8C] hover:text-[#6B6659]")}
            >
              <ListTodo className="h-3.5 w-3.5" />
              <span className="text-[11px] font-semibold">Prazos</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('programacao')}
              className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors", viewMode === 'programacao' ? "bg-primary text-white" : "text-[#A39D8C] hover:text-[#6B6659]")}
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span className="text-[11px] font-semibold">Programação</span>
            </button>
          </div>
          {/* Os filtros de status não se aplicam à Programação, que tem os seus
              próprios (A fazer / Feitas). */}
          {viewMode !== 'programacao' && <div className="w-px h-5 bg-[#E4DFD1] shrink-0" />}
          {viewMode !== 'programacao' && menuCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as CategoryFilter)}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all whitespace-nowrap border-2",
                activeCategory === cat.id
                  ? "bg-white border-primary shadow-sm"
                  : "border-transparent text-[#A39D8C] hover:text-[#6B6659]"
              )}
            >
              <cat.icon className={cn("h-3.5 w-3.5", activeCategory === cat.id ? cat.color : "text-current")} />
              <span className={cn("text-[11px] font-semibold", activeCategory === cat.id && "text-[#262420]")}>
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </header>

      {viewMode === 'programacao' ? (
        <ProgramacaoInspecoes
          inspecoes={inspecoes}
          saveInspecao={saveInspecao}
          compartilharInspecao={compartilharInspecao}
          deleteInspecao={deleteInspecao}
        />
      ) : viewMode === 'lista' ? (
        <div className="flex-1 overflow-y-auto bg-[#F5F2EA] p-4 sm:p-6 lg:p-8">
          <div className="max-w-3xl mx-auto w-full space-y-8 pb-10">
            {prazosGrupos.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center text-center opacity-70">
                <ListTodo className="h-8 w-8 text-[#D8D2C0] mb-3" />
                <p className="text-[11px] font-semibold text-[#A39D8C]">Nenhum prazo pendente</p>
              </div>
            ) : (
              prazosGrupos.map((grupo) => (
                <section key={grupo.chave} className="space-y-2">
                  <div className={cn(
                    "inline-flex items-center gap-1.5 px-1",
                    grupo.tom !== 'neutro' && "px-2.5 py-1 rounded-full",
                    TOM_PILULA_PRAZO[grupo.tom]
                  )}>
                    {grupo.tom === 'urgente' && <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
                    {grupo.tom === 'hoje' && <Timer className="h-3.5 w-3.5 shrink-0" />}
                    {grupo.tom === 'proximo' && <CalendarDays className="h-3.5 w-3.5 shrink-0" />}
                    <h2 className="text-xs font-semibold">{grupo.titulo}</h2>
                    <span className="text-[10px] font-bold tabular-nums opacity-70">{grupo.itens.length}</span>
                  </div>
                  <div className="space-y-2">
                    {grupo.itens.map((insp) => {
                      const cfg = getStatusConfig(insp.status);
                      return (
                        <button
                          key={insp.id}
                          onClick={() => handleAbrirInspecao(insp)}
                          className="w-full flex items-center gap-4 bg-white p-3 pl-4 rounded-xl shadow-sm border border-[#E4DFD1] hover:shadow-lg hover:border-primary/30 transition-all text-left group"
                        >
                          <div className="flex flex-col items-center justify-center shrink-0 w-12">
                            <span className="text-[11px] font-semibold text-[#A39D8C]">{format(insp.data, "MMM", { locale: ptBR })}</span>
                            <span className="text-lg font-serif text-[#262420] leading-none">{format(insp.data, "dd")}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-serif text-[13px] text-[#262420] leading-tight group-hover:text-primary transition-colors truncate">
                                {insp.titulo}
                              </h4>
                              <Badge className={cn("text-[11px] font-semibold px-2 h-4 border-none shrink-0", cfg.color)}>
                                {cfg.label}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <Activity className="h-2.5 w-2.5 text-[#C9C2AC] shrink-0" />
                              <span className="text-[11px] font-bold text-[#A39D8C] truncate">
                                {insp.fiscalNome}
                              </span>
                            </div>
                          </div>
                          {insp.origemHref
                            ? <ExternalLink className="h-3.5 w-3.5 text-[#C9C2AC] group-hover:text-primary transition-colors shrink-0" />
                            : <ChevronRight className="h-3.5 w-3.5 text-[#C9C2AC] group-hover:translate-x-0.5 transition-transform shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </div>
        </div>
      ) : (
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:overflow-hidden">
        <main className="lg:col-span-8 bg-white flex flex-col border-b lg:border-b-0 lg:border-r border-[#E4DFD1] lg:overflow-hidden">
          <div className="flex-1 min-h-[30rem] lg:min-h-0 p-3 sm:p-4 lg:p-6">
            <AgendaCalendar
              events={calendarEvents}
              date={viewMonth}
              onNavigateDate={setViewMonth}
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              onEventDrop={handleEventDrop}
            />
          </div>
        </main>

        <aside className="lg:col-span-4 bg-[#F5F2EA] flex flex-col lg:overflow-hidden">
          <header className="p-4 sm:p-6 border-b border-[#E4DFD1] bg-white shrink-0">
             <div className="flex items-center justify-between mb-1">
                <p className="text-[11px] font-semibold text-[#A39D8C]">Agenda do Dia</p>
                <Badge className="bg-primary/10 text-primary border-none text-[11px] font-semibold px-3">
                   {format(selectedDate, "dd/MM/yyyy")}
                </Badge>
             </div>
             <h3 className="font-serif text-lg text-[#262420]">
               {format(selectedDate, "EEEE", { locale: ptBR })}
             </h3>
          </header>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar space-y-3">
             {dailyInspecoes.length > 0 ? (
                dailyInspecoes.map((insp) => {
                  const cfg = getStatusConfig(insp.status);
                  return (
                    <button
                      key={insp.id}
                      onClick={() => handleAbrirInspecao(insp)}
                      className="w-full bg-white p-4 rounded-xl shadow-sm border border-[#E4DFD1] hover:shadow-lg hover:border-primary/30 transition-all text-left group"
                    >
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                           <Clock className="h-3 w-3 text-[#C9C2AC]" />
                           <span className="text-[11px] font-semibold text-[#262420]">{format(insp.data, "HH:mm")}</span>
                        </div>
                        <Badge className={cn("text-[11px] font-semibold px-2 h-4 border-none", cfg.color)}>
                          {cfg.label}
                        </Badge>
                      </div>
                      <h4 className="font-serif text-[13px] text-[#262420] leading-tight group-hover:text-primary transition-colors">
                        {insp.titulo}
                      </h4>
                      <div className="pt-2.5 mt-2 border-t border-[#F1EEE4] flex items-center justify-between">
                         <div className="flex items-center gap-1.5">
                            <Activity className="h-2.5 w-2.5 text-[#C9C2AC]" />
                            <span className="text-[11px] font-bold text-[#A39D8C] truncate max-w-[120px]">
                               {insp.fiscalNome}
                            </span>
                         </div>
                         {insp.origemHref ? <ExternalLink className="h-3 w-3 text-[#C9C2AC] group-hover:text-primary transition-colors" /> : <ChevronRight className="h-3 w-3 text-[#C9C2AC] group-hover:translate-x-0.5 transition-transform" />}
                      </div>
                    </button>
                  )
                })
             ) : (
                <div className="py-20 flex flex-col items-center justify-center text-center opacity-70">
                   <ListTodo className="h-8 w-8 text-[#D8D2C0] mb-3" />
                   <p className="text-[11px] font-semibold text-[#A39D8C]">Sem vistorias no dia</p>
                </div>
             )}
          </div>

          <div className="p-5 bg-white border-t border-[#E4DFD1] shrink-0">
             <div className="bg-[#262420] text-white p-5 rounded-xl shadow-flutuante flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-white/10 rounded-lg"><Activity className="h-4 w-4 text-[#9FD8CF]" /></div>
                   <div>
                      <p className="text-[11px] font-semibold text-white/50">Registros Totais</p>
                      <p className="text-[10px] font-bold uppercase">{filteredInspecoes.length} Na Visão Atual</p>
                   </div>
                </div>
                <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center">
                   <span className="text-xs font-semibold">{inspecoes.length}</span>
                </div>
             </div>
          </div>
        </aside>
      </div>
      )}
    </div>
  )
}
