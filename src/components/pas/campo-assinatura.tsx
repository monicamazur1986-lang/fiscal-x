"use client"

import { useState } from "react"
import { PenTool } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { SignaturePad } from "@/components/signature-pad"
import { useAuth } from "@/hooks/use-auth"

/** Assinar na tela (com a assinatura salva ou desenhando) ou no papel. */
export function CampoAssinatura({ titulo, assinaturaUrl, noPapel, onMudar }: {
  titulo: string;
  assinaturaUrl?: string;
  noPapel: boolean;
  onMudar: (v: { assinaturaUrl?: string; noPapel: boolean }) => void;
}) {
  const { profile } = useAuth();
  const [aberto, setAberto] = useState(false);
  const salva = profile?.assinaturaSalva;
  const assinada = !!assinaturaUrl && !noPapel;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {assinada && <span className="text-sm font-medium text-[#1F7A5C]">Assinado digitalmente</span>}
        {salva && !assinada && (
          <Button type="button" disabled={noPapel} onClick={() => onMudar({ assinaturaUrl: salva, noPapel: false })} className="gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
            <PenTool className="h-4 w-4" /> Assinar eletronicamente
          </Button>
        )}
        <Button type="button" variant={salva || assinada ? "ghost" : "outline"} disabled={noPapel} onClick={() => setAberto(true)} className="gap-2 rounded-md">
          {!salva && !assinada && <PenTool className="h-4 w-4" />}
          {assinada ? 'Assinar de novo' : salva ? 'Desenhar outra assinatura' : 'Assinar aqui'}
        </Button>
        <SignaturePad title={`Assinar — ${titulo}`} isOpen={aberto} onOpenChange={setAberto} onSave={(url) => onMudar({ assinaturaUrl: url, noPapel: false })} />
      </div>
      <label className="flex cursor-pointer items-start gap-2 text-sm text-grafite">
        <Checkbox checked={noPapel} onCheckedChange={(v) => onMudar({ assinaturaUrl: v ? undefined : assinaturaUrl, noPapel: !!v })} className="mt-0.5" />
        Assinado no papel, fora do sistema
      </label>
    </div>
  );
}
