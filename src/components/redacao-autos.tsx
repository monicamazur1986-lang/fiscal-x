"use client"

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import { Check, Copy, FileCheck, ListChecks, Lock, Mic, PackageOpen, PenLine, Plus, Receipt, Search, Square, Trash2, TriangleAlert, X } from "lucide-react"

import { EscolherEnquadramento } from "@/components/escolher-enquadramento"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/hooks/use-auth"
import { useDitadoPorVoz } from "@/hooks/use-ditado-por-voz"
import { useToast } from "@/hooks/use-toast"
import { artigosPorId, ehArtigoDeInfracao, listarArtigosDeInfracao } from "@/lib/enquadramento-sanitario"
import { buildFundamentacaoFromArticles, getDefaultLawPreference, searchLegislacao } from "@/lib/legal-search"
import { citado, montarTexto, sugerirArtigos, type ArtigoCitado, type TipoRedacao } from "@/lib/redacao-autos"
import { cn } from "@/lib/utils"

const DOCUMENTOS = [
  { id: 'intimação', rotulo: 'Intimação', icone: Receipt },
  { id: 'infração', rotulo: 'Auto de Infração', icone: TriangleAlert },
  { id: 'apreensão', rotulo: 'Apreensão', icone: PackageOpen },
  { id: 'interdição', rotulo: 'Interdição', icone: Lock },
] as const;

const Passo = ({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) => (
  <section className="rounded-lg border border-cartao-borda bg-white p-4 sm:p-5">
    <h2 className="mb-3 flex items-center gap-2.5 text-base font-semibold text-tinta">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-petroleo text-sm text-white">{n}</span> {titulo}
    </h2>
    {children}
  </section>
);

/**
 * REDAÇÃO DE AUTOS. Três escolhas e o texto se monta sozinho, na hora: o
 * documento, o fato e o artigo. As palavras são do fiscal; o modelo só as põe
 * na forma do documento (ver lib/redacao-autos.ts).
 */
export function RedacaoAutos({ rotuloUsar, onUsar, maiusculasDeInicio = false }: {
  rotuloUsar: string;
  onUsar: (r: { tipo: TipoRedacao; texto: string; fundamentacao: string }) => void;
  maiusculasDeInicio?: boolean;
}) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const municipioId = profile?.municipioId || undefined;
  const [tipo, setTipo] = useState<TipoRedacao>('intimação');
  const [relato, setRelato] = useState("");
  const [artigos, setArtigos] = useState<ArtigoCitado[]>([]);
  const [busca, setBusca] = useState("");
  const [listaAberta, setListaAberta] = useState(false);
  const [maiusculas, setMaiusculas] = useState(maiusculasDeInicio);
  const [copiado, setCopiado] = useState(false);

  const { gravando, alternar } = useDitadoPorVoz({
    aoTranscrever: (t) => setRelato((r) => (r ? r + ' ' : '') + t),
    aoErrar: (m) => toast({ variant: "destructive", title: "Ditado não disponível", description: m }),
  });

  const relatoLido = useDeferredValue(relato);
  const buscaLida = useDeferredValue(busca.trim());
  const sugestoes = useMemo(() => sugerirArtigos(relatoLido, { base: getDefaultLawPreference(municipioId), municipioId }), [relatoLido, municipioId]);
  const achados = useMemo(() => (buscaLida.length < 3 ? [] : searchLegislacao(buscaLida, { pref: 'todas', municipioId, limit: 8 }).map(citado)), [buscaLida, municipioId]);
  const incisos = useMemo(() => listarArtigosDeInfracao({ municipioId }), [municipioId]);

  const escolhido = (id: string) => artigos.some((a) => a.id === id);
  const incluir = (a: ArtigoCitado) => setArtigos((l) => (l.some((x) => x.id === a.id) ? l : [...l, a]));

  const temFato = relato.trim().length >= 12;
  const texto = temFato ? montarTexto(relato, tipo, artigos) : '';
  const final = maiusculas ? texto.toUpperCase() : texto;
  const fundamentacao = buildFundamentacaoFromArticles(artigos);
  const faltaInfracao = tipo === 'infração' && !artigos.some((a) => ehArtigoDeInfracao(a.id));

  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(relogio.current), []);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(final);
      setCopiado(true);
      relogio.current = setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast({ variant: "destructive", title: "Não foi possível copiar" });
    }
  };

  const opcoes = (lista: ArtigoCitado[]) => (
    <ul className="space-y-2">
      {lista.filter((a) => !escolhido(a.id)).map((a) => (
        <li key={a.id} className="flex items-start gap-3 rounded-md border border-cartao-borda p-3">
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium text-tinta">{a.label} <span className="font-normal text-grafite">· {a.lawTitle.split(' - ')[0]}</span></p>
            <p className="mt-0.5 leading-snug text-grafite">{a.texto}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => incluir(a)} aria-label={`Usar ${a.label}`} className="h-10 shrink-0 gap-1 rounded-md"><Plus className="h-4 w-4" /> Usar</Button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="space-y-4">
      <Passo n={1} titulo="Qual documento?">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DOCUMENTOS.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={tipo === d.id}
              onClick={() => setTipo(d.id)}
              className={cn("flex min-h-12 items-center justify-center gap-2 rounded-md border px-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-petroleo/40", tipo === d.id ? "border-petroleo bg-petroleo text-white" : "border-cartao-borda bg-white text-tinta hover:bg-faixa")}
            >
              <d.icone aria-hidden strokeWidth={1.75} className="h-4 w-4 shrink-0" /> {d.rotulo}
            </button>
          ))}
        </div>
      </Passo>

      <Passo n={2} titulo="O que foi encontrado?">
        <Textarea
          aria-label="O que foi encontrado"
          value={relato}
          onChange={(e) => setRelato(e.target.value)}
          placeholder="Ex.: medicamentos vencidos na prateleira de venda ao público."
          className="min-h-32 rounded-md text-base"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button type="button" variant={gravando ? "destructive" : "outline"} onClick={alternar} className="min-h-11 gap-2 rounded-md">
            {gravando ? <><Square className="h-4 w-4 fill-current" /> Parar</> : <><Mic className="h-4 w-4" /> Ditar</>}
          </Button>
          {relato && <Button type="button" variant="ghost" onClick={() => setRelato("")} className="min-h-11 gap-2 rounded-md text-grafite"><Trash2 className="h-4 w-4" /> Limpar</Button>}
        </div>
      </Passo>

      <Passo n={3} titulo="Qual artigo?">
        <div className="space-y-4">
          {artigos.length > 0 && (
            <ul aria-label="Artigos escolhidos" className="space-y-2">
              {artigos.map((a) => (
                <li key={a.id} className="flex items-start gap-3 rounded-md border border-petroleo bg-faixa p-3 text-sm">
                  <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-petroleo" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-tinta">{a.label} <span className="font-normal text-grafite">· {a.lawTitle.split(' - ')[0]}</span></p>
                    <p className="mt-0.5 leading-snug text-grafite">{a.texto}</p>
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={() => setArtigos((l) => l.filter((x) => x.id !== a.id))} aria-label={`Retirar ${a.label}`} className="h-10 w-10 shrink-0"><X className="h-4 w-4" /></Button>
                </li>
              ))}
            </ul>
          )}

          {sugestoes.some((s) => !escolhido(s.id)) && (
            <div className="space-y-2">
              <p className="text-sm text-grafite">Parecidos com o seu relato. Leia antes de usar.</p>
              {opcoes(sugestoes)}
            </div>
          )}

          <div className="space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-grafite" />
                <Input value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar artigo ou norma" placeholder="Buscar artigo ou norma por palavra" className="h-11 rounded-md pl-9 text-base sm:text-sm" />
              </div>
              <Button type="button" variant="outline" onClick={() => setListaAberta(true)} className="min-h-11 gap-2 rounded-md"><ListChecks className="h-4 w-4" /> Ver todos os incisos</Button>
            </div>
            {buscaLida.length >= 3 && (achados.length > 0 ? opcoes(achados) : <p className="text-sm text-grafite">Nada encontrado para &quot;{buscaLida}&quot;.</p>)}
          </div>
        </div>
      </Passo>

      <Passo n={4} titulo="Texto pronto">
        {!temFato ? <p className="text-sm text-grafite">Aparece aqui depois que você contar o que foi encontrado.</p> : (
          <div className="space-y-3">
            <p className="whitespace-pre-wrap rounded-md border border-cartao-borda p-4 font-serif text-base leading-relaxed text-tinta">{final}</p>
            <div className="flex items-center gap-2">
              <Switch id="redacao-maiusculas" checked={maiusculas} onCheckedChange={setMaiusculas} />
              <Label htmlFor="redacao-maiusculas" className="text-sm font-normal text-grafite">Tudo em maiúsculas</Label>
            </div>
            {faltaInfracao && <p className="text-sm text-tinta">Para o Auto de Infração, escolha antes um inciso de infração no passo 3.</p>}
            <div className="flex flex-wrap gap-2">
              <Button type="button" disabled={faltaInfracao} onClick={() => onUsar({ tipo, texto: final, fundamentacao })} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro"><FileCheck className="h-4 w-4" /> {rotuloUsar}</Button>
              <Button type="button" variant="outline" onClick={copiar} className="min-h-11 gap-2 rounded-md">{copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copiado ? 'Copiado' : 'Copiar'}</Button>
            </div>
          </div>
        )}
      </Passo>

      {listaAberta && (
        <EscolherEnquadramento
          aberto
          onOpenChange={setListaAberta}
          incisos={incisos}
          selecionados={artigos.filter((a) => ehArtigoDeInfracao(a.id)).map((a) => a.id)}
          onConfirmar={(ids) => setArtigos((l) => [...artigosPorId(ids, { municipioId }).map(citado), ...l.filter((a) => !ehArtigoDeInfracao(a.id))])}
        />
      )}
    </div>
  );
}

/** A mesma redação, aberta de dentro do formulário de autuação. */
export function RedacaoAutosDialog({ onApply }: { onApply: (texto: string, fundamentacao?: string) => void }) {
  const [aberto, setAberto] = useState(false);
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="no-print h-9 gap-1.5 rounded-lg bg-dourado px-4 text-sm font-medium text-white transition-colors hover:bg-[#87692F] hover:text-white">
          <PenLine className="h-4 w-4" /> Ajuda para redigir
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] gap-4 overflow-y-auto bg-faixa sm:max-w-2xl">
        <div className="pr-8">
          <DialogTitle className="font-serif text-xl">Ajuda para redigir</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-grafite">Escolha o documento, conte o fato e aponte o artigo.</DialogDescription>
        </div>
        <RedacaoAutos rotuloUsar="Pôr no documento" onUsar={({ texto, fundamentacao }) => { onApply(texto, fundamentacao); setAberto(false); }} />
      </DialogContent>
    </Dialog>
  );
}
