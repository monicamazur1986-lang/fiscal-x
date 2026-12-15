"use client"

/**
 * CARTÕES DE TRAÇO — a linguagem visual dos menus do sistema.
 *
 * Minimalista monocromático com ícones de linha ("line icons em cartões
 * neutros"), no lugar dos quadrados coloridos com emoji:
 *  - ícone só de traço, numa cor (petróleo), sem preenchimento;
 *  - cartão branco, borda fina cinza-esverdeada, cantos de 6px;
 *  - horizontal: ícone à esquerda, nome à direita, como ficha de arquivo;
 *  - ao passar o mouse só a borda vira petróleo — sem sombra, sem "pular";
 *  - selecionado: o cartão inteiro em petróleo, ícone e texto brancos;
 *  - os cartões ficam sobre uma faixa cinza bem clara (FaixaCartoes), que os
 *    destaca sem precisar de sombra.
 */

import Link from "next/link"
import type { ComponentType, ReactNode } from "react"
import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

/** Qualquer ícone de traço: os da lucide-react ou os desenhados aqui (dente). */
export type IconeTraco = ComponentType<{ className?: string; strokeWidth?: number | string; "aria-hidden"?: boolean | "true" | "false" }>

const TAMANHOS = {
  /** Menus principais: ícone ~44px. */
  lg: { icone: "h-11 w-11", pad: "px-5 py-4 gap-4", titulo: "text-[15px]", desc: "text-[13px]" },
  /** Listas e grades de categorias. */
  md: { icone: "h-8 w-8", pad: "px-4 py-3 gap-3.5", titulo: "text-[15px]", desc: "text-xs" },
  /** Linhas compactas. */
  sm: { icone: "h-5 w-5", pad: "px-3 py-2.5 gap-3", titulo: "text-sm", desc: "text-xs" },
} as const

export type CartaoIconeProps = {
  icone: IconeTraco
  titulo: ReactNode
  descricao?: ReactNode
  /** Contagem ou etiqueta à direita (ex.: "12 itens"). */
  extra?: ReactNode
  href?: string
  onClick?: () => void
  selecionado?: boolean
  tamanho?: keyof typeof TAMANHOS
  /** Seta à direita, para quem leva a outra tela. */
  seta?: boolean
  className?: string
  disabled?: boolean
  title?: string
  /** Algo sobreposto ao cartão, dentro do link (ex.: AbrindoIndicador). */
  sobreposto?: ReactNode
}

export function CartaoIcone({
  icone: Icone, titulo, descricao, extra, href, onClick, selecionado, tamanho = "md", seta, className, disabled, title, sobreposto,
}: CartaoIconeProps) {
  const t = TAMANHOS[tamanho]
  const classes = cn(
    "group relative flex w-full items-center rounded-md border text-left transition-colors outline-none",
    "focus-visible:ring-2 focus-visible:ring-petroleo/40 focus-visible:ring-offset-1",
    t.pad,
    selecionado
      ? "border-petroleo bg-petroleo text-white"
      : "border-cartao-borda bg-white text-tinta hover:border-petroleo",
    disabled && "pointer-events-none opacity-50",
    className,
  )
  const conteudo = (
    <>
      <Icone aria-hidden strokeWidth={1.5} className={cn(t.icone, "shrink-0", selecionado ? "text-white" : "text-petroleo")} />
      <span className="min-w-0 flex-1">
        <span className={cn("block font-semibold leading-snug", t.titulo)}>{titulo}</span>
        {descricao && (
          <span className={cn("mt-0.5 block leading-snug line-clamp-2", t.desc, selecionado ? "text-white/80" : "text-grafite")}>{descricao}</span>
        )}
      </span>
      {extra !== undefined && extra !== null && extra !== "" && (
        <span className={cn("shrink-0 text-xs tabular-nums", selecionado ? "text-white/85" : "text-grafite")}>{extra}</span>
      )}
      {seta && <ChevronRight className={cn("h-4 w-4 shrink-0", selecionado ? "text-white/80" : "text-pedra group-hover:text-petroleo")} />}
      {sobreposto}
    </>
  )
  if (href) return <Link href={href} className={classes} title={title} aria-current={selecionado ? "page" : undefined}>{conteudo}</Link>
  return (
    <button type="button" onClick={onClick} className={classes} aria-pressed={onClick && selecionado !== undefined ? selecionado : undefined} disabled={disabled} title={title}>
      {conteudo}
    </button>
  )
}

/** Faixa cinza-clara onde os cartões ficam. */
export function FaixaCartoes({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-lg bg-faixa p-3 sm:p-4", className)}>{children}</div>
}

/** Botão-filtro pequeno (chip) no mesmo conceito: neutro, ou preenchido quando ativo. */
export function ChipIcone({
  icone: Icone, children, ativo, onClick, className,
}: { icone?: IconeTraco; children: ReactNode; ativo?: boolean; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors",
        ativo ? "border-petroleo bg-petroleo text-white font-semibold" : "border-cartao-borda bg-white text-grafite hover:border-petroleo hover:text-tinta",
        className,
      )}
    >
      {Icone && <Icone aria-hidden strokeWidth={1.75} className={cn("h-3.5 w-3.5", ativo ? "text-white" : "text-petroleo")} />}
      {children}
    </button>
  )
}

/** Ícone de traço solto, na cor de destaque (títulos de seção, cabeçalhos). */
export function IconeDestaque({ icone: Icone, className }: { icone: IconeTraco; className?: string }) {
  return <Icone aria-hidden strokeWidth={1.5} className={cn("h-6 w-6 shrink-0 text-petroleo", className)} />
}

/** Dente em traço (a lucide não tem) — mesmo desenho da Nova Inspeção. */
export function IconeDente({ className, strokeWidth = 1.5 }: { className?: string; strokeWidth?: number | string; "aria-hidden"?: boolean | "true" | "false" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 8c.5-4.5 2.5-5 7-5s6.5.5 7 5c.3 3.5-1 5-2 6 .5 3 0 5.5-1.5 7-1.5-1.5-2-4-1.5-7-.5-.5-1.5-.5-2 0 .5 3 0 5.5-1.5 7-1.5-1.5-2-4-1.5-7-1-1-2.3-2.5-2-6Z" />
    </svg>
  )
}
