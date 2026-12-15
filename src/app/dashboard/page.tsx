
"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import {
  HelpCircle,
  Camera,
  Palette,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useInspecoes } from "@/hooks/use-inspecoes"
import { useIntimacoes } from "@/hooks/use-intimacoes"
import { calculateDeadline } from "@/lib/prazo"
import { usePendingAlerts } from "@/hooks/use-pending-alerts"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { AlertCard } from "@/components/alert-card"
import { AlarmClock, Bell, ChevronDown, Hourglass, Inbox, UserRoundCheck } from "lucide-react"
import { DashboardMenuGrid } from "@/components/dashboard-menu-grid"
import { DASHBOARD_MENU_ITEMS } from "@/lib/dashboard-menu-items"
import { ProfileEditDialog } from "@/components/profile-edit-dialog"
import { PersonalizarInicioDialog } from "@/components/personalizar-inicio-dialog"
import { FundoDashboardCamada } from "@/components/fundo-dashboard"
import { useFundoDashboard } from "@/hooks/use-fundo-dashboard"
import { fundoEscuro, fundoPersonalizado } from "@/lib/fundos-dashboard"
import { cn } from "@/lib/utils"
import { isSameDay, format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function Dashboard() {
  const { profile } = useAuth()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const { inspecoes } = useInspecoes()
  const { intimacoes } = useIntimacoes()
  const { pendingUsersCount, pendingUserNames, pendingChamadosCount } = usePendingAlerts()
  const [agora, setAgora] = useState<Date | null>(null)
  const [isPersonalizarOpen, setIsPersonalizarOpen] = useState(false)
  const [avisosAbertos, setAvisosAbertos] = useState(false)
  const { fundo, salvar: salvarFundo } = useFundoDashboard()
  const comFundo = fundoPersonalizado(fundo)
  const escuro = fundoEscuro(fundo)

  // Relógio que vira junto com o minuto do aparelho (não 60s depois de abrir).
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const d = new Date()
      setAgora(d)
      timer = setTimeout(tick, 60000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])

  const hora = agora ? format(agora, "HH:mm") : ""
  const dataLonga = agora ? format(agora, "EEEE, d 'de' MMMM", { locale: ptBR }) : ""
  const h = agora?.getHours() ?? 12
  const greeting = h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite"

  const agendaHoje = useMemo(() => {
    return inspecoes
      // Só compromisso em aberto: vistoria de roteiro e o que já foi feito não contam.
      .filter(i => isSameDay(new Date(i.data), new Date()) && i.status !== 'arquivado' && i.status !== 'concluido' && i.status !== 'cancelada' && !i.checklistData && !i.deleted && !i.semData)
      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
  }, [inspecoes])

  const proximoCompromisso = useMemo(() => {
    return agendaHoje.find(i => new Date(i.data).getTime() >= Date.now())
  }, [agendaHoje])

  // Autuações finalizadas cujo prazo de defesa vence hoje (0 dias úteis
  // restantes) — mesmo cálculo usado em Documentos (src/lib/prazo.ts).
  const prazosVencendoHoje = useMemo(() => {
    return intimacoes.filter(i => !i.deleted && calculateDeadline(i)?.remaining === 0)
  }, [intimacoes])

  const isGestor = profile?.role === 'admin' || profile?.role === 'root';
  // Pendências mostradas na aba de avisos (as de gestor só para gestor).
  const qtdUrgentes = (agendaHoje.length > 0 ? 1 : 0) + (prazosVencendoHoje.length > 0 ? 1 : 0)
  const qtdAvisos = qtdUrgentes + (isGestor && pendingUsersCount > 0 ? 1 : 0) + (isGestor && pendingChamadosCount > 0 ? 1 : 0)
  // Resumo de uma linha na aba fechada: o aviso mais importante.
  const resumoAvisos = agendaHoje.length > 0
    ? `${agendaHoje.length} ${agendaHoje.length === 1 ? "compromisso" : "compromissos"} hoje${proximoCompromisso ? ` · próximo às ${format(new Date(proximoCompromisso.data), "HH:mm")}` : ""}`
    : prazosVencendoHoje.length > 0
      ? (prazosVencendoHoje.length === 1 ? "1 prazo vence hoje" : `${prazosVencendoHoje.length} prazos vencem hoje`)
      : isGestor && pendingUsersCount > 0
        ? `${pendingUsersCount} aguardando aprovação`
        : `${pendingChamadosCount} ${pendingChamadosCount === 1 ? "chamado" : "chamados"} de suporte`

  const userName = profile?.displayName || "Fiscal";
  const funcao = profile?.role === 'root' ? "Administração do sistema" : profile?.role === 'admin' ? "Gestão da Vigilância Sanitária" : "Fiscal sanitário";
  const subtitulo = [funcao, profile?.municipioNome].filter(Boolean).join(" · ");

  // Sobre fundo personalizado (cor escura, foto, animação) os blocos viram
  // painéis translúcidos, para o texto continuar legível.
  const painel = comFundo
    ? "rounded-2xl border border-white/50 bg-white/80 p-3 shadow-flutuante backdrop-blur-md sm:p-4"
    : "";

  const pendingNotificationTitle = pendingUserNames.length === 1
    ? `${pendingUserNames[0]} aguardando aprovação`
    : pendingUserNames.length > 1
      ? `${pendingUserNames[0]} e mais ${pendingUserNames.length - 1} aguardando aprovação`
      : "";

  return (
    <div className="relative flex-1 flex flex-col px-1 py-2 sm:p-0">
      <FundoDashboardCamada fundo={fundo} />
      {/* Uma coluna que cresce com a tela: no computador ocupa ~90% da
          largura (até 1600px) e fica centrada na altura. */}
      <div className="relative z-10 mx-auto w-full max-w-5xl space-y-5 sm:space-y-7 xl:my-auto xl:max-w-[min(90vw,1600px)] xl:py-4">

        <section
          className={cn(
            "relative rounded-2xl border p-4 sm:p-6",
            comFundo ? "border-white/50 bg-white/80 shadow-flutuante backdrop-blur-md" : "border-linha bg-white shadow-folha"
          )}
        >
          <button
            type="button"
            onClick={() => setIsPersonalizarOpen(true)}
            aria-label="Personalizar início"
            title="Personalizar início"
            className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-pedra transition-colors hover:bg-linha-suave hover:text-petroleo"
          >
            <Palette className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-4 sm:gap-6 2xl:gap-8">
            {/* Tocar na foto abre "Meu Perfil" direto para trocá-la. */}
            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              aria-label="Alterar foto de perfil"
              title="Alterar foto de perfil"
              className="relative shrink-0 group rounded-full"
            >
              <Avatar className="h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 2xl:h-28 2xl:w-28 ring-2 ring-white shadow-[0_0_0_1px_var(--linha)]">
                <AvatarImage src={profile?.photoURL} className="object-cover" />
                <AvatarFallback className="bg-petroleo text-white font-serif font-semibold text-2xl sm:text-3xl uppercase">
                  {userName[0]}
                </AvatarFallback>
              </Avatar>
              <span className="absolute -bottom-0.5 -right-0.5 h-7 w-7 rounded-full bg-white text-grafite flex items-center justify-center border border-linha group-hover:text-petroleo transition-colors">
                <Camera className="h-3.5 w-3.5" />
              </span>
            </button>

            <div className="min-w-0 flex-1 pr-8 sm:pr-0">
              <p className="text-sm text-grafite 2xl:text-base">{greeting},</p>
              <h1 className="font-serif text-[1.35rem] sm:text-[1.75rem] lg:text-[2.1rem] 2xl:text-[2.6rem] font-semibold text-tinta truncate leading-tight">{userName}</h1>
              {subtitulo && <p className="mt-0.5 truncate text-xs sm:text-[13px] text-pedra">{subtitulo}</p>}
              {/* No celular, hora e data cabem numa linha sob o nome. */}
              <p className="mt-1.5 text-xs text-grafite tabular-nums sm:hidden">
                <span className="font-semibold text-tinta">{hora}</span> · <span className="capitalize">{dataLonga}</span>
              </p>
            </div>

            {/* No tablet e no computador, um relógio de verdade. */}
            <div className="hidden shrink-0 border-l border-linha pl-6 pr-8 text-right sm:block 2xl:pl-8">
              <p className="font-serif text-[2.6rem] lg:text-[3.2rem] 2xl:text-[4rem] font-semibold leading-none tracking-tight text-tinta tabular-nums">{hora}</p>
              <p className="mt-2 text-[13px] capitalize text-grafite">{dataLonga}</p>
            </div>
          </div>
        </section>

        {/* Avisos: uma aba de uma linha só, que abre a lista ao tocar. Sem
            pendência, nada aparece — a tela inicial fica limpa. */}
        {qtdAvisos > 0 && (
        <section className={cn(comFundo ? "rounded-2xl border border-white/50 bg-white/80 shadow-flutuante backdrop-blur-md" : "rounded-xl border border-cartao-borda bg-white")}>
          <button
            type="button"
            onClick={() => setAvisosAbertos((v) => !v)}
            aria-expanded={avisosAbertos}
            aria-controls="lista-avisos"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-faixa sm:px-4"
          >
            <span className="relative shrink-0">
              <Bell aria-hidden strokeWidth={1.75} className="h-5 w-5 text-petroleo" />
              <span className={cn("absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none text-white", qtdUrgentes > 0 ? "bg-rose-600" : "bg-dourado")}>
                {qtdAvisos}
              </span>
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-tinta">
              {resumoAvisos}
              {qtdAvisos > 1 && <span className="font-normal text-grafite"> · +{qtdAvisos - 1}</span>}
            </span>
            <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 text-grafite transition-transform", avisosAbertos && "rotate-180")} />
          </button>
          {avisosAbertos && (
          <div id="lista-avisos" className="space-y-2 border-t border-cartao-borda p-2 sm:p-3">
          {agendaHoje.length > 0 && (
            <AlertCard
              icone={AlarmClock}
              tone="urgent"
              title={`Você tem ${agendaHoje.length} ${agendaHoje.length === 1 ? 'compromisso' : 'compromissos'} hoje`}
              description={proximoCompromisso ? `Próximo às ${format(new Date(proximoCompromisso.data), "HH:mm")} — ${proximoCompromisso.titulo}` : undefined}
              href="/agenda/calendario"
            />
          )}
          {prazosVencendoHoje.length > 0 && (
            <AlertCard
              icone={Hourglass}
              tone="urgent"
              title={prazosVencendoHoje.length === 1
                ? `Prazo de ${prazosVencendoHoje[0].numeroProcesso || prazosVencendoHoje[0].autor || "1 autuação"} vence hoje`
                : `${prazosVencendoHoje.length} prazos vencem hoje`}
              description="Toque para revisar"
              // Prazo de defesa só corre em autuação finalizada: com um só, vai
              // direto ao documento; com vários, cai na lista de finalizadas,
              // onde o prazo de cada um aparece com o destaque de vencido.
              href={prazosVencendoHoje.length === 1 ? `/intimacoes/${prazosVencendoHoje[0].id}` : "/intimacoes/finalizadas"}
            />
          )}
          {isGestor && pendingUsersCount > 0 && (
            <AlertCard
              icone={UserRoundCheck}
              tone="warning"
              title={pendingNotificationTitle}
              description="Toque para revisar"
              href="/admin/usuarios"
            />
          )}
          {isGestor && pendingChamadosCount > 0 && (
            <AlertCard
              icone={Inbox}
              tone="warning"
              title={`${pendingChamadosCount} ${pendingChamadosCount === 1 ? 'chamado pendente' : 'chamados pendentes'} de suporte`}
              description="Aguardando resposta"
              href="/admin/suporte"
            />
          )}
          </div>
          )}
        </section>
        )}

        <div className={painel}>
          <DashboardMenuGrid items={DASHBOARD_MENU_ITEMS} />
        </div>

        <div className="flex justify-center pb-6">
          <Link
            href="/ajuda"
            className={cn(
              "flex items-center gap-1.5 text-xs font-medium transition-colors",
              escuro ? "text-white/80 hover:text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]" : "text-pedra hover:text-petroleo"
            )}
          >
            <HelpCircle className="h-3.5 w-3.5" /> Central de Ajuda
          </Link>
        </div>
      </div>

      <ProfileEditDialog isOpen={isProfileOpen} onOpenChange={setIsProfileOpen} />
      <PersonalizarInicioDialog
        aberto={isPersonalizarOpen}
        onAbertoChange={setIsPersonalizarOpen}
        fundo={fundo}
        onEscolher={salvarFundo}
      />
    </div>
  )
}
