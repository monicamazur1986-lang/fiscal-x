"use client";

import { useState } from "react";
import { GerarRascunho } from "@/components/gerar-rascunho";
import { FiscalXChat } from "@/components/fiscal-x-chat";
import { cn } from "@/lib/utils";

/**
 * "Fiscal AI" — as duas formas de usar IA com base na legislação sanitária:
 * gerar o rascunho de um documento ou tirar uma dúvida de campo em conversa
 * (FiscalXChat).
 *
 * Mesma linguagem da Biblioteca: cabeçalho em petróleo com a marca da tela
 * (aqui, a estrela ✦) e, no lugar de abas, dois cartões grandes — escolher o
 * modo é a primeira decisão, e cada cartão diz o que faz.
 */

type Modo = "gerar" | "perguntar";

const MODOS: { id: Modo; emoji: string; titulo: string; descricao: string; cor: string }[] = [
  {
    id: "gerar",
    emoji: "✨",
    titulo: "Gerar rascunho",
    descricao: "Descreva a situação e receba o texto do relatório, auto ou notificação, com a base legal.",
    cor: "#1F7A5C",
  },
  {
    id: "perguntar",
    emoji: "💬",
    titulo: "Perguntar",
    descricao: "Tire uma dúvida de campo em conversa e veja os artigos usados na resposta.",
    cor: "#9C7A3C",
  },
];

export default function RascunhoPage() {
  const [caseDescription, setCaseDescription] = useState("");
  const [modo, setModo] = useState<Modo>("gerar");

  return (
    <div className="max-w-5xl mx-auto w-full space-y-6">
      {/* CABEÇALHO */}
      <section className="relative overflow-hidden rounded-2xl bg-petroleo px-5 pb-6 pt-7 text-white shadow-flutuante sm:px-10 sm:pb-8 sm:pt-9 no-print">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_120%_at_100%_0%,rgba(217,184,106,0.22),transparent_60%)]" />
        <span aria-hidden className="pointer-events-none absolute -right-2 -top-10 select-none text-[12rem] leading-none text-white/[0.08] sm:-top-14 sm:text-[16rem]">✦</span>

        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8D9B0]">Assistente da legislação sanitária</p>
          <h1 className="mt-1.5 font-serif text-[2rem] leading-tight sm:text-[2.6rem]">Fiscal AI</h1>
          <div className="mt-2 h-[2px] w-12 rounded-full bg-dourado" />
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
            Responde só com as normas do acervo do sistema — nunca inventa lei ou artigo. Confira sempre o texto antes de usar.
          </p>
        </div>

        {/* Os dois modos. */}
        <div role="tablist" aria-label="Modo do assistente" className="relative mt-6 grid gap-3 sm:grid-cols-2">
          {MODOS.map((m) => {
            const ativo = modo === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={ativo}
                onClick={() => setModo(m.id)}
                className={cn(
                  "group flex items-start gap-3.5 rounded-xl p-4 text-left transition-all duration-200",
                  ativo
                    ? "bg-white text-tinta shadow-[0_12px_30px_-14px_rgba(0,0,0,0.55)]"
                    : "bg-white/[0.08] text-white ring-1 ring-white/15 hover:bg-white/[0.14]"
                )}
              >
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: ativo ? `${m.cor}1F` : "rgba(255,255,255,0.12)" }}
                >
                  <span className="text-[26px] leading-none" aria-hidden>{m.emoji}</span>
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    <span className="font-serif text-lg leading-tight">{m.titulo}</span>
                    {ativo && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.cor }} />}
                  </span>
                  <span className={cn("mt-1 block text-[13px] leading-snug", ativo ? "text-grafite" : "text-white/70")}>
                    {m.descricao}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Os dois ficam montados: trocar de modo não perde o que foi escrito. */}
      <div className={cn(modo !== "gerar" && "hidden")}>
        <GerarRascunho caseDescription={caseDescription} setCaseDescription={setCaseDescription} />
      </div>
      <div className={cn("pb-40", modo !== "perguntar" && "hidden")}>
        <FiscalXChat />
      </div>
    </div>
  );
}
