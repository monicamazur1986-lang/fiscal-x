"use client"

/**
 * LISTA DE NORMAS COM FILTROS — o formato dos portais de legislação
 * (Planalto, vLex, legislation.nsw): busca no alto (na página), filtros
 * fixos logo abaixo e uma linha por documento, com tipo e número em
 * destaque. Os filtros nunca mudam de ordem e se combinam; "Limpar" desfaz
 * tudo de uma vez.
 *
 * "Mais consultados" guarda no aparelho quantas vezes cada documento foi
 * aberto (registrarConsulta) e mostra os mais usados no topo, enquanto
 * nenhum filtro está ativo.
 */

import { useEffect, useMemo, useState } from "react"
import { ChevronRight, X } from "lucide-react"
import type { LegislacaoDocumento } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const CHAVE_CONSULTAS = "fiscalx:biblioteca-consultas"

const ESFERAS = [
  { id: "federal", rotulo: "Federal", cor: "#24435C" },
  { id: "estadual", rotulo: "Estadual", cor: "#1F5C45" },
  { id: "municipal", rotulo: "Municipal", cor: "#7A2E3A" },
]
const corDaEsfera = (e?: string) => ESFERAS.find((x) => x.id === (e || "").toLowerCase())?.cor || "#6B6659"
const rotuloDaEsfera = (e?: string) => ESFERAS.find((x) => x.id === (e || "").toLowerCase())?.rotulo || e || ""

/** Ordem fixa dos tipos de norma, da mais geral à mais específica. */
const ORDEM_TIPOS = ["Código", "Lei", "Decreto", "RDC", "Resolução", "Portaria", "Instrução Normativa", "Nota Técnica", "Manual"]

const EMOJI_TIPO: Record<string, string> = {
  "Código": "📕", "Lei": "⚖️", "Decreto": "📜", "RDC": "🏛️", "Resolução": "📋",
  "Portaria": "📄", "Instrução Normativa": "🗒️", "Nota Técnica": "📝", "Manual": "📘",
}

/** Emoji do tema numa caixinha tingida pela cor da esfera. */
function Icone({ emoji, esfera, tamanho = "md" }: { emoji: string; esfera?: string; tamanho?: "md" | "sm" }) {
  const cor = corDaEsfera(esfera)
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center rounded-xl", tamanho === "md" ? "h-11 w-11" : "h-9 w-9 rounded-lg")}
      style={{ backgroundColor: `${cor}17`, boxShadow: `inset 0 0 0 1px ${cor}22` }}
      aria-hidden
    >
      <span className={tamanho === "md" ? "text-[22px] leading-none" : "text-[18px] leading-none"}>{emoji}</span>
    </span>
  )
}

type Consultas = Record<string, { n: number; em: number }>

function lerConsultas(): Consultas {
  try { return JSON.parse(localStorage.getItem(CHAVE_CONSULTAS) || "{}") } catch { return {} }
}

/** Chamar sempre que um documento for aberto. */
export function registrarConsulta(id: string) {
  try {
    const c = lerConsultas()
    c[id] = { n: (c[id]?.n || 0) + 1, em: Date.now() }
    localStorage.setItem(CHAVE_CONSULTAS, JSON.stringify(c))
  } catch { /* sem armazenamento */ }
}

/** "RDC nº 1.002/2025 — Boas Práticas..." → número e assunto. */
function partesDoTitulo(doc: LegislacaoDocumento): { numero: string; assunto: string } {
  const t = doc.titulo
  const i = t.search(/\s[—–-]\s/)
  if (i > 0 && i < 60) return { numero: t.slice(0, i).trim(), assunto: t.slice(i + 3).trim() }
  return { numero: "", assunto: t }
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-colors",
        ativo ? "border-tinta bg-tinta text-white" : "border-linha bg-white text-grafite hover:border-pedra"
      )}
    >
      {children}
    </button>
  )
}

function Linha({ doc, emojiTema, onAbrir }: { doc: LegislacaoDocumento; emojiTema?: string; onAbrir: () => void }) {
  const { numero, assunto } = partesDoTitulo(doc)
  return (
    <li>
      <button type="button" onClick={onAbrir} className="group flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-papel-claro">
        <Icone emoji={emojiTema || EMOJI_TIPO[doc.categoria] || "📄"} esfera={doc.esfera} />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] leading-snug text-tinta group-hover:text-petroleo transition-colors">
            {numero ? <><span className="font-semibold">{numero}</span><span className="text-grafite"> — {assunto}</span></> : <span className="font-semibold">{assunto}</span>}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-pedra">
            <span>{doc.categoria}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: corDaEsfera(doc.esfera) }} />{rotuloDaEsfera(doc.esfera)}</span>
            {doc.tema && <><span aria-hidden>·</span><span className="truncate">{doc.tema}</span></>}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-pedra opacity-0 transition-opacity group-hover:opacity-100" />
      </button>
    </li>
  )
}

export function ListaNormas({
  docs, temas, emojiDoTema, onAbrir, mostrarTema = true,
}: {
  /** Documentos já filtrados pela busca da página. */
  docs: LegislacaoDocumento[]
  /** Temas na ordem da página. */
  temas: readonly string[]
  emojiDoTema: (tema: string) => string
  onAbrir: (d: LegislacaoDocumento) => void
  /** Dentro de uma categoria o filtro de tema não faz sentido. */
  mostrarTema?: boolean
}) {
  const [esfera, setEsfera] = useState<string | null>(null)
  const [tipo, setTipo] = useState<string | null>(null)
  const [tema, setTema] = useState<string | null>(null)
  const abrir = (d: LegislacaoDocumento) => {
    registrarConsulta(d.id)
    onAbrir(d)
  }

  const esferasPresentes = ESFERAS.filter((e) => docs.some((d) => (d.esfera || "").toLowerCase() === e.id))
  const tiposPresentes = useMemo(() => {
    const t = Array.from(new Set(docs.map((d) => d.categoria).filter(Boolean)))
    return t.sort((a, b) => {
      const ia = ORDEM_TIPOS.indexOf(a), ib = ORDEM_TIPOS.indexOf(b)
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, "pt-BR")
    })
  }, [docs])
  const temasPresentes = temas.filter((t) => docs.some((d) => d.tema === t))

  const resultado = useMemo(() => docs
    .filter((d) => !esfera || (d.esfera || "").toLowerCase() === esfera)
    .filter((d) => !tipo || d.categoria === tipo)
    .filter((d) => !tema || d.tema === tema)
    .sort((a, b) => {
      // Federal → estadual → municipal; dentro, por tipo e depois título.
      const ea = ESFERAS.findIndex((e) => e.id === (a.esfera || "").toLowerCase())
      const eb = ESFERAS.findIndex((e) => e.id === (b.esfera || "").toLowerCase())
      const ta = ORDEM_TIPOS.indexOf(a.categoria), tb = ORDEM_TIPOS.indexOf(b.categoria)
      return (ea - eb) || ((ta < 0 ? 99 : ta) - (tb < 0 ? 99 : tb)) || a.titulo.localeCompare(b.titulo, "pt-BR")
    }), [docs, esfera, tipo, tema])

  const filtrando = !!(esfera || tipo || tema)
  const limpar = () => { setEsfera(null); setTipo(null); setTema(null) }

  return (
    <div className="space-y-6">
      {/* Filtros fixos. */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-14 shrink-0 text-xs text-pedra">Esfera</span>
          {esferasPresentes.map((e) => (
            <Chip key={e.id} ativo={esfera === e.id} onClick={() => setEsfera(esfera === e.id ? null : e.id)}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: e.cor }} /> {e.rotulo}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-14 shrink-0 text-xs text-pedra">Tipo</span>
          {tiposPresentes.map((t) => (
            <Chip key={t} ativo={tipo === t} onClick={() => setTipo(tipo === t ? null : t)}>
              {EMOJI_TIPO[t] && <span className="text-[14px] leading-none" aria-hidden>{EMOJI_TIPO[t]}</span>}{t}
            </Chip>
          ))}
        </div>
        {mostrarTema && <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-14 shrink-0 text-xs text-pedra">Tema</span>
          <Select value={tema ?? "todos"} onValueChange={(v) => setTema(v === "todos" ? null : v)}>
            <SelectTrigger className="h-8 w-auto min-w-[14rem] rounded-full text-[13px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os temas</SelectItem>
              {temasPresentes.map((t) => (
                <SelectItem key={t} value={t}>{emojiDoTema(t)} {t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>}
      </div>

      {/* Resultado. */}
      <section>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="text-xs font-medium text-pedra">
            {resultado.length} {resultado.length === 1 ? "documento" : "documentos"}
          </h2>
          {filtrando && (
            <button type="button" onClick={limpar} className="inline-flex items-center gap-1 text-xs text-petroleo hover:underline underline-offset-4">
              <X className="h-3.5 w-3.5" /> Limpar filtros
            </button>
          )}
        </div>
        {resultado.length === 0 ? (
          <p className="rounded-lg border border-dashed border-linha py-14 text-center text-sm text-pedra">
            Nenhum documento com esses filtros.
          </p>
        ) : (
          <ul className="divide-y divide-linha-suave overflow-hidden rounded-lg border border-linha bg-white">
            {resultado.map((d) => (
              <Linha key={d.id} doc={d} emojiTema={d.tema ? emojiDoTema(d.tema) : undefined} onAbrir={() => abrir(d)} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

/** Atalhos para os documentos mais abertos neste aparelho. */
export function MaisConsultados({
  docs, emojiDoTema, onAbrir,
}: {
  docs: LegislacaoDocumento[]
  emojiDoTema: (tema: string) => string
  onAbrir: (d: LegislacaoDocumento) => void
}) {
  const [consultas, setConsultas] = useState<Consultas>({})
  useEffect(() => { setConsultas(lerConsultas()) }, [])

  const lista = useMemo(() => docs
    .filter((d) => consultas[d.id])
    .sort((a, b) => (consultas[b.id].n - consultas[a.id].n) || (consultas[b.id].em - consultas[a.id].em))
    .slice(0, 4), [docs, consultas])

  if (lista.length === 0) return null
  return (
    <section>
      <h2 className="mb-3 text-[13px] font-semibold text-grafite">Mais consultados</h2>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {lista.map((d) => {
          const { numero, assunto } = partesDoTitulo(d)
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => { registrarConsulta(d.id); onAbrir(d) }}
              className="flex items-center gap-3 rounded-xl border border-linha bg-white px-3 py-2.5 text-left shadow-folha transition-all hover:-translate-y-0.5 hover:border-petroleo/40"
            >
              <Icone emoji={(d.tema && emojiDoTema(d.tema)) || EMOJI_TIPO[d.categoria] || "📄"} esfera={d.esfera} tamanho="sm" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-tinta">{numero || assunto}</span>
                {numero && <span className="block truncate text-xs text-grafite">{assunto}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
