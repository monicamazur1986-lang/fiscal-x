"use client"

import { useLinkStatus } from "next/link"
import { cn } from "@/lib/utils"

/**
 * Retorno imediato no próprio cartão/menu tocado, enquanto a tela de destino
 * carrega — a pessoa vê que o toque pegou e não toca de novo. Precisa ficar
 * DENTRO de um <Link> (é dele que vem o estado) e o Link precisa ter
 * `relative` para o véu cobrir só o cartão.
 */
export function AbrindoIndicador({ tom = "escuro", className }: { tom?: "escuro" | "claro"; className?: string }) {
  const { pending } = useLinkStatus()
  if (!pending) return null
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center rounded-[inherit]",
        tom === "escuro" ? "bg-black/20" : "bg-white/60",
        className
      )}
    >
      <span
        className={cn(
          "h-5 w-5 rounded-full border-2 animate-spin",
          tom === "escuro" ? "border-white/35 border-t-white" : "border-linha border-t-petroleo"
        )}
      />
    </span>
  )
}
