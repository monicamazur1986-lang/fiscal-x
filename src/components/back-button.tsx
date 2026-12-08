"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { navegarVoltando } from "@/lib/navegacao"

interface BackButtonProps {
  href: string;
  label?: string;
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Mesmo desenho do Voltar do cabeçalho (pílula clara com a seta fina), para
 * as poucas telas fora dele (ex.: Solicitar acesso). Navega pela trilha
 * (src/lib/navegacao.ts): desfaz o passo em vez de empilhar a tela anterior.
 */
export function BackButton({ href, label = "Voltar", variant = "light", className }: BackButtonProps) {
  const router = useRouter()
  return (
    <Link
      href={href}
      onClick={(e) => { e.preventDefault(); navegarVoltando(router, href) }}
      className={cn(
        "no-print group inline-flex h-9 items-center gap-1 rounded-full border pl-2 pr-3.5 text-sm font-medium transition-colors",
        variant === "light"
          ? "border-linha bg-white text-grafite hover:border-[#D8D2C0] hover:text-petroleo"
          : "border-white/25 bg-white/5 text-white/85 hover:bg-white/10 hover:text-white",
        className
      )}
    >
      <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={2.25} />
      {label}
    </Link>
  )
}
