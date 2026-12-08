"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { registrarVoltarLocal } from "@/lib/navegacao"

interface DocfacilTopbarProps {
  /** Mantido por compatibilidade: o destino do voltar agora vem da trilha
   *  do cabeçalho (src/lib/navegacao.ts), que já cai neste mesmo "pai". */
  backHref?: string;
  /** Troca de visão sem navegar (ex.: sair da revisão e voltar pra edição):
   *  atendido pelo Voltar do cabeçalho enquanto esta barra estiver na tela. */
  onBack?: () => void;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  /** Título/subtítulo maiores e em cor de destaque, pra telas de detalhe
   * onde saber "em qual processo eu estou" de imediato importa mais do
   * que numa lista — sem isso, o título do PAS (por exemplo) tinha o
   * mesmo peso visual discreto de qualquer outro cabeçalho do sistema.
   * Padrão: false, olhar de sempre. */
  destaque?: boolean;
}

/**
 * Cabeçalho único de todas as telas do DOCFACIL — garante que o botão Voltar
 * fique sempre no mesmo lugar (canto superior esquerdo), com o mesmo rótulo e
 * estilo, em vez de cada tela posicionar o seu de um jeito diferente.
 *
 * O cabeçalho global do app (AppHeader) já mostra "Início" -> /dashboard em
 * toda tela — então aqui só faz sentido informar `backHref`/`onBack` quando
 * o destino for DIFERENTE do dashboard (ex.: voltar pra lista de um módulo
 * a partir de uma tela de detalhe). Sem nenhum dos dois, o botão nem
 * aparece, evitando duplicar a mesma ação de voltar em cada tela.
 */
export function DocfacilTopbar({ onBack, title, subtitle, actions, destaque = false }: DocfacilTopbarProps) {
  // Um só "Voltar" na tela, o do cabeçalho do app. Esta barra tinha o
  // próprio, logo abaixo dele e às vezes com outro destino — dois botões
  // iguais empilhados, que confundiam mais do que ajudavam.
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const temOnBack = !!onBack;
  useEffect(() => {
    if (!temOnBack) return;
    return registrarVoltarLocal(() => {
      if (!onBackRef.current) return false;
      onBackRef.current();
      return true;
    });
  }, [temOnBack]);

  return (
    <header className={cn(
      "flex items-center gap-4 border-b border-[#E4DFD1] bg-[#F5F2EA] px-4 sm:px-6 no-print",
      destaque ? "h-16 sm:h-[4.5rem]" : "h-14"
    )}>
      <div className="min-w-0 flex-1">
        <p className={cn(
          "font-serif truncate",
          destaque ? "text-xl sm:text-2xl font-bold text-[#0E4A44]" : "text-base text-[#262420]"
        )}>{title}</p>
        {subtitle && (
          <p className={cn(
            "truncate",
            destaque ? "text-sm font-semibold text-[#9C7A3C]" : "text-xs text-[#A39D8C]"
          )}>{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}
