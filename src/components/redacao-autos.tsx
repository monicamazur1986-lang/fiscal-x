"use client"

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Check, Copy, FileCheck, ListChecks, Loader2, Lock, Mic, PackageOpen, Plus, Receipt, RotateCcw, Search, Sparkles, Square, Trash2, TriangleAlert, Wand2, X } from "lucide-react"

import { EscolherEnquadramento } from "@/components/escolher-enquadramento"
import { CamposOcorrencia, TITULO_ETAPA, type EtapaOcorrencia } from "@/components/relato-guiado"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/hooks/use-auth"
import { useDitadoPorVoz } from "@/hooks/use-ditado-por-voz"
import { useToast } from "@/hooks/use-toast"
import { ATIVIDADES, incisoDaAtividade, type CodigoAtividade } from "@/lib/atividades-infracoes"
import { artigosPorId, ehArtigoDeInfracao, ehIncisoCoringa, listarArtigosDeInfracao } from "@/lib/enquadramento-sanitario"
import { auth } from "@/lib/firebase"
import { combinarSugestoes, ordenarPorRelato } from "@/lib/fiscal-ai"
import { carregarModelo, modeloJaBaixado, vetorDaConsulta, vetoresDosIncisos } from "@/lib/fiscal-ai-modelo"
import { buildFundamentacaoFromArticles, getDefaultLawPreference, normalizeLawPreferenceSelection, searchLegislacao } from "@/lib/legal-search"
import { citado, incisosPorConduta, montarTexto, sugerirArtigos, type ArtigoCitado, type TipoRedacao } from "@/lib/redacao-autos"
import { montarRelatoGuiado, ocorrenciaCompleta, ocorrenciaVazia, textoParaSugestao, type OcorrenciaRelato } from "@/lib/relato-guiado"
import { cn } from "@/lib/utils"

/**
 * Os três jeitos de montar a descrição do fato:
 *  - manual: o fiscal escreve e escolhe os incisos;
 *  - guiado: passo a passo (Manual 012/2023 SESA-PR), com revisão no fim e a
 *    opção de pedir ao Fiscal AI que corrija e ajuste o texto;
 *  - ia: o fiscal conta em poucas palavras e o Fiscal AI escreve e escolhe os
 *    incisos (só da lista oficial); o fiscal lê, corrige e decide.
 */
export type ModoRedacao = 'manual' | 'guiado' | 'ia';

export const NOME_MODO: Record<ModoRedacao, { titulo: string; descricao: string }> = {
  manual: { titulo: 'Manual', descricao: 'Você escreve o relato e escolhe os incisos.' },
  guiado: { titulo: 'Preenchimento guiado', descricao: 'Responda etapa por etapa; o texto sai pronto e o Fiscal AI pode revisar.' },
  ia: { titulo: 'Fiscal AI', descricao: 'Conte em poucas palavras; o Fiscal AI escreve o relato e aponta os incisos para você conferir.' },
};

const DOCUMENTOS = [
  { id: 'intimação', rotulo: 'Intimação', icone: Receipt },
  { id: 'infração', rotulo: 'Auto de Infração', icone: TriangleAlert },
  { id: 'apreensão', rotulo: 'Apreensão', icone: PackageOpen },
  { id: 'interdição', rotulo: 'Interdição', icone: Lock },
] as const;

type Etapa = 'fato-livre' | 'relato-curto' | EtapaOcorrencia | 'revisao';
const ETAPAS_DA_INFRACAO: EtapaOcorrencia[] = ['fato', 'detalhes'];

const Passo = ({ n, titulo, dica, children }: { n?: number; titulo: string; dica?: string; children: React.ReactNode }) => (
  <section className="rounded-lg border border-cartao-borda bg-white p-4 sm:p-5">
    <h2 className="mb-1 flex items-center gap-2.5 text-base font-semibold text-tinta">
      {n !== undefined && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-petroleo text-sm text-white">{n}</span>} {titulo}
    </h2>
    {dica ? <p className="mb-3 text-sm text-grafite">{dica}</p> : <div className="mb-2" />}
    {children}
  </section>
);

export function RedacaoAutos({ rotuloUsar, onUsar, maiusculasDeInicio = false, tipoInicial = 'intimação', modo = 'guiado', escolherDocumento = false }: {
  rotuloUsar: string;
  /** Mostra a escolha do documento (página Fiscal AI). No auto, o próprio
   *  formulário já diz qual é o documento. */
  escolherDocumento?: boolean;
  tipoInicial?: TipoRedacao;
  modo?: ModoRedacao;
  onUsar: (r: { tipo: TipoRedacao; texto: string; fundamentacao: string; artigos: ArtigoCitado[] }) => void;
  maiusculasDeInicio?: boolean;
}) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const municipioId = profile?.municipioId || undefined;
  const [tipo, setTipo] = useState<TipoRedacao>(tipoInicial);
  const [atividade, setAtividade] = useState<CodigoAtividade | null>(null);
  const [relato, setRelato] = useState("");
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaRelato[]>([ocorrenciaVazia()]);
  const [atual, setAtual] = useState(0);
  const [etapa, setEtapa] = useState<Etapa>(modo === 'ia' ? 'relato-curto' : tipoInicial === 'infração' ? 'fato' : 'fato-livre');
  const [artigos, setArtigos] = useState<ArtigoCitado[]>([]);
  const [daIa, setDaIa] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const [listaAberta, setListaAberta] = useState(false);
  const [maiusculas, setMaiusculas] = useState(maiusculasDeInicio);
  const [copiado, setCopiado] = useState(false);
  // Texto da revisão: null = segue o que foi preenchido; texto = editado pelo
  // fiscal ou devolvido pelo Fiscal AI.
  const [textoEditado, setTextoEditado] = useState<string | null>(null);
  const [pendencias, setPendencias] = useState<string[]>([]);
  const [chamando, setChamando] = useState(false);
  const [erroIa, setErroIa] = useState<string | null>(null);

  const guiadoInfracao = modo === 'guiado' && tipo === 'infração';
  const etapas: Etapa[] = modo === 'manual' ? [] : modo === 'ia'
    ? ['relato-curto', 'revisao']
    : guiadoInfracao ? [...ETAPAS_DA_INFRACAO, 'revisao'] : ['fato-livre', 'revisao'];
  const indice = Math.max(0, etapas.indexOf(etapa));

  const { gravando, alternar } = useDitadoPorVoz({
    aoTranscrever: (t) => setRelato((r) => (r ? r + ' ' : '') + t),
    aoErrar: (m) => toast({ variant: "destructive", title: "Ditado não disponível", description: m }),
  });

  // Texto que o formulário monta sozinho.
  const textoBase = guiadoInfracao
    ? montarRelatoGuiado(ocorrencias)
    : modo === 'ia' ? '' : relato.trim().length >= 12 ? montarTexto(relato, tipo, artigos) : '';
  const texto = textoEditado ?? textoBase;
  const final = maiusculas ? texto.toUpperCase() : texto;
  const fundamentacao = buildFundamentacaoFromArticles(artigos);
  const faltaInfracao = tipo === 'infração' && !artigos.some((a) => ehArtigoDeInfracao(a.id));

  // ---------- incisos: sugestões (regras + modelo no aparelho) ----------
  const baseSugestao = guiadoInfracao && textoEditado === null ? textoParaSugestao(ocorrencias) : (texto || relato);
  const relatoLido = useDeferredValue(baseSugestao);
  const buscaLida = useDeferredValue(busca.trim());
  const achados = useMemo(() => (buscaLida.length < 3 ? [] : searchLegislacao(buscaLida, { pref: 'todas', municipioId, limit: 8 }).map(citado)), [buscaLida, municipioId]);
  const incisos = useMemo(() => listarArtigosDeInfracao({ municipioId }), [municipioId]);
  const preferencia = useMemo(() => getDefaultLawPreference(municipioId), [municipioId]);
  const candidatos = useMemo(() => {
    const soEstadual = normalizeLawPreferenceSelection(preferencia).every((b) => b === 'estadual');
    return incisos.filter((a) => !ehIncisoCoringa(a.id) && incisoDaAtividade(a.id, atividade) && (!soEstadual || a.id.startsWith('est-')));
  }, [incisos, atividade, preferencia]);

  const [local, setLocal] = useState<{ estado: 'desligado' | 'baixando' | 'pronto' | 'erro'; progresso: number }>({ estado: 'desligado', progresso: 0 });
  const [ordemLocal, setOrdemLocal] = useState<{ relato: string; ids: string[] } | null>(null);
  const ligarLocal = () => {
    setLocal({ estado: 'baixando', progresso: 0 });
    carregarModelo((p) => setLocal({ estado: 'baixando', progresso: p }))
      .then(() => setLocal({ estado: 'pronto', progresso: 1 }))
      .catch(() => setLocal({ estado: 'erro', progresso: 0 }));
  };
  // Modelo já baixado neste aparelho: liga sozinho.
  useEffect(() => { if (modeloJaBaixado()) ligarLocal(); }, []);
  useEffect(() => {
    if (local.estado !== 'pronto' || relatoLido.trim().length < 12) return;
    let vale = true;
    (async () => {
      const [consulta, vetores] = await Promise.all([vetorDaConsulta(relatoLido), vetoresDosIncisos(candidatos)]);
      if (vale) setOrdemLocal({ relato: relatoLido, ids: ordenarPorRelato(relatoLido, candidatos, { consulta, incisos: vetores }) });
    })().catch(() => { /* fica com as sugestões por regra e palavras */ });
    return () => { vale = false; };
  }, [local.estado, relatoLido, candidatos]);

  const sugestoes = useMemo((): (ArtigoCitado & { motivo?: 'conduta' | 'fiscal-ai' })[] => {
    const porRegra = sugerirArtigos(relatoLido, { base: preferencia, municipioId, atividade });
    if (local.estado !== 'pronto' || !ordemLocal || ordemLocal.relato !== relatoLido || relatoLido.trim().length < 12) return porRegra;
    const validos = new Map(candidatos.map((a) => [a.id, a]));
    const diretos = incisosPorConduta(relatoLido, { base: preferencia, atividade }).filter((id) => validos.has(id));
    return combinarSugestoes(diretos, ordemLocal.ids.filter((id) => validos.has(id)), 6)
      .map(({ id, motivo }) => ({ ...citado(validos.get(id)!), motivo }));
  }, [relatoLido, preferencia, municipioId, atividade, local.estado, ordemLocal, candidatos]);

  const escolhido = (id: string) => artigos.some((a) => a.id === id);
  const incluir = (a: ArtigoCitado) => setArtigos((l) => (l.some((x) => x.id === a.id) ? l : [...l, a]));

  // ---------- Fiscal AI que escreve (servidor) ----------
  const pedirFiscalAi = async (acao: 'redigir' | 'corrigir', textoPedido: string) => {
    setChamando(true);
    setErroIa(null);
    try {
      const idToken = await auth?.currentUser?.getIdToken();
      const res = await fetch('/api/fiscal-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}) },
        body: JSON.stringify({ acao, tipo, relato: textoPedido, atividade, incisos: artigos.filter((a) => ehArtigoDeInfracao(a.id)).map((a) => a.id) }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j) { setErroIa(j?.message || 'O Fiscal AI não respondeu. Tente de novo.'); return false; }
      setTextoEditado(String(j.relato || ''));
      setPendencias(Array.isArray(j.pendencias) ? j.pendencias : []);
      const ids: string[] = Array.isArray(j.incisos) ? j.incisos : [];
      setDaIa(ids);
      setArtigos((l) => [...artigosPorId(ids, { municipioId }).map(citado), ...l.filter((a) => !ehArtigoDeInfracao(a.id))]);
      return true;
    } catch {
      setErroIa('Sem conexão com o Fiscal AI. Verifique a internet.');
      return false;
    } finally {
      setChamando(false);
    }
  };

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

  // ---------- pedaços da tela ----------
  const opcoes = (lista: (ArtigoCitado & { motivo?: 'conduta' | 'fiscal-ai' })[]) => (
    <ul className="space-y-2">
      {lista.filter((a) => !escolhido(a.id)).map((a) => (
        <li key={a.id} className="flex items-start gap-3 rounded-md border border-cartao-borda p-3">
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium text-tinta">
              {a.label} <span className="font-normal text-grafite">· {a.lawTitle.split(' - ')[0]}</span>
              {a.motivo && <span className={cn("ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-xs font-normal", a.motivo === 'conduta' ? "bg-petroleo/10 text-petroleo" : "bg-dourado/15 text-tinta")}>{a.motivo === 'conduta' ? 'conduta reconhecida' : 'Fiscal AI'}</span>}
            </p>
            <p className="mt-0.5 leading-snug text-grafite">{a.texto}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => incluir(a)} aria-label={`Usar ${a.label}`} className="h-10 shrink-0 gap-1 rounded-md"><Plus className="h-4 w-4" /> Usar</Button>
        </li>
      ))}
    </ul>
  );

  const seletorAtividade = (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <Label htmlFor="atividade-fiscal-ai" className="text-sm font-medium text-tinta">Atividade do estabelecimento</Label>
      <select
        id="atividade-fiscal-ai"
        value={atividade ?? ''}
        onChange={(e) => setAtividade((e.target.value || null) as CodigoAtividade | null)}
        className="h-11 w-full min-w-0 flex-1 rounded-md border border-cartao-borda bg-white px-3 text-base text-tinta sm:w-auto sm:text-sm"
      >
        <option value="">Todas as atividades</option>
        {ATIVIDADES.filter((a) => a.codigo !== 'GERAL').map((a) => <option key={a.codigo} value={a.codigo}>{a.nome}</option>)}
      </select>
    </div>
  );

  const escolhaDocumento = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DOCUMENTOS.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={tipo === d.id}
            onClick={() => { setTipo(d.id); setTextoEditado(null); if (modo === 'guiado') setEtapa(d.id === 'infração' ? 'fato' : 'fato-livre'); }}
            className={cn("flex min-h-12 items-center justify-center gap-2 rounded-md border px-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-petroleo/40", tipo === d.id ? "border-petroleo bg-petroleo text-white" : "border-cartao-borda bg-white text-tinta hover:bg-faixa")}
          >
            <d.icone aria-hidden strokeWidth={1.75} className="h-4 w-4 shrink-0" /> {d.rotulo}
          </button>
        ))}
      </div>
      {seletorAtividade}
    </div>
  );

  const campoRelatoLivre = (rotulo: string, exemplo: string) => (
    <>
      <Textarea aria-label={rotulo} value={relato} onChange={(e) => setRelato(e.target.value)} placeholder={exemplo} className="min-h-32 rounded-md text-base" />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button type="button" variant={gravando ? "destructive" : "outline"} onClick={alternar} className="min-h-11 gap-2 rounded-md">
          {gravando ? <><Square className="h-4 w-4 fill-current" /> Parar</> : <><Mic className="h-4 w-4" /> Ditar</>}
        </Button>
        {relato && <Button type="button" variant="ghost" onClick={() => setRelato("")} className="min-h-11 gap-2 rounded-md text-grafite"><Trash2 className="h-4 w-4" /> Limpar</Button>}
      </div>
    </>
  );

  const blocoIncisos = (
    <div className="space-y-4">
      {artigos.length > 0 && (
        <ul aria-label="Artigos escolhidos" className="space-y-2">
          {artigos.map((a) => (
            <li key={a.id} className="flex items-start gap-3 rounded-md border border-petroleo bg-faixa p-3 text-sm">
              <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-petroleo" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-tinta">
                  {a.label} <span className="font-normal text-grafite">· {a.lawTitle.split(' - ')[0]}</span>
                  {daIa.includes(a.id) && <span className="ml-2 inline-block rounded-full bg-dourado/15 px-2 py-0.5 align-middle text-xs font-normal text-tinta">sugerido pelo Fiscal AI — confira</span>}
                </p>
                <p className="mt-0.5 leading-snug text-grafite">{a.texto}</p>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={() => setArtigos((l) => l.filter((x) => x.id !== a.id))} aria-label={`Retirar ${a.label}`} className="h-10 w-10 shrink-0"><X className="h-4 w-4" /></Button>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3 rounded-md border border-cartao-borda bg-papel/40 p-3">
        {modo === 'manual' && seletorAtividade}
        {local.estado === 'desligado' && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <p className="flex-1 text-sm text-grafite">Sugestões mais precisas: baixa uma vez (120 MB, use o Wi-Fi).</p>
            <Button type="button" variant="outline" size="sm" onClick={ligarLocal} className="h-10 gap-2 rounded-md"><Sparkles className="h-4 w-4" /> Ligar sugestões</Button>
          </div>
        )}
        {local.estado === 'baixando' && (
          <div className="space-y-1.5" role="status">
            <p className="flex items-center gap-2 text-sm text-tinta"><Loader2 className="h-4 w-4 animate-spin" /> Preparando as sugestões… {Math.round(local.progresso * 100)}%</p>
            <div className="h-2 overflow-hidden rounded-full bg-cartao-borda"><div className="h-full bg-petroleo transition-all" style={{ width: `${Math.round(local.progresso * 100)}%` }} /></div>
          </div>
        )}
        {local.estado === 'pronto' && <p className="text-xs text-grafite"><Sparkles aria-hidden className="mr-1 inline h-3.5 w-3.5 text-dourado" /> Sugestões ligadas (só incisos da lista oficial).</p>}
        {local.estado === 'erro' && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <p className="flex-1 text-sm text-grafite">Não foi possível preparar as sugestões agora. Na primeira vez é preciso internet.</p>
            <Button type="button" variant="outline" onClick={ligarLocal} className="min-h-11 rounded-md">Tentar de novo</Button>
          </div>
        )}
      </div>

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
  );

  const acoesFinais = (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Switch id="redacao-maiusculas" checked={maiusculas} onCheckedChange={setMaiusculas} />
        <Label htmlFor="redacao-maiusculas" className="text-sm font-normal text-grafite">Tudo em maiúsculas</Label>
      </div>
      {faltaInfracao && <p className="text-sm text-tinta">Para o Auto de Infração, escolha antes ao menos um inciso de infração.</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={faltaInfracao || !texto.trim()} onClick={() => onUsar({ tipo, texto: final.replace(/\n/g, '<br>'), fundamentacao, artigos })} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro"><FileCheck className="h-4 w-4" /> {rotuloUsar}</Button>
        <Button type="button" variant="outline" disabled={!texto.trim()} onClick={copiar} className="min-h-11 gap-2 rounded-md">{copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copiado ? 'Copiado' : 'Copiar'}</Button>
      </div>
    </div>
  );

  const listaIncisos = listaAberta && (
    <EscolherEnquadramento
      aberto
      onOpenChange={setListaAberta}
      incisos={incisos}
      selecionados={artigos.filter((a) => ehArtigoDeInfracao(a.id)).map((a) => a.id)}
      onConfirmar={(ids) => setArtigos((l) => [...artigosPorId(ids, { municipioId }).map(citado), ...l.filter((a) => !ehArtigoDeInfracao(a.id))])}
    />
  );

  // ===================== MANUAL: uma página só =====================
  if (modo === 'manual') {
    return (
      <div className="space-y-4">
        <Passo n={1} titulo="Qual documento?">{escolhaDocumento}</Passo>
        <Passo n={2} titulo={tipo === 'infração' ? "O que foi constatado?" : "O que foi encontrado?"}>
          {campoRelatoLivre("O que foi encontrado", "Ex.: medicamentos vencidos na prateleira de venda ao público.")}
        </Passo>
        <Passo n={3} titulo="Quais incisos?">{blocoIncisos}</Passo>
        <Passo n={4} titulo="Texto pronto">
          {!textoBase ? <p className="text-sm text-grafite">Aparece aqui depois que você contar o que foi encontrado.</p> : (
            <div className="space-y-3">
              <p className="whitespace-pre-wrap rounded-md border border-cartao-borda p-4 font-serif text-base leading-relaxed text-tinta">{final}</p>
              {acoesFinais}
            </div>
          )}
        </Passo>
        {listaIncisos}
      </div>
    );
  }

  // ===================== GUIADO e FISCAL AI: passo a passo =====================
  const o = ocorrencias[atual] ?? ocorrencias[0];
  const mudarOcorrencia = (parte: Partial<OcorrenciaRelato>) => {
    setOcorrencias((l) => l.map((x, j) => (j === atual ? { ...x, ...parte } : x)));
    setTextoEditado(null);
  };
  const ehDaInfracao = (ETAPAS_DA_INFRACAO as Etapa[]).includes(etapa);

  // O que falta para seguir adiante (só o essencial; o resto é opcional).
  const falta = (() => {
    if (etapa === 'fato' && o.verbos.length === 0 && !o.outroVerbo.trim()) return 'Marque o que o estabelecimento fazia.';
    if (etapa === 'fato' && !o.oQue.trim()) return 'Diga o quê (produto, serviço ou local).';
    if (etapa === 'fato-livre' && relato.trim().length < 12) return 'Conte o que foi encontrado.';
    return null;
  })();

  const irPara = (e: Etapa) => { setEtapa(e); setErroIa(null); };
  const proximo = async () => {
    if (etapa === 'relato-curto') {
      if (await pedirFiscalAi('redigir', relato)) irPara('revisao');
      return;
    }
    const seguinte = etapas[indice + 1];
    if (seguinte) irPara(seguinte);
  };
  const voltar = () => { const anterior = etapas[indice - 1]; if (anterior) irPara(anterior); };
  const outraInfracao = () => {
    setOcorrencias((l) => [...l, ocorrenciaVazia()]);
    setAtual(ocorrencias.length);
    setTextoEditado(null);
    irPara('fato');
  };

  const tituloEtapa: Record<Etapa, { titulo: string; dica?: string }> = {
    'fato-livre': { titulo: 'O que foi encontrado?' },
    'relato-curto': { titulo: 'Conte em poucas palavras', dica: 'Diga o que viu, onde, quais produtos (quantidade, marca, lote, validade) e se houve apreensão. O Fiscal AI não inventa: o que faltar ele marca para você completar.' },
    revisao: { titulo: 'Revise o texto e os incisos', dica: 'Leia com atenção. Você pode corrigir o texto à vontade; só entra no documento o que estiver aqui.' },
    ...TITULO_ETAPA,
  };

  return (
    <div className="space-y-4">
      {/* progresso */}
      <div className="space-y-1.5">
        <p className="text-sm text-grafite">Etapa {indice + 1} de {etapas.length}</p>
        <div className="flex gap-1.5" aria-hidden>
          {etapas.map((e, k) => <span key={e} className={cn("h-1.5 flex-1 rounded-full", k <= indice ? "bg-petroleo" : "bg-cartao-borda")} />)}
        </div>
      </div>

      {ehDaInfracao && ocorrencias.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {ocorrencias.map((x, k) => (
            <button key={k} type="button" aria-pressed={k === atual} onClick={() => setAtual(k)} className={cn("min-h-9 rounded-full border px-3 text-sm", k === atual ? "border-petroleo bg-petroleo text-white" : "border-cartao-borda bg-white text-tinta", !ocorrenciaCompleta(x) && k !== atual && "border-dashed")}>
              Infração {k + 1}
            </button>
          ))}
          <Button type="button" variant="ghost" size="sm" onClick={() => { setOcorrencias((l) => l.filter((_, j) => j !== atual)); setAtual(0); setTextoEditado(null); }} className="h-9 gap-1.5 text-grafite">
            <Trash2 className="h-4 w-4" /> Retirar a infração {atual + 1}
          </Button>
        </div>
      )}

      <Passo titulo={(ehDaInfracao && ocorrencias.length > 1 ? `Infração ${atual + 1} — ` : '') + tituloEtapa[etapa].titulo} dica={tituloEtapa[etapa].dica}>
        {indice === 0 && (
          <div className="mb-4 space-y-3 border-b border-cartao-borda pb-4">
            {escolherDocumento ? escolhaDocumento : seletorAtividade}
          </div>
        )}
        {etapa === 'fato-livre' && campoRelatoLivre("O que foi encontrado", "Ex.: medicamentos vencidos na prateleira de venda ao público.")}
        {etapa === 'relato-curto' && campoRelatoLivre("Relato curto", "Ex.: tabacaria vendendo 3 vapes Side na prateleira do caixa, sem nota; apreendidos no Termo 12/2026.")}
        {ehDaInfracao && <CamposOcorrencia key={`${atual}-${etapa}`} o={o} onChange={mudarOcorrencia} etapa={etapa as EtapaOcorrencia} />}
        {etapa === 'fato' && (
          <Button type="button" variant="outline" onClick={outraInfracao} className="mt-4 min-h-11 gap-2 rounded-md">
            <Plus className="h-4 w-4" /> Houve outra infração? Adicionar
          </Button>
        )}

        {etapa === 'revisao' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="texto-revisao" className="text-sm font-medium text-tinta">Texto do relato</Label>
              <Textarea
                id="texto-revisao"
                value={texto}
                onChange={(e) => setTextoEditado(e.target.value)}
                placeholder={modo === 'ia' ? 'Volte uma etapa e peça ao Fiscal AI para escrever.' : 'Preencha as etapas anteriores.'}
                className="min-h-44 rounded-md font-serif text-base leading-relaxed"
              />
              <div className="flex flex-wrap gap-2">
                {modo === 'guiado' && (
                  <Button type="button" onClick={() => pedirFiscalAi('corrigir', texto)} disabled={chamando || texto.trim().length < 12} className="min-h-11 gap-2 rounded-md bg-petroleo text-white hover:bg-petroleo-escuro">
                    {chamando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} Fiscal AI: corrigir e ajustar
                  </Button>
                )}
                {modo === 'ia' && (
                  <Button type="button" variant="outline" onClick={() => pedirFiscalAi('redigir', relato)} disabled={chamando || relato.trim().length < 8} className="min-h-11 gap-2 rounded-md">
                    {chamando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Escrever de novo
                  </Button>
                )}
                {modo === 'guiado' && textoEditado !== null && (
                  <Button type="button" variant="ghost" onClick={() => { setTextoEditado(null); setPendencias([]); }} className="min-h-11 gap-2 rounded-md text-grafite">
                    <RotateCcw className="h-4 w-4" /> Voltar ao texto do formulário
                  </Button>
                )}
              </div>
              {erroIa && <p role="alert" className="text-sm text-red-700">{erroIa}</p>}
              {pendencias.length > 0 && (
                <div className="rounded-md border border-dourado bg-dourado/10 p-3 text-sm text-tinta">
                  <p className="font-medium">Falta completar:</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5">{pendencias.map((p, k) => <li key={k}>{p}</li>)}</ul>
                </div>
              )}
              {/\[preencher/i.test(texto) && <p className="text-sm text-tinta">O texto ainda tem trechos <strong>[preencher: …]</strong>. Complete ou apague antes de usar.</p>}
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-tinta">Incisos</p>
              {blocoIncisos}
            </div>
            {acoesFinais}
          </div>
        )}
      </Passo>

      {/* navegação */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="outline" onClick={voltar} disabled={indice === 0 || chamando} className="min-h-11 gap-2 rounded-md">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Button>
        {etapa !== 'revisao' && (
          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            {falta && <p className="text-sm text-grafite">{falta}</p>}
            {etapa === 'relato-curto' && erroIa && <p role="alert" className="w-full text-right text-sm text-red-700">{erroIa}</p>}
            <Button type="button" onClick={proximo} disabled={!!falta || chamando || (etapa === 'relato-curto' && relato.trim().length < 8)} className="min-h-11 gap-2 rounded-md bg-petroleo text-white hover:bg-petroleo-escuro">
              {etapa === 'relato-curto'
                ? (chamando ? <><Loader2 className="h-4 w-4 animate-spin" /> Escrevendo…</> : <><Sparkles className="h-4 w-4" /> Escrever com o Fiscal AI</>)
                : <>Próximo <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </div>
        )}
      </div>

      {listaIncisos}
    </div>
  );
}

/** Tipo de redação correspondente ao tipo de documento do formulário. */
export function tipoRedacaoDoTermo(tipoTermo: string): TipoRedacao {
  const t = (tipoTermo || '').toUpperCase();
  if (t.includes('INFRAÇÃO')) return 'infração';
  if (t.includes('APREENSÃO') || t.includes('INUTILIZAÇÃO')) return 'apreensão';
  if (t.includes('INTERDIÇÃO') && !t.includes('DESINTERDIÇÃO')) return 'interdição';
  return 'intimação';
}

/** A mesma redação, aberta pelo botão Fiscal AI do formulário de autuação. */
export function RedacaoAutosDialog({ aberto, onOpenChange, tipoInicial, modo = 'guiado', onApply }: {
  aberto: boolean;
  onOpenChange: (v: boolean) => void;
  tipoInicial?: TipoRedacao;
  modo?: ModoRedacao;
  onApply: (texto: string, fundamentacao?: string, artigos?: ArtigoCitado[]) => void;
}) {
  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] gap-4 overflow-y-auto bg-faixa sm:max-w-2xl">
        <div className="pr-8">
          <DialogTitle className="font-serif text-xl">{NOME_MODO[modo].titulo}</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-grafite">{NOME_MODO[modo].descricao}</DialogDescription>
        </div>
        {aberto && <RedacaoAutos key={modo} modo={modo} rotuloUsar="Pôr no documento" tipoInicial={tipoInicial} onUsar={({ texto, fundamentacao, artigos }) => { onApply(texto, fundamentacao, artigos); onOpenChange(false); }} />}
      </DialogContent>
    </Dialog>
  );
}
