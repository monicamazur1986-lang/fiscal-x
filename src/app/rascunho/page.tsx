"use client";

import { useRouter } from "next/navigation";
import { RedacaoAutos } from "@/components/redacao-autos";

const TERMO = {
  'intimação': 'TERMO DE INTIMAÇÃO',
  'infração': 'AUTO DE INFRAÇÃO',
  'apreensão': 'TERMO DE APREENSÃO',
  'interdição': 'TERMO DE INTERDIÇÃO',
} as const;

/** Redação de autos: modelos prontos e busca na legislação do sistema. */
export default function RedacaoPage() {
  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-40">
      <section className="rounded-2xl bg-petroleo px-5 py-6 text-white shadow-flutuante sm:px-8">
        <h1 className="font-serif text-[1.8rem] leading-tight sm:text-[2.2rem]">Redação de autos</h1>
        <div className="mt-2 h-[2px] w-12 rounded-full bg-dourado" />
        <p className="mt-3 text-sm leading-relaxed text-white/80">Conte o fato, escolha o artigo e leve o texto pronto para a autuação.</p>
      </section>

      <RedacaoAutos
        maiusculasDeInicio
        rotuloUsar="Levar para a autuação"
        onUsar={({ tipo, texto, fundamentacao }) => {
          const p = new URLSearchParams({ draftText: texto, legalBase: fundamentacao.toUpperCase(), type: TERMO[tipo] });
          router.push(`/intimacoes/nova?${p.toString()}`);
        }}
      />
    </div>
  );
}
