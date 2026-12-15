"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Scale } from "lucide-react"

import { EscolherEnquadramento } from "@/components/escolher-enquadramento"
import { Button } from "@/components/ui/button"
import { artigosPorId, citarArtigos, listarArtigosDeInfracao } from "@/lib/enquadramento-sanitario"

/**
 * ROL DE INFRAÇÕES NA AUTUAÇÃO. Abre a lista de incisos dos códigos
 * sanitários (municipal e estadual) e o fiscal marca, um a um, os que se
 * aplicam. Nada é escolhido pelo sistema.
 *
 * A citação dos incisos marcados entra na base legal. Abrindo de novo e
 * mudando a escolha, a citação anterior é trocada, não repetida.
 */
export function RolDeInfracoes({ municipioId, abrirAoIniciar, getBaseLegal, setBaseLegal }: {
  municipioId?: string;
  /** Abre sozinho uma vez (Auto de Infração com a base legal vazia). */
  abrirAoIniciar?: boolean;
  getBaseLegal: () => string;
  setBaseLegal: (html: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [escolhidos, setEscolhidos] = useState<string[]>([]);
  const ultimaCitacao = useRef("");
  const jaAbriu = useRef(false);
  const incisos = useMemo(() => listarArtigosDeInfracao({ municipioId }), [municipioId]);

  useEffect(() => {
    if (abrirAoIniciar && !jaAbriu.current) { jaAbriu.current = true; setAberto(true); }
  }, [abrirAoIniciar]);

  const usar = (ids: string[]) => {
    setEscolhidos(ids);
    const nova = citarArtigos(artigosPorId(ids, { municipioId }));
    const atual = getBaseLegal() || "";
    const vazia = !atual.replace(/<[^>]*>|&nbsp;/g, "").trim();
    let texto: string;
    if (ultimaCitacao.current && atual.includes(ultimaCitacao.current)) texto = atual.replace(ultimaCitacao.current, nova);
    else texto = vazia ? nova : `${atual}; ${nova}`;
    ultimaCitacao.current = nova;
    setBaseLegal(texto);
  };

  if (incisos.length === 0) return null;
  return (
    <>
      <Button type="button" variant="ghost" size="sm" onClick={() => setAberto(true)} className="no-print h-9 gap-1.5 rounded-lg bg-petroleo px-4 text-sm font-medium text-white transition-colors hover:bg-petroleo-escuro hover:text-white">
        <Scale className="h-4 w-4" /> Rol de infrações
      </Button>
      <EscolherEnquadramento aberto={aberto} onOpenChange={setAberto} incisos={incisos} selecionados={escolhidos} onConfirmar={usar} />
    </>
  );
}
