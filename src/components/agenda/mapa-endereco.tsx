"use client"

/**
 * "Ver no mapa" da Programação: mostra o endereço num mapa dentro do app e
 * oferece abrir a rota no Google Maps ou no Waze do celular.
 *
 * Não usa chave de API: o mapa embutido é a página pública de busca do
 * Google Maps (`output=embed`) e os botões são links universais, que no
 * celular abrem direto o aplicativo instalado. Nada é cobrado do projeto.
 */

import { useState } from "react"
import { Check, Copy, ExternalLink, MapPin, Navigation } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

/** O endereço como o Maps deve procurar: junta o município quando ele não
 *  está escrito (endereço digitado à mão costuma vir só com rua e número). */
export function consultaDoMapa(endereco: string, municipio?: string) {
  const e = endereco.trim()
  const m = (municipio || "").trim()
  if (!m) return e
  const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  return sem(e).includes(sem(m)) ? e : `${e}, ${m}`
}

export function MapaEnderecoDialog({
  aberto, onOpenChange, titulo, endereco, municipio,
}: {
  aberto: boolean
  onOpenChange: (o: boolean) => void
  titulo: string
  endereco: string
  municipio?: string
}) {
  const [copiado, setCopiado] = useState(false)
  const q = encodeURIComponent(consultaDoMapa(endereco, municipio))

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(endereco)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    } catch { /* sem permissão de área de transferência: nada a fazer */ }
  }

  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-0 overflow-hidden gap-0">
        <DialogHeader className="px-5 pt-5 pb-3 text-left">
          <DialogTitle className="flex items-center gap-2 pr-6">
            <MapPin className="h-4 w-4 shrink-0 text-petroleo" />
            <span className="truncate">{titulo}</span>
          </DialogTitle>
          <DialogDescription className="text-grafite">{endereco}</DialogDescription>
        </DialogHeader>

        {aberto && (
          <iframe
            title={`Mapa de ${titulo}`}
            src={`https://maps.google.com/maps?q=${q}&z=16&output=embed`}
            className="block h-[52dvh] max-h-[420px] w-full border-y border-linha bg-papel"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}

        <div className="flex flex-wrap items-center gap-2 px-5 py-4">
          <Button asChild className="gap-1.5">
            <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" /> Abrir no Google Maps
            </a>
          </Button>
          <Button asChild variant="outline" className="gap-1.5">
            <a href={`https://waze.com/ul?q=${q}&navigate=yes`} target="_blank" rel="noopener noreferrer">
              <Navigation className="h-4 w-4" /> Ir com o Waze
            </a>
          </Button>
          <Button type="button" variant="ghost" onClick={copiar} className="gap-1.5 text-grafite sm:ml-auto">
            {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiado ? "Copiado" : "Copiar endereço"}
          </Button>
        </div>
        <p className="px-5 pb-4 -mt-2 text-[11px] text-pedra">
          O ponto é localizado pelo Google a partir do endereço; confira antes de sair.
        </p>
      </DialogContent>
    </Dialog>
  )
}
