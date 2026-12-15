"use client"

import {
  LogOut, Users,
  UserCircle, Sparkles, Settings, Inbox, ChevronLeft, Home, Image as ImageIcon, MessageSquare, Loader2, WifiOff
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/hooks/use-auth"
import { usePendingAlerts } from "@/hooks/use-pending-alerts"
import { Suspense, useCallback, useEffect, useState } from "react"
import { ProfileEditDialog } from "./profile-edit-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { requestChecklistExit } from "@/hooks/use-checklist-exit-guard"
import { destinoDoVoltar, navegarVoltando, ouvirHistoricoDoNavegador, registrarPasso, tentarVoltarLocal, ROTA_INICIO } from "@/lib/navegacao"
import { useOnlineStatus } from "@/hooks/use-online-status"
import { QuickAccessFab } from "@/components/quick-access-fab"
import { auth } from "@/lib/firebase"
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"

function mapPasswordChangeError(code: string | undefined): string {
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return "Senha atual incorreta.";
    case 'auth/weak-password':
      return "A nova senha precisa ter pelo menos 6 caracteres.";
    case 'auth/too-many-requests':
      return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
    case 'auth/requires-recent-login':
      return "Sessão expirada. Saia e entre novamente antes de trocar a senha.";
    default:
      return "Não foi possível alterar a senha. Tente novamente.";
  }
}

/**
 * Dialog para alteração de senha — reautentica e troca direto pelo SDK do
 * Firebase Auth no cliente (nunca passa pelo nosso servidor), já que
 * updatePassword/reauthenticateWithCredential resolvem isso sem precisar de
 * uma rota própria com Admin SDK.
 */
function PasswordChangeDialog({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast()
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [saving, setSaving] = useState(false)

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) return;
    if (newPassword !== confirmPassword) {
      toast({ variant: "destructive", title: "As senhas não coincidem" });
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser?.email) {
      toast({ variant: "destructive", title: "Sessão expirada", description: "Saia e entre novamente." });
      return;
    }

    setSaving(true);
    try {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
      toast({ title: "Senha alterada com sucesso" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onOpenChange(false);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Erro ao alterar senha", description: mapPasswordChangeError(error?.code) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Alterar Senha</DialogTitle>
          <DialogDescription>Confirme sua senha atual para definir uma nova.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            type="password"
            placeholder="Senha atual"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            type="password"
            placeholder="Nova senha"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            type="password"
            placeholder="Confirmar nova senha"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button onClick={handleSubmit} disabled={saving} className="w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Registra cada tela na trilha do "Voltar" (ver src/lib/navegacao.ts).
 *  Separado em componente próprio porque useSearchParams exige Suspense —
 *  e mudanças só de parâmetro (pasta da Biblioteca) também contam. */
function RastreadorDeNavegacao({ onDestino }: { onDestino: (destino: string) => void }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()
  useEffect(() => {
    ouvirHistoricoDoNavegador()
    if (new URLSearchParams(search).get('embed') === '1') return
    const busca = search ? `?${search}` : ''
    registrarPasso(pathname, busca)
    onDestino(destinoDoVoltar(pathname, busca))
  }, [pathname, search, onDestino])
  return null
}

/**
 * Cabeçalho do sistema com controle de acesso em 3 camadas:
 * - Root (Monica, dona do sistema)
 * - Admin (gestores municipais)
 * - Fiscal (usuários operacionais)
 */
export function AppHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, profile, logout } = useAuth()
  const { pendingUsersCount, pendingChamadosCount } = usePendingAlerts()
  const isOnline = useOnlineStatus()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isPasswordOpen, setIsPasswordOpen] = useState(false)
  // ?embed=1 é usado pelo QuickAccessFab pra abrir uma rota inteira dentro de
  // uma janela sobreposta pequena (iframe) sem duplicar cabeçalho, menu e o
  // próprio botão de acesso rápido lá dentro. Lido via window.location (não
  // useSearchParams) de propósito — evita exigir Suspense num componente que
  // roda em toda página do sistema.
  const [isEmbed, setIsEmbed] = useState(false)
  // Para onde o Voltar leva agora (atualizado a cada troca de tela).
  const [destinoVoltar, setDestinoVoltar] = useState<string>(ROTA_INICIO)

  useEffect(() => {
    setIsEmbed(new URLSearchParams(window.location.search).get('embed') === '1')
  }, [pathname])

  const handleLogout = useCallback(async () => {
    try {
      await logout()
    } catch (error) {
      // Falhar aqui nao pode prender a pessoa dentro da conta: o signOut ja
      // pode ter desconectado, e insistir na tela autenticada seria pior.
      console.error("Falha ao encerrar a sessao:", error)
    } finally {
      router.push("/login")
    }
  }, [logout, router])

  // ATENÇÃO: todo hook deste componente precisa ficar ACIMA do return de
  // saída logo abaixo.
  //
  // Este contador foi escrito depois dele e derrubava o app inteiro: sem
  // sessão resolvida o componente saía cedo e executava menos hooks; quando
  // a sessão chegava, executava mais, e o React aborta com "Rendered fewer
  // hooks than expected" — travando a tela na entrada, antes de qualquer
  // interação.
  if (!user || pathname === "/login" || pathname.startsWith("/autoinspecao/") || isEmbed) return null

  // VOLTAR desce uma tela por vez pela trilha (src/lib/navegacao.ts) até o
  // Início; o atalho da casinha vai direto ao Início. Os dois passam antes
  // por uma subtela aberta (fecha ela) e pelo guarda de vistoria em
  // andamento (src/hooks/use-checklist-exit-guard.ts), que pergunta se salva
  // ou exclui antes de sair — e depois leva ao destino certo.
  const handleVoltar = () => {
    if (tentarVoltarLocal()) return;
    const destino = destinoDoVoltar(window.location.pathname, window.location.search);
    if (requestChecklistExit(destino)) return;
    navegarVoltando(router, destino);
  };

  const handleInicio = () => {
    if (requestChecklistExit(ROTA_INICIO)) return;
    router.replace(ROTA_INICIO);
  };

  // A casinha só aparece quando o voltar ainda não leva direto ao Início —
  // senão seriam dois botões fazendo a mesma coisa lado a lado.
  const voltarLevaAoInicio = destinoVoltar === ROTA_INICIO;

  // Definição clara dos papéis
  const role = profile?.role
  const isRoot = role === "root" // exclusivo para o root da plataforma
  const isAdmin = role === "admin"
  // Cabeçalho, logo, rodapé e prazo padrão do município são editáveis por
  // qualquer papel logado — ver src/app/api/municipio/config/route.ts pra
  // como a gravação do fiscal é validada no servidor.
  const podeConfigurar = isAdmin || isRoot || role === "fiscal"

  return (
    <>
      <Suspense fallback={null}><RastreadorDeNavegacao onDestino={setDestinoVoltar} /></Suspense>
      <QuickAccessFab />
      <header className="sticky top-0 z-50 w-full border-b border-linha bg-[#FAF8F3]/95 backdrop-blur supports-[backdrop-filter]:bg-[#FAF8F3]/85">
        {!isOnline && (
          <div className="w-full bg-amber-500 text-white text-xs font-semibold tracking-wide text-center py-1.5 px-4 flex items-center justify-center gap-1.5">
            <WifiOff className="h-3 w-3 shrink-0" />
            Sem conexão — o que você fizer aqui é salvo e sincroniza sozinho quando a internet voltar
          </div>
        )}
        <div className="container flex h-14 items-center justify-between">
          <div className="flex items-center gap-1.5">
            {pathname !== ROTA_INICIO && (
              <>
                <button
                  type="button"
                  onClick={handleVoltar}
                  aria-label="Voltar para a tela anterior"
                  title="Voltar para a tela anterior"
                  className="group inline-flex h-9 items-center gap-1 rounded-full border border-linha bg-white pl-2 pr-3.5 text-sm font-medium text-grafite transition-colors hover:border-[#D8D2C0] hover:text-petroleo active:bg-papel-claro shrink-0"
                >
                  <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={2.25} />
                  Voltar
                </button>
                {!voltarLevaAoInicio && (
                  <button
                    type="button"
                    onClick={handleInicio}
                    aria-label="Ir para o início"
                    title="Ir para o início"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-grafite transition-colors hover:bg-linha-suave hover:text-petroleo shrink-0"
                  >
                    <Home className="h-[18px] w-[18px]" />
                  </button>
                )}
              </>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/recados"
              aria-label="Mural de Avisos"
              title="Mural de Avisos"
              className="flex items-center justify-center h-10 w-10 rounded-full text-[#3F3B33] hover:bg-[#F1EEE4] hover:text-[#0E4A44] active:bg-[#E4EEEC] transition-colors shrink-0"
            >
              <MessageSquare className="h-5 w-5" />
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  aria-label="Conta e configurações"
                  title="Conta e configurações"
                  className="flex items-center justify-center h-10 w-10 rounded-full text-[#3F3B33] hover:bg-[#F1EEE4] hover:text-[#0E4A44] active:bg-[#E4EEEC] transition-colors shrink-0"
                >
                  <Settings className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{profile?.displayName}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {profile?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsProfileOpen(true)}>
                  <UserCircle className="mr-2 h-4 w-4" />
                  <span>Perfil</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsPasswordOpen(true)}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  <span>Alterar Senha</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {(isAdmin || isRoot) && (
                  <DropdownMenuItem onClick={() => router.push("/admin/usuarios")}>
                    <Users className="mr-2 h-4 w-4" />
                    <span className="flex-1">Equipe</span>
                    {pendingUsersCount > 0 && (
                      <span className="ml-2 rounded-full bg-amber-500 text-white text-xs font-semibold px-1.5 py-0.5 leading-none">{pendingUsersCount}</span>
                    )}
                  </DropdownMenuItem>
                )}
                {podeConfigurar && (
                  <DropdownMenuItem onClick={() => router.push("/admin/configuracoes")}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Identidade Municipal</span>
                  </DropdownMenuItem>
                )}
                {isRoot && (
                  <DropdownMenuItem onClick={() => router.push("/admin/configuracoes/sistema")}>
                    <ImageIcon className="mr-2 h-4 w-4" />
                    <span>Marca do Sistema</span>
                  </DropdownMenuItem>
                )}
                {(isAdmin || isRoot) && (
                  <DropdownMenuItem onClick={() => router.push("/admin/suporte")}>
                    <Inbox className="mr-2 h-4 w-4" />
                    <span className="flex-1">Gestão de Suporte</span>
                    {pendingChamadosCount > 0 && (
                      <span className="ml-2 rounded-full bg-amber-500 text-white text-xs font-semibold px-1.5 py-0.5 leading-none">{pendingChamadosCount}</span>
                    )}
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <ProfileEditDialog isOpen={isProfileOpen} onOpenChange={setIsProfileOpen} />
      {user?.uid && (
        <PasswordChangeDialog
          isOpen={isPasswordOpen}
          onOpenChange={setIsPasswordOpen}
        />
      )}
    </>
  )
}
