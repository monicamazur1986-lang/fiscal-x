"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FolhaPas, type IdentificacaoFolha } from "@/components/pas/folha-pas"
import { sanitizeHtml } from "@/lib/sanitize-html"
import type { PasPeca, PasVersaoPeca } from "@/lib/types"

/** Como a peça era antes de cada correção. Só leitura. */
export function PasVersoesDialog({ peca, buscar, identificacao, onFechar }: {
  peca: PasPeca | null;
  buscar: (pecaId: string) => Promise<PasVersaoPeca[]>;
  identificacao: IdentificacaoFolha;
  onFechar: () => void;
}) {
  const [versoes, setVersoes] = useState<PasVersaoPeca[] | null>(null);
  const [aberta, setAberta] = useState<PasVersaoPeca | null>(null);
  const [falhou, setFalhou] = useState(false);
  const id = peca?.id;

  useEffect(() => {
    if (!id) return;
    let vivo = true;
    setVersoes(null);
    setAberta(null);
    setFalhou(false);
    buscar(id).then((v) => { if (vivo) setVersoes(v); }).catch((e) => {
      console.error('Erro ao buscar versões da peça:', e);
      if (vivo) { setVersoes([]); setFalhou(true); }
    });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!peca) return null;
  const quando = (iso: string) => format(new Date(iso), "dd/MM/yyyy 'às' HH:mm");

  return (
    <Dialog open onOpenChange={(v) => !v && onFechar()}>
      <DialogContent className="max-h-[92vh] w-[95vw] overflow-y-auto sm:max-w-[900px]">
        <DialogHeader>
          <DialogTitle className="font-serif">Versões anteriores da peça nº {peca.numero}</DialogTitle>
          <DialogDescription>
            {aberta ? `Como estava até ${quando(aberta.salvaEm)}.` : 'Cada linha é como a peça estava antes de uma correção.'}
          </DialogDescription>
        </DialogHeader>
        {versoes === null ? (
          <div className="flex justify-center py-12 text-pedra"><Loader2 className="h-5 w-5 animate-spin" /></div>
        ) : aberta ? (
          <div className="space-y-3">
            <Button type="button" variant="outline" size="sm" onClick={() => setAberta(null)} className="gap-1.5 rounded-md"><ChevronLeft className="h-4 w-4" /> Todas as versões</Button>
            <FolhaPas
              identificacao={identificacao}
              titulo={aberta.peca.titulo}
              data={new Date(aberta.peca.criadoEm)}
              nome={aberta.peca.autoridadeNome || aberta.peca.criadoPorNome}
              cargo={aberta.peca.autoridadeCargo}
              assinaturaUrl={aberta.peca.assinaturaUrl}
              deps={[aberta.id]}
            >
              <div style={{ fontSize: '11pt', lineHeight: 1.5, textAlign: 'justify' }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(aberta.peca.conteudoHtml) }} />
            </FolhaPas>
            {aberta.peca.anexoUrl && <a href={aberta.peca.anexoUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-petroleo underline underline-offset-2">Abrir o documento anexado nesta versão</a>}
          </div>
        ) : versoes.length === 0 ? (
          <p className="py-10 text-center text-sm text-grafite">{falhou ? 'Não foi possível carregar o histórico agora.' : 'Esta peça nunca foi corrigida.'}</p>
        ) : (
          <ul className="divide-y divide-cartao-borda rounded-md border border-cartao-borda bg-white">
            {versoes.map((v) => (
              <li key={v.id}>
                <button type="button" onClick={() => setAberta(v)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-faixa">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-tinta">Corrigida em {quando(v.salvaEm)}</span>
                    <span className="block text-sm text-grafite">por {v.salvaPorNome}{v.motivo ? ` — ${v.motivo}` : ''}</span>
                  </span>
                  <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-pedra" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
