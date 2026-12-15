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
 *
 * Visual de cartões de traço (components/ui/cartao-icone.tsx): ícones de
 * linha em petróleo, cartões brancos de borda fina, filtro ativo preenchido.
 * A esfera continua indicada por um ponto de cor discreto — é informação,
 * não decoração.
 */

import { useEffect, useMemo, useState } from "react"
import { BookMarked, BookOpen, ChevronRight, ClipboardList, FileText, Landmark, NotebookPen, Scale, ScrollText, StickyNote, X } from "lucide-react"
import type { LegislacaoDocumento } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChipIcone, FaixaCartoes, type IconeTraco } from "@/components/ui/cartao-icone"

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

const ICONE_TIPO: Record<string, IconeTraco> = {
  "Código": BookMarked, "Lei": Scale, "Decreto": ScrollText, "RDC": Landmark, "Resolução": ClipboardList,
  "Portaria": FileText, "Instrução Normativa": StickyNote, "Nota Técnica": NotebookPen, "Manual": BookOpen,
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

function Linha({ doc, iconeTema, onAbrir }: { doc: LegislacaoDocumento; iconeTema?: IconeTraco; onAbrir: () => void }) {
  const { numero, assunto } = partesDoTitulo(doc)
  const Icone = iconeTema || ICONE_TIPO[doc.categoria] || FileText
  return (
    <li>
      <button type="button" onClick={onAbrir} className="group flex w-full items-center gap-3.5 rounded-md border border-cartao-borda bg-white px-4 py-3 text-left transition-colors hover:border-petroleo">
        <Icone aria-hidden strokeWidth={1.5} className="h-7 w-7 shrink-0 text-petroleo" />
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
        <ChevronRight className="h-4 w-4 shrink-0 text-pedra transition-colors group-hover:text-petroleo" />
      </button>
    </li>
  )
}

export function ListaNormas({
  docs, temas, iconeDoTema, onAbrir, mostrarTema = true,
}: {
  /** Documentos já filtrados pela busca da página. */
  docs: LegislacaoDocumento[]
  /** Temas na ordem da página. */
  temas: readonly string[]
  iconeDoTema: (tema: string) => IconeTraco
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
            <ChipIcone key={e.id} ativo={esfera === e.id} onClick={() => setEsfera(esfera === e.id ? null : e.id)} className="h-8 text-[13px]">
              <span className="h-2 w-2 rounded-full ring-1 ring-white/60" style={{ backgroundColor: e.cor }} /> {e.rotulo}
            </ChipIcone>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-14 shrink-0 text-xs text-pedra">Tipo</span>
          {tiposPresentes.map((t) => (
            <ChipIcone key={t} icone={ICONE_TIPO[t] || FileText} ativo={tipo === t} onClick={() => setTipo(tipo === t ? null : t)} className="h-8 text-[13px]">
              {t}
            </ChipIcone>
          ))}
        </div>
        {mostrarTema && <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-14 shrink-0 text-xs text-pedra">Tema</span>
          <Select value={tema ?? "todos"} onValueChange={(v) => setTema(v === "todos" ? null : v)}>
            <SelectTrigger className="h-8 w-auto min-w-[14rem] rounded-md border-cartao-borda text-[13px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os temas</SelectItem>
              {temasPresentes.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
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
          <p className="rounded-md border border-dashed border-cartao-borda py-14 text-center text-sm text-pedra">
            Nenhum documento com esses filtros.
          </p>
        ) : (
          <FaixaCartoes>
            <ul className="space-y-2">
              {resultado.map((d) => (
                <Linha key={d.id} doc={d} iconeTema={d.tema ? iconeDoTema(d.tema) : undefined} onAbrir={() => abrir(d)} />
              ))}
            </ul>
          </FaixaCartoes>
        )}
      </section>
    </div>
  )
}

/** Atalhos para os documentos mais abertos neste aparelho. */
export function MaisConsultados({
  docs, iconeDoTema, onAbrir,
}: {
  docs: LegislacaoDocumento[]
  iconeDoTema: (tema: string) => IconeTraco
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
      <div className="grid gap-2.5 rounded-lg bg-faixa p-3 sm:grid-cols-2">
        {lista.map((d) => {
          const { numero, assunto } = partesDoTitulo(d)
          const Icone = (d.tema && iconeDoTema(d.tema)) || ICONE_TIPO[d.categoria] || FileText
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => { registrarConsulta(d.id); onAbrir(d) }}
              className="flex items-center gap-3 rounded-md border border-cartao-borda bg-white px-3 py-2.5 text-left transition-colors hover:border-petroleo"
            >
              <Icone aria-hidden strokeWidth={1.5} className="h-6 w-6 shrink-0 text-petroleo" />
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
