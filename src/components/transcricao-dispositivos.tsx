"use client"

import { useMemo, useState } from "react"
import { Plus, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { listarArtigosDeInfracao } from "@/lib/enquadramento-sanitario"
import {
  agruparPorNorma,
  transcreverInciso,
  type DispositivoTranscrito,
} from "@/lib/transcricao-dispositivos"

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

/**
 * Seção "Transcrição dos dispositivos citados" do documento. Sai no PDF (as
 * duas vias são cópias do mesmo documento) em letra menor. Na edição, cada
 * dispositivo tem um X para excluir e há um botão para inserir outros.
 */
export function TranscricaoDispositivos({ itens, onChange, editavel, municipioId }: {
  itens: DispositivoTranscrito[];
  onChange: (itens: DispositivoTranscrito[]) => void;
  editavel: boolean;
  municipioId?: string;
}) {
  const [inserindo, setInserindo] = useState(false);
  const grupos = agruparPorNorma(itens);
  const excluir = (id: string) => onChange(itens.filter((d) => d.id !== id));

  return (
    <>
      {/* Sem a classe campo-pdf de propósito: no PDF, .pdf-compacto esconde todo
          campo-pdf sem .data-field-input preenchido (globals.css), e o quadro sumia. */}
      <div className="transcricao-dispositivos pb-1 pt-1" style={{ fontSize: "9pt", lineHeight: 1.35 }}>
        {grupos.length === 0 && editavel && (
          <p className="no-print py-1 text-[9pt] italic text-grafite">
            Use o botão Fiscal AI para escolher os incisos: cada um entra aqui uma vez, com o texto completo e a pena.
          </p>
        )}
        {grupos.map((g) => (
          <div key={g.chave} className="mb-1.5 text-justify">
            <p className="m-0">
              <strong>{g.norma}</strong>
              {g.caput ? <> — <strong>{g.caput}</strong></> : null}
            </p>
            {g.itens.map((d) => (
              <p key={d.id} className="group relative m-0 pl-3">
                {g.caput && <span className="text-[#555]">(…) </span>}
                <strong>{d.dispositivo} –</strong> {d.texto}
                {d.pena ? <> <strong>Pena:</strong> {d.pena}.</> : null}
                {editavel && d.origem === "manual" && (
                  <span className="no-print ml-1 rounded bg-dourado/15 px-1 text-[8pt] font-semibold text-[#87692F]">inserido à mão — confira</span>
                )}
                {editavel && (
                  <button
                    type="button"
                    onClick={() => excluir(d.id)}
                    aria-label={`Excluir ${d.dispositivo} da transcrição`}
                    title="Excluir da transcrição"
                    className="no-print ml-1.5 inline-flex h-5 w-5 translate-y-[3px] items-center justify-center rounded-full border border-cartao-borda bg-white text-grafite hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </p>
            ))}
          </div>
        ))}
        {grupos.length > 0 && (
          <p className="m-0 mt-1 text-[7.5pt] italic text-[#555]">Transcrição para facilitar a leitura; prevalece o texto oficial publicado.</p>
        )}
        {editavel && (
          <div className="no-print mt-1.5">
            <Button type="button" variant="outline" size="sm" onClick={() => setInserindo(true)} className="h-8 gap-1.5 rounded-lg text-xs">
              <Plus className="h-3.5 w-3.5" /> Inserir dispositivo
            </Button>
          </div>
        )}
      </div>
      {editavel && (
        <InserirDispositivoDialog
          aberto={inserindo}
          onOpenChange={setInserindo}
          municipioId={municipioId}
          jaIncluidos={itens.map((d) => d.id)}
          onInserir={(d) => onChange([...itens, d])}
        />
      )}
    </>
  );
}

function InserirDispositivoDialog({ aberto, onOpenChange, municipioId, jaIncluidos, onInserir }: {
  aberto: boolean;
  onOpenChange: (v: boolean) => void;
  municipioId?: string;
  jaIncluidos: string[];
  onInserir: (d: DispositivoTranscrito) => void;
}) {
  const [aba, setAba] = useState<"codigos" | "manual">("codigos");
  const [busca, setBusca] = useState("");
  const [norma, setNorma] = useState("");
  const [dispositivo, setDispositivo] = useState("");
  const [texto, setTexto] = useState("");
  const incisos = useMemo(() => listarArtigosDeInfracao({ municipioId }), [municipioId]);
  const filtrados = useMemo(() => {
    const termos = semAcento(busca).split(/\s+/).filter(Boolean);
    if (termos.length === 0) return incisos;
    return incisos.filter((a) => {
      const alvo = semAcento(`${a.label} ${a.lawTitle} ${a.texto}`);
      return termos.every((t) => alvo.includes(t));
    });
  }, [busca, incisos]);

  const fechar = (v: boolean) => {
    if (!v) { setBusca(""); setNorma(""); setDispositivo(""); setTexto(""); setAba("codigos"); }
    onOpenChange(v);
  };
  const manualOk = norma.trim() && dispositivo.trim() && texto.trim();

  return (
    <Dialog open={aberto} onOpenChange={fechar}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-3 rounded-xl sm:max-w-2xl">
        <DialogTitle className="font-serif text-xl text-tinta">Inserir dispositivo na transcrição</DialogTitle>
        <DialogDescription className="text-sm text-grafite">
          O texto dos códigos vem conferido com a lei. Trecho de outra norma, copie da Biblioteca.
        </DialogDescription>
        <div className="flex gap-2">
          {([["codigos", "Incisos dos códigos"], ["manual", "Outra norma (colar trecho)"]] as const).map(([v, l]) => (
            <button
              key={v}
              type="button"
              onClick={() => setAba(v)}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium ${aba === v ? "border-petroleo bg-petroleo text-white" : "border-cartao-borda bg-white text-tinta hover:bg-papel"}`}
            >
              {l}
            </button>
          ))}
        </div>

        {aba === "codigos" ? (
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-grafite" />
              <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: validade, licença, formol, inciso XLIX…" className="h-11 pl-9" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-cartao-borda">
              {filtrados.length === 0 && <p className="p-4 text-sm text-grafite">Nenhum inciso encontrado.</p>}
              {filtrados.map((a) => {
                const incluido = jaIncluidos.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    disabled={incluido}
                    onClick={() => { const d = transcreverInciso(a, "codigo"); if (d) { onInserir(d); fechar(false); } }}
                    className="block w-full border-b border-cartao-borda/70 px-3 py-2.5 text-left last:border-b-0 hover:bg-papel disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
                  >
                    <span className="block text-sm font-semibold text-tinta">
                      {a.label} · <span className="font-normal text-grafite">{a.lawTitle.split(" - ")[0]}</span>
                      {incluido && <span className="ml-2 text-xs font-medium text-petroleo">já está na transcrição</span>}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[13px] text-grafite">{a.texto}</span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-3 overflow-y-auto">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-grafite">Norma</label>
              <Input value={norma} onChange={(e) => setNorma(e.target.value)} placeholder="Ex.: RDC ANVISA nº 36/2009" className="h-11" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-grafite">Dispositivo</label>
              <Input value={dispositivo} onChange={(e) => setDispositivo(e.target.value)} placeholder="Ex.: Art. 1º · Anexo II, item 6.4" className="h-11" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-grafite">Texto (copie da Biblioteca, sem alterar)</label>
              <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} />
            </div>
            <p className="rounded-lg bg-dourado/10 p-2.5 text-xs text-[#6b5326]">
              Este texto não é conferido pelo sistema. Ele aparece marcado na edição para você revisar antes de finalizar.
            </p>
            <div className="flex justify-end">
              <Button
                type="button"
                disabled={!manualOk}
                onClick={() => {
                  onInserir({ id: `manual-${Date.now()}`, norma: norma.trim(), dispositivo: dispositivo.trim(), texto: texto.trim(), origem: "manual" });
                  fechar(false);
                }}
                className="h-10 rounded-lg bg-petroleo px-5 text-white hover:bg-petroleo-escuro"
              >
                Inserir
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
