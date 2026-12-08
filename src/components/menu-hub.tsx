"use client"

import Link from "next/link"
import { ArrowRight, ChevronRight, type LucideIcon } from "lucide-react"

import { darkenHex } from "@/lib/dashboard-menu-items"
import { cn } from "@/lib/utils"
import { AbrindoIndicador } from "@/components/abrindo-indicador"

export type CartaoHub = {
  href: string;
  label: string;
  /** Uma linha explicando o que a pessoa encontra ali — o sistema é usado por
   *  quem não é da área, então o rótulo sozinho não basta. */
  descricao: string;
  icon: LucideIcon;
  /** Emoji no lugar do ícone de linha (colorido, com volume, sem arquivo de
   *  imagem). `icon` continua obrigatório só como reserva. */
  emoji?: string;
  color: string;
  /** Quantos itens existem naquele destino. `undefined` esconde o contador. */
  contagem?: number;
  /** Ação principal da tela — vira a prancheta. */
  destaque?: boolean;
};

/**
 * Tela-menu de Roteiros e de Autuações, no mesmo espírito da capa da Agenda:
 * objetos de mesa em vez de cartões de formulário.
 *
 *   A AÇÃO é uma PRANCHETA — prendedor de metal, papel pautado e o botão de
 *   começar. É o que a tela existe para oferecer, e ocupa o maior espaço.
 *
 *   O QUE ESTÁ GUARDADO são PASTAS COM ABA, empilhadas ao lado: a quantidade
 *   vai na aba, como etiqueta de arquivo. Lugar de guardar se reconhece pelo
 *   desenho antes de se ler o nome.
 *
 * No computador as duas colunas dividem a altura da tela; no celular a
 * prancheta vem primeiro e as pastas logo abaixo.
 */
export function MenuHub({
  titulo,
  cartoes,
}: {
  /** Nome do módulo, escrito no topo do papel da prancheta. */
  titulo?: string;
  /** Mantidos por compatibilidade; não são mais exibidos. */
  chapeu?: string;
  subtitulo?: string;
  cartoes: CartaoHub[];
}) {
  const principal = cartoes.find((c) => c.destaque);
  const pastas = cartoes.filter((c) => !c.destaque);

  return (
    <div className="flex flex-1 items-center justify-center px-1 py-2 sm:px-4 sm:py-6">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-12 lg:gap-8 lg:h-[min(calc(100dvh-11rem),640px)] lg:min-h-[480px]">
        {principal && (
          <div className="lg:col-span-7 lg:h-full">
            <Prancheta cartao={principal} titulo={titulo} />
          </div>
        )}
        {pastas.length > 0 && (
          <div className={cn("flex flex-col gap-4 lg:h-full lg:pt-3", principal ? "lg:col-span-5" : "lg:col-span-12")}>
            {pastas.map((c) => <Pasta key={c.href} cartao={c} />)}
          </div>
        )}
      </div>
    </div>
  );
}

/** A ação principal: uma prancheta com papel pautado. */
function Prancheta({ cartao, titulo }: { cartao: CartaoHub; titulo?: string }) {
  const escuro = darkenHex(cartao.color, 40);
  return (
    <Link
      href={cartao.href}
      className="group relative block h-full pt-5 outline-none"
      style={{ ['--cor' as any]: cartao.color, ['--cor-escura' as any]: escuro }}
    >
      {/* Prendedor de metal. */}
      <div className="absolute left-1/2 top-0 z-20 h-11 w-36 -translate-x-1/2 rounded-lg bg-gradient-to-b from-[#E4E1DA] via-[#BDB8AD] to-[#9A9588] shadow-[0_2px_4px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.7)]">
        <div className="absolute left-1/2 top-2 h-2.5 w-16 -translate-x-1/2 rounded-full bg-[#6F6A60]/60 shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]" />
        <div className="absolute inset-x-3 bottom-1.5 h-px bg-white/50" />
      </div>

      {/* A placa. */}
      <div
        className="relative flex h-full flex-col rounded-2xl p-3 shadow-[0_1px_2px_rgba(38,36,32,0.2),0_24px_48px_-24px_rgba(38,36,32,0.5)] transition-transform duration-200 group-hover:-translate-y-0.5 group-focus-visible:ring-4 group-focus-visible:ring-[var(--cor)]/30"
        style={{ background: `linear-gradient(160deg, ${cartao.color}, ${escuro})` }}
      >
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[length:3px_3px]" />

        {/* O papel. */}
        <div
          className="relative flex flex-1 flex-col rounded-lg bg-[#FDFBF6] px-6 pb-6 pt-12 shadow-[0_1px_2px_rgba(0,0,0,0.15)] sm:px-10 sm:pb-8 sm:pt-14"
          style={{
            backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 31px, rgba(38,36,32,0.07) 31px 32px)",
            backgroundPosition: "0 52px",
          }}
        >
          {/* Margem do papel. */}
          <div className="pointer-events-none absolute inset-y-0 left-4 w-px sm:left-7" style={{ backgroundColor: `${cartao.color}40` }} />

          {titulo && (
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-pedra">{titulo}</p>
          )}

          <div className="mt-6 flex flex-1 flex-col justify-center gap-5 sm:mt-8">
            <div
              className="flex h-20 w-20 items-center justify-center rounded-2xl sm:h-24 sm:w-24"
              style={{ backgroundColor: `${cartao.color}1A` }}
            >
              {cartao.emoji ? (
                <span className="text-[44px] leading-none sm:text-[52px]" role="img" aria-hidden="true">{cartao.emoji}</span>
              ) : (
                <cartao.icon className="h-10 w-10" style={{ color: cartao.color }} />
              )}
            </div>
            <div>
              <h2 className="font-serif text-[2rem] leading-tight text-tinta sm:text-[2.6rem]">{cartao.label}</h2>
              <p className="mt-2 max-w-md text-[15px] leading-relaxed text-grafite">{cartao.descricao}</p>
            </div>
          </div>

          <div className="mt-6">
            <span
              className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_var(--cor)] transition-[gap] duration-200 group-hover:gap-3"
              style={{ backgroundColor: cartao.color }}
            >
              Começar <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
      <AbrindoIndicador tom="claro" />
    </Link>
  );
}

/** Algo guardado: pasta com aba. A quantidade vai na aba; zero fica apagado. */
function Pasta({ cartao }: { cartao: CartaoHub }) {
  const vazio = cartao.contagem === 0;
  const texto = darkenHex(cartao.color, 32);
  return (
    <Link
      href={cartao.href}
      className="group relative flex flex-1 flex-col pt-6 outline-none"
    >
      {/* Aba. */}
      <span
        className="absolute left-0 top-0 flex h-7 min-w-[5.5rem] items-center gap-1.5 rounded-t-lg px-3 text-[11px] font-semibold tabular-nums"
        style={{ backgroundColor: `${cartao.color}${vazio ? "14" : "2E"}`, color: vazio ? "var(--pedra)" : texto }}
      >
        {cartao.contagem !== undefined ? (
          <>{cartao.contagem} {cartao.contagem === 1 ? "item" : "itens"}</>
        ) : "Abrir"}
      </span>

      {/* Corpo da pasta. */}
      <span
        className="relative flex flex-1 items-center gap-4 rounded-b-xl rounded-tr-xl border px-4 py-4 transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-folha group-focus-visible:ring-4 sm:px-5"
        style={{
          backgroundColor: `${cartao.color}0F`,
          borderColor: `${cartao.color}33`,
          ['--tw-ring-color' as any]: `${cartao.color}40`,
        }}
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white shadow-[0_1px_2px_rgba(38,36,32,0.08)]">
          {cartao.emoji ? (
            <span className="text-[30px] leading-none" role="img" aria-hidden="true">{cartao.emoji}</span>
          ) : (
            <cartao.icon className="h-7 w-7" style={{ color: cartao.color }} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-lg leading-tight text-tinta">{cartao.label}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-grafite line-clamp-2">{cartao.descricao}</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 opacity-40 transition-opacity group-hover:opacity-80" style={{ color: texto }} />
      </span>
      <AbrindoIndicador tom="claro" />
    </Link>
  );
}
