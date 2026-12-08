"use client"

import { useAuth, getLastUsedEmail } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SentinelaMascot } from "@/components/brand-logo";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

export default function LoginPage() {
  const { user, profile, loginWithEmailPassword, resetPassword, isAuthorized, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [localLoading, setLocalLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keepConnected, setKeepConnected] = useState(true);

  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [pendingLoginToast, setPendingLoginToast] = useState(false);

  useEffect(() => {
    setEmail(getLastUsedEmail());
  }, []);

  useEffect(() => {
    if (user && isAuthorized) {
        router.replace("/dashboard");
    }
  }, [user, isAuthorized, router]);

  // Só mostra o toast de resultado do login depois que o perfil (status de
  // aprovação) terminar de carregar — evita dizer "Acesso Autorizado" pra
  // quem ainda está pendente só porque o login no Firebase Auth funcionou.
  useEffect(() => {
    if (!pendingLoginToast || authLoading) return;
    setPendingLoginToast(false);
    if (!user) return;

    if (!isAuthorized && profile?.status === 'rejected') {
      toast({
        variant: "destructive",
        title: "Acesso negado",
        description: profile.adminFeedback || "Seu cadastro foi recusado pelo gestor municipal."
      });
    } else if (!isAuthorized) {
      toast({
        title: "Login realizado",
        description: "Sua conta ainda está aguardando aprovação do gestor municipal."
      });
    }
  }, [pendingLoginToast, authLoading, user, isAuthorized, profile, toast]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || localLoading) return;

    setLocalLoading(true);
    try {
      await loginWithEmailPassword(email, password, { keepConnected });
      setPendingLoginToast(true);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Não foi possível entrar",
        description: error.message || "E-mail ou senha incorretos."
      });
    } finally {
      setLocalLoading(false);
    }
  };

  const handleOpenReset = () => {
    setResetEmail(email);
    setIsResetOpen(true);
  };

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail || isSendingReset) return;

    setIsSendingReset(true);
    try {
      await resetPassword(resetEmail);
      toast({
        title: "Verifique seu e-mail",
        description: "Se este e-mail estiver cadastrado, você vai receber um link para redefinir a senha em instantes."
      });
      setIsResetOpen(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Não foi possível enviar",
        description: error.message || "Tente novamente mais tarde."
      });
    } finally {
      setIsSendingReset(false);
    }
  };

  const ocupado = localLoading || authLoading;
  const campo =
    "w-full h-12 pl-11 pr-4 rounded-lg border border-linha bg-white text-[15px] text-tinta placeholder:text-pedra/60 outline-none transition-[border-color,box-shadow] focus:border-petroleo/60 focus:ring-4 focus:ring-petroleo/10";
  const iconeCampo =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-pedra transition-colors group-focus-within:text-petroleo";

  return (
    <div className="min-h-screen bg-papel flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans">
      <div className="w-full max-w-[920px] animate-in fade-in duration-300">
        <div className="lg:flex overflow-hidden rounded-2xl border border-linha bg-white shadow-flutuante">

          {/* Painel da marca — só no computador. A arte do mascote já traz o
              nome "Fiscal-X"; aqui fica só ela e uma assinatura curta. */}
          <div className="relative hidden lg:flex lg:w-[44%] flex-col items-center justify-center gap-8 overflow-hidden bg-petroleo p-12 text-center">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_35%,rgba(255,255,255,0.10),transparent_70%)]" />

            <div className="relative rounded-full bg-white p-1.5 ring-1 ring-white/20 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.45)]">
              <SentinelaMascot width={208} height={208} />
            </div>

            <div className="relative flex flex-col items-center gap-3">
              <span className="h-px w-10 bg-dourado/70" />
              <p className="font-serif text-lg italic text-white/85">Vigilância Sanitária Inteligente</p>
            </div>
          </div>

          {/* Formulário */}
          <div className="w-full lg:w-[56%] px-7 py-10 sm:px-12 sm:py-12 lg:px-14 lg:py-14 flex flex-col justify-center">
            <div className="mb-8 flex flex-col items-center lg:hidden">
              <div className="rounded-full bg-white p-1 ring-1 ring-linha shadow-folha">
                <SentinelaMascot width={88} height={88} simplified />
              </div>
              <p className="mt-3 font-serif text-sm italic text-grafite">Vigilância Sanitária Inteligente</p>
            </div>

            <header className="mb-8 text-center lg:text-left">
              <h1 className="font-serif text-[1.75rem] leading-tight text-tinta">Entrar</h1>
              <p className="mt-1 text-sm text-grafite">Use o e-mail cadastrado pela sua prefeitura.</p>
            </header>

            <form onSubmit={handleLogin} className="space-y-5" aria-busy={ocupado}>
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-[13px] font-medium text-grafite">E-mail</label>
                <div className="relative group">
                  <Mail className={iconeCampo} />
                  <input
                    id="login-email"
                    type="email"
                    inputMode="email"
                    autoComplete="username"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="nome@municipio.pr.gov.br"
                    className={campo}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="login-senha" className="text-[13px] font-medium text-grafite">Senha</label>
                  <button
                    type="button"
                    onClick={handleOpenReset}
                    className="text-[13px] text-pedra hover:text-petroleo transition-colors"
                  >
                    Esqueci a senha
                  </button>
                </div>
                <div className="relative group">
                  <Lock className={iconeCampo} />
                  <input
                    id="login-senha"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className={`${campo} pr-12`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md text-pedra hover:bg-papel hover:text-tinta transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                  </button>
                </div>
              </div>

              <label className="flex w-fit cursor-pointer select-none items-center gap-2.5 text-[13px] text-grafite">
                <input
                  type="checkbox"
                  checked={keepConnected}
                  onChange={(e) => setKeepConnected(e.target.checked)}
                  className="h-4 w-4 rounded border-linha accent-[var(--petroleo)]"
                />
                Manter conectado neste aparelho
              </label>

              <Button type="submit" disabled={ocupado} className="h-12 w-full gap-2 rounded-lg text-[15px] font-semibold">
                {ocupado ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> {localLoading ? "Verificando…" : "Carregando…"}</>
                ) : (
                  <>Entrar <ArrowRight className="h-4 w-4" /></>
                )}
              </Button>
            </form>

            <p className="mt-8 border-t border-linha-suave pt-6 text-center text-[13px] text-grafite">
              Ainda não tem acesso?{" "}
              <Link href="/solicitar-acesso" className="font-semibold text-petroleo underline-offset-4 hover:underline">
                Solicitar credencial
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Dialog open={isResetOpen} onOpenChange={setIsResetOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl text-tinta">Redefinir senha</DialogTitle>
            <DialogDescription>Informe o e-mail cadastrado. Vamos enviar um link para você criar uma nova senha.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendReset} className="space-y-5 pt-1">
            <div className="space-y-1.5">
              <label htmlFor="reset-email" className="text-[13px] font-medium text-grafite">E-mail</label>
              <div className="relative group">
                <Mail className={iconeCampo} />
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="username"
                  value={resetEmail}
                  onChange={e => setResetEmail(e.target.value)}
                  placeholder="nome@municipio.pr.gov.br"
                  className={campo}
                  required
                  autoFocus
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSendingReset} className="h-11 w-full rounded-lg font-semibold">
                {isSendingReset ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar link"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
