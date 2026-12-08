"use client"

import { useRef, useState } from "react"
import { Check, ImagePlus, Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { auth } from "@/lib/firebase"
import { compressImage } from "@/lib/compress-image"
import { FUNDOS, urlPaisagem, type FundoDashboard, type OpcaoFundo } from "@/lib/fundos-dashboard"

const GRUPOS: { tipo: OpcaoFundo["tipo"]; titulo: string; nota?: string }[] = [
  { tipo: "cor", titulo: "Cores" },
  { tipo: "textura", titulo: "Texturas" },
  { tipo: "animado", titulo: "Animados", nota: "Movimento suave; para quem pediu ao aparelho menos movimento, fica parado." },
  { tipo: "paisagem", titulo: "Paisagens", nota: "Fotos do Unsplash via Lorem Picsum, de uso livre." },
]

async function enviarImagem(arquivo: File, nome: string): Promise<string> {
  const usuario = auth.currentUser
  if (!usuario) throw new Error("Sessão expirada. Faça login novamente.")
  const token = await usuario.getIdToken().catch(() => null) || await usuario.getIdToken(true)
  // Fundo de tela: 1920px de lado maior basta e cabe folgado no limite de 5 MB.
  const comprimida = await compressImage(arquivo, 1920, 0.82)
  const dados = new FormData()
  dados.append("file", new File([comprimida], nome, { type: "image/jpeg" }))
  const resp = await fetch("/api/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: dados })
  const json = await resp.json().catch(() => ({}))
  if (!resp.ok || !json.url) throw new Error(json.message || "Não foi possível enviar a imagem.")
  return json.url as string
}

export function PersonalizarInicioDialog({
  aberto,
  onAbertoChange,
  fundo,
  onEscolher,
  titulo = "Personalizar início",
  descricao = "Escolha o fundo da sua tela inicial. Vale em todos os aparelhos em que você entrar.",
  nomeArquivo = "fundo-inicio.jpg",
}: {
  aberto: boolean
  onAbertoChange: (v: boolean) => void
  fundo: FundoDashboard
  onEscolher: (f: FundoDashboard) => Promise<boolean>
  titulo?: string
  descricao?: string
  nomeArquivo?: string
}) {
  const { toast } = useToast()
  const [enviando, setEnviando] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const escolher = async (novo: FundoDashboard) => {
    const naNuvem = await onEscolher(novo)
    if (!naNuvem) {
      toast({ title: "Fundo aplicado neste aparelho", description: "Não deu para salvar no seu perfil agora; nos outros aparelhos continua o anterior." })
    }
  }

  const aoEscolherArquivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0]
    e.target.value = ""
    if (!arquivo) return
    setEnviando(true)
    try {
      const url = await enviarImagem(arquivo, nomeArquivo)
      await escolher({ tipo: "foto", id: "foto", url })
      toast({ title: "Foto aplicada" })
    } catch (err) {
      toast({ variant: "destructive", title: "Não foi possível usar esta foto", description: (err as Error).message })
    } finally {
      setEnviando(false)
    }
  }

  const ativo = (o: OpcaoFundo) => fundo.tipo !== "foto" && fundo.id === o.id

  return (
    <Dialog open={aberto} onOpenChange={onAbertoChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{descricao}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <section className="space-y-2">
            <h3 className="text-[13px] font-medium text-grafite">Sua foto</h3>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={enviando}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-dashed border-[#CFC7B3] bg-papel-claro px-4 text-sm font-medium text-tinta transition-colors hover:border-petroleo hover:text-petroleo disabled:opacity-60"
              >
                {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                {enviando ? "Enviando…" : "Escolher foto do aparelho"}
              </button>
              {fundo.tipo === "foto" && fundo.url && (
                <span className="relative h-10 w-16 overflow-hidden rounded-md ring-2 ring-petroleo ring-offset-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fundo.url} alt="Sua foto de fundo atual" className="h-full w-full object-cover" />
                </span>
              )}
            </div>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={aoEscolherArquivo} />
          </section>

          {GRUPOS.map((g) => (
            <section key={g.tipo} className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[13px] font-medium text-grafite">{g.titulo}</h3>
                {g.nota && <p className="text-[11px] text-pedra text-right">{g.nota}</p>}
              </div>
              <div className={cn("grid gap-2", g.tipo === "cor" ? "grid-cols-4 sm:grid-cols-8" : "grid-cols-3 sm:grid-cols-4")}>
                {FUNDOS.filter((o) => o.tipo === g.tipo).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => escolher({ tipo: o.tipo, id: o.id })}
                    aria-pressed={ativo(o)}
                    title={o.nome}
                    className="group flex flex-col items-center gap-1 text-center"
                  >
                    <span
                      className={cn(
                        "relative block w-full overflow-hidden rounded-lg border border-black/10 transition-shadow",
                        g.tipo === "cor" ? "aspect-square" : "aspect-[16/10]",
                        ativo(o) ? "ring-2 ring-petroleo ring-offset-2" : "group-hover:ring-2 group-hover:ring-linha group-hover:ring-offset-1"
                      )}
                      style={o.picsum ? { backgroundImage: `url("${urlPaisagem(o.picsum, 320, 200)}")`, backgroundSize: "cover", backgroundPosition: "center" } : { background: o.css }}
                    >
                      {o.tipo === "animado" && <span className="absolute bottom-1 right-1 rounded bg-black/35 px-1 text-[9px] leading-4 text-white">animado</span>}
                      {ativo(o) && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/15">
                          <Check className="h-4 w-4 text-white drop-shadow" strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] text-grafite">{o.nome}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
