"use client"

import { useRef, useState } from "react"
import { ArrowRight, FileText, ImagePlus, Loader2, Paperclip, Plus, Save, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { RichTextEditor } from "@/components/rich-text-editor"
import { CONCLUSAO_PADRAO, PARTES_RELATORIO, paragrafo, temConteudo, type ParteRelatorio, type TextoRelatorio } from "@/lib/pas-relatorio"

/**
 * REDAÇÃO DO RELATÓRIO TÉCNICO.
 *
 * Uma janela só para escrever, com o relatório dividido nas partes que ele
 * precisa ter. Abre já preenchido com o que consta do auto e da vistoria; cada
 * parte diz, numa linha, o que se espera dela.
 */
export function PasRelatorioDialog({
  aberto, numeroProcesso, identificacao, texto, onMudar, provas, onAnexarProva, onRemoverProva, enviarFoto, urlDoAuto,
  antecedentes, salvando, onSalvarRascunho, revisando, onRevisar, onFechar,
}: {
  aberto: boolean;
  numeroProcesso: string;
  /** Linhas do quadro de identificação, que entra sozinho na peça. */
  identificacao: { rotulo: string; valor?: string }[];
  texto: TextoRelatorio;
  onMudar: (parte: ParteRelatorio, html: string) => void;
  provas: string[];
  onAnexarProva: (arquivo: File) => void;
  onRemoverProva: (indice: number) => void;
  /** Sobe a foto e devolve o endereço dela. */
  enviarFoto: (arquivo: File) => Promise<string>;
  urlDoAuto?: string;
  /** Outros documentos lavrados contra o mesmo estabelecimento. */
  antecedentes: string[];
  salvando: boolean;
  onSalvarRascunho: () => void;
  revisando: boolean;
  onRevisar: () => void;
  onFechar: () => void;
}) {
  const provaRef = useRef<HTMLInputElement>(null);
  const fotoRef = useRef<HTMLInputElement>(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [erroFoto, setErroFoto] = useState(false);
  const ocupado = salvando || revisando || enviandoFoto;

  const inserirFoto = async (arquivo: File) => {
    setEnviandoFoto(true);
    setErroFoto(false);
    try {
      const url = await enviarFoto(arquivo);
      onMudar('fatos', `${texto.fatos}<p style="margin:6px 0;text-align:center;"><img src="${url}" alt="" style="display:inline-block;max-width:70%;height:auto;"></p>`);
    } catch (e) {
      console.error('Erro ao enviar a foto do relatório:', e);
      setErroFoto(true);
    } finally {
      setEnviandoFoto(false);
    }
  };

  const acoes: Partial<Record<ParteRelatorio, React.ReactNode>> = {
    fatos: (
      <>
        <input ref={fotoRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) inserirFoto(f); e.target.value = ''; }} />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={ocupado} onClick={() => fotoRef.current?.click()} className="h-10 gap-1.5 rounded-md">
            {enviandoFoto ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Inserir foto
          </Button>
          {urlDoAuto && (
            <Button asChild variant="ghost" size="sm" className="h-10 gap-1.5 rounded-md">
              <a href={urlDoAuto} target="_blank" rel="noopener noreferrer"><FileText className="h-4 w-4" /> Ver o auto</a>
            </Button>
          )}
        </div>
        {erroFoto && <p role="alert" className="text-sm text-rose-700">A foto não foi enviada. Tente de novo.</p>}
      </>
    ),
    antecedentes: antecedentes.length > 0 ? (
      <div className="space-y-1.5">
        <p className="text-sm font-medium text-tinta">Encontrado no sistema:</p>
        {antecedentes.map((a) => {
          const incluido = texto.antecedentes.includes(a.split(' — ')[0]);
          return (
            <div key={a} className="flex items-center gap-2 text-sm text-grafite">
              <span className="min-w-0 flex-1">{a}</span>
              <Button type="button" variant="outline" size="sm" disabled={incluido} onClick={() => onMudar('antecedentes', (temConteudo(texto.antecedentes) ? texto.antecedentes : '') + paragrafo(`Consta em desfavor do estabelecimento: ${a}.`))} className="h-9 shrink-0 gap-1 rounded-md">
                {incluido ? 'Incluído' : <><Plus className="h-4 w-4" /> Incluir</>}
              </Button>
            </div>
          );
        })}
      </div>
    ) : <p className="text-sm text-grafite">Nenhum outro documento encontrado entre os que você pode ver. Confirme antes de escrever que não há.</p>,
    provas: (
      <>
        <input ref={provaRef} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onAnexarProva(f); e.target.value = ''; }} />
        {provas.map((nome, i) => (
          <div key={`${nome}-${i}`} className="flex items-center gap-2 rounded-md border border-cartao-borda px-3 py-1">
            <Paperclip aria-hidden className="h-4 w-4 shrink-0 text-petroleo" />
            <span className="min-w-0 flex-1 truncate text-sm">{nome}</span>
            <Button type="button" variant="ghost" size="sm" onClick={() => onRemoverProva(i)} aria-label={`Remover ${nome}`} className="text-rose-600"><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => provaRef.current?.click()} className="h-10 gap-1.5 rounded-md"><Paperclip className="h-4 w-4" /> Anexar prova</Button>
        {provas.length > 0 && <p className="text-sm text-grafite">Os anexos são citados sozinhos no fim do relatório.</p>}
      </>
    ),
    conclusao: !temConteudo(texto.conclusao) ? (
      <Button type="button" variant="outline" size="sm" onClick={() => onMudar('conclusao', CONCLUSAO_PADRAO)} className="h-10 gap-1.5 rounded-md"><Plus className="h-4 w-4" /> Usar frase pronta</Button>
    ) : null,
  };

  return (
    <Dialog open={aberto} onOpenChange={(v) => { if (!v && !ocupado) onFechar(); }}>
      <DialogContent
        // Sem foco automático: no celular ele abriria o teclado por cima do texto.
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="flex h-[calc(100dvh-1.5rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0"
      >
        <div className="border-b border-cartao-borda px-4 pb-3 pt-4 pr-12 sm:px-6 sm:pr-14">
          <DialogTitle className="font-serif text-lg">Relatório técnico</DialogTitle>
          <DialogDescription className="text-sm text-grafite">PAS nº {numeroProcesso}. Já começamos com os dados do auto: confira, complete e apague o que não servir.</DialogDescription>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-faixa px-3 py-4 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-4">
            <section className="rounded-lg border border-cartao-borda bg-white p-4">
              <h3 className="text-sm font-semibold text-tinta">Identificação</h3>
              <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                {identificacao.map((l) => (
                  <div key={l.rotulo} className="flex gap-1.5"><dt className="shrink-0 text-grafite">{l.rotulo}</dt><dd className="min-w-0 break-words text-tinta">{l.valor || '—'}</dd></div>
                ))}
              </dl>
            </section>

            {PARTES_RELATORIO.map((parte, i) => (
              <section key={parte.id} aria-label={parte.titulo} className="rounded-lg border border-cartao-borda bg-white p-4">
                <h3 className="text-base font-semibold text-tinta">{i + 1}. {parte.titulo}</h3>
                <p className="mt-0.5 text-sm text-grafite">{parte.ajuda}</p>
                <div className="mt-3">
                  {/* A barra de formatação deste editor flutua acima do texto e
                      cobriria o título da parte: aqui ela vai para baixo. */}
                  <RichTextEditor
                    value={texto[parte.id]}
                    onChange={(html) => onMudar(parte.id, html)}
                    fontSize="12pt"
                    minHeight="5em"
                    className="flex flex-col-reverse gap-2 [&>.opacity-0]:hidden [&>.no-print]:!static [&>.no-print]:shadow-none [&_.data-field-input]:rounded-md [&_.data-field-input]:border [&_.data-field-input]:border-cartao-borda [&_.data-field-input]:!p-3 [&_.data-field-input]:!leading-normal [&_.data-field-input:focus]:border-petroleo"
                  />
                </div>
                {acoes[parte.id] && <div className="mt-3 space-y-2">{acoes[parte.id]}</div>}
              </section>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-cartao-borda px-4 py-3 sm:px-6">
          <Button type="button" variant="outline" onClick={onSalvarRascunho} disabled={ocupado} className="min-h-11 gap-2 rounded-md">
            {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Salvar rascunho
          </Button>
          <Button type="button" onClick={onRevisar} disabled={ocupado || !temConteudo(texto.fatos)} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
            {revisando ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />} Revisar e assinar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
