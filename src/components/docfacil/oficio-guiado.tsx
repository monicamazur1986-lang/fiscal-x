"use client"

/**
 * DOC FÁCIL — redação guiada do ofício, passo a passo:
 *   1. Para quem?  2. O quê?  3. Quando, onde e detalhes  4. Revisão (+ Fiscal AI)
 * O texto é montado em lib/oficio-guiado.ts; o Fiscal AI revisa só o corpo.
 */
import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, ArrowRight, Loader2, RotateCcw, Sparkles, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { useAuth } from "@/hooks/use-auth"
import { useAppConfig } from "@/hooks/use-app-config"
import { auth } from "@/lib/firebase"
import { cn } from "@/lib/utils"
import {
  FINALIDADES, ROTULOS_FINALIDADE, TIPOS_DESTINATARIO, contaAlgo, corpoParaTexto, dadosVazios, enderecamento,
  fecho, localEData, montarCorpo, montarHtml, textoParaCorpo, tratamento, vocativo, type DadosOficio,
} from "@/lib/oficio-guiado"

type Etapa = 'para-quem' | 'o-que' | 'detalhes' | 'revisao';
const ETAPAS: Etapa[] = ['para-quem', 'o-que', 'detalhes', 'revisao'];
const TITULOS: Record<Etapa, { titulo: string; dica: string }> = {
  'para-quem': { titulo: 'Para quem?', dica: 'Com isso o sistema escolhe o tratamento, a saudação e o fecho certos.' },
  'o-que': { titulo: 'O quê?', dica: 'O motivo do ofício, em poucas palavras. Não precisa caprichar: dá para revisar no final.' },
  'detalhes': { titulo: 'Quando, onde e detalhes', dica: 'Tudo opcional. Preencha só o que se aplica.' },
  'revisao': { titulo: 'Revisão', dica: 'Confira o texto. Você pode editar à vontade ou pedir ao Fiscal AI para corrigir e ajustar.' },
};
const PRAZOS = ['5', '10', '15', '30'];
const CHAVE_CARGO = 'docfacil.cargoAssinante';

const Chip = ({ marcado, onClick, children }: { marcado: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" aria-pressed={marcado} onClick={onClick}
    className={cn("min-h-10 rounded-full border px-3 text-sm", marcado ? "border-petroleo bg-petroleo text-white" : "border-cartao-borda bg-white text-tinta hover:bg-faixa")}>
    {children}
  </button>
);
const Campo = ({ rotulo, dica, children }: { rotulo: string; dica?: string; children: React.ReactNode }) => (
  <label className="block space-y-1">
    <span className="text-sm font-medium text-tinta">{rotulo}</span>
    {children}
    {dica && <span className="block text-xs text-grafite">{dica}</span>}
  </label>
);

export type ResultadoOficio = { destinatario: string; assunto: string; html: string };

export function OficioGuiado({ tipoDocumento = 'Ofício', onUsar }: { tipoDocumento?: string; onUsar: (r: ResultadoOficio) => void }) {
  const { profile } = useAuth();
  const { config } = useAppConfig();
  const [d, setD] = useState<DadosOficio>(() => dadosVazios(profile?.displayName || '', (typeof window !== 'undefined' && localStorage.getItem(CHAVE_CARGO)) || 'Fiscal Sanitário'));
  const [etapa, setEtapa] = useState<Etapa>('para-quem');
  const [corpoEditado, setCorpoEditado] = useState<string | null>(null);
  const [daIa, setDaIa] = useState(false);
  const [pendencias, setPendencias] = useState<string[]>([]);
  const [chamando, setChamando] = useState(false);
  const [erroIa, setErroIa] = useState<string | null>(null);

  useEffect(() => { if (profile?.displayName && !d.assinante) setD((x) => ({ ...x, assinante: profile.displayName! })); }, [profile?.displayName]); // eslint-disable-line react-hooks/exhaustive-deps

  const muda = <K extends keyof DadosOficio>(k: K, v: DadosOficio[K]) => setD((x) => ({ ...x, [k]: v }));
  const rot = ROTULOS_FINALIDADE[d.finalidade];
  const corpoDoFormulario = useMemo(() => corpoParaTexto(montarCorpo(d)), [d]);
  const corpo = corpoEditado ?? corpoDoFormulario;
  const municipio = config.municipioNome || '';

  const indice = ETAPAS.indexOf(etapa);
  const principal = contaAlgo(d.finalidade) ? d.fatos : d.pedido;
  const falta =
    etapa === 'para-quem' ? (!d.nome.trim() && !d.orgao.trim() ? 'Informe ao menos o nome ou o órgão do destinatário.' : null)
    : etapa === 'o-que' ? (!d.assunto.trim() ? 'Escreva o assunto.' : principal.trim().length < 4 ? `Preencha "${contaAlgo(d.finalidade) ? rot.fatos : rot.pedido}".` : null)
    : null;

  const avancar = () => { if (!falta) { if (etapa === 'detalhes') setCorpoEditado(null); setEtapa(ETAPAS[indice + 1]); } };

  const revisarComIa = async () => {
    setChamando(true); setErroIa(null);
    try {
      const idToken = await auth?.currentUser?.getIdToken();
      const res = await fetch('/api/fiscal-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}) },
        body: JSON.stringify({ acao: 'oficio', tipoDocumento, tratamento: tratamento(d), destinatario: enderecamento(d), assunto: d.assunto, finalidade: d.finalidade, corpo }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j) { setErroIa(j?.message || 'O Fiscal AI não respondeu. Tente de novo.'); return; }
      const pars: string[] = Array.isArray(j.paragrafos) ? j.paragrafos : [];
      if (pars.length) setCorpoEditado(pars.join('\n\n'));
      setPendencias(Array.isArray(j.pendencias) ? j.pendencias : []);
      setDaIa(true);
    } catch {
      setErroIa('Sem conexão com o Fiscal AI. Verifique a internet.');
    } finally {
      setChamando(false);
    }
  };

  const usar = () => {
    try { localStorage.setItem(CHAVE_CARGO, d.cargoAssinante); } catch { /* sem armazenamento local */ }
    onUsar({ destinatario: enderecamento(d).toUpperCase(), assunto: d.assunto.trim(), html: montarHtml(d, textoParaCorpo(corpo), municipio) });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-sm text-grafite">Etapa {indice + 1} de {ETAPAS.length}</p>
        <div className="flex gap-1.5" aria-hidden>
          {ETAPAS.map((e, k) => <span key={e} className={cn("h-1.5 flex-1 rounded-full", k <= indice ? "bg-petroleo" : "bg-cartao-borda")} />)}
        </div>
      </div>

      <section className="space-y-4 rounded-lg border border-cartao-borda bg-white p-4 sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-tinta">{TITULOS[etapa].titulo}</h2>
          <p className="text-sm text-grafite">{TITULOS[etapa].dica}</p>
        </div>

        {etapa === 'para-quem' && (
          <>
            <div className="flex flex-wrap gap-2">
              {TIPOS_DESTINATARIO.map((t) => (
                <Chip key={t.id} marcado={d.destTipo === t.id} onClick={() => setD((x) => ({ ...x, destTipo: t.id, superior: t.id === 'autoridade' }))}>{t.rotulo}</Chip>
              ))}
            </div>
            <p className="text-xs text-grafite">{TIPOS_DESTINATARIO.find((t) => t.id === d.destTipo)?.dica}</p>
            <div className="flex gap-2">
              <Chip marcado={d.genero === 'm'} onClick={() => muda('genero', 'm')}>Senhor</Chip>
              <Chip marcado={d.genero === 'f'} onClick={() => muda('genero', 'f')}>Senhora</Chip>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Nome"><Input value={d.nome} onChange={(e) => muda('nome', e.target.value)} placeholder="ex.: João da Silva" /></Campo>
              <Campo rotulo="Cargo ou função"><Input value={d.cargo} onChange={(e) => muda('cargo', e.target.value)} placeholder="ex.: Responsável Técnico, Promotor de Justiça" /></Campo>
              <Campo rotulo="Órgão ou estabelecimento"><Input value={d.orgao} onChange={(e) => muda('orgao', e.target.value)} placeholder="ex.: Farmácia Central Ltda." /></Campo>
              <Campo rotulo="Endereço (opcional)"><Input value={d.endereco} onChange={(e) => muda('endereco', e.target.value)} placeholder="ex.: Rua XV de Novembro, 100 – Centro" /></Campo>
            </div>
            <label className="flex items-start gap-2 text-sm text-tinta">
              <input type="checkbox" className="mt-1 h-4 w-4" checked={d.superior} onChange={(e) => muda('superior', e.target.checked)} />
              <span>É autoridade de hierarquia superior <span className="text-grafite">(o fecho fica "Respeitosamente"; senão, "Atenciosamente")</span></span>
            </label>
          </>
        )}

        {etapa === 'o-que' && (
          <>
            <div className="flex flex-wrap gap-2">
              {FINALIDADES.map((f) => <Chip key={f.id} marcado={d.finalidade === f.id} onClick={() => muda('finalidade', f.id)}>{f.rotulo}</Chip>)}
            </div>
            <Campo rotulo="Assunto" dica="Uma linha, como um título. ex.: Solicitação de documentos para licenciamento sanitário">
              <Input value={d.assunto} onChange={(e) => muda('assunto', e.target.value)} />
            </Campo>
            {contaAlgo(d.finalidade) ? (
              <>
                <Campo rotulo={rot.fatos} dica={rot.fatosDica}><Textarea rows={3} value={d.fatos} onChange={(e) => muda('fatos', e.target.value)} /></Campo>
                <Campo rotulo={rot.pedido} dica={rot.pedidoDica}><Textarea rows={2} value={d.pedido} onChange={(e) => muda('pedido', e.target.value)} /></Campo>
              </>
            ) : (
              <>
                <Campo rotulo={rot.pedido} dica={rot.pedidoDica}><Textarea rows={3} value={d.pedido} onChange={(e) => muda('pedido', e.target.value)} /></Campo>
                <Campo rotulo={rot.fatos} dica={rot.fatosDica}><Textarea rows={2} value={d.fatos} onChange={(e) => muda('fatos', e.target.value)} /></Campo>
              </>
            )}
          </>
        )}

        {etapa === 'detalhes' && (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Quando?" dica="data do fato, da vistoria ou da reunião"><Input value={d.quando} onChange={(e) => muda('quando', e.target.value)} placeholder="ex.: 15/01/2027, às 9h" /></Campo>
              <Campo rotulo="Onde?" dica="local do fato ou da reunião"><Input value={d.onde} onChange={(e) => muda('onde', e.target.value)} placeholder="ex.: na sede da Vigilância Sanitária" /></Campo>
            </div>
            <Campo rotulo="Prazo para atender">
              <div className="flex flex-wrap items-center gap-2">
                <Chip marcado={!d.prazo} onClick={() => muda('prazo', '')}>Sem prazo</Chip>
                {PRAZOS.map((p) => <Chip key={p} marcado={d.prazo === p} onClick={() => muda('prazo', p)}>{p} dias</Chip>)}
                <Input className="h-10 w-40" value={PRAZOS.includes(d.prazo) ? '' : d.prazo} onChange={(e) => muda('prazo', e.target.value)} placeholder="outro (ex.: 48 horas)" />
              </div>
            </Campo>
            <Campo rotulo="Referência" dica="o que motivou este ofício: ofício recebido, processo, protocolo, denúncia"><Input value={d.referencia} onChange={(e) => muda('referencia', e.target.value)} placeholder="ex.: Ofício nº 8/2026 – 4ª Regional de Saúde" /></Campo>
            <Campo rotulo="Anexos" dica="um por linha"><Textarea rows={2} value={d.anexos} onChange={(e) => muda('anexos', e.target.value)} placeholder="ex.: cópia do Auto de Infração nº 12/2026" /></Campo>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Quem assina"><Input value={d.assinante} onChange={(e) => muda('assinante', e.target.value)} /></Campo>
              <Campo rotulo="Cargo de quem assina"><Input value={d.cargoAssinante} onChange={(e) => muda('cargoAssinante', e.target.value)} /></Campo>
            </div>
          </div>
        )}

        {etapa === 'revisao' && (
          <div className="space-y-3">
            <div className="space-y-1 rounded-md bg-faixa p-3 text-sm text-tinta">
              <p className="text-right">{localEData(municipio)}</p>
              <p><span className="text-grafite">Destinatário:</span> {enderecamento(d) || '—'}</p>
              <p><span className="text-grafite">Assunto:</span> {d.assunto}</p>
              <p className="pt-1">{vocativo(d)}</p>
            </div>
            <Textarea id="corpo-oficio" rows={10} value={corpo} onChange={(e) => setCorpoEditado(e.target.value)} className="text-sm leading-relaxed" aria-label="Texto do ofício" />
            <div className="rounded-md bg-faixa p-3 text-sm text-tinta">
              <p>{fecho(d)}</p>
              <p className="pt-2 text-center">{d.assinante || '[nome de quem assina]'}<br />{d.cargoAssinante}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={revisarComIa} disabled={chamando} className="min-h-11 gap-2 rounded-md">
                {chamando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Fiscal AI: corrigir e ajustar
              </Button>
              {corpoEditado !== null && (
                <Button type="button" variant="ghost" onClick={() => { setCorpoEditado(null); setDaIa(false); setPendencias([]); }} className="min-h-11 gap-2 rounded-md text-grafite">
                  <RotateCcw className="h-4 w-4" /> Voltar ao texto do formulário
                </Button>
              )}
            </div>
            {erroIa && <p role="alert" className="text-sm text-red-700">{erroIa}</p>}
            {daIa && !erroIa && <p className="text-sm text-grafite">Texto revisado pelo Fiscal AI. Leia antes de usar.</p>}
            {pendencias.length > 0 && (
              <div className="rounded-md border border-dourado bg-dourado/10 p-3 text-sm text-tinta">
                <p className="font-medium">Falta completar:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5">{pendencias.map((p, k) => <li key={k}>{p}</li>)}</ul>
              </div>
            )}
            {/\[preencher/i.test(corpo) && <p className="text-sm text-tinta">O texto ainda tem trechos <strong>[preencher: …]</strong>. Complete ou apague antes de usar.</p>}
          </div>
        )}

        {falta && etapa !== 'revisao' && <p className="text-sm text-grafite">{falta}</p>}
      </section>

      <div className="flex flex-wrap justify-between gap-2">
        <Button type="button" variant="outline" disabled={indice === 0} onClick={() => setEtapa(ETAPAS[indice - 1])} className="min-h-11 gap-2 rounded-md">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Button>
        {etapa === 'revisao' ? (
          <Button type="button" onClick={usar} className="min-h-11 gap-2 rounded-md"><Check className="h-4 w-4" /> Pôr no documento</Button>
        ) : (
          <Button type="button" onClick={avancar} disabled={!!falta} className="min-h-11 gap-2 rounded-md">Avançar <ArrowRight className="h-4 w-4" /></Button>
        )}
      </div>
    </div>
  );
}

export function OficioGuiadoDialog({ aberto, onOpenChange, tipoDocumento, onApply }: {
  aberto: boolean;
  onOpenChange: (v: boolean) => void;
  tipoDocumento?: string;
  onApply: (r: ResultadoOficio) => void;
}) {
  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] gap-4 overflow-y-auto bg-faixa sm:max-w-2xl">
        <div className="pr-8">
          <DialogTitle className="font-serif text-xl">Redação guiada</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-grafite">Responda às perguntas e o {tipoDocumento?.toLowerCase() || 'ofício'} sai montado no padrão oficial. O texto atual do editor será substituído.</DialogDescription>
        </div>
        {aberto && <OficioGuiado tipoDocumento={tipoDocumento} onUsar={(r) => { onApply(r); onOpenChange(false); }} />}
      </DialogContent>
    </Dialog>
  );
}
