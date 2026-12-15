"use client"

import Link from "next/link"
import { ArrowRight, type LucideIcon } from "lucide-react"

import { CartaoIcone, FaixaCartoes } from "@/components/ui/cartao-icone"
import { AbrindoIndicador } from "@/components/abrindo-indicador"

export type CartaoHub = {
  href: string;
  label: string;
  /** Uma linha explicando o que a pessoa encontra ali — o sistema é usado por
   *  quem não é da área, então o rótulo sozinho não basta. */
  descricao: string;
  /** Ícone de traço (lucide-react). */
  icon: LucideIcon;
  /** Mantidos por compatibilidade com as telas que montam os cartões; não
   *  são mais exibidos — o menu é monocromático, com ícones de linha. */
  emoji?: string;
  color?: string;
  /** Quantos itens existem naquele destino. `undefined` esconde o contador. */
  contagem?: number;
  /** Ação principal da tela — vira o cartão cheio, em petróleo. */
  destaque?: boolean;
};

/**
 * Tela-menu de Roteiros e de Autuações, no conceito de cartões de traço
 * (ver components/ui/cartao-icone.tsx): fundo neutro, um único tom de
 * destaque, ícone de linha ao lado do nome.
 *
 *   A AÇÃO principal (ex.: Nova Inspeção) é o cartão cheio em petróleo,
 *   maior, no topo — o único elemento colorido da tela.
 *   O QUE ESTÁ GUARDADO vem em cartões brancos, lado a lado, com a
 *   quantidade à direita.
 */
export function MenuHub({
  titulo,
  cartoes,
}: {
  /** Nome do módulo, em versalete acima dos cartões. */
  titulo?: string;
  /** Mantidos por compatibilidade; não são mais exibidos. */
  chapeu?: string;
  subtitulo?: string;
  cartoes: CartaoHub[];
}) {
  const principal = cartoes.find((c) => c.destaque);
  const demais = cartoes.filter((c) => !c.destaque);

  return (
    <div className="mx-auto w-full max-w-4xl px-1 py-4 sm:px-4 sm:py-8">
      {titulo && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-pedra">{titulo}</p>
      )}
      <FaixaCartoes className="space-y-3">
        {principal && <CartaoPrincipal cartao={principal} />}
        {demais.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {demais.map((c) => (
              <CartaoIcone
                  key={c.href}
                  href={c.href}
                  icone={c.icon}
                  titulo={c.label}
                  descricao={c.descricao}
                  tamanho="lg"
                  extra={c.contagem !== undefined ? `${c.contagem} ${c.contagem === 1 ? "item" : "itens"}` : undefined}
                  seta
                  className="h-full"
                  sobreposto={<AbrindoIndicador tom="claro" />}
                />
            ))}
          </div>
        )}
      </FaixaCartoes>
    </div>
  );
}

/** A ação principal: cartão cheio em petróleo, ícone e texto brancos. */
function CartaoPrincipal({ cartao }: { cartao: CartaoHub }) {
  const Icone = cartao.icon;
  return (
    <Link
      href={cartao.href}
      className="group relative flex flex-col gap-5 rounded-md border border-petroleo bg-petroleo px-6 py-6 text-white outline-none transition-colors hover:bg-petroleo-escuro focus-visible:ring-2 focus-visible:ring-petroleo/40 focus-visible:ring-offset-2 sm:flex-row sm:items-center sm:px-8 sm:py-8"
    >
      <Icone aria-hidden strokeWidth={1.25} className="h-14 w-14 shrink-0 text-white sm:h-16 sm:w-16" />
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-[1.9rem] leading-tight sm:text-[2.2rem]">{cartao.label}</span>
        <span className="mt-1.5 block max-w-xl text-[15px] leading-relaxed text-white/80">{cartao.descricao}</span>
      </span>
      <span className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-md bg-white px-5 text-[15px] font-semibold text-petroleo transition-[gap] duration-150 group-hover:gap-3 sm:self-center">
        Começar <ArrowRight className="h-4 w-4" />
      </span>
      <AbrindoIndicador tom="claro" />
    </Link>
  );
}
