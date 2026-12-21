"use client"

import { useMemo, useRef, useState } from "react"
import { ListChecks, PenLine, Sparkles } from "lucide-react"
import type { ModoRedacao } from "@/components/redacao-autos"

import { EscolherEnquadramento } from "@/components/escolher-enquadramento"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { artigosPorId, citarArtigos, listarArtigosDeInfracao } from "@/lib/enquadramento-sanitario"
import type { LegalArticle } from "@/lib/legal-search"

/**
 * FISCAL AI NA AUTUAÇÃO — o único botão de apoio do auto. Três jeitos:
 *
 *  - Manual: o fiscal escreve o relato no próprio auto e marca os incisos no
 *    rol dos códigos sanitários (municipal e estadual).
 *  - Preenchimento guiado: passo a passo (Manual 012/2023 SESA-PR), com
 *    revisão e a opção de o Fiscal AI corrigir o texto (RedacaoAutos).
 *  - Fiscal AI: relato curto; o modelo escreve e aponta incisos só deste
 *    rol, com o texto vindo da base e o fiscal conferindo tudo.
 *
 * A citação dos incisos marcados entra na base legal. Abrindo de novo e
 * mudando a escolha, a citação anterior é trocada, não repetida.
 */
export function RolDeInfracoes({ municipioId, getBaseLegal, setBaseLegal, onEscolha, onRedigir }: {
  municipioId?: string;
  /** Abre a redação no modo escolhido (guiado ou Fiscal AI). */
  onRedigir?: (modo: Exclude<ModoRedacao, 'manual'>) => void;
  /** Incisos confirmados no rol, para a transcrição do texto integral. */
  onEscolha?: (artigos: LegalArticle[]) => void;
  /** Só quando a citação deve ir para um campo de texto; no auto, a lista
   *  de dispositivos (onEscolha) já é a base legal. */
  getBaseLegal?: () => string;
  setBaseLegal?: (html: string) => void;
}) {
  const [escolha, setEscolha] = useState(false);
  const [rolAberto, setRolAberto] = useState(false);
  const [escolhidos, setEscolhidos] = useState<string[]>([]);
  const ultimaCitacao = useRef("");
  const incisos = useMemo(() => listarArtigosDeInfracao({ municipioId }), [municipioId]);

  const usar = (ids: string[]) => {
    setEscolhidos(ids);
    const artigos = artigosPorId(ids, { municipioId });
    onEscolha?.(artigos);
    if (!getBaseLegal || !setBaseLegal) return;
    const nova = citarArtigos(artigos);
    const atual = getBaseLegal() || "";
    const vazia = !atual.replace(/<[^>]*>|&nbsp;/g, "").trim();
    let texto: string;
    if (ultimaCitacao.current && atual.includes(ultimaCitacao.current)) texto = atual.replace(ultimaCitacao.current, nova);
    else texto = vazia ? nova : `${atual}; ${nova}`;
    ultimaCitacao.current = nova;
    setBaseLegal(texto);
  };

  // Sem rol cadastrado e sem redação, não há o que oferecer.
  if (incisos.length === 0 && !onRedigir) return null;
  return (
    <>
      <Dialog open={escolha} onOpenChange={setEscolha}>
        <DialogTrigger asChild>
          <Button type="button" variant="ghost" size="sm" className="no-print h-9 gap-1.5 rounded-lg bg-petroleo px-4 text-sm font-medium text-white transition-colors hover:bg-petroleo-escuro hover:text-white">
            <Sparkles className="h-4 w-4" /> Fiscal AI
          </Button>
        </DialogTrigger>
        <DialogContent className="rounded-xl sm:max-w-md">
          <DialogTitle className="font-serif text-xl text-tinta">Fiscal AI</DialogTitle>
          <DialogDescription className="text-sm text-grafite">Como você quer montar a autuação?</DialogDescription>
          <div className="mt-2 grid gap-3">
            {incisos.length > 0 && (
            <button
              type="button"
              onClick={() => { setEscolha(false); setRolAberto(true); }}
              className="flex items-start gap-3 rounded-lg border border-cartao-borda bg-white p-4 text-left transition-colors hover:border-petroleo hover:bg-papel"
            >
              <ListChecks className="mt-0.5 h-6 w-6 shrink-0 text-petroleo" />
              <span>
                <span className="block font-semibold text-tinta">Manual</span>
                <span className="block text-sm text-grafite">Você escreve o relato no auto e marca os incisos no rol do código municipal e do estadual.</span>
              </span>
            </button>
            )}
            {onRedigir && (
              <button
                type="button"
                onClick={() => { setEscolha(false); onRedigir('guiado'); }}
                className="flex items-start gap-3 rounded-lg border border-cartao-borda bg-white p-4 text-left transition-colors hover:border-petroleo hover:bg-papel"
              >
                <PenLine className="mt-0.5 h-6 w-6 shrink-0 text-dourado" />
                <span>
                  <span className="block font-semibold text-tinta">Preenchimento guiado</span>
                  <span className="block text-sm text-grafite">Responda etapa por etapa; o texto sai pronto e, no fim, o Fiscal AI pode corrigir e ajustar.</span>
                </span>
              </button>
            )}
            {onRedigir && (
              <button
                type="button"
                onClick={() => { setEscolha(false); onRedigir('ia'); }}
                className="flex items-start gap-3 rounded-lg border border-cartao-borda bg-white p-4 text-left transition-colors hover:border-petroleo hover:bg-papel"
              >
                <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-dourado" />
                <span>
                  <span className="block font-semibold text-tinta">Fiscal AI</span>
                  <span className="block text-sm text-grafite">Conte em poucas palavras; ele escreve o relato e aponta os incisos. Você lê, corrige e decide.</span>
                </span>
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>
      <EscolherEnquadramento aberto={rolAberto} onOpenChange={setRolAberto} incisos={incisos} selecionados={escolhidos} onConfirmar={usar} />
    </>
  );
}
