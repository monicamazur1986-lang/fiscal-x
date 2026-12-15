"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, Scale, Search, X } from "lucide-react"

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

export type IncisoInfracao = { id: string; label: string; lawTitle: string; texto: string; pena?: string };

/** "Lei Municipal nº 2.276/2017" → "Municipal · Art. 18". */
function nomeDoRol(lawTitle: string, label: string): string {
  const esfera = /municipal/i.test(lawTitle) ? "Municipal" : /estadual/i.test(lawTitle) ? "Estadual" : lawTitle.split(" - ")[0];
  const artigo = label.match(/^Art\.\s*\d+/)?.[0];
  return artigo ? `${esfera} · ${artigo}` : esfera;
}

/** Minúsculas e sem acento — o fiscal digita "responsavel" e precisa achar
 *  "responsável". */
function normalizar(texto: string): string {
  return (texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * ESCOLHA MANUAL DO ENQUADRAMENTO
 *
 * Nenhuma busca automática acerta sempre, e enquadramento errado gera auto
 * nulo. Aqui o fiscal aponta o inciso ele mesmo, buscando pela conduta
 * ("responsável técnico", "sem licença", "prazo de validade") em vez de
 * precisar decorar o número do inciso.
 *
 * A lista vem da mesma base que alimenta a sugestão automática, então o que
 * for escolhido é sempre um inciso real, com texto integral — diferente de
 * digitar "Art. 63, III" à mão e arriscar citar dispositivo inexistente no
 * documento oficial.
 */
export function EscolherEnquadramento({
  aberto,
  onOpenChange,
  incisos,
  selecionados,
  onConfirmar,
}: {
  aberto: boolean;
  onOpenChange: (aberto: boolean) => void;
  incisos: IncisoInfracao[];
  selecionados: string[];
  onConfirmar: (ids: string[]) => void;
}) {
  const [busca, setBusca] = useState("");
  const [marcados, setMarcados] = useState<string[]>(selecionados);
  // Um rol por lei (o municipal e o estadual), para o fiscal ler um código
  // de cada vez, na ordem dos incisos.
  const rois = useMemo(() => {
    const m = new Map<string, { nome: string; total: number }>();
    incisos.forEach((i) => {
      const r = m.get(i.lawTitle);
      if (r) r.total++; else m.set(i.lawTitle, { nome: nomeDoRol(i.lawTitle, i.label), total: 1 });
    });
    return [...m.entries()].map(([lei, r]) => ({ lei, ...r }));
  }, [incisos]);
  const [rol, setRol] = useState<string | null>(null);

  // A cada abertura, parte do que está de fato escolhido: o que foi marcado e
  // cancelado da última vez não volta.
  useEffect(() => {
    if (aberto) { setMarcados(selecionados); setBusca(""); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  const termo = normalizar(busca);
  const filtrados = useMemo(() => {
    const doRol = rol ? incisos.filter((i) => i.lawTitle === rol) : incisos;
    if (!termo) return doRol;
    return doRol.filter(
      (i) => normalizar(i.texto).includes(termo) || normalizar(i.label).includes(termo)
    );
  }, [incisos, termo, rol]);

  const alternar = (id: string) =>
    setMarcados((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        if (v) setMarcados(selecionados);
        onOpenChange(v);
      }}
    >
      <DialogContent className="rounded-xl sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-semibold text-xl flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#0E4A44]" /> Rol de infrações
          </DialogTitle>
          <DialogDescription>
            Marque os incisos que se aplicam. Para achar mais rápido, busque pela conduta, por exemplo
            &quot;validade&quot;, &quot;licença&quot; ou &quot;responsável técnico&quot;. A citação sai exatamente como está na lei.
          </DialogDescription>
        </DialogHeader>

        {rois.length > 1 && (
          <div role="group" aria-label="Qual código" className="flex flex-wrap gap-2">
            {[{ lei: null as string | null, nome: "Todos", total: incisos.length }, ...rois].map((r) => (
              <button
                key={r.lei ?? "todos"}
                type="button"
                aria-pressed={rol === r.lei}
                onClick={() => setRol(r.lei)}
                className={cn(
                  "min-h-11 rounded-md border px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#0E4A44]/40",
                  rol === r.lei ? "border-[#0E4A44] bg-[#0E4A44] text-white" : "border-[#E4DFD1] bg-white text-[#262420] hover:bg-[#FAF8F3]"
                )}
              >
                {r.nome} <span className={rol === r.lei ? "text-white/75" : "text-[#6B6659]"}>({r.total})</span>
              </button>
            ))}
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A39D8C]" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar pela conduta..."
            className="pl-9 pr-9 h-11 rounded-xl bg-[#FAF8F3] border-[#E4DFD1] text-sm"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca("")}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A39D8C] hover:text-[#262420]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="text-[11px] text-[#6B6659] px-1">
          {filtrados.length} {filtrados.length === 1 ? "inciso" : "incisos"}
          {marcados.length > 0 && ` · ${marcados.length} selecionado${marcados.length > 1 ? "s" : ""}`}
        </p>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filtrados.map((inciso) => {
            const marcado = marcados.includes(inciso.id);
            return (
              <label
                key={inciso.id}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors",
                  marcado ? "border-[#0E4A44]/40 bg-[#E4EEEC]/60" : "border-[#E4DFD1] bg-white hover:bg-[#FAF8F3]"
                )}
              >
                <Checkbox
                  checked={marcado}
                  onCheckedChange={() => alternar(inciso.id)}
                  className="mt-0.5 h-4 w-4 rounded border-[#C9C2AC] data-[state=checked]:bg-[#0E4A44] data-[state=checked]:border-[#0E4A44]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold tracking-wide text-[#0E4A44]">
                    {inciso.label} <span className="font-normal text-[#6B6659]">· {inciso.lawTitle.split(" - ")[0]}</span>
                  </p>
                  <p className="text-sm text-[#3F3B33] leading-snug mt-0.5">{inciso.texto}</p>
                  {inciso.pena && <p className="text-xs text-[#6B6659] mt-1">Pena: {inciso.pena}</p>}
                </div>
              </label>
            );
          })}
          {filtrados.length === 0 && (
            <p className="py-10 text-center text-xs text-[#A39D8C]">
              Nenhum inciso encontrado para "{busca}".
            </p>
          )}
        </div>

        <DialogFooter className="gap-2 border-t border-[#F1EEE4] pt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl font-semibold text-xs"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => { onConfirmar(marcados); onOpenChange(false); }}
            disabled={marcados.length === 0}
            className="rounded-xl font-semibold text-xs bg-[#0E4A44] hover:bg-[#0B3A35]"
          >
            <Check className="h-4 w-4 mr-2" />
            Usar {marcados.length > 0 ? `${marcados.length} ` : ""}
            {marcados.length === 1 ? "inciso" : "incisos"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
