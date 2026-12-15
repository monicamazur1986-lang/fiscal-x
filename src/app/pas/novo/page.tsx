"use client"

import { Suspense, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { format } from "date-fns"
import { ChevronLeft, FileText, Loader2, Scale } from "lucide-react"

import { DocfacilTopbar } from "@/components/docfacil/docfacil-topbar"
import { CartaoIcone, FaixaCartoes } from "@/components/ui/cartao-icone"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { usePas } from "@/hooks/use-pas"
import { useIntimacoes } from "@/hooks/use-intimacoes"
import { useAuth } from "@/hooks/use-auth"
import { useAppConfig } from "@/hooks/use-app-config"
import { useToast } from "@/hooks/use-toast"
import { gerarPdfBlobDeIntimacao } from "@/lib/generate-intimacao-pdf"
import type { Intimacao } from "@/lib/types"
import { cn, normalizeId } from "@/lib/utils"

type Conferencia = {
  ai: Intimacao;
  termo?: Intimacao;
  anexarTermo: boolean;
  numero: string;
  fantasia: string;
  cnpj: string;
  endereco: string;
  /** yyyy-MM-dd */
  ciencia: string;
};

const CAMPOS: { chave: 'numero' | 'ciencia' | 'fantasia' | 'cnpj' | 'endereco'; rotulo: string; tipo?: string; largo?: boolean; obrigatorio?: boolean }[] = [
  { chave: 'numero', rotulo: 'Nº do processo', obrigatorio: true },
  { chave: 'ciencia', rotulo: 'Ciência do autuado em', tipo: 'date', obrigatorio: true },
  { chave: 'fantasia', rotulo: 'Autuado', largo: true, obrigatorio: true },
  { chave: 'cnpj', rotulo: 'CNPJ/CPF' },
  { chave: 'endereco', rotulo: 'Endereço', largo: true },
];

/** Abrir um PAS: escolher o Auto de Infração que lhe dá origem. */
function AbrirPasInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { profile } = useAuth();
  // Root só acompanha os processos: um PAS novo é gravado sob o município do
  // próprio perfil, e o root não tem um.
  const isRoot = profile?.role === 'root';
  const { criarPas, anexarDocumentosOrigemAoPas } = usePas();
  const { intimacoes, updateIntimacaoMeta, loading: carregandoAutos } = useIntimacoes();
  const { config } = useAppConfig();
  const [isCreating, setIsCreating] = useState(false);

  // Autos de Infração finalizados que ainda não têm PAS aberto — candidatos
  // a virar processo novo (o PAS, no manual, sempre nasce de um AI).
  const aisElegiveis = useMemo(() => {
    return intimacoes.filter(i => i.status === 'finalizado' && i.tipoTermo === 'AUTO DE INFRAÇÃO' && !i.pasId && !i.deleted);
  }, [intimacoes]);

  // Chegando de "Abrir PAS" no menu de um Auto (?ai=<intimacaoId>) — esse
  // Auto vem destacado e no topo da lista.
  const aiDestacado = searchParams.get('ai');
  const aisOrdenados = useMemo(
    () => [...aisElegiveis].sort((x, y) => Number(String(y.id) === aiDestacado) - Number(String(x.id) === aiDestacado)),
    [aisElegiveis, aiDestacado]
  );

  // Passo 2: conferir os dados antes de criar. Vêm do Auto de Infração, mas
  // valem para o processo — corrigir aqui não altera o auto.
  const [conferencia, setConferencia] = useState<Conferencia | null>(null);
  const escolherAuto = (ai: Intimacao) => {
    // Termo de Apreensão/Interdição do mesmo ato de fiscalização, quando há.
    const termoId = ai.documentoOrigemId || ai.autoInfracaoVinculadaId;
    const termo = termoId ? intimacoes.find(i => String(i.id) === String(termoId)) : undefined;
    setConferencia({
      ai,
      termo,
      anexarTermo: !!termo,
      numero: ai.numeroProcesso,
      fantasia: ai.autor || '',
      cnpj: ai.cnpj || '',
      endereco: ai.endereco || '',
      ciencia: format(new Date(ai.dataRecebimento || ai.dataIntimacao), 'yyyy-MM-dd'),
    });
    window.scrollTo({ top: 0 });
  };

  // Cria o PAS e, em seguida, anexa o PDF de verdade do Auto de Infração (e do
  // termo vinculado, se marcado) — o Auto sempre entra: é o motivo do PAS.
  const abrirProcesso = async (c: Conferencia) => {
    const { ai } = c;
    const termoVinculado = c.anexarTermo ? c.termo : undefined;
    if (!profile) return;
    setIsCreating(true);
    try {
      const id = await criarPas({
        numeroProcesso: c.numero.trim(),
        autoInfracaoId: ai.id,
        // Mesmo cuidado do anexoUrl em use-pas.ts: cnpj/endereco só entram no
        // objeto quando o Auto de Infração de fato os tem — um valor
        // `undefined` explícito faz o Firestore rejeitar a gravação inteira.
        estabelecimento: {
          fantasia: c.fantasia.trim(),
          ...(c.cnpj.trim() ? { cnpj: c.cnpj.trim() } : {}),
          ...(c.endereco.trim() ? { endereco: c.endereco.trim() } : {}),
        },
        autuanteUid: profile.uid,
        autuanteNome: profile.displayName || 'Fiscal',
        // Meio-dia local: meia-noite em UTC cairia no dia anterior no Brasil.
        dataCienciaAI: new Date(`${c.ciencia}T12:00:00`).toISOString(),
        // Quem estava na inspeção (já casado por nome de autoridade no
        // auto de origem, ver compartilharComAutoridades) acompanha o PAS
        // desde que ele nasce — sem isso, só quem abre o PAS o vê, e o
        // colega que via o auto perdia esse acesso justamente na hora em
        // que ele passa a interessar mais (o processo administrativo).
        ...(ai.compartilhadoCom?.length ? { compartilhadoCom: ai.compartilhadoCom } : {}),
        ...(ai.compartilhadoComNomes?.length ? { compartilhadoComNomes: ai.compartilhadoComNomes } : {}),
      });
      await updateIntimacaoMeta(ai.id, { pasId: id });
      // Anexa o PDF DE VERDADE do Auto de Infração (e do termo, se
      // confirmado) — não é Termo de Juntada, são os documentos que dão
      // origem ao PAS. Uma falha aqui não pode impedir o PAS de abrir: o
      // processo já existe, e o botão "Anexar documento de origem" na tela
      // do PAS cobre o que faltar.
      try {
        const documentosOrigem = [ai, ...(termoVinculado ? [termoVinculado] : [])];
        const anexos = [];
        for (const documento of documentosOrigem) {
          const titulo = documento.id === ai.id
            ? `Auto de Infração nº ${documento.numeroProcesso}`
            : `${documento.tipoTermo || 'Termo Vinculado'}${documento.numeroProcesso ? ` nº ${documento.numeroProcesso}` : ''}`;
          // eslint-disable-next-line no-await-in-loop -- geração de PDF é pesada, uma por vez
          const blob = await gerarPdfBlobDeIntimacao(documento, config);
          anexos.push({ id: documento.id, titulo, blob, dataIntimacao: documento.dataIntimacao });
        }
        await anexarDocumentosOrigemAoPas(id, normalizeId(profile.municipioId!), anexos, []);
      } catch (e) {
        console.error('Falha ao anexar o(s) documento(s) de origem ao PAS:', e);
        toast({ title: "PAS criado", description: "Não foi possível anexar automaticamente o documento de origem — use o botão na tela do processo." });
      }
      router.push(`/pas/${id}`);
    } catch (e) {
      console.error('Erro ao criar o PAS:', e);
      toast({ variant: "destructive", title: "Erro ao abrir o PAS" });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex-1 bg-[#F5F2EA]">
      {/* Gerar os PDFs do Auto e do termo e subir para o Storage leva alguns
          segundos: sem este aviso a tela parecia não fazer nada. */}
      {isCreating && (
        <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl px-6 py-5 flex items-center gap-3 shadow-flutuante max-w-sm">
            <Loader2 className="h-5 w-5 animate-spin text-[#0E4A44] shrink-0" />
            <p className="text-sm text-[#262420]">Criando o processo e anexando os documentos de origem — isso pode levar alguns segundos.</p>
          </div>
        </div>
      )}
      <DocfacilTopbar
        title="Abrir PAS"
        subtitle={conferencia ? "Passo 2 de 2 — confira os dados" : "Passo 1 de 2 — escolha o Auto de Infração"}
        onBack={conferencia && !isCreating ? () => setConferencia(null) : undefined}
      />

      <div className="mx-auto w-full max-w-4xl space-y-4 p-4 pb-40 sm:p-8 sm:pb-40">
        {conferencia ? (
          <form
            onSubmit={(e) => { e.preventDefault(); abrirProcesso(conferencia); }}
            className="space-y-5 rounded-md border border-cartao-borda bg-white p-5 sm:p-6"
          >
            <p className="text-sm text-grafite">
              Dados do Auto de Infração nº <strong className="text-tinta">{conferencia.ai.numeroProcesso}</strong>. Corrija aqui o que for preciso: o auto continua como foi lavrado.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {CAMPOS.map(({ chave, rotulo, tipo, largo, obrigatorio }) => (
                <div key={chave} className={largo ? "sm:col-span-2" : undefined}>
                  <Label htmlFor={`novo-${chave}`} className="text-sm text-grafite">{rotulo}</Label>
                  <Input
                    id={`novo-${chave}`}
                    type={tipo}
                    required={obrigatorio}
                    value={conferencia[chave]}
                    onChange={(e) => setConferencia({ ...conferencia, [chave]: e.target.value })}
                    className="mt-1.5 h-11 rounded-md bg-white"
                  />
                </div>
              ))}
            </div>
            {conferencia.termo && (
              <label className="flex cursor-pointer items-start gap-2 text-sm text-tinta">
                <Checkbox checked={conferencia.anexarTermo} onCheckedChange={(v) => setConferencia({ ...conferencia, anexarTermo: !!v })} className="mt-0.5" />
                Anexar também {conferencia.termo.tipoTermo || 'o termo vinculado'} nº {conferencia.termo.numeroProcesso}, lavrado no mesmo ato
              </label>
            )}
            <div className="flex flex-wrap justify-between gap-2 border-t border-cartao-borda pt-4">
              <Button type="button" variant="outline" disabled={isCreating} onClick={() => setConferencia(null)} className="gap-1.5 rounded-md"><ChevronLeft className="h-4 w-4" /> Escolher outro auto</Button>
              <Button type="submit" disabled={isCreating || !conferencia.numero.trim() || !conferencia.fantasia.trim()} className="gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro"><Scale className="h-4 w-4" /> Abrir PAS</Button>
            </div>
          </form>
        ) : !isRoot && carregandoAutos && aisOrdenados.length === 0 ? (
          <div className="flex justify-center py-20 text-pedra"><Loader2 className="h-5 w-5 animate-spin" /></div>
        ) : isRoot || aisOrdenados.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-md border border-dashed border-cartao-borda bg-white px-6 py-16 text-center">
            <FileText aria-hidden strokeWidth={1.5} className="h-8 w-8 text-pedra" />
            <p className="max-w-sm text-sm text-grafite">
              {isRoot
                ? "Só a equipe do município abre processos. Você acompanha os que já existem pelo menu PAS."
                : "Nenhum Auto de Infração disponível. Aparecem aqui os autos já finalizados que ainda não têm PAS aberto."}
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-grafite">Aparecem aqui os autos já finalizados que ainda não têm PAS aberto.</p>
            <FaixaCartoes className="space-y-2">
              {aisOrdenados.map((ai) => (
                <CartaoIcone
                  key={ai.id}
                  icone={FileText}
                  titulo={ai.autor || 'Estabelecimento não informado'}
                  descricao={`Auto de Infração nº ${ai.numeroProcesso}`}
                  onClick={() => escolherAuto(ai)}
                  disabled={isCreating}
                  seta
                  className={cn(String(ai.id) === aiDestacado && "border-petroleo ring-1 ring-petroleo")}
                />
              ))}
            </FaixaCartoes>
          </>
        )}
      </div>

    </div>
  );
}

export default function AbrirPasPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] flex-1 items-center justify-center bg-[#F5F2EA]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <AbrirPasInner />
    </Suspense>
  )
}
