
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
      .filter(i => isSameDay(new Date(i.data), new Date()) && i.status !== 'arquivado' && i.status !== 'concluido' && i.status !== 'cancelada' && !i.checklistData && !i.deleted)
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
  const temAlertas = agendaHoje.length > 0 || prazosVencendoHoje.length > 0 || pendingChamadosCount > 0 || pendingUsersCount > 0;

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
      <div className="relative z-10 max-w-5xl mx-auto w-full space-y-5 sm:space-y-7">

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

          <div className="flex items-center gap-4 sm:gap-6">
            {/* Tocar na foto abre "Meu Perfil" direto para trocá-la. */}
            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              aria-label="Alterar foto de perfil"
              title="Alterar foto de perfil"
              className="relative shrink-0 group rounded-full"
            >
              <Avatar className="h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 ring-2 ring-white shadow-[0_0_0_1px_var(--linha)]">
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
              <p className="text-sm text-grafite">{greeting},</p>
              <h1 className="font-serif text-[1.35rem] sm:text-[1.75rem] lg:text-[2.1rem] font-semibold text-tinta truncate leading-tight">{userName}</h1>
              {subtitulo && <p className="mt-0.5 truncate text-xs sm:text-[13px] text-pedra">{subtitulo}</p>}
              {/* No celular, hora e data cabem numa linha sob o nome. */}
              <p className="mt-1.5 text-xs text-grafite tabular-nums sm:hidden">
                <span className="font-semibold text-tinta">{hora}</span> · <span className="capitalize">{dataLonga}</span>
              </p>
            </div>

            {/* No tablet e no computador, um relógio de verdade. */}
            <div className="hidden shrink-0 border-l border-linha pl-6 pr-8 text-right sm:block">
              <p className="font-serif text-[2.6rem] lg:text-[3.2rem] font-semibold leading-none tracking-tight text-tinta tabular-nums">{hora}</p>
              <p className="mt-2 text-[13px] capitalize text-grafite">{dataLonga}</p>
            </div>
          </div>
        </section>

        <section className={cn("space-y-2", painel)}>
          <h2 className="px-1 text-[13px] font-medium text-grafite">Avisos</h2>
          {agendaHoje.length > 0 && (
            <AlertCard
              emoji="⏰"
              tone="urgent"
              title={`Você tem ${agendaHoje.length} ${agendaHoje.length === 1 ? 'compromisso' : 'compromissos'} hoje`}
              description={proximoCompromisso ? `Próximo às ${format(new Date(proximoCompromisso.data), "HH:mm")} — ${proximoCompromisso.titulo}` : undefined}
              href="/agenda/calendario"
            />
          )}
          {prazosVencendoHoje.length > 0 && (
            <AlertCard
              emoji="⏳"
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
              emoji="🧑‍💼"
              tone="warning"
              title={pendingNotificationTitle}
              description="Toque para revisar"
              href="/admin/usuarios"
            />
          )}
          {isGestor && pendingChamadosCount > 0 && (
            <AlertCard
              emoji="📨"
              tone="warning"
              title={`${pendingChamadosCount} ${pendingChamadosCount === 1 ? 'chamado pendente' : 'chamados pendentes'} de suporte`}
              description="Aguardando resposta"
              href="/admin/suporte"
            />
          )}
          {!temAlertas && (
            <div className="rounded-lg border border-dashed border-[#E4DFD1] px-4 py-3">
              <p className="text-xs text-[#A39D8C]">Nenhum alerta por agora — tudo em dia.</p>
            </div>
          )}
        </section>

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
