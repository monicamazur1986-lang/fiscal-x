"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { IconeTraco } from "@/components/ui/cartao-icone"

interface AlertCardProps {
  /** Ícone de traço (cartões de traço, ver components/ui/cartao-icone.tsx). */
  icone: IconeTraco;
  /** Única exceção à cor única do sistema: o aviso precisa dizer a urgência
   *  antes de ser lido — vermelho-tijolo para urgente, latão para atenção. */
  tone: "urgent" | "warning";
  title: string;
  description?: string;
  href: string;
}

export function AlertCard({ icone: Icone, tone, title, description, href }: AlertCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-4 rounded-md border bg-white px-4 py-3.5 transition-colors",
        tone === "urgent" ? "border-rose-200 hover:border-rose-700" : "border-cartao-borda hover:border-dourado",
      )}
    >
      <Icone aria-hidden strokeWidth={1.5} className={cn("h-8 w-8 shrink-0", tone === "urgent" ? "text-rose-700" : "text-dourado")} />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-tinta truncate">{title}</p>
        {description && <p className="text-xs text-grafite truncate mt-0.5">{description}</p>}
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-pedra transition-colors group-hover:text-tinta" />
    </Link>
  );
}
