"use client"

import { Download, Loader2, Paperclip, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { FolhaPas } from "@/components/pas/folha-pas"
import { sanitizeHtml } from "@/lib/sanitize-html"
import type { PasPeca } from "@/lib/types"
import type { MunicipalityConfig } from "@/hooks/use-app-config"

/**
 * VER UMA PEÇA SEM BAIXAR O PROCESSO INTEIRO.
 *
 * A lista mostrava o conteúdo cru dentro de um acordeão: texto sem timbre, sem
 * o cabeçalho do processo, sem assinatura — nada parecido com o documento que
 * de fato foi lavrado. Para conferir como a peça ficou, só gerando o PDF.
 *
 * Aqui ela aparece como é: timbre, identificação do processo, corpo, data e
 * assinatura. É a mesma composição do PDF e da tela de revisão, e o objetivo é
 * esse — quem confere precisa ver o documento, não o texto dele.
 *
 * Aqui é só leitura; "Corrigir" abre a correção (ver PasCorrigirPecaDialog).
 */
export function PasPecaVisualizarDialog({
  peca,
  onFechar,
  onBaixar,
  onCorrigir,
  baixando,
  config,
  numeroProcesso,
  autuado,
  cnpj,
  nomeMunicipioExibicao,
}: {
  peca: PasPeca | null;
  onFechar: () => void;
  onBaixar: (peca: PasPeca) => void;
  /** Ausente quando a pessoa não pode corrigir esta peça. */
  onCorrigir?: () => void;
  baixando: boolean;
  config: MunicipalityConfig;
  numeroProcesso: string;
  autuado: string;
  cnpj?: string;
  nomeMunicipioExibicao: string;
}) {
  if (!peca) return null;

  return (
    <Dialog open={!!peca} onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent className="sm:max-w-[900px] w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">
            {peca.numero}. {peca.titulo}
          </DialogTitle>
        </DialogHeader>

        <FolhaPas
          identificacao={{ numeroProcesso, autuado, cnpj, nomeMunicipioExibicao, logoUrl: config.logoUrl, headerRichText: config.headerRichText, secretaria: config.secretaria, departamento: config.departamento }}
          titulo={`${peca.numero}. ${peca.titulo}`}
          data={new Date(peca.criadoEm)}
          nome={peca.autoridadeNome || peca.criadoPorNome}
          cargo={peca.autoridadeCargo}
          assinaturaUrl={peca.assinaturaUrl}
          deps={[peca.id]}
        >
          <div
            style={{ fontSize: '11pt', lineHeight: 1.5, textAlign: 'justify', color: '#18181b' }}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(peca.conteudoHtml) }}
          />
        </FolhaPas>

        {[...(peca.anexoUrl ? [{ url: peca.anexoUrl, nome: 'Documento anexado a esta peça' }] : []), ...(peca.anexosAdicionais || [])].map((a, i) => (
          <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-md border border-cartao-borda bg-white px-3 py-2.5 text-sm text-petroleo hover:border-petroleo">
            <Paperclip aria-hidden className="h-4 w-4 shrink-0" /> {a.nome}
          </a>
        ))}

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={onFechar} className="rounded-xl font-semibold text-xs">
            Fechar
          </Button>
          {onCorrigir && (
            <Button type="button" variant="outline" onClick={onCorrigir} className="gap-2 rounded-xl text-xs font-semibold"><Pencil className="h-4 w-4" /> Corrigir</Button>
          )}
          <Button type="button" onClick={() => onBaixar(peca)} disabled={baixando} className="rounded-xl font-semibold text-xs gap-2">
            {baixando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Baixar esta peça
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
