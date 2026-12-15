'use client';

import { cn } from "@/lib/utils"

/**
 * MARCA DO SISTEMA — uma só, em todo lugar.
 *
 * Antes conviviam várias artes: o selo grande no login, um recorte dele no
 * cabeçalho, o logo enviado pelo painel de administração (que trocava a
 * imagem dentro do app mas não o ícone do atalho), ícones de app gerados em
 * outra época e um favicon antigo. Agora tudo sai da arte de assets/marca (ver scripts/preparar-marca.mjs:
 * public/marca.png é o símbolo e public/marca-nome.png a marca completa); os ícones do
 * app e o favicon são gerados dela por scripts/gerar-icones-marca.mjs.
 *
 * Os nomes antigos (SentinelaMascot, `simplified`) ficam para não mexer em
 * quem já usa; `simplified` não muda mais nada — é a mesma marca.
 */
export const MARCA_SRC = "/marca.png?v=20261215"
/** A marca completa, com o nome, para os espaços grandes. */
export const MARCA_NOME_SRC = "/marca-nome.png?v=20261215"

export function MarcaSistema({ className, size = 48 }: { className?: string; size?: number }) {
  return (
    <img
      src={MARCA_SRC}
      alt="Fiscal-X"
      width={size}
      height={size}
      draggable={false}
      className={cn("block select-none", className)}
      style={{ width: size, height: size }}
    />
  )
}

export function MarcaComNome({ className, largura = 280 }: { className?: string; largura?: number }) {
  return (
    <img
      src={MARCA_NOME_SRC}
      alt="Fiscal-X — Vigilância Sanitária Inteligente"
      width={largura}
      height={Math.round(largura * 854 / 1304)}
      draggable={false}
      className={cn("block h-auto select-none", className)}
      style={{ width: largura }}
    />
  )
}

export function SentinelaMascot({ className, width = 280 }: { className?: string, width?: number, height?: number, simplified?: boolean }) {
  return <MarcaSistema className={className} size={width} />
}
