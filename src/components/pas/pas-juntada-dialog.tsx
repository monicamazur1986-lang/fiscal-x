"use client"

import { useEffect, useRef, useState } from "react"
import { format } from "date-fns"
import { ArrowRight, Camera, ChevronLeft, FileText, Gavel, Loader2, Mail, MailCheck, Microscope, Paperclip, Plus, ShieldCheck, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CartaoIcone, FaixaCartoes, type IconeTraco } from "@/components/ui/cartao-icone"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type TipoJuntada = { chave: string; rotulo: string; descricao: string; icone: IconeTraco; documento: string; origem?: string };

const TIPOS: TipoJuntada[] = [
  { chave: 'defesa', rotulo: 'Defesa do autuado', descricao: 'Defesa ou impugnação ao auto.', icone: ShieldCheck, documento: '' },
  { chave: 'ciencia', rotulo: 'Comprovante de ciência', descricao: 'AR dos Correios, recibo, e-mail.', icone: MailCheck, documento: 'Comprovante de ciência do autuado', origem: 'Quem entregou ou emitiu' },
  { chave: 'prova', rotulo: 'Prova', descricao: 'Fotos, nota fiscal, rótulo.', icone: Camera, documento: 'Registro fotográfico' },
  { chave: 'laudo', rotulo: 'Laudo ou análise', descricao: 'Resultado de laboratório, parecer.', icone: Microscope, documento: 'Laudo de análise', origem: 'Laboratório ou responsável' },
  { chave: 'oficio', rotulo: 'Ofício recebido', descricao: 'De outro órgão ou setor.', icone: Mail, documento: 'Ofício', origem: 'Órgão remetente' },
  { chave: 'judicial', rotulo: 'Decisão judicial', descricao: 'Liminar, sentença, mandado.', icone: Gavel, documento: 'Decisão judicial', origem: 'Juízo' },
  { chave: 'outro', rotulo: 'Outro documento', descricao: 'Qualquer outro papel dos autos.', icone: FileText, documento: '', origem: 'Origem ou remetente' },
];

export type DadosJuntada = { documento: string; origem?: string; numero?: string; recebidoEm: string; arquivos: File[] };

/** Juntada em passos: o que é → dados e arquivo → termo pronto para revisar. */
export function PasJuntadaDialog({ aberto, podeJuntarDefesa, onFechar, onDefesa, onContinuar }: {
  aberto: boolean;
  podeJuntarDefesa: boolean;
  onFechar: () => void;
  /** A defesa tem registro próprio (tempestividade, prazo). */
  onDefesa: () => void;
  /** Envia os arquivos e abre a revisão do termo. Devolve true se deu certo. */
  onContinuar: (dados: DadosJuntada) => Promise<boolean>;
}) {
  const [tipo, setTipo] = useState<TipoJuntada | null>(null);
  const [documento, setDocumento] = useState("");
  const [origem, setOrigem] = useState("");
  const [numero, setNumero] = useState("");
  const [recebidoEm, setRecebidoEm] = useState("");
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [enviando, setEnviando] = useState(false);
  const arquivoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!aberto) return;
    setTipo(null);
    setArquivos([]);
  }, [aberto]);

  const escolher = (t: TipoJuntada) => {
    if (t.chave === 'defesa') { onFechar(); onDefesa(); return; }
    setTipo(t);
    setDocumento(t.documento);
    setOrigem("");
    setNumero("");
    setRecebidoEm(format(new Date(), "yyyy-MM-dd"));
    setArquivos([]);
  };

  const continuar = async () => {
    setEnviando(true);
    try {
      if (await onContinuar({ documento: documento.trim(), origem: origem.trim() || undefined, numero: numero.trim() || undefined, recebidoEm, arquivos })) onFechar();
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={(v) => { if (!v && !enviando) onFechar(); }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif">{tipo ? tipo.rotulo : 'O que você vai juntar aos autos?'}</DialogTitle>
          <DialogDescription>
            {tipo ? 'Confira os dados e anexe o arquivo. O termo de juntada vem pronto na próxima tela, e você pode alterar o texto.' : 'O termo de juntada é montado a partir da sua escolha.'}
          </DialogDescription>
        </DialogHeader>

        {!tipo ? (
          <FaixaCartoes>
            <div className="grid gap-2 sm:grid-cols-2">
              {TIPOS.filter((t) => t.chave !== 'defesa' || podeJuntarDefesa).map((t) => (
                <CartaoIcone key={t.chave} icone={t.icone} titulo={t.rotulo} descricao={t.descricao} onClick={() => escolher(t)} seta className="h-full" />
              ))}
            </div>
          </FaixaCartoes>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="jun-doc" className="text-sm text-grafite">Documento</Label>
                <Input id="jun-doc" value={documento} onChange={(e) => setDocumento(e.target.value)} placeholder="Como ele deve ser chamado nos autos" className="mt-1.5 h-11 rounded-md bg-white" />
              </div>
              {tipo.origem && (
                <div className="sm:col-span-2">
                  <Label htmlFor="jun-origem" className="text-sm text-grafite">{tipo.origem} (opcional)</Label>
                  <Input id="jun-origem" value={origem} onChange={(e) => setOrigem(e.target.value)} className="mt-1.5 h-11 rounded-md bg-white" />
                </div>
              )}
              <div>
                <Label htmlFor="jun-data" className="text-sm text-grafite">Recebido em</Label>
                <Input id="jun-data" type="date" value={recebidoEm} onChange={(e) => setRecebidoEm(e.target.value)} className="mt-1.5 h-11 rounded-md bg-white" />
              </div>
              <div>
                <Label htmlFor="jun-num" className="text-sm text-grafite">Número (opcional)</Label>
                <Input id="jun-num" value={numero} onChange={(e) => setNumero(e.target.value)} className="mt-1.5 h-11 rounded-md bg-white" />
              </div>
            </div>
            <div className="space-y-2">
              <input ref={arquivoRef} type="file" multiple className="hidden" onChange={(e) => { const novos = Array.from(e.target.files || []); setArquivos((a) => [...a, ...novos]); e.target.value = ''; }} />
              {arquivos.map((a, i) => (
                <div key={`${a.name}-${i}`} className="flex items-center gap-2 rounded-md border border-cartao-borda bg-white px-3 py-1.5">
                  <Paperclip aria-hidden className="h-4 w-4 shrink-0 text-petroleo" />
                  <span className="min-w-0 flex-1 truncate text-sm">{a.name}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setArquivos((l) => l.filter((_, j) => j !== i))} aria-label={`Remover ${a.name}`} className="text-rose-600"><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => arquivoRef.current?.click()} className="w-full justify-start gap-2 rounded-md">
                <Plus className="h-4 w-4" /> {arquivos.length ? 'Anexar outro arquivo' : 'Anexar arquivo'}
              </Button>
            </div>
            <DialogFooter className="gap-2 sm:justify-between">
              <Button type="button" variant="outline" onClick={() => setTipo(null)} disabled={enviando} className="gap-1.5 rounded-md"><ChevronLeft className="h-4 w-4" /> Escolher outro</Button>
              <Button type="button" onClick={continuar} disabled={enviando || !documento.trim() || !recebidoEm || arquivos.length === 0} className="gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
                {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />} Ver o termo
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
