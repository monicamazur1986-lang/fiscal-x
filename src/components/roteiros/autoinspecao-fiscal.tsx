"use client"

import { useCallback, useEffect, useState } from "react"
import { format } from "date-fns"
import { Check, Copy, FileText, ImagePlus, ImageIcon, Loader2, MessageCircle, RefreshCw, RotateCcw, Send, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { auth as firebaseAuth } from "@/lib/firebase"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { ROTULO_DECLARADO, type AnexoAutoinspecao, type AutoinspecaoDoc, type RespostaDeclarada } from "@/lib/autoinspecao"

/**
 * Lado do fiscal da autoinspeção (ver src/lib/autoinspecao.ts): o link que
 * vai ao estabelecimento e as declarações que voltam, mostradas item a item
 * para o fiscal conferir.
 */

export type LinkAutoinspecao = AutoinspecaoDoc & { token: string }

async function chamar(metodo: "GET" | "POST" | "PATCH", corpoOuBusca: Record<string, string>) {
  const idToken = await firebaseAuth?.currentUser?.getIdToken()
  const url = metodo === "GET" ? `/api/autoinspecao?${new URLSearchParams(corpoOuBusca)}` : "/api/autoinspecao"
  const r = await fetch(url, {
    method: metodo,
    headers: { Authorization: `Bearer ${idToken}`, ...(metodo === "GET" ? {} : { "Content-Type": "application/json" }) },
    body: metodo === "GET" ? undefined : JSON.stringify(corpoOuBusca),
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.message || "Falha na autoinspeção")
  return j.link as LinkAutoinspecao | null
}

export function useAutoinspecao(inspecaoId: string | null, ativo: boolean) {
  const [link, setLink] = useState<LinkAutoinspecao | null>(null)
  const [carregando, setCarregando] = useState(false)
  const atualizar = useCallback(async () => {
    if (!inspecaoId || !ativo) return
    setCarregando(true)
    try { setLink(await chamar("GET", { inspecaoId })) } catch { /* sem link ou sem rede: só não mostra */ } finally { setCarregando(false) }
  }, [inspecaoId, ativo])
  useEffect(() => { atualizar() }, [atualizar])
  return { link, setLink, carregando, atualizar }
}

const urlDoLink = (token: string) => `${typeof window !== "undefined" ? window.location.origin : ""}/autoinspecao/${token}`

export function AutoinspecaoDialog({
  aberto, onOpenChange, inspecaoId, roteiroId, link, setLink, atualizar, carregando, onAplicarTodas,
}: {
  aberto: boolean
  onOpenChange: (v: boolean) => void
  inspecaoId: string | null
  roteiroId: string
  link: LinkAutoinspecao | null
  setLink: (l: LinkAutoinspecao | null) => void
  atualizar: () => void
  carregando: boolean
  /** Confirma de uma vez as declarações dos itens que o fiscal ainda não respondeu. Devolve quantos. */
  onAplicarTodas: () => number
}) {
  const { toast } = useToast()
  const [ocupado, setOcupado] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  const executar = async (rotulo: string, fn: () => Promise<void>) => {
    setOcupado(rotulo)
    try { await fn() } catch (e: any) { toast({ variant: "destructive", title: e.message }) } finally { setOcupado(null) }
  }

  const gerar = () => executar("gerar", async () => { if (inspecaoId) setLink(await chamar("POST", { inspecaoId, roteiroId })) })
  const reabrir = () => executar("reabrir", async () => { if (inspecaoId) setLink(await chamar("PATCH", { inspecaoId, acao: "reabrir" })) })
  const revogar = () => executar("revogar", async () => { if (inspecaoId) { await chamar("PATCH", { inspecaoId, acao: "revogar" }); setLink(null) } })

  const url = link ? urlDoLink(link.token) : ""
  const mensagem = link
    ? `Olá! A Vigilância Sanitária pede que ${link.estabelecimento.nome || "o estabelecimento"} responda a autoinspeção e anexe os documentos por este link (válido até ${format(new Date(link.expiraEm), "dd/MM/yyyy")}): ${url}`
    : ""

  const respondidos = link ? Object.values(link.respostas || {}).filter((r) => r.valor).length : 0
  const anexos = link ? Object.values(link.anexos || {}).flat().length : 0

  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Autoinspeção pelo estabelecimento</DialogTitle>
          <DialogDescription>
            O estabelecimento recebe um link, sem precisar de conta, responde a parte documental e técnica do roteiro e anexa os comprovantes.
            As respostas aparecem aqui em cada item como declaração, e você confere e confirma.
          </DialogDescription>
        </DialogHeader>

        {!link ? (
          <Button onClick={gerar} disabled={!inspecaoId || !!ocupado} className="h-11 gap-2 bg-petroleo hover:bg-petroleo-escuro">
            {ocupado === "gerar" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Gerar link
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-md border border-cartao-borda bg-faixa p-2">
              <input readOnly value={url} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 bg-transparent px-1 text-xs text-tinta outline-none" />
              <Button size="sm" variant="outline" className="h-8 gap-1.5" onClick={async () => { await navigator.clipboard.writeText(url); setCopiado(true); setTimeout(() => setCopiado(false), 1500) }}>
                {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copiado ? "Copiado" : "Copiar"}
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" className="gap-2">
                <a href={`https://wa.me/?text=${encodeURIComponent(mensagem)}`} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" /> Enviar por WhatsApp</a>
              </Button>
              <Button variant="outline" className="gap-2" onClick={async () => { await navigator.clipboard.writeText(mensagem); toast({ title: "Mensagem copiada" }) }}>
                <Copy className="h-4 w-4" /> Copiar mensagem
              </Button>
            </div>

            <div className="rounded-lg border border-cartao-borda p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-tinta">
                  {link.status === "enviado" ? `Enviado em ${format(new Date(link.enviadoEm!), "dd/MM 'às' HH:mm")}` : "Aguardando o estabelecimento"}
                </p>
                <button type="button" onClick={atualizar} className="inline-flex items-center gap-1 text-xs font-medium text-petroleo hover:underline">
                  <RefreshCw className={cn("h-3.5 w-3.5", carregando && "animate-spin")} /> Atualizar
                </button>
              </div>
              <p className="mt-0.5 text-xs text-grafite">
                {respondidos} {respondidos === 1 ? "item respondido" : "itens respondidos"} · {anexos} {anexos === 1 ? "anexo" : "anexos"} · link válido até {format(new Date(link.expiraEm), "dd/MM/yyyy")}
              </p>
              {respondidos > 0 && (
                <Button
                  size="sm"
                  className="mt-3 gap-1.5 bg-petroleo hover:bg-petroleo-escuro"
                  onClick={() => { const n = onAplicarTodas(); toast({ title: n ? `${n} ${n === 1 ? "resposta confirmada" : "respostas confirmadas"}` : "Nenhum item sem resposta para preencher" }) }}
                >
                  <Check className="h-3.5 w-3.5" /> Confirmar declarações nos itens sem resposta
                </Button>
              )}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-cartao-borda pt-3">
              {link.status === "enviado" && (
                <Button variant="ghost" size="sm" className="gap-1.5" onClick={reabrir} disabled={!!ocupado}>
                  {ocupado === "reabrir" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />} Reabrir para o estabelecimento
                </Button>
              )}
              <Button variant="ghost" size="sm" className="gap-1.5 text-[#A15437] hover:text-[#A15437]" onClick={revogar} disabled={!!ocupado}>
                {ocupado === "revogar" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />} Cancelar link
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** Caixa "Estabelecimento declarou…" dentro do item do roteiro. */
export function DeclaracaoDoItem({
  resposta, anexos, respostaDoFiscal, onConfirmar, onLevarFoto, fotosNoRelatorio,
}: {
  resposta?: { valor?: RespostaDeclarada; obs?: string }
  anexos?: AnexoAutoinspecao[]
  respostaDoFiscal?: string
  onConfirmar: (valor: RespostaDeclarada) => void
  onLevarFoto: (anexo: AnexoAutoinspecao) => void
  fotosNoRelatorio: string[]
}) {
  const lista = anexos || []
  if (!resposta?.valor && !resposta?.obs && lista.length === 0) return null
  const confere = resposta?.valor && respostaDoFiscal === resposta.valor
  return (
    <div className="rounded-lg border border-dashed border-cartao-borda bg-faixa px-3.5 py-3 text-[13px]">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-grafite">Estabelecimento declarou</span>
        {resposta?.valor && (
          <span className={cn("rounded px-1.5 py-0.5 text-xs font-semibold text-white", resposta.valor === "SIM" ? "bg-[#1F7A5C]" : resposta.valor === "NAO" ? "bg-[#A15437]" : "bg-grafite")}>
            {ROTULO_DECLARADO[resposta.valor]}
          </span>
        )}
        {resposta?.valor && (confere ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1F7A5C]"><Check className="h-3.5 w-3.5" /> conferido</span>
        ) : (
          <button type="button" onClick={() => onConfirmar(resposta.valor!)} className="ml-auto inline-flex items-center gap-1 rounded-md border border-petroleo px-2 py-1 text-xs font-semibold text-petroleo hover:bg-petroleo hover:text-white">
            <Check className="h-3.5 w-3.5" /> Confirmar {resposta.valor === "SIM" ? "SIM" : resposta.valor === "NAO" ? "NÃO" : "ND"}
          </button>
        ))}
      </div>
      {resposta?.obs && <p className="mt-1.5 italic leading-snug text-tinta">“{resposta.obs}”</p>}
      {lista.length > 0 && (
        <ul className="mt-2 space-y-1">
          {lista.map((a) => {
            const imagem = a.tipo.startsWith("image/")
            const jaNoRelatorio = fotosNoRelatorio.includes(a.url)
            return (
              <li key={a.id} className="flex items-center gap-2">
                {imagem ? <ImageIcon className="h-3.5 w-3.5 shrink-0 text-petroleo" /> : <FileText className="h-3.5 w-3.5 shrink-0 text-petroleo" />}
                <a href={a.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-tinta underline-offset-2 hover:underline">{a.nome}</a>
                {imagem && (
                  <button type="button" disabled={jaNoRelatorio} onClick={() => onLevarFoto(a)} className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-petroleo hover:underline disabled:text-pedra disabled:no-underline">
                    <ImagePlus className="h-3.5 w-3.5" /> {jaNoRelatorio ? "No relatório" : "Usar no relatório"}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
