"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ListChecks, PenLine, Sparkles } from "lucide-react";
import { NOME_MODO, RedacaoAutos, type ModoRedacao } from "@/components/redacao-autos";
import { cn } from "@/lib/utils";
import { ehDispositivoDeCodigo } from "@/lib/transcricao-dispositivos";
import { buildFundamentacaoFromArticles } from "@/lib/legal-search";

const TERMO = {
  'intimação': 'TERMO DE INTIMAÇÃO',
  'infração': 'AUTO DE INFRAÇÃO',
  'apreensão': 'TERMO DE APREENSÃO',
  'interdição': 'TERMO DE INTERDIÇÃO',
} as const;

/** Fiscal AI: três jeitos de montar o relato (manual, guiado, Fiscal AI). */
export default function RedacaoPage() {
  const router = useRouter();
  const [modo, setModo] = useState<ModoRedacao>('guiado');
  const icones = { manual: ListChecks, guiado: PenLine, ia: Sparkles } as const;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-40">
      <section className="rounded-2xl bg-petroleo px-5 py-6 text-white shadow-flutuante sm:px-8">
        <h1 className="font-serif text-[1.8rem] leading-tight sm:text-[2.2rem]">Fiscal AI</h1>
        <div className="mt-2 h-[2px] w-12 rounded-full bg-dourado" />
        <p className="mt-3 text-sm leading-relaxed text-white/80">Conte o fato, receba a sugestão dos incisos e leve o texto pronto para a autuação. Só entra no auto o que você escolher.</p>
      </section>

      <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Como montar o relato">
        {(['manual', 'guiado', 'ia'] as const).map((m) => {
          const Icone = icones[m];
          return (
            <button
              key={m}
              type="button"
              aria-pressed={modo === m}
              onClick={() => setModo(m)}
              className={cn("flex items-start gap-3 rounded-lg border p-3 text-left transition-colors", modo === m ? "border-petroleo bg-petroleo text-white" : "border-cartao-borda bg-white text-tinta hover:border-petroleo")}
            >
              <Icone className={cn("mt-0.5 h-5 w-5 shrink-0", modo === m ? "text-dourado" : "text-petroleo")} />
              <span>
                <span className="block font-semibold">{NOME_MODO[m].titulo}</span>
                <span className={cn("block text-xs leading-snug", modo === m ? "text-white/80" : "text-grafite")}>{NOME_MODO[m].descricao}</span>
              </span>
            </button>
          );
        })}
      </div>

      <RedacaoAutos
        key={modo}
        modo={modo}
        tipoInicial="infração"
        escolherDocumento
        maiusculasDeInicio
        rotuloUsar="Levar para a autuação"
        onUsar={({ tipo, texto, artigos }) => {
          // Incisos dos códigos seguem pelo id e entram na base legal com o
          // texto; o resto vai como citação no campo livre.
          const codigos = artigos.filter((a) => ehDispositivoDeCodigo(a.id)).map((a) => a.id);
          const outros = buildFundamentacaoFromArticles(artigos.filter((a) => !ehDispositivoDeCodigo(a.id)));
          const p = new URLSearchParams({ draftText: texto, legalBase: outros.toUpperCase(), type: TERMO[tipo] });
          if (codigos.length) p.set('dispositivos', codigos.join(','));
          router.push(`/intimacoes/nova?${p.toString()}`);
        }}
      />
    </div>
  );
}
