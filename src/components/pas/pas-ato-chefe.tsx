"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { format } from "date-fns"
import { FileDown, Loader2, Paperclip, PenLine, Printer, Send, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RichTextEditor } from "@/components/rich-text-editor"
import { CampoAssinatura } from "@/components/pas/campo-assinatura"
import { FolhaPas, type IdentificacaoFolha } from "@/components/pas/folha-pas"

/**
 * ATO DO CHEFE SEM O CHEFE NO SISTEMA.
 *
 * A decisão e a assinatura são dele; o resto, o fiscal faz: prepara o
 * documento, colhe a assinatura no papel e junta o arquivo assinado. Assim o
 * processo anda mesmo quando o chefe não entra no sistema.
 */
export type Chefe = { nome: string; cargo: string };

/** Os botões de um passo do chefe. */
export function AcoesDoChefe({ assinar, esperando, travado, onPreparar, onAnexar, onCobrar }: {
  /** Presente quando quem está logado pode assinar o ato aqui mesmo. */
  assinar?: ReactNode;
  /** O documento já foi preparado e falta voltar assinado. */
  esperando: boolean;
  /** Ainda falta algo antes deste ato. */
  travado?: boolean;
  onPreparar: () => void;
  onAnexar: () => void;
  onCobrar: () => void;
}) {
  const principal = "min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro";
  const contorno = "min-h-11 gap-2 rounded-md border-petroleo text-petroleo";
  const preparar = (
    <Button key="p" type="button" disabled={travado} variant={assinar || esperando ? "outline" : "default"} onClick={onPreparar} className={assinar || esperando ? contorno : principal}>
      {esperando ? <><Printer className="h-4 w-4" /> Alterar ou imprimir</> : <><PenLine className="h-4 w-4" /> Preparar para o chefe</>}
    </Button>
  );
  const anexar = (
    <Button key="a" type="button" disabled={travado} variant={esperando ? "default" : "outline"} onClick={onAnexar} className={esperando ? principal : contorno}>
      <Paperclip className="h-4 w-4" /> Anexar assinado
    </Button>
  );
  return (
    <div className="space-y-3">
      {assinar}
      {assinar && <p className="text-sm text-grafite">Ou, se a assinatura for no papel:</p>}
      <div className="grid gap-2 sm:grid-cols-2">{esperando ? [anexar, preparar] : [preparar, anexar]}</div>
      {!travado && (
        <Button type="button" variant="ghost" onClick={onCobrar} className="min-h-11 gap-2 rounded-md px-2 text-petroleo"><Send className="h-4 w-4" /> Fazer memorando de cobrança</Button>
      )}
    </div>
  );
}

const CamposDoChefe = ({ chefe, onMudar }: { chefe: Chefe; onMudar: (c: Chefe) => void }) => (
  <div className="grid gap-3 sm:grid-cols-2">
    <div className="space-y-1.5">
      <Label htmlFor="chefe-nome">Quem assina</Label>
      <Input id="chefe-nome" value={chefe.nome} onChange={(e) => onMudar({ ...chefe, nome: e.target.value })} placeholder="Nome completo do chefe" className="h-11 rounded-md" />
    </div>
    <div className="space-y-1.5">
      <Label htmlFor="chefe-cargo">Cargo</Label>
      <Input id="chefe-cargo" value={chefe.cargo} onChange={(e) => onMudar({ ...chefe, cargo: e.target.value })} className="h-11 rounded-md" />
    </div>
  </div>
);

/** O documento pronto, em nome do chefe, para imprimir e levar. */
export function PasPrepararDialog({ ato, chefe: inicial, identificacao, onSalvar, onFechar }: {
  ato: { titulo: string; conteudoHtml: string } | null;
  chefe: Chefe;
  identificacao: IdentificacaoFolha;
  /** Guarda o documento e baixa o PDF. Devolve false quando não deu certo. */
  onSalvar: (conteudoHtml: string, chefe: Chefe) => Promise<boolean>;
  onFechar: () => void;
}) {
  const [texto, setTexto] = useState("");
  const [chefe, setChefe] = useState(inicial);
  const [salvando, setSalvando] = useState(false);
  useEffect(() => {
    if (ato) { setTexto(ato.conteudoHtml); setChefe(inicial); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ato]);
  if (!ato) return null;

  const salvar = async () => {
    setSalvando(true);
    if (await onSalvar(texto, { nome: chefe.nome.trim(), cargo: chefe.cargo.trim() })) onFechar();
    setSalvando(false);
  };

  return (
    <Dialog open onOpenChange={(v) => { if (!v && !salvando) onFechar(); }}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} className="max-h-[92dvh] w-[95vw] overflow-y-auto sm:max-w-[900px]">
        <div className="pr-8">
          <DialogTitle className="font-serif">Preparar: {ato.titulo}</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-grafite">Confira o texto, baixe o PDF e leve para o chefe assinar e datar. Depois, volte aqui e toque em &quot;Anexar assinado&quot;.</DialogDescription>
        </div>
        <CamposDoChefe chefe={chefe} onMudar={setChefe} />
        <FolhaPas identificacao={identificacao} titulo={ato.titulo} nome={chefe.nome} cargo={chefe.cargo}>
          <RichTextEditor value={texto} onChange={setTexto} fontSize="11pt" minHeight="6em" />
        </FolhaPas>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={salvando} onClick={onFechar} className="min-h-11 rounded-md">Cancelar</Button>
          <Button type="button" disabled={salvando || !chefe.nome.trim()} onClick={salvar} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
            {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Salvar e baixar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export type AtoAssinado = { arquivo: File; chefe: Chefe; dataAto: string; ciencia?: string; assinaturaUrl?: string };

/** O papel que voltou assinado entra nos autos, com o termo de juntada de
 *  quem o recebeu. */
export function PasAnexarAssinadoDialog({ titulo, pedeCiencia, chefe: inicial, onJuntar, onFechar }: {
  titulo: string | null;
  /** Só no TIP: o prazo de recurso conta de quando o autuado o recebeu. */
  pedeCiencia?: boolean;
  chefe: Chefe;
  onJuntar: (a: AtoAssinado) => Promise<boolean>;
  onFechar: () => void;
}) {
  const hoje = format(new Date(), "yyyy-MM-dd");
  const arquivoRef = useRef<HTMLInputElement>(null);
  const [arquivo, setArquivo] = useState<File>();
  const [chefe, setChefe] = useState(inicial);
  const [data, setData] = useState("");
  const [ciencia, setCiencia] = useState("");
  const [assinatura, setAssinatura] = useState<{ assinaturaUrl?: string; noPapel: boolean }>({ noPapel: false });
  const [salvando, setSalvando] = useState(false);
  useEffect(() => {
    if (titulo) { setArquivo(undefined); setChefe(inicial); setData(""); setCiencia(""); setAssinatura({ noPapel: false }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titulo]);
  if (!titulo) return null;

  // Meio-dia local: meia-noite UTC cairia no dia anterior no horário do Brasil.
  const iso = (d: string) => new Date(`${d}T12:00:00`).toISOString();
  const falta = !arquivo ? 'o arquivo assinado'
    : !chefe.nome.trim() ? 'o nome de quem assinou'
    : !data || data > hoje ? 'a data da assinatura'
    : pedeCiencia && (!ciencia || ciencia > hoje) ? 'a data em que o autuado recebeu'
    : !assinatura.assinaturaUrl && !assinatura.noPapel ? 'a sua assinatura no termo de juntada' : '';

  const juntar = async () => {
    if (falta || !arquivo) return;
    setSalvando(true);
    const ok = await onJuntar({ arquivo, chefe: { nome: chefe.nome.trim(), cargo: chefe.cargo.trim() }, dataAto: iso(data), ciencia: ciencia ? iso(ciencia) : undefined, assinaturaUrl: assinatura.assinaturaUrl });
    setSalvando(false);
    if (ok) onFechar();
  };

  return (
    <Dialog open onOpenChange={(v) => { if (!v && !salvando) onFechar(); }}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        <div className="pr-8">
          <DialogTitle className="font-serif">Anexar assinado</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-grafite">{titulo}. Pode ser PDF ou foto do papel.</DialogDescription>
        </div>
        <div className="space-y-4">
          <input ref={arquivoRef} type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setArquivo(f); e.target.value = ''; }} />
          {arquivo ? (
            <div className="flex items-center gap-2 rounded-md border border-petroleo bg-faixa py-1 pl-3 pr-1">
              <Paperclip aria-hidden className="h-4 w-4 shrink-0 text-petroleo" />
              <span className="min-w-0 flex-1 truncate text-sm">{arquivo.name}</span>
              <Button type="button" variant="ghost" size="icon" onClick={() => setArquivo(undefined)} aria-label="Retirar o arquivo" className="h-10 w-10"><X className="h-4 w-4" /></Button>
            </div>
          ) : (
            <Button type="button" variant="outline" onClick={() => arquivoRef.current?.click()} className="min-h-12 w-full gap-2 rounded-md border-petroleo text-petroleo"><Paperclip className="h-4 w-4" /> Escolher o arquivo assinado</Button>
          )}
          <CamposDoChefe chefe={chefe} onMudar={setChefe} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ato-data">Data da assinatura</Label>
              <Input id="ato-data" type="date" max={hoje} value={data} onChange={(e) => setData(e.target.value)} className="h-11 rounded-md" />
            </div>
            {pedeCiencia && (
              <div className="space-y-1.5">
                <Label htmlFor="ato-ciencia">Autuado recebeu em</Label>
                <Input id="ato-ciencia" type="date" max={hoje} value={ciencia} onChange={(e) => setCiencia(e.target.value)} className="h-11 rounded-md" />
              </div>
            )}
          </div>
          <div className="space-y-2 border-t border-cartao-borda pt-4">
            <p className="text-sm text-tinta">Sua assinatura, no termo que registra que você juntou este documento:</p>
            <CampoAssinatura titulo="Termo de Juntada" assinaturaUrl={assinatura.assinaturaUrl} noPapel={assinatura.noPapel} onMudar={setAssinatura} />
          </div>
        </div>
        {falta && <p className="text-sm text-grafite">Falta {falta}.</p>}
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={salvando} onClick={onFechar} className="min-h-11 rounded-md">Cancelar</Button>
          <Button type="button" disabled={!!falta || salvando} onClick={juntar} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
            {salvando && <Loader2 className="h-4 w-4 animate-spin" />} Juntar aos autos
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
