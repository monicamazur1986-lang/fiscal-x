"use client"

import { use, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { AlertCircle, Check, CheckCircle2, ChevronDown, FileText, ImageIcon, Info, Loader2, Paperclip, Send, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { MarcaSistema } from "@/components/brand-logo"
import { cn } from "@/lib/utils"
import { ANEXO_TAMANHO_MAX, OBS_TAMANHO_MAX, ROTULO_DECLARADO, partirBaseLegal, type RespostaDeclarada } from "@/lib/autoinspecao"

/**
 * AUTOINSPEÇÃO — tela pública que o estabelecimento abre pelo link enviado
 * pelo fiscal (ver src/lib/autoinspecao.ts). Sem login: o token do link é a
 * credencial. Cada toque grava na hora; dá para parar e voltar pelo mesmo
 * link até a validade. "Enviar à Vigilância" entrega e trava a edição.
 */

type Item = { id: string; text: string; isHeader: boolean; aplicaSe: string | null; orientacao: string | null }
type Secao = { id: string; titulo: string; itens: Item[] }
type Anexo = { id: string; nome: string; tipo: string; tamanho: number; url: string }
type Dados = {
  estabelecimento: { nome?: string; cnpj?: string }
  municipioNome: string
  fiscalNome: string
  status: "aberto" | "enviado"
  expiraEm: string
  enviadoEm: string | null
  respostas: Record<string, { valor?: RespostaDeclarada; obs?: string }>
  anexos: Record<string, Anexo[]>
  roteiro: { titulo: string; lei: string; secoes: Secao[] }
}

const OPCOES: { valor: RespostaDeclarada; cor: string }[] = [
  { valor: "SIM", cor: "bg-[#1F7A5C] text-white border-[#1F7A5C]" },
  { valor: "NAO", cor: "bg-[#A15437] text-white border-[#A15437]" },
  { valor: "ND", cor: "bg-grafite text-white border-grafite" },
]

const tamanhoLegivel = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

export default function AutoinspecaoPublica({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const api = `/api/autoinspecao/publico/${token}`
  const [dados, setDados] = useState<Dados | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(0)
  const [falhaAoSalvar, setFalhaAoSalvar] = useState<string | null>(null)
  const [enviandoArquivo, setEnviandoArquivo] = useState<string | null>(null)
  const [confirmarEnvio, setConfirmarEnvio] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    fetch(api)
      .then(async (r) => {
        const j = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(j.message || "Não foi possível abrir este link.")
        setDados(j)
      })
      .catch((e) => setErro(e.message))
  }, [api])

  const somenteLeitura = dados?.status === "enviado"

  const itensResponder = useMemo(() => (dados?.roteiro.secoes ?? []).flatMap((s) => s.itens.filter((i) => !i.isHeader)), [dados])
  const respondidos = itensResponder.filter((i) => dados?.respostas[i.id]?.valor).length
  const total = itensResponder.length

  const gravar = useCallback(async (itemId: string, campos: { valor?: RespostaDeclarada | null; obs?: string }) => {
    setSalvando((n) => n + 1)
    setFalhaAoSalvar(null)
    try {
      const r = await fetch(api, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId, ...campos }) })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Não foi possível salvar.")
    } catch (e: any) {
      setFalhaAoSalvar(e.message)
    } finally {
      setSalvando((n) => n - 1)
    }
  }, [api])

  const marcar = (itemId: string, valor: RespostaDeclarada) => {
    if (!dados || somenteLeitura) return
    const atual = dados.respostas[itemId]?.valor
    const novo = atual === valor ? null : valor // tocar de novo desmarca
    setDados({ ...dados, respostas: { ...dados.respostas, [itemId]: { ...dados.respostas[itemId], valor: novo ?? undefined } } })
    gravar(itemId, { valor: novo })
  }

  const mudarObs = (itemId: string, obs: string) => {
    if (!dados) return
    setDados({ ...dados, respostas: { ...dados.respostas, [itemId]: { ...dados.respostas[itemId], obs } } })
  }

  const anexar = async (itemId: string, arquivos: FileList | null) => {
    if (!arquivos?.length || !dados) return
    setEnviandoArquivo(itemId)
    setFalhaAoSalvar(null)
    try {
      for (const arquivo of Array.from(arquivos)) {
        if (arquivo.size > ANEXO_TAMANHO_MAX) throw new Error(`"${arquivo.name}" tem mais de 10 MB.`)
        const fd = new FormData()
        fd.append("itemId", itemId)
        fd.append("arquivo", arquivo)
        const r = await fetch(`${api}/anexo`, { method: "POST", body: fd })
        const j = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(j.message || `Não foi possível enviar "${arquivo.name}".`)
        setDados((d) => d && { ...d, anexos: { ...d.anexos, [itemId]: [...(d.anexos[itemId] || []), j.anexo] } })
      }
    } catch (e: any) {
      setFalhaAoSalvar(e.message)
    } finally {
      setEnviandoArquivo(null)
    }
  }

  const removerAnexo = async (itemId: string, anexoId: string) => {
    setDados((d) => d && { ...d, anexos: { ...d.anexos, [itemId]: (d.anexos[itemId] || []).filter((a) => a.id !== anexoId) } })
    const r = await fetch(`${api}/anexo?itemId=${encodeURIComponent(itemId)}&anexoId=${encodeURIComponent(anexoId)}`, { method: "DELETE" })
    if (!r.ok) setFalhaAoSalvar("Não foi possível remover o arquivo. Recarregue a página.")
  }

  const enviar = async () => {
    setEnviando(true)
    try {
      const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ acao: "enviar" }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.message || "Não foi possível enviar.")
      setDados((d) => d && { ...d, status: "enviado", enviadoEm: j.enviadoEm })
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (e: any) {
      setFalhaAoSalvar(e.message)
    } finally {
      setEnviando(false)
      setConfirmarEnvio(false)
    }
  }

  if (erro) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-xl border border-cartao-borda bg-white p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-[#A15437]" strokeWidth={1.5} />
        <p className="mt-3 font-semibold text-tinta">{erro}</p>
        <p className="mt-1 text-sm text-grafite">Se precisar, fale com a Vigilância Sanitária do seu município.</p>
      </div>
    )
  }
  if (!dados) {
    return <div className="flex flex-1 items-center justify-center py-24"><Loader2 className="h-6 w-6 animate-spin text-petroleo" /></div>
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-32">
      <header className="rounded-xl border border-cartao-borda bg-white p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <MarcaSistema size={36} />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-grafite">
            Vigilância Sanitária{dados.municipioNome ? ` · ${dados.municipioNome}` : ""}
          </p>
        </div>
        <h1 className="mt-4 font-serif text-2xl leading-tight text-tinta sm:text-3xl">Autoinspeção</h1>
        <p className="mt-1 text-[15px] font-semibold text-tinta">{dados.estabelecimento.nome || "Estabelecimento"}</p>
        {dados.estabelecimento.cnpj && <p className="text-sm tabular-nums text-grafite">CNPJ {dados.estabelecimento.cnpj}</p>}
        <p className="mt-1 text-xs text-pedra">{dados.roteiro.titulo} · {dados.roteiro.lei}</p>

        {somenteLeitura ? (
          <div className="mt-5 flex items-start gap-3 rounded-lg bg-faixa p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1F7A5C]" />
            <div className="text-sm text-tinta">
              <p className="font-semibold">Respostas enviadas{dados.enviadoEm ? ` em ${format(new Date(dados.enviadoEm), "dd/MM/yyyy 'às' HH:mm")}` : ""}.</p>
              <p className="mt-0.5 text-grafite">A fiscalização vai conferir na vistoria. Para mudar algo, peça ao fiscal que reabra o link.</p>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-2 rounded-lg bg-faixa p-4 text-sm leading-relaxed text-tinta">
            <p>Para cada item, diga se o serviço <strong>cumpre</strong>, <strong>não cumpre</strong> ou se <strong>não se aplica</strong>, e anexe o comprovante (PDF ou foto, até 10 MB): POP, registro, laudo, contrato, certificado.</p>
            <p className="text-grafite">
              Tudo é salvo na hora. Você pode parar e voltar por este mesmo link até {format(new Date(dados.expiraEm), "d 'de' MMMM", { locale: ptBR })}.
              As respostas são uma declaração do estabelecimento e serão conferidas{dados.fiscalNome ? ` por ${dados.fiscalNome}` : " pela fiscalização"} na vistoria.
            </p>
          </div>
        )}
      </header>

      {dados.roteiro.secoes.map((secao) => {
        const itens = secao.itens.filter((i) => !i.isHeader)
        const feitos = itens.filter((i) => dados.respostas[i.id]?.valor).length
        return (
          <details key={secao.id} className="group rounded-xl border border-cartao-borda bg-white">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 sm:px-5 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1 text-[15px] font-semibold leading-snug text-tinta">{secao.titulo}</span>
              <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums", feitos === itens.length ? "bg-[#1F7A5C] text-white" : "bg-faixa text-grafite")}>
                {feitos}/{itens.length}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-grafite transition-transform group-open:rotate-180" />
            </summary>
            <div className="space-y-3 border-t border-cartao-borda bg-faixa/60 p-3 sm:p-4">
              {secao.itens.map((item) => {
                if (item.isHeader) return <p key={item.id} className="px-1 pt-2 text-xs font-semibold uppercase tracking-wide text-grafite">{item.text}</p>
                const { requisito, baseLegal } = partirBaseLegal(item.text)
                const resp = dados.respostas[item.id] || {}
                const anexos = dados.anexos[item.id] || []
                return (
                  <article key={item.id} className="rounded-lg border border-cartao-borda bg-white p-4">
                    <p className="text-[11px] font-semibold text-pedra">Item {item.id}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-tinta">{requisito}</p>
                    {baseLegal && <p className="mt-1 text-[11px] text-pedra">{baseLegal}</p>}
                    {item.aplicaSe && <p className="mt-1 text-[12px] text-grafite"><span className="font-semibold">Aplica-se a:</span> {item.aplicaSe}</p>}
                    {item.orientacao && (
                      <details className="mt-2 text-[13px] text-grafite">
                        <summary className="inline-flex cursor-pointer list-none items-center gap-1 font-semibold text-petroleo [&::-webkit-details-marker]:hidden"><Info className="h-3.5 w-3.5" /> O que se espera</summary>
                        <p className="mt-1 leading-snug">{item.orientacao}</p>
                      </details>
                    )}

                    <div className="mt-3 grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={`Resposta do item ${item.id}`}>
                      {OPCOES.map((o) => (
                        <button
                          key={o.valor}
                          type="button"
                          role="radio"
                          aria-checked={resp.valor === o.valor}
                          disabled={somenteLeitura}
                          onClick={() => marcar(item.id, o.valor)}
                          className={cn(
                            "flex h-11 items-center justify-center gap-1.5 rounded-md border px-2 text-[13px] font-semibold transition-colors disabled:cursor-default",
                            resp.valor === o.valor ? o.cor : "border-cartao-borda bg-white text-grafite hover:border-petroleo",
                          )}
                        >
                          {resp.valor === o.valor && <Check className="h-4 w-4" />}
                          {ROTULO_DECLARADO[o.valor]}
                        </button>
                      ))}
                    </div>

                    {(!somenteLeitura || resp.obs) && (
                      <Textarea
                        value={resp.obs || ""}
                        readOnly={somenteLeitura}
                        maxLength={OBS_TAMANHO_MAX}
                        onChange={(e) => mudarObs(item.id, e.target.value)}
                        onBlur={(e) => !somenteLeitura && gravar(item.id, { obs: e.target.value })}
                        placeholder="Observação (opcional): ex. nome do documento, data da última revisão"
                        className="mt-3 min-h-[44px] text-sm"
                        rows={1}
                      />
                    )}

                    <div className="mt-3 space-y-1.5">
                      {anexos.map((a) => (
                        <div key={a.id} className="flex items-center gap-2 rounded-md border border-cartao-borda px-2.5 py-1.5 text-sm">
                          {a.tipo === "application/pdf" ? <FileText className="h-4 w-4 shrink-0 text-petroleo" /> : <ImageIcon className="h-4 w-4 shrink-0 text-petroleo" />}
                          <a href={a.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-tinta underline-offset-2 hover:underline">{a.nome}</a>
                          <span className="shrink-0 text-xs text-pedra">{tamanhoLegivel(a.tamanho)}</span>
                          {!somenteLeitura && (
                            <button type="button" onClick={() => removerAnexo(item.id, a.id)} aria-label={`Remover ${a.nome}`} className="rounded p-1 text-pedra hover:bg-faixa hover:text-[#A15437]">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      {!somenteLeitura && (
                        <label className={cn("inline-flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-[13px] font-semibold text-petroleo hover:bg-faixa", enviandoArquivo === item.id && "pointer-events-none opacity-60")}>
                          {enviandoArquivo === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
                          {enviandoArquivo === item.id ? "Enviando…" : "Anexar comprovante"}
                          <input type="file" multiple accept="application/pdf,image/*" className="sr-only" onChange={(e) => { anexar(item.id, e.target.files); e.target.value = "" }} />
                        </label>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </details>
        )
      })}

      {/* Barra fixa: progresso, estado do salvamento e envio. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cartao-borda bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold tabular-nums text-tinta">{respondidos} de {total} respondidos</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-faixa">
              <div className="h-full rounded-full bg-petroleo transition-[width]" style={{ width: `${total ? (respondidos / total) * 100 : 0}%` }} />
            </div>
            <p className={cn("mt-1 truncate text-xs", falhaAoSalvar ? "font-semibold text-[#A15437]" : "text-pedra")}>
              {falhaAoSalvar || (salvando > 0 ? "Salvando…" : somenteLeitura ? "Enviado à Vigilância" : "Tudo salvo")}
            </p>
          </div>
          {!somenteLeitura && (
            <Button onClick={() => setConfirmarEnvio(true)} disabled={respondidos === 0 || salvando > 0 || !!enviandoArquivo} className="h-11 shrink-0 gap-2 bg-petroleo px-4 hover:bg-petroleo-escuro">
              <Send className="h-4 w-4" /> Enviar
            </Button>
          )}
        </div>
      </div>

      <AlertDialog open={confirmarEnvio} onOpenChange={setConfirmarEnvio}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Enviar à Vigilância Sanitária?</AlertDialogTitle>
            <AlertDialogDescription>
              {respondidos < total
                ? `Faltam ${total - respondidos} itens sem resposta. Você pode enviar assim mesmo; eles serão verificados na vistoria.`
                : "Todos os itens foram respondidos."}{" "}
              Depois de enviar, as respostas ficam travadas, e só o fiscal pode reabrir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continuar respondendo</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); enviar() }} disabled={enviando} className="bg-petroleo hover:bg-petroleo-escuro">
              {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar respostas"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
