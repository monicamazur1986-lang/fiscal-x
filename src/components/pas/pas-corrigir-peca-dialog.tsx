"use client"

import { useEffect, useRef, useState } from "react"
import { format } from "date-fns"
import { AlertTriangle, Check, Loader2, Paperclip, Plus, Trash2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RichTextEditor } from "@/components/rich-text-editor"
import { CampoAssinatura } from "@/components/pas/campo-assinatura"
import { FolhaPas, type IdentificacaoFolha } from "@/components/pas/folha-pas"
import { useAuth } from "@/hooks/use-auth"
import type { PasPeca } from "@/lib/types"

type Anexo = { nome: string; url?: string; file?: File };

export type CorrecaoPeca = {
  dados: Partial<PasPeca>;
  motivo: string;
};

/**
 * CORRIGIR UMA PEÇA JÁ LAVRADA — título, texto, data, anexos e quem assina.
 *
 * A assinatura vale para o teor que foi assinado: mudou qualquer coisa, ela
 * cai e a peça precisa ser assinada de novo. O teor anterior vai para o
 * histórico (ver corrigirPeca em use-pas.ts).
 */
export function PasCorrigirPecaDialog({ peca, soAnexo, identificacao, enviarArquivo, onSalvar, onFechar }: {
  peca: PasPeca | null;
  /** A peça É o arquivo anexado (documento de origem, TIP, "já pronto"): não
   *  tem folha própria para redigir nem assinar, só arquivo, título e data. */
  soAnexo: boolean;
  identificacao: IdentificacaoFolha;
  enviarArquivo: (file: File) => Promise<string>;
  /** Grava; em caso de erro deve lançar, e o diálogo continua aberto. */
  onSalvar: (peca: PasPeca, correcao: CorrecaoPeca) => Promise<void>;
  onFechar: () => void;
}) {
  const { profile } = useAuth();
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [data, setData] = useState("");
  const [principal, setPrincipal] = useState<Anexo | null>(null);
  const [extras, setExtras] = useState<Anexo[]>([]);
  const [novaAssinatura, setNovaAssinatura] = useState<string | undefined>();
  const [noPapel, setNoPapel] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const principalRef = useRef<HTMLInputElement>(null);
  const extraRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!peca) return;
    setTitulo(peca.titulo);
    setTexto(peca.conteudoHtml);
    setData(format(new Date(peca.criadoEm), "yyyy-MM-dd"));
    setPrincipal(peca.anexoUrl ? { nome: 'Documento anexado', url: peca.anexoUrl } : null);
    setExtras(peca.anexosAdicionais || []);
    setNovaAssinatura(undefined);
    setNoPapel(!!peca.assinadoForaDoSistema && !peca.assinaturaUrl);
    setMotivo("");
    setErro("");
    // Só ao abrir outra peça: uma atualização do banco no meio da correção
    // não pode apagar o que está sendo digitado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peca?.id]);

  if (!peca) return null;

  const dataOriginal = format(new Date(peca.criadoEm), "yyyy-MM-dd");
  const mudouAnexos = !!principal?.file || (!principal && !!peca.anexoUrl)
    || JSON.stringify(extras.map((a) => [a.nome, a.url])) !== JSON.stringify((peca.anexosAdicionais || []).map((a) => [a.nome, a.url]));
  const mudouTeor = titulo.trim() !== peca.titulo || texto !== peca.conteudoHtml || data !== dataOriginal || mudouAnexos;
  const assinaturaAtual = novaAssinatura || (mudouTeor ? undefined : peca.assinaturaUrl);
  // Peça que nunca teve assinatura nem marca de papel (juntada gerada pelo
  // próprio sistema) não passa a exigir uma só por ter sido corrigida.
  const exigeAssinatura = !soAnexo && (!!peca.assinaturaUrl || !!peca.assinadoForaDoSistema);
  const assinaturaCaiu = mudouTeor && !!peca.assinaturaUrl && !novaAssinatura && !noPapel;
  const assinada = !!assinaturaAtual || noPapel;
  const mudouAssinatura = !!novaAssinatura || noPapel !== (!!peca.assinadoForaDoSistema && !peca.assinaturaUrl);
  const podeSalvar = (mudouTeor || mudouAssinatura) && !!titulo.trim() && !!data && (!exigeAssinatura || assinada) && (!soAnexo || !!principal);
  const nome = novaAssinatura ? (profile?.displayName || peca.criadoPorNome) : peca.autoridadeNome || peca.criadoPorNome;

  const salvar = async () => {
    setSalvando(true);
    setErro("");
    try {
      const dados: Partial<PasPeca> = {};
      if (titulo.trim() !== peca.titulo) dados.titulo = titulo.trim();
      if (soAnexo && peca.tipo !== 'documento_origem') dados.soAnexo = true;
      if (texto !== peca.conteudoHtml) dados.conteudoHtml = texto;
      // Meio-dia local: meia-noite em UTC cairia no dia anterior no Brasil.
      if (data !== dataOriginal) dados.criadoEm = new Date(`${data}T12:00:00`).toISOString();
      if (mudouAnexos) {
        dados.anexoUrl = principal?.file ? await enviarArquivo(principal.file) : principal?.url;
        const enviados: { url: string; nome: string }[] = [];
        for (const a of extras) {
          // eslint-disable-next-line no-await-in-loop -- poucos arquivos, e a ordem importa
          enviados.push({ nome: a.nome.trim() || 'Anexo', url: a.url || await enviarArquivo(a.file!) });
        }
        dados.anexosAdicionais = enviados.length ? enviados : undefined;
      }
      if (novaAssinatura) {
        dados.assinaturaUrl = novaAssinatura;
        dados.assinadoForaDoSistema = undefined;
        // Quem assina a correção passa a responder pela peça.
        dados.criadoPorUid = profile!.uid;
        dados.criadoPorNome = nome;
      } else if (!soAnexo && noPapel) {
        dados.assinaturaUrl = undefined;
        dados.assinadoForaDoSistema = true;
      } else if (!noPapel && peca.assinadoForaDoSistema && !soAnexo) {
        dados.assinadoForaDoSistema = undefined;
      }
      await onSalvar(peca, { dados, motivo });
      onFechar();
    } catch (e) {
      console.error('Erro ao corrigir a peça do PAS:', e);
      const semPermissao = (e as { code?: string })?.code === 'permission-denied';
      setErro(semPermissao
        ? 'O banco de dados recusou a correção: as novas regras de acesso ainda não foram publicadas, ou você não tem permissão neste processo.'
        : e instanceof Error ? e.message : 'Não foi possível salvar. Tente de novo.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open onOpenChange={(v) => { if (!v && !salvando) onFechar(); }}>
      <DialogContent className="max-h-[92vh] w-[95vw] overflow-y-auto sm:max-w-[900px]">
        <DialogHeader>
          <DialogTitle className="font-serif">Corrigir peça nº {peca.numero}</DialogTitle>
          <DialogDescription>
            {soAnexo ? 'Troque o arquivo, o título ou a data.' : 'Clique no texto da folha para alterar.'} A versão atual fica guardada no histórico da peça.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="space-y-1.5">
            <Label htmlFor="corrigir-titulo" className="text-sm text-grafite">Título</Label>
            <Input id="corrigir-titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} className="h-11 rounded-md bg-white" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="corrigir-data" className="text-sm text-grafite">Data do ato</Label>
            <Input id="corrigir-data" type="date" value={data} onChange={(e) => setData(e.target.value)} className="h-11 rounded-md bg-white" />
          </div>
        </div>

        {!soAnexo && (
          <FolhaPas
            identificacao={identificacao}
            titulo={titulo}
            data={data ? new Date(`${data}T12:00:00`) : new Date()}
            nome={nome}
            assinaturaUrl={assinaturaAtual}
            assinadoNoPapel={noPapel}
          >
            <RichTextEditor value={texto} onChange={setTexto} fontSize="11pt" minHeight="6em" />
          </FolhaPas>
        )}

        <div className="space-y-5 border-t border-cartao-borda pt-4">
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-tinta">{soAnexo ? 'Arquivo' : 'Anexos'}</h3>
            <input ref={principalRef} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPrincipal({ nome: f.name, file: f }); e.target.value = ''; }} />
            <input ref={extraRef} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setExtras((a) => [...a, { nome: f.name.replace(/\.[^.]+$/, ''), file: f }]); e.target.value = ''; }} />
            {principal && (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-cartao-borda bg-white px-3 py-2">
                <Paperclip aria-hidden className="h-4 w-4 shrink-0 text-petroleo" />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {principal.url ? <a href={principal.url} target="_blank" rel="noopener noreferrer" className="text-petroleo underline underline-offset-2">{principal.nome}</a> : principal.nome}
                </span>
                <Button type="button" variant="ghost" size="sm" onClick={() => principalRef.current?.click()} className="gap-1.5"><Upload className="h-4 w-4" /> Trocar</Button>
                {!soAnexo && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setPrincipal(null)} aria-label="Remover o documento anexado" className="text-rose-600"><Trash2 className="h-4 w-4" /></Button>
                )}
              </div>
            )}
            {extras.map((a, i) => (
              <div key={i} className="flex items-center gap-2 rounded-md border border-cartao-borda bg-white px-3 py-2">
                <Paperclip aria-hidden className="h-4 w-4 shrink-0 text-petroleo" />
                <Input aria-label="Nome do anexo" value={a.nome} onChange={(e) => setExtras((lista) => lista.map((x, j) => (j === i ? { ...x, nome: e.target.value } : x)))} className="h-9 min-w-0 flex-1 rounded-md" />
                {a.url && <a href={a.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sm text-petroleo underline underline-offset-2">Abrir</a>}
                <Button type="button" variant="ghost" size="sm" onClick={() => setExtras((lista) => lista.filter((_, j) => j !== i))} aria-label={`Remover ${a.nome}`} className="text-rose-600"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            {(!soAnexo || !principal) && (
              <Button type="button" variant="outline" size="sm" onClick={() => (principal ? extraRef : principalRef).current?.click()} className="gap-1.5 rounded-md">
                <Plus className="h-4 w-4" /> Anexar arquivo
              </Button>
            )}
          </section>

          {!soAnexo && (
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-tinta">Assinatura</h3>
              {assinaturaCaiu && (
                <p className="flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                  Você mudou o documento, então a assinatura anterior deixou de valer. Assine de novo para salvar.
                </p>
              )}
              <CampoAssinatura
                titulo={titulo}
                assinaturaUrl={assinaturaAtual}
                noPapel={noPapel}
                onMudar={(v) => { setNovaAssinatura(v.assinaturaUrl === peca.assinaturaUrl && !mudouTeor ? undefined : v.assinaturaUrl); setNoPapel(v.noPapel); }}
              />
            </section>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="corrigir-motivo" className="text-sm text-grafite">Motivo da correção (opcional, fica no histórico)</Label>
            <Input id="corrigir-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: data digitada errada" className="h-11 rounded-md bg-white" />
          </div>
          {erro && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{erro}</p>}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onFechar} disabled={salvando} className="rounded-md">Cancelar</Button>
          <Button type="button" onClick={salvar} disabled={salvando || !podeSalvar} className="gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
            {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Salvar correção
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
