'use client';

import { useAuth } from "@/hooks/use-auth";
import { useAppConfig } from "@/hooks/use-app-config";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FileWarning, LogOut, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { BetaNoticeGate } from "./beta-notice-gate";
import { AccessExpiredGate } from "./access-expired-gate";

/**
 * AuthGuard - Proteção de rotas resiliente.
 * Garante que a página de login esteja sempre acessível.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isAuthorized, profile, loading, logout } = useAuth();
  const { betaAccessDurationDays } = useAppConfig();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Prazo de acesso de teste (dias, contado a partir de profile.createdAt) —
  // configurável em admin/configuracoes/sistema, root nunca expira. Falta de
  // dado (createdAt ausente, ex.: contas antigas) nunca bloqueia por si só.
  const isAccessExpired = useMemo(() => {
    if (profile?.role === 'root' || !betaAccessDurationDays || !profile?.createdAt) return false;
    const createdAtMs = new Date(profile.createdAt).getTime();
    if (Number.isNaN(createdAtMs)) return false;
    const expiresAtMs = createdAtMs + betaAccessDurationDays * 24 * 60 * 60 * 1000;
    return Date.now() > expiresAtMs;
  }, [profile?.role, profile?.createdAt, betaAccessDurationDays]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAuthPage = pathname === "/login" || pathname === "/solicitar-acesso";
  // Link de autoinspeção: aberto pelo estabelecimento, sem conta — e também
  // por um fiscal logado que queira ver como ficou, sem ser jogado ao Início.
  const isPublica = pathname?.startsWith("/autoinspecao/");

  useEffect(() => {
    if (!mounted || loading || isPublica) return;

    if (!user && !isAuthPage) {
      router.replace("/login");
    } else if (user && isAuthorized && isAuthPage) {
      router.replace("/dashboard");
    }
  }, [user, isAuthorized, loading, pathname, router, mounted, isAuthPage, isPublica]);

  // Prevenção de erro de hidratação
  if (!mounted) return null;

  // Se estiver na tela de login, libera imediatamente sem overlays
  if (isAuthPage || isPublica) return <>{children}</>;

  // Splash Screen apenas para áreas protegidas enquanto carrega
  if (loading && !isAuthPage) {
    return (
      <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-papel">
        <div className="flex flex-col items-center gap-4">
          <div className="h-9 w-9 border-[3px] border-petroleo/15 border-t-petroleo rounded-full animate-spin"></div>
          <p className="text-xs font-medium text-pedra">Iniciando</p>
        </div>
      </div>
    );
  }

  if (profile?.status === 'rejected') {
    return (
      <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[#020617] p-6 text-center">
        <div className="max-w-md space-y-8">
          <div className="p-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-white flex flex-col items-center gap-6">
            <FileWarning className="h-20 w-20 text-rose-500" />
            <h2 className="text-3xl font-semibold">Acesso Negado</h2>
            <p className="text-sm font-bold text-stone-300 italic">{profile?.adminFeedback || "Seu perfil foi recusado pela auditoria técnica."}</p>
          </div>
          <Button onClick={logout} variant="outline" className="h-16 w-full rounded-xl border-white/10 text-stone-400 gap-3">
            <LogOut className="h-4 w-4" /> Encerrar Sessão
          </Button>
        </div>
      </div>
    );
  }

  if (profile?.role === 'root' || isAuthorized) {
    if (isAccessExpired) {
      return <AccessExpiredGate />;
    }
    if (!profile?.betaTermsAcceptedAt) {
      return <BetaNoticeGate />;
    }
    return <>{children}</>;
  }

  if (user && !isAuthorized) {
    return (
      <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[#020617] p-6 text-center">
        <div className="w-full max-w-md space-y-8">
          <div className="p-10 rounded-[4rem] bg-stone-900/40 border border-white/5 text-white backdrop-blur-xl flex flex-col items-center">
            <div className="h-20 w-20 rounded-xl bg-blue-500/20 flex items-center justify-center">
               <div className="h-8 w-8 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            </div>
            <h2 className="text-2xl font-semibold mt-8">Análise em Curso</h2>
          </div>
          <p className="text-[11px] font-bold text-stone-400 leading-relaxed px-6">
              Aguarde a liberação do seu Gestor Municipal.
          </p>
          <Button onClick={logout} variant="outline" className="h-14 w-full text-sm font-semibold text-stone-400 border-white/10 bg-white/5 rounded-xl">
            Desconectar
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
