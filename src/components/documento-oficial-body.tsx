"use client"

import React, { useState } from "react"
import { Loader2, Search, Pencil, Trash2, Plus, X, Landmark, Check } from "lucide-react"
import { format } from "date-fns"
import type { Control, UseFormWatch, UseFormSetValue, UseFormGetValues, FieldArrayWithId } from "react-hook-form"
import type { z } from "zod"

import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form"
import { intimacaoSchema, modalidadesDeIntimacao, modalidadeDoTexto, type ModalidadeIntimacao } from "@/lib/schema"
import { Autoridade } from "@/lib/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SelecionarAutoridadeParaFormulario } from "./selecionar-autoridade-dialog"
import { RichTextEditor } from "./rich-text-editor"
import { RedacaoAutosDialog, tipoRedacaoDoTermo, type ModoRedacao } from "./redacao-autos"
import { RolDeInfracoes } from "./rol-de-infracoes"
import { TranscricaoDispositivos } from "./transcricao-dispositivos"
import { dispositivosPorIds, ehDispositivoDeCodigo, sincronizarComRol } from "@/lib/transcricao-dispositivos"
import { buildFundamentacaoFromArticles } from "@/lib/legal-search"
import { Textarea } from "./ui/textarea"
import type { MunicipalityConfig } from "@/hooks/use-app-config"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { estruturaDoTipo } from "@/lib/autuacao-estrutura"
import { cn, ehMinhaAssinatura } from "@/lib/utils"
import { useAuth } from "@/hooks/use-auth"
import { useAppConfig } from "@/hooks/use-app-config"

export type IntimacaoFormValues = z.infer<typeof intimacaoSchema>
export type SignatureTargetType = 'fiscal' | 'responsavel' | 'responsavelTecnico' | 'testemunha1' | 'testemunha2'

// Ordem segue o fluxo processual, mantendo juntos os pares que se referenciam
// (interdição/desinterdição, apreensão/apreensão e inutilização/inutilização).
const termoOptions = [
  "AUTO DE INFRAÇÃO",
  "TERMO DE INTIMAÇÃO",
  "TERMO DE INTERDIÇÃO",
  "TERMO DE DESINTERDIÇÃO",
  "TERMO DE APREENSÃO",
  "TERMO DE APREENSÃO E INUTILIZAÇÃO",
  "TERMO DE INUTILIZAÇÃO",
  "TERMO DE IMPOSIÇÃO DE PENALIDADE",
];

/** Durante a geração do PDF (html2canvas), campos de formulário (<input>/
 * <textarea>) não são fotografados com fidelidade — o html2canvas aproxima
 * o texto em vez de capturar o DOM real, e isso cortava/sobrepunha palavras
 * no documento final. Por isso, nesse momento, cada campo vira texto
 * estático simples (mesmo estilo, sem ser um controle de formulário) —
 * mesma técnica já usada aqui para o campo "tipoTermo". */
function StaticField({ value, className }: { value?: string | null; className?: string }) {
  return <div className={className}>{value || ""}</div>;
}

/**
 * Texto rico como vai para o PDF: sem parágrafos vazios, sem quebras de linha
 * repetidas e sem quebras no começo/fim. Texto colado de outros programas
 * trazia linhas em branco (e quebras de linha entre as tags, que o
 * white-space: pre-wrap do editor desenhava como linha vazia). Só no PDF —
 * na edição o fiscal continua vendo exatamente o que digitou.
 */
function compactarHtml(html?: string | null): string {
  return String(html || '')
    .replace(/(<\/(?:p|div|li|ul|ol|h[1-6])>)\s+/gi, '$1')
    .replace(/\s+(<(?:p|div|li|ul|ol|h[1-6])[\s>])/gi, '$1')
    .replace(/<(p|div|h[1-6])[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi, '')
    .replace(/(?:<br\s*\/?>\s*){2,}/gi, '<br>')
    .replace(/^(?:\s|&nbsp;|<br\s*\/?>)+/i, '')
    .replace(/(?:\s|&nbsp;|<br\s*\/?>)+$/i, '');
}

/** Campo sem conteúdo de verdade (só tags, espaços ou &nbsp;). */
function estaVazio(html?: string | null): boolean {
  return !String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').trim();
}

type ItemApreendido = { produto: string; marcaLote: string; quantidade: string; unidade: string; extras: Record<string, string> };

// Rol exemplificativo — não é uma lista fechada, o fiscal pode digitar
// qualquer outra unidade. Serve só de sugestão (autocomplete via <datalist>)
// pras mais comuns em bens apreendidos de vigilância sanitária.
const UNIDADES_SUGERIDAS = ['UN', 'KG', 'G', 'L', 'ML', 'CX', 'PCT', 'DZ', 'FRASCO', 'LATA', 'SC'];
const UNIDADES_DATALIST_ID = 'unidades-apreensao-sugestoes';

/**
 * Relação dos bens alcançados por apreensão e/ou inutilização. A apreensão
 * recai sobre bens determinados (Art. 549 do Decreto nº 5.711/2002), então
 * essa lista é o objeto do documento — o equivalente ao relato dos fatos no
 * auto de infração. Depois de finalizado vira tabela estática, sem inputs,
 * porque o html2canvas não fotografa campos de formulário com fidelidade.
 */
function ItensApreendidosTable({ itens, onChange, colunas, onColunasChange, disabled }: {
  itens: ItemApreendido[];
  onChange: (itens: ItemApreendido[]) => void;
  colunas: string[];
  onColunasChange: (colunas: string[]) => void;
  disabled: boolean;
}) {
  // Nome da coluna extra em edição — null quando o botão "+" ainda não foi
  // clicado, string (mesmo vazia) enquanto o fiscal digita o nome.
  const [novaColuna, setNovaColuna] = useState<string | null>(null);

  const atualizar = (i: number, campo: keyof Omit<ItemApreendido, 'extras'>, valor: string) => {
    onChange(itens.map((item, idx) => (idx === i ? { ...item, [campo]: valor } : item)));
  };
  const atualizarExtra = (i: number, coluna: string, valor: string) => {
    onChange(itens.map((item, idx) => (idx === i ? { ...item, extras: { ...(item.extras || {}), [coluna]: valor } } : item)));
  };
  const adicionar = () => onChange([...itens, { produto: '', marcaLote: '', quantidade: '', unidade: '', extras: {} }]);
  const remover = (i: number) => onChange(itens.filter((_, idx) => idx !== i));

  const confirmarNovaColuna = () => {
    const nome = (novaColuna || '').trim().toUpperCase();
    if (nome && !colunas.includes(nome)) {
      onColunasChange([...colunas, nome]);
    }
    setNovaColuna(null);
  };
  const removerColuna = (col: string) => onColunasChange(colunas.filter((c) => c !== col));

  const totalColunas = 5 + colunas.length + (disabled ? 0 : 1);

  return (
    <div className="p-2">
      <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '9.5pt' }}>
        <thead>
          <tr className="bg-stone-50">
            <th className="border border-black/20 p-1 text-left w-8">#</th>
            <th className="border border-black/20 p-1 text-left">PRODUTO / DESCRIÇÃO</th>
            <th className="border border-black/20 p-1 text-left w-40">MARCA / LOTE</th>
            <th className="border border-black/20 p-1 text-left w-24">QTD.</th>
            <th className="border border-black/20 p-1 text-left w-24">UNIDADE</th>
            {colunas.map((col) => (
              <th key={col} className="border border-black/20 p-1 text-left w-24">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate">{col}</span>
                  {!disabled && (
                    <button type="button" onClick={() => removerColuna(col)} className="no-print text-stone-400 hover:text-rose-500 shrink-0" aria-label={`Remover coluna ${col}`}>
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </th>
            ))}
            {!disabled && (
              <th className="border border-black/20 p-1 w-10 no-print text-center">
                {novaColuna === null ? (
                  <button type="button" onClick={() => setNovaColuna('')} aria-label="Adicionar coluna" className="text-primary hover:text-primary/70">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <div className="flex items-center gap-1">
                    <input
                      autoFocus
                      value={novaColuna}
                      onChange={(e) => setNovaColuna(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); confirmarNovaColuna(); }
                        if (e.key === 'Escape') setNovaColuna(null);
                      }}
                      placeholder="Nome"
                      className="w-16 bg-white border border-stone-200 rounded px-1 text-[9pt] font-normal normal-case"
                    />
                    <button type="button" onClick={confirmarNovaColuna} aria-label="Confirmar nova coluna" className="text-emerald-600 hover:text-emerald-700 shrink-0">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {itens.length === 0 && (
            <tr><td colSpan={totalColunas} className="border border-black/20 p-2 text-center text-stone-400 italic">Nenhum bem relacionado.</td></tr>
          )}
          {itens.map((item, i) => (
            <tr key={i}>
              <td className="border border-black/20 p-1 text-center">
                {disabled ? (
                  i + 1
                ) : (
                  <div className="flex items-center justify-center gap-1">
                    <button type="button" onClick={() => remover(i)} className="no-print text-rose-400 hover:text-rose-600 shrink-0" aria-label={`Remover item ${i + 1}`}>
                      <X className="h-3 w-3" />
                    </button>
                    <span>{i + 1}</span>
                  </div>
                )}
              </td>
              {(['produto', 'marcaLote', 'quantidade', 'unidade'] as const).map((campo) => (
                <td key={campo} className="border border-black/20 p-1" style={{ overflowWrap: 'anywhere' }}>
                  {disabled
                    ? <span>{item[campo]}</span>
                    : <input
                        value={item[campo]}
                        onChange={(e) => atualizar(i, campo, e.target.value)}
                        className="w-full bg-transparent outline-none border-none p-0"
                        list={campo === 'unidade' ? UNIDADES_DATALIST_ID : undefined}
                        placeholder={campo === 'unidade' ? 'ex.: UN, KG...' : undefined}
                      />}
                </td>
              ))}
              {colunas.map((col) => (
                <td key={col} className="border border-black/20 p-1" style={{ overflowWrap: 'anywhere' }}>
                  {disabled
                    ? <span>{item.extras?.[col] || ''}</span>
                    : <input
                        value={item.extras?.[col] || ''}
                        onChange={(e) => atualizarExtra(i, col, e.target.value)}
                        className="w-full bg-transparent outline-none border-none p-0"
                      />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!disabled && (
        <>
          {/* Mesmo critério do "Buscar dados" do CNPJ: enquanto a lista está
              vazia o botão é cheio, porque relacionar os bens é o que dá
              conteúdo a um termo de apreensão. Com bens já lançados ele volta
              a ser discreto — vira um "adicionar mais um", não a ação
              principal da tela. */}
          <button
            type="button"
            onClick={adicionar}
            className={cn(
              "no-print mt-2 flex items-center gap-1.5 rounded-lg font-semibold transition-colors",
              itens.length === 0
                ? "bg-primary px-4 py-2.5 text-[11px] text-white shadow-sm hover:bg-primary/90"
                : "border border-primary/25 bg-white px-3 py-2 text-[10px] text-primary hover:bg-primary/5"
            )}
          >
            <Plus className={itens.length === 0 ? "h-4 w-4" : "h-3 w-3"} /> Adicionar bem
          </button>
          <datalist id={UNIDADES_DATALIST_ID}>
            {UNIDADES_SUGERIDAS.map((u) => <option key={u} value={u} />)}
          </datalist>
        </>
      )}
    </div>
  );
}

/**
 * AS DUAS MODALIDADES DO TERMO DE INTIMAÇÃO
 *
 * "Prazo para sanar" é o de sempre. "Cessar atividade" acrescenta a ordem de
 * parar de imediato e manter parado até regularizar — continua com prazo,
 * porque a lei exige que o termo traga o prazo das determinações.
 *
 * O aviso sobre perigo iminente não é preciosismo: o Termo de Intimação é o
 * documento previsto para quando esse perigo NÃO existe (Art. 25 da Lei
 * Municipal nº 2.276/2017; Art. 66, §1º, da Lei Estadual nº 13.331/2001).
 * Mandar parar por risco iminente dentro de uma intimação é usar o instrumento
 * errado, e o lugar de dizer isso é aqui, na hora da escolha.
 */
function SeletorModalidadeIntimacao({
  valorAtual,
  onEscolher,
}: {
  valorAtual?: string;
  onEscolher: (texto: string) => void;
}) {
  const { profile } = useAuth();
  const { config } = useAppConfig();
  const municipioId = profile?.municipioId;
  const opcoes = modalidadesDeIntimacao(municipioId, config.autuacaoTextos);
  const atual = modalidadeDoTexto(valorAtual, municipioId, config.autuacaoTextos);

  const botoes: { chave: ModalidadeIntimacao; rotulo: string; ajuda: string }[] = [
    { chave: 'prazo', rotulo: 'Prazo para sanar', ajuda: 'O responsável continua operando e regulariza dentro do prazo.' },
    { chave: 'cessar', rotulo: 'Cessar atividade', ajuda: 'A atividade para de imediato e só volta depois de regularizada.' },
  ];

  return (
    // A faixa fica acesa (anel e fundo em cor) enquanto a escolha não foi
    // feita: é uma decisão que muda o que o documento determina, e a versão
    // discreta passava despercebida — o fiscal saía com o texto padrão sem
    // saber que havia outro. Escolhida, ela se apaga e vira só um registro do
    // que está valendo, para não competir com o texto do termo.
    <div className={cn(
      "no-print px-3 py-3 border-b border-dashed transition-colors",
      atual === null
        ? "border-[#0E4A44]/30 bg-[#E4EEEC] ring-2 ring-inset ring-[#0E4A44]/20"
        : "border-[#E4DFD1] bg-[#FAF8F3]"
    )}>
      <p className="text-[11px] font-semibold text-[#0E4A44] mb-2">
        Modalidade da intimação {atual === null && <span className="text-[#9C7A3C]">— escolha uma</span>}
      </p>

      {/* Cada opção leva a consequência escrita, não escondida num balãozinho:
          a diferença entre as duas é o estabelecimento continuar aberto ou não. */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {botoes.map((b) => (
          <button
            key={b.chave}
            type="button"
            onClick={() => onEscolher(opcoes[b.chave])}
            className={cn(
              "rounded-lg border-2 px-3 py-2.5 text-left transition-all",
              atual === b.chave
                ? "border-[#0E4A44] bg-[#0E4A44] text-white shadow-md"
                : "border-[#E4DFD1] bg-white hover:border-[#0E4A44]/50 hover:bg-[#F5F2EA]"
            )}
          >
            <span className={cn(
              "flex items-center gap-1.5 text-[11px] font-semibold",
              atual === b.chave ? "text-white" : "text-[#0E4A44]"
            )}>
              {atual === b.chave && <Check className="h-3.5 w-3.5 shrink-0" />}
              {b.rotulo}
            </span>
            <span className={cn(
              "mt-1 block text-[10px] leading-snug",
              atual === b.chave ? "text-white/85" : "text-[#6B6659]"
            )}>
              {b.ajuda}
            </span>
          </button>
        ))}
      </div>

      {atual === null && valorAtual && (
        <p className="mt-2 text-[10px] text-[#6B6659] italic">
          O texto abaixo foi editado à mão — escolher uma modalidade vai substituí-lo.
        </p>
      )}
      {atual === 'cessar' && (
        <p className="mt-2 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-2 text-[10px] leading-snug text-amber-900">
          Havendo <strong>risco iminente</strong> à saúde, o instrumento não é este: é o <strong>Termo de Interdição</strong>.
          A intimação é o documento previsto justamente para quando esse risco não existe.
        </p>
      )}
    </div>
  );
}

interface DocumentoOficialBodyProps {
  control: Control<IntimacaoFormValues>;
  watch: UseFormWatch<IntimacaoFormValues>;
  setValue: UseFormSetValue<IntimacaoFormValues>;
  getValues: UseFormGetValues<IntimacaoFormValues>;
  fields: FieldArrayWithId<IntimacaoFormValues, "autoridades", "id">[];
  onAppendAutoridade: (a: Autoridade) => void;
  onRemoveAutoridade: (index: number) => void;
  onEditAutoridade: (index: number, data: Autoridade) => void;
  isFinalized: boolean;
  isGeneratingPdf: boolean;
  config: MunicipalityConfig;
  formRef?: React.Ref<HTMLFormElement>;
  headerRef?: React.Ref<HTMLElement>;
  onRequestSignature: (target: { type: SignatureTargetType, index?: number }) => void;
  onTipoTermoChange?: (value: string) => void;
  onPrazoChange?: (value: string) => void;
  showCnpjLookup?: boolean;
  onCnpjLookup?: () => void;
  isSearchingCnpj?: boolean;
  onSubmit?: (e: React.FormEvent) => void;
  // Paginação "ao vivo" — pontos onde uma nova página visualmente começa,
  // calculados pelo pai (intimacao-form.tsx) a partir da mesma lógica usada
  // pelo PDF real (computePageGroups). `beforeIndex` se refere à posição no
  // array `sectionBlocks` (ver abaixo), não a filhos do DOM.
  livePageBreaks?: { beforeIndex: number; pageNumber: number; totalPages: number }[];
  // Quem está logado — só pra saber "esta linha de assinatura é sua?" e
  // oferecer a assinatura salva no perfil com um clique. Prop, não
  // `useAuth()` direto aqui dentro: este componente também é montado pelo
  // gerador de PDF em segundo plano (generate-intimacao-pdf.tsx), numa raiz
  // React separada, SEM os provedores do app (AuthProvider incluso) — um
  // `useAuth()` ali lançava "missing Provider" e quebrava todo PDF gerado
  // (download em lote, anexar Auto de Infração ao PAS). Ausente (como nesse
  // caminho) é seguro: as linhas de assinatura ficam sem o atalho, que de
  // qualquer forma só aparece fora do modo de geração (`!isGeneratingPdf`).
  currentUser?: { displayName?: string | null; assinaturaSalva?: string | null; municipioId?: string | null } | null;
  /** Documento travado para leitura (como isFinalized), MAS a própria linha
   *  de assinatura (a que bate com currentUser.displayName) continua ativa —
   *  usado no compartilhamento em modo "somente assinar" (ver
   *  CompartilharEdicaoDialog/modoCompartilhamento). Quem chama já passa
   *  isFinalized=true junto; este prop só reabre a exceção da própria linha. */
  permitirApenasMinhaAssinatura?: boolean;
}

// Brasão + identificação institucional, compacto — usado tanto no cabeçalho
// da 1ª página quanto repetido (idêntico) nas páginas seguintes, em vez de
// um cabeçalho cheio só na 1ª e um substituto de texto puro depois.
function HeaderContent({ config }: { config: MunicipalityConfig }) {
  const hasLogo = !!config.logoUrl;
  const isDataUrl = hasLogo && config.logoUrl!.startsWith('data:');
  const displayLogoUrl = hasLogo
    ? (isDataUrl ? config.logoUrl! : `/api/proxy-image?url=${encodeURIComponent(config.logoUrl!)}`)
    : undefined;

  return (
    <div className="flex flex-row items-center justify-between gap-3 md:gap-4">
      {/* Altura fixa, largura livre (até um teto) — em vez de uma caixa
          quadrada. Brasões costumam ser quadrados/redondos, mas logotipos
          municipais em formato largo (com o nome da cidade ao lado do
          escudo) ficavam espremidos numa caixa quadrada: o object-contain
          limitava pela largura, então a altura efetiva do logo encolhia
          pra caber — na prática, ilegível. */}
      <div className="flex items-center justify-start shrink-0 h-[60px] md:h-[70px] max-w-[190px] overflow-hidden">
        {hasLogo ? (
          <img src={displayLogoUrl} data-header-logo className="max-w-full max-h-full w-auto h-auto object-contain block" alt="Brasão" crossOrigin={isDataUrl ? undefined : "anonymous"} />
        ) : (
          <Landmark className="w-[60px] h-[60px] md:w-[70px] md:h-[70px] text-stone-300" strokeWidth={1} />
        )}
      </div>
      <div className="flex-1 text-center">
        {config.headerRichText ? (
          <div style={{ fontFamily: "'Times New Roman', Times, serif" }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(config.headerRichText) }} />
        ) : (
          <>
            <p className="text-[7pt] md:text-[7.5pt] font-black uppercase text-black">PREFEITURA MUNICIPAL DE {config.municipioNome || "MUNICÍPIO"}</p>
            <h2 className="text-[8pt] md:text-[9pt] font-black uppercase text-black leading-tight mt-0.5">{config.secretaria || "SECRETARIA MUNICIPAL DE SAÚDE"}</h2>
            <h3 className="text-[7pt] md:text-[7.5pt] font-bold text-black uppercase mt-0.5">{config.departamento || "VIGILÂNCIA SANITÁRIA"}</h3>
          </>
        )}
      </div>
    </div>
  );
}

// Cabeçalho repetido de verdade na tela a partir da 2ª página (diferente do
// `data-continuation-header` oculto, que só existe pro pipeline do PDF) —
// no-print, pois a impressão nativa do navegador já repete o cabeçalho cheio
// sozinha via <thead>. Mesmo brasão/identificação institucional do topo, mais
// a identificação do documento (tipo + nº) e um contador de página que só
// fazem sentido na tela/no PDF, não no cabeçalho da 1ª página.
function LivePageHeader({ pageNumber, totalPages, tipoTermo, numeroProcesso, config }: { pageNumber: number; totalPages: number; tipoTermo?: string | null; numeroProcesso?: string | null; config: MunicipalityConfig }) {
  return (
    <div data-live-page-header className="no-print">
      {/* Numeração no rodapé da página que está terminando — mesma posição
          usada no PDF de verdade (renderDocumentIntoPdf), não no topo da
          próxima. "pageNumber" aqui é o da página que está começando, então
          a que terminou é uma antes. */}
      <p className="text-center text-[7pt] font-black uppercase tracking-widest text-[#A39D8C] mt-4 pt-3 border-t border-black/10">
        Página {pageNumber - 1} de {totalPages}
      </p>
      <div className="my-4 pt-5 border-t-2 border-dashed border-primary/30">
        <HeaderContent config={config} />
        <div className="text-center border-b border-black/20 pb-1.5 mt-2 mb-3">
          <p className="text-[8pt] font-bold uppercase text-black tracking-wide">{tipoTermo} <span className="whitespace-nowrap">Nº {numeroProcesso}</span> — continuação</p>
        </div>
      </div>
    </div>
  );
}

export function DocumentoOficialBody({
  control, watch, setValue, getValues,
  fields, onAppendAutoridade, onRemoveAutoridade, onEditAutoridade,
  isFinalized, isGeneratingPdf, config,
  formRef, headerRef, onRequestSignature, onTipoTermoChange, onPrazoChange,
  showCnpjLookup = true, onCnpjLookup, isSearchingCnpj = false,
  onSubmit, livePageBreaks, currentUser, permitirApenasMinhaAssinatura = false,
}: DocumentoOficialBodyProps) {
  const profile = currentUser;
  // Nome curto: os 3 campos (nome, cargo/conselho, documento) cabem numa linha
  // só, já que RG/CPF e conselho são sempre curtos. Nome muito longo: cargo e
  // documento descem para a linha seguinte, para não espremer o nome.
  const LONG_NAME_THRESHOLD = 45;
  const reuNome = watch('reu') || '';
  const tecnicoNome = watch('responsavelTecnico') || '';
  const isReuNomeLonga = reuNome.length > LONG_NAME_THRESHOLD;
  const isTecnicoNomeLonga = tecnicoNome.length > LONG_NAME_THRESHOLD;

  // Espaçamento sempre simples: documentos gravados antes dos textos-padrão
  // passarem a usar quebra simples trazem linhas em branco entre os
  // parágrafos. Limpa uma vez, fora do foco (nunca enquanto o fiscal digita,
  // para não mexer no cursor).
  const textosParaCompactar = ['prazo', 'teor', 'legislacaoBase'] as const;
  const valoresParaCompactar = textosParaCompactar.map(c => watch(c as any) as string | undefined);
  React.useEffect(() => {
    if (isFinalized || isGeneratingPdf) return;
    const focado = document.activeElement as HTMLElement | null;
    if (focado?.isContentEditable) return;
    textosParaCompactar.forEach((campo, i) => {
      const atual = valoresParaCompactar[i];
      if (!atual) return;
      const limpo = compactarHtml(atual);
      if (limpo !== atual) setValue(campo as any, limpo);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFinalized, isGeneratingPdf, ...valoresParaCompactar]);

  const recusouAssinar = watch("recusouAssinar");
  const signatureResponsavel = watch("signatureResponsavel");
  const dataRecebimento = watch("dataRecebimento");
  const responsavelTecnicoNome = tecnicoNome;
  const signatureResponsavelTecnico = watch("signatureResponsavelTecnico");
  const dataRecebimentoTecnico = watch("dataRecebimentoTecnico");

  // Responsável técnico é opcional — some do formulário até o fiscal clicar
  // para adicionar, igual ao botão "+ Fiscal". Se o documento já tiver algum
  // dado técnico preenchido (ex.: ao editar um rascunho), começa expandido.
  const [mostrarResponsavelTecnico, setMostrarResponsavelTecnico] = useState(
    () => !!(watch('responsavelTecnico') || watch('responsavelTecnicoIdentidade') || watch('responsavelTecnicoConselho'))
  );

  const handleRemoverResponsavelTecnico = () => {
    setValue('responsavelTecnico', '');
    setValue('responsavelTecnicoIdentidade', '');
    setValue('responsavelTecnicoConselho', '');
    setValue('signatureResponsavelTecnico', '');
    setMostrarResponsavelTecnico(false);
  };

  // Cada tipo de autuação tem corpo próprio: relato dos fatos e prazo de
  // defesa são elementos do auto de infração, não de todo termo. Ver
  // src/lib/autuacao-estrutura.ts para a matriz e a base legal.
  const estrutura = estruturaDoTipo(watch('tipoTermo'));
  const preenchimentoAgora = new Date();
  const dataPreenchimento = format(preenchimentoAgora, 'dd/MM/yyyy');
  const horaPreenchimento = `${format(preenchimentoAgora, 'HH:mm')}h`;
  const tipoAutuacaoSelecionado = (watch('tipoTermo') || 'AUTO DE INFRAÇÃO').toUpperCase();
  // Redação (guiada ou pelo Fiscal AI), aberta de dentro do botão Fiscal AI.
  const [modoRedacao, setModoRedacao] = React.useState<ModoRedacao | null>(null);

  // Os ~7 blocos de nível superior do documento, num array (em vez de filhos
  // soltos em sequência) — só assim dá pra intercalar um LivePageHeader entre
  // eles nos pontos calculados pelo pai, sem duplicar a lógica de cada um.
  // Nenhum bloco teve seu conteúdo/lógica interna alterado, só a "casca".
  // Seções 1, 2 e 3 são fixas; as seguintes existem conforme o tipo do
  // documento (ver autuacao-estrutura.ts), então o número de cada uma sai de
  // uma contagem e não de um literal — assim a sequência nunca pula.
  // No PDF, prazo em branco não vira uma caixa titulada vazia (que alguém
  // poderia preencher à mão depois): a seção sai e as seguintes sobem de número.
  const mostrarPrazo = !!estrutura.prazo && !(isGeneratingPdf && estaVazio(watch('prazo')));
  const numeroDaSecao = (() => {
    let n = 3;
    const itens = estrutura.listaDeItens ? ++n : 0;
    const prazo = mostrarPrazo ? ++n : 0;
    const ciencia = ++n;
    return { itens, prazo, ciencia };
  })();

  const sectionBlocks: React.ReactNode[] = [
    <div key="tipo-numero" className="section-box flex flex-row overflow-visible min-h-[30pt] mb-4" style={{ border: '1pt solid #DDD4C0' }}>
      <div className="flex-1 border-r border-[#DDD4C0] p-2 flex items-center justify-center text-center">
        <FormField control={control} name="tipoTermo" render={({ field }) => (
          isGeneratingPdf ? <h1 className="font-black text-[12pt] md:text-[14pt] uppercase text-black">{field.value}</h1> : (
            <Select onValueChange={(v) => { field.onChange(v); onTipoTermoChange?.(v); }} value={field.value} disabled={isFinalized}>
              <SelectTrigger className="border-none font-black text-[12pt] md:text-[14pt] uppercase bg-transparent shadow-none ring-0 h-auto w-full justify-center text-black">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>{termoOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
            </Select>
          )
        )} />
      </div>
      <div className="flex-1 min-w-0 p-2 flex items-center justify-center">
        <FormField control={control} name="numeroProcesso" render={({ field }) => (
          <div className="flex items-center gap-2 min-w-0 w-full justify-center">
            {/* `shrink-0` e `whitespace-nowrap` no "Nº": sem eles o navegador
                encolhe este trecho num contêiner estreito e quebra a linha
                ENTRE o "N" e o "º" (o indicador ordinal é ponto válido de
                quebra), deixando o número do documento partido em duas
                alturas no topo da autuação. */}
            <span className="shrink-0 whitespace-nowrap text-[12pt] md:text-[14pt] font-black uppercase text-black">Nº</span>
            {isGeneratingPdf ? (
              <StaticField value={field.value} className="whitespace-nowrap text-[12pt] md:text-[14pt] font-black uppercase text-black" />
            ) : (
              <input value={field.value || ""} onChange={(e) => field.onChange(e.target.value.toUpperCase())} disabled={isFinalized} className="bg-transparent border-none rounded-none text-[12pt] md:text-[14pt] font-black uppercase outline-none min-w-0 flex-1 text-black" />
            )}
          </div>
        )} />
      </div>
    </div>,

    <div key="estabelecimento" className="section-box">
      <div className="sub-header-row">1. IDENTIFICAÇÃO DO ESTABELECIMENTO</div>
      <div className="data-row">
        <div className="data-cell">
          <span className="data-label">RAZÃO SOCIAL / NOME FANTASIA:</span>
          <FormField control={control} name="autor" render={({ field }) => (
            <RichTextEditor value={isGeneratingPdf ? compactarHtml(field.value) : (field.value || "")} onChange={field.onChange} disabled={isFinalized} fontSize="10.5pt" minHeight="1.1em" />
          )} />
        </div>
      </div>
      <div className="data-row">
        <div className="data-cell" style={{ flex: '1 1 60%' }}>
          <span className="data-label">CNPJ / CPF:</span>
          <div className="flex items-center justify-start gap-4">
            <FormField control={control} name="cnpj" render={({ field }) => (
              isGeneratingPdf ? <StaticField value={field.value} className="data-field-input !w-[150pt]" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input !w-[150pt]" />
            )} />
            {showCnpjLookup && !isFinalized && !isGeneratingPdf && (
              <Button
                onClick={onCnpjLookup}
                type="button"
                disabled={isSearchingCnpj}
                size="sm"
                className={cn(
                  "h-8 gap-1.5 px-3.5 rounded-lg font-semibold text-[11px] no-print shrink-0",
                  // Cheio enquanto o campo está vazio — é por onde o
                  // preenchimento começa, e a lupa apagada no canto não
                  // dizia isso. Depois de preenchido vira discreto: o
                  // documento não precisa de um botão gritando nele.
                  !(watch("cnpj") || "").trim()
                    ? "bg-primary text-white hover:bg-primary/90 shadow-sm"
                    : "bg-white text-primary border border-primary/20 hover:bg-primary/5"
                )}
              >
                {isSearchingCnpj ? <Loader2 className="animate-spin h-3 w-3" /> : <Search className="h-3 w-3" />} Buscar dados
              </Button>
            )}
          </div>
          {showCnpjLookup && !isFinalized && !isGeneratingPdf && !(watch("cnpj") || "").trim() && (
            <p className="no-print mt-1 text-[8pt] leading-snug text-primary/80">
              Comece por aqui: a busca preenche razão social, endereço e atividades.
            </p>
          )}
        </div>
        <div className="data-cell" style={{ flex: '1 1 40%' }}>
          <span className="data-label">TELEFONE:</span>
          <FormField control={control} name="telefone" render={({ field }) => (
            isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
          )} />
        </div>
      </div>
      <div className="data-row">
        <div className="data-cell" style={{ flex: '1 1 68%' }}>
          <span className="data-label">ENDEREÇO COMPLETO:</span>
          <FormField control={control} name="endereco" render={({ field }) => (
            isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <Textarea value={field.value || ""} onChange={field.onChange} disabled={isFinalized} rows={1} className="data-field-input min-h-[1.5em] resize-none border-none rounded-none p-0 bg-transparent shadow-none" />
          )} />
        </div>
        <div className="data-cell" style={{ flex: '1 1 32%' }}>
          <span className="data-label">BAIRRO:</span>
          <FormField control={control} name="bairro" render={({ field }) => (
            isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
          )} />
        </div>
      </div>
      {!isReuNomeLonga ? (
        <div className="data-row border-none">
          <div className="data-cell" style={{ flex: '1 1 0%' }}>
            <span className="data-label">RESPONSÁVEL LEGAL / RESPONSÁVEL NO LOCAL:</span>
            <FormField control={control} name="reu" render={({ field }) => (
              isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <Textarea value={field.value || ""} onChange={field.onChange} disabled={isFinalized} rows={1} className="data-field-input min-h-[1.5em] resize-none border-none rounded-none p-0 bg-transparent shadow-none" />
            )} />
          </div>
          <div className="data-cell" style={{ flex: '0 1 130pt' }}>
            <span className="data-label">CARGO / FUNÇÃO:</span>
            <FormField control={control} name="reuCargo" render={({ field }) => (
              isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
            )} />
          </div>
          <div className="data-cell" style={{ flex: '0 0 110pt' }}>
            <span className="data-label">RG / CPF Nº:</span>
            <FormField control={control} name="responsavelLegalIdentidade" render={({ field }) => (
              isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
            )} />
          </div>
        </div>
      ) : (
        <>
          <div className="data-row">
            <div className="data-cell">
              <span className="data-label">RESPONSÁVEL LEGAL / RESPONSÁVEL NO LOCAL:</span>
              <FormField control={control} name="reu" render={({ field }) => (
              isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <Textarea value={field.value || ""} onChange={field.onChange} disabled={isFinalized} rows={1} className="data-field-input min-h-[1.5em] resize-none border-none rounded-none p-0 bg-transparent shadow-none" />
            )} />
            </div>
          </div>
          <div className="data-row border-none">
            <div className="data-cell" style={{ flex: '0 0 50%' }}>
              <span className="data-label">CARGO / FUNÇÃO:</span>
              <FormField control={control} name="reuCargo" render={({ field }) => (
              isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
            )} />
            </div>
            <div className="data-cell">
              <span className="data-label">RG / CPF Nº:</span>
              <FormField control={control} name="responsavelLegalIdentidade" render={({ field }) => (
              isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
            )} />
            </div>
          </div>
        </>
      )}
    </div>,

    mostrarResponsavelTecnico ? (
      <div key="resp-tecnico" className="section-box relative" style={{ borderTop: 'none' }}>
        {!isFinalized && !isGeneratingPdf && (
          <button type="button" onClick={handleRemoverResponsavelTecnico} aria-label="Remover Responsável Técnico" className="no-print absolute right-2 top-2 z-10 h-9 w-9 flex items-center justify-center rounded-full bg-white text-[#A39D8C] hover:text-rose-500 shadow-sm border border-[#E4DFD1]">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {!isTecnicoNomeLonga ? (
          <div className="data-row border-none">
            <div className="data-cell" style={{ flex: '1 1 0%' }}>
              <span className="data-label">RESPONSÁVEL TÉCNICO:</span>
              <FormField control={control} name="responsavelTecnico" render={({ field }) => (
                isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <Textarea value={field.value || ""} onChange={field.onChange} disabled={isFinalized} rows={1} className="data-field-input min-h-[1.5em] resize-none border-none rounded-none p-0 bg-transparent shadow-none" placeholder="Opcional" />
              )} />
            </div>
            <div className="data-cell" style={{ flex: '0 0 110pt' }}>
              <span className="data-label">RG / CPF Nº:</span>
              <FormField control={control} name="responsavelTecnicoIdentidade" render={({ field }) => (
                isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
              )} />
            </div>
            <div className="data-cell" style={{ flex: '0 0 110pt' }}>
              <span className="data-label">Nº CONSELHO:</span>
              <FormField control={control} name="responsavelTecnicoConselho" render={({ field }) => (
                isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
              )} />
            </div>
          </div>
        ) : (
          <>
            <div className="data-row">
              <div className="data-cell">
                <span className="data-label">RESPONSÁVEL TÉCNICO:</span>
                <FormField control={control} name="responsavelTecnico" render={({ field }) => (
                isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <Textarea value={field.value || ""} onChange={field.onChange} disabled={isFinalized} rows={1} className="data-field-input min-h-[1.5em] resize-none border-none rounded-none p-0 bg-transparent shadow-none" placeholder="Opcional" />
              )} />
              </div>
            </div>
            <div className="data-row border-none">
              <div className="data-cell" style={{ flex: '0 0 50%' }}>
                <span className="data-label">RG / CPF Nº:</span>
                <FormField control={control} name="responsavelTecnicoIdentidade" render={({ field }) => (
                isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
              )} />
              </div>
              <div className="data-cell">
                <span className="data-label">Nº CONSELHO:</span>
                <FormField control={control} name="responsavelTecnicoConselho" render={({ field }) => (
                isGeneratingPdf ? <StaticField value={field.value} className="data-field-input" /> : <input value={field.value || ""} onChange={field.onChange} disabled={isFinalized} className="data-field-input" />
              )} />
              </div>
            </div>
          </>
        )}
      </div>
    ) : (
      !isFinalized && !isGeneratingPdf ? (
        <button
          key="add-resp-tecnico"
          type="button"
          onClick={() => setMostrarResponsavelTecnico(true)}
          className="no-print w-full flex items-center gap-3 my-3 p-4 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 transition-colors text-left"
        >
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><Plus className="h-4 w-4 text-primary" /></div>
          <div>
            <p className="font-semibold text-xs text-primary">Adicionar Responsável Técnico</p>
            <p className="text-[9px] text-stone-500 mt-0.5">Opcional — nome, RG/CPF e conselho de classe, com assinatura própria.</p>
          </div>
        </button>
      ) : null
    ),

    <div key="autoridades" className="section-box" style={{ borderTop: 'none' }}>
      <div className="sub-header-row flex items-center justify-between no-print">
        <span>2. AUTORIDADES SANITÁRIAS</span>
        {!isFinalized && !isGeneratingPdf && <SelecionarAutoridadeParaFormulario onSelect={(a) => onAppendAutoridade({ ...a, municipioId: a.municipioId || '', signature: a.signature || '' })} />}
      </div>
      <div className="flex flex-col">
        {fields.length > 0 ? fields.map((f, i) => (
          <div key={f.id} className="flex flex-row border-b border-black/10 last:border-b-0 group">
            <div style={{ flex: '0 0 34%' }} className="p-1.5 border-r border-black/10 text-center flex items-center justify-center"><span className="text-[9.5pt] text-black font-black">{(f as any).nome}</span></div>
            <div style={{ flex: '0 0 33%' }} className="p-1.5 border-r border-black/10 text-center flex items-center justify-center"><span className="text-[9pt] text-black font-bold">{(f as any).cargo}</span></div>
            <div style={{ flex: '0 0 33%' }} className="p-1.5 text-center flex items-center justify-center relative"><span className="text-[9pt] text-black uppercase font-bold">{(f as any).rg}</span>
              {!isFinalized && !isGeneratingPdf && (
                // Sempre visíveis por padrão — em toque (celular/tablet) não existe
                // :hover pra revelar esses controles, então ficavam invisíveis e
                // intocáveis. Some só em telas md+ (mouse), onde hover faz sentido.
                <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1 no-print opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity bg-white/80 p-0.5 rounded shadow-sm">
                  <Button type="button" variant="ghost" size="icon" onClick={() => onEditAutoridade(i, f as any)} aria-label={`Editar ${(f as any).nome}`} className="h-8 w-8"><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => onRemoveAutoridade(i)} aria-label={`Remover ${(f as any).nome}`} className="h-8 w-8 text-rose-500"><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              )}
            </div>
          </div>
        )) : <div className="text-center opacity-30 py-6 font-black uppercase text-[8pt] italic">Selecione as autoridades sanitárias</div>}
      </div>
    </div>,

    // data-pdf-divisivel: texto corrido — o PDF pode cortar este bloco numa
    // borda de linha para preencher o fim da folha (generate-intimacao-pdf.tsx,
    // paginarPreenchendo) em vez de empurrá-lo inteiro e deixar meia página
    // em branco.
    <div key="fundamentacao" data-pdf-divisivel="" className="section-box" style={{ borderTop: 'none' }}>
      <div className="flex w-full items-stretch border-b border-black/10 bg-stone-50/40 px-2 py-2">
        <div className="data-cell min-w-0 flex-1 border border-black/10 bg-white px-2 py-1.5">
          <span className="data-label">TIPO DA AUTUAÇÃO:</span>
          <div className="data-field-input !min-h-0 !p-0 !border-0 !bg-transparent !shadow-none !rounded-none text-center text-[9pt] font-black uppercase tracking-[0.08em]">{tipoAutuacaoSelecionado}</div>
        </div>
        <div className="data-cell min-w-0 flex-1 border border-black/10 border-l-0 bg-white px-2 py-1.5">
          <span className="data-label">DATA:</span>
          <div className="data-field-input !min-h-0 !p-0 !border-0 !bg-transparent !shadow-none !rounded-none text-center text-[9pt] font-black uppercase tracking-[0.08em]">{dataPreenchimento}</div>
        </div>
        <div className="data-cell min-w-0 flex-1 border border-black/10 border-l-0 bg-white px-2 py-1.5">
          <span className="data-label">HORA:</span>
          <div className="data-field-input !min-h-0 !p-0 !border-0 !bg-transparent !shadow-none !rounded-none text-center text-[9pt] font-black uppercase tracking-[0.08em]">{horaPreenchimento}</div>
        </div>
      </div>
      <div className="sub-header-row flex items-center justify-between">
        <span>3. FUNDAMENTAÇÃO E RELATO TÉCNICO</span>
        {!isFinalized && !isGeneratingPdf && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <RolDeInfracoes
              municipioId={profile?.municipioId || undefined}
              onEscolha={(artigos) => setValue('dispositivosTranscritos', sincronizarComRol(getValues('dispositivosTranscritos') || [], artigos))}
              onRedigir={(modo) => setModoRedacao(modo)}
            />
            <RedacaoAutosDialog
              aberto={modoRedacao !== null}
              onOpenChange={(v) => { if (!v) setModoRedacao(null); }}
              modo={modoRedacao ?? 'guiado'}
              tipoInicial={tipoRedacaoDoTermo(tipoAutuacaoSelecionado)}
              onApply={(t, f, artigos) => {
              const ct = getValues('teor') || ""; setValue('teor', (ct && ct !== '<br>' ? ct + '<br>' : "") + t);
              // Incisos dos códigos vão para a lista (citados uma vez, com o
              // texto); no campo livre só entra o que não tem transcrição.
              const semTexto = buildFundamentacaoFromArticles((artigos || []).filter((a) => !ehDispositivoDeCodigo(a.id)));
              const extra = artigos ? semTexto : f;
              if (extra) { const cb = getValues('legislacaoBase') || ""; setValue('legislacaoBase', (cb && cb !== '<br>' ? cb + '; ' : "") + extra); }
              // Incisos dos códigos escolhidos na redação entram também na transcrição.
              const atuais = getValues('dispositivosTranscritos') || [];
              const novos = dispositivosPorIds((artigos || []).map((a) => a.id).filter((id) => !atuais.some((d) => d.id === id)));
              if (novos.length) setValue('dispositivosTranscritos', [...atuais, ...novos]);
            }} />
          </div>
        )}
      </div>
      <div className="flex flex-col">
        {/* BASE LEGAL: cada dispositivo citado UMA vez, já com o texto integral
            e a pena (lista dispositivosTranscritos), para o autuado ou o seu
            advogado identificarem com facilidade. Abaixo, o texto livre para o
            que não tem transcrição. Sem dispositivos, o campo é o de sempre. */}
        {(watch('dispositivosTranscritos') || []).length > 0 || (!isFinalized && !isGeneratingPdf) ? (
          <div className="p-2 border-b border-black/10">
            <span className="data-label">BASE LEGAL PARA AUTUAÇÃO:</span>
            <TranscricaoDispositivos
              itens={watch('dispositivosTranscritos') || []}
              onChange={(itens) => setValue('dispositivosTranscritos', itens)}
              editavel={!isFinalized && !isGeneratingPdf}
              municipioId={profile?.municipioId || undefined}
            />
            <div className="campo-pdf"><RichTextEditor value={isGeneratingPdf ? compactarHtml(watch('legislacaoBase')) : (watch('legislacaoBase') || "")} onChange={(v) => setValue('legislacaoBase', v)} disabled={isFinalized} fontSize="10pt" minHeight={isGeneratingPdf ? "0" : "1.2em"} /></div>
          </div>
        ) : (
          <div className="campo-pdf p-2 border-b border-black/10"><span className="data-label">BASE LEGAL PARA AUTUAÇÃO:</span><RichTextEditor value={isGeneratingPdf ? compactarHtml(watch('legislacaoBase')) : (watch('legislacaoBase') || "")} onChange={(v) => setValue('legislacaoBase', v)} disabled={isFinalized} fontSize="10pt" minHeight={isGeneratingPdf ? "0" : "1.2em"} /></div>
        )}
        {/* Relato circunstanciado da infracao e elemento do AUTO DE INFRACAO
            (Art. 555, III). Nos demais termos o campo muda de sentido: passa a
            descrever o objeto do ato — alcance da interdicao, motivo da
            apreensao, penalidade aplicada. Ver src/lib/autuacao-estrutura.ts */}
        <div className="campo-pdf p-2">
          <span className="data-label">{estrutura.relatoDosFatos ? "RELATO DOS FATOS CONSTATADOS:" : estrutura.objetoLabel + ":"}</span>
          <RichTextEditor value={isGeneratingPdf ? compactarHtml(watch("teor")) : (watch("teor") || "")} onChange={(v) => setValue("teor", v)} disabled={isFinalized} fontSize="10.5pt" minHeight={isGeneratingPdf ? "0" : "3.5em"} />
        </div>
      </div>
    </div>,


    ...(estrutura.listaDeItens ? [
      <div key="itens-apreendidos" className="section-box" style={{ borderTop: "none" }}>
        <div className="sub-header-row">{numeroDaSecao.itens}. RELAÇÃO DOS BENS</div>
        <ItensApreendidosTable
          itens={watch("itensApreendidos") || []}
          onChange={(itens) => setValue("itensApreendidos", itens)}
          colunas={watch("itensApreendidosColunas") || []}
          onColunasChange={(colunas) => setValue("itensApreendidosColunas", colunas)}
          disabled={isFinalized}
        />
      </div>,
    ] : []),

    ...(mostrarPrazo && estrutura.prazo ? [
      <div key="notificacao" data-pdf-divisivel="" className="section-box" style={{ borderTop: "none" }}>
        <div className="sub-header-row">{numeroDaSecao.prazo}. {estrutura.prazo.titulo}</div>
      {/* As duas modalidades da intimação. Só aparece na edição e só neste
          termo — nos demais o texto do prazo não tem variante. Trocar reescreve
          o campo abaixo, que segue editável: a escolha é um ponto de partida,
          não uma trava. */}
      {tipoAutuacaoSelecionado === 'TERMO DE INTIMAÇÃO' && !isFinalized && !isGeneratingPdf && (
        <SeletorModalidadeIntimacao
          valorAtual={watch('prazo')}
          onEscolher={(texto) => setValue('prazo', texto)}
        />
      )}
      {/* Na edição o campo reserva 4em para o fiscal ter onde escrever. No PDF,
          se ficou vazio, esse reservado vira uma caixa titulada com um vão de
          quatro linhas no meio do documento — melhor sair rente. */}
      <div className="campo-pdf p-2 bg-stone-50/20"><RichTextEditor value={isGeneratingPdf ? compactarHtml(watch('prazo')) : watch('prazo')} onChange={(v) => { setValue('prazo', v); onPrazoChange?.(v); }} disabled={isFinalized} fontSize="9.5pt" minHeight={isGeneratingPdf && !(watch('prazo') || '').replace(/<[^>]*>/g, '').trim() ? '0' : '2.4em'} /></div>
      </div>,
    ] : []),

    <div key="ciencia-digital" data-ciencia-digital className="section-box" style={{ borderTop: 'none' }}>
      <div className="sub-header-row">{numeroDaSecao.ciencia}. CIÊNCIA DIGITAL</div>
      {/* Base legal da assinatura logo abaixo do título da seção, discreta —
          no mesmo bloco das assinaturas (nunca separada delas no PDF), em vez
          do rodapé de todas as folhas. */}
      <p className="px-5 pt-1.5 text-center text-[6.5pt] italic leading-snug text-black/55">Assinatura eletrônica simples, admitida para este ato nos termos dos arts. 4º, I, e 5º da Lei nº 14.063/2020 e do art. 10, § 2º, da Medida Provisória nº 2.200-2/2001.</p>
      <div className="px-5 pt-2 pb-4">
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-6">
            {fields.map((f, i) => {
              const ehMinhaLinha = ehMinhaAssinatura((f as any).nome, profile?.displayName);
              return (
              <div key={f.id} className="flex flex-col items-center">
                <div className="min-h-[42pt] flex flex-col items-center justify-end">
                  {(f as any).signature && <img src={(f as any).signature} className="h-10 object-contain mb-0" alt="S" />}
                  {/* Só a pessoa logada com este nome assina esta linha — nunca
                      um colega, mesmo com acesso de edição ao documento (ver
                      ehMinhaAssinatura em lib/utils.ts). Com assinatura salva
                      no perfil, um clique já resolve; sem ela, abre o quadro
                      pra desenhar, como sempre. */}
                  {/* Travado (isFinalized) normalmente esconde este bloco
                      inteiro — mas no compartilhamento "somente assinar"
                      (permitirApenasMinhaAssinatura) a trava continua valendo
                      para o resto do documento, só a PRÓPRIA linha reabre
                      aqui. */}
                  {!isGeneratingPdf && !(f as any).signature && (!isFinalized || (permitirApenasMinhaAssinatura && ehMinhaLinha)) && (
                    ehMinhaLinha ? (
                      (!permitirApenasMinhaAssinatura && profile?.assinaturaSalva) ? (
                        <button
                          type="button"
                          onClick={() => {
                            const atuais = getValues('autoridades');
                            atuais[i] = { ...atuais[i], signature: profile.assinaturaSalva! };
                            setValue('autoridades', [...atuais]);
                          }}
                          className="no-print text-primary text-[6pt] font-black tracking-widest uppercase underline"
                        >
                          [Assinar Eletronicamente]
                        </button>
                      ) : (
                        <button type="button" onClick={() => onRequestSignature({ type: 'fiscal', index: i })} className="no-print text-primary text-[6pt] font-black tracking-widest uppercase underline">[Assinar Fiscal]</button>
                      )
                    ) : (
                      <p className="no-print text-[#A39D8C] text-[7pt] font-black tracking-widest uppercase text-center">Aguardando {(f as any).nome}</p>
                    )
                  )}
                </div>
                <div className="signature-block w-full"><p className="signature-name">{(f as any).nome}</p><p className="signature-title">{(f as any).cargo} — RG/CPF: {(f as any).rg || "---"}</p></div>
              </div>
              );
            })}
          </div>
          <div className="space-y-6">
            {!recusouAssinar ? (
              <div className="flex flex-col items-center">
                <div className="min-h-[42pt] flex flex-col items-center justify-end">
                  {signatureResponsavel && <img src={signatureResponsavel} className="h-10 object-contain mb-0" alt="S" />}
                  {!isFinalized && !isGeneratingPdf && <button type="button" onClick={() => onRequestSignature({ type: 'responsavel' })} className="no-print text-primary text-[6pt] font-black tracking-widest uppercase underline">[Assinar Autuado]</button>}
                </div>
                <div className="signature-block w-full"><p className="signature-name">{watch("reu") || "RESPONSÁVEL NO LOCAL"}</p><p className="signature-title">CIÊNCIA DO AUTUADO</p><p className="text-[7pt] italic mt-1 opacity-70">Ciente em {(signatureResponsavel && dataRecebimento) ? format(new Date(dataRecebimento), "dd/MM/yyyy") : "____/____/____"} às {(signatureResponsavel && dataRecebimento) ? format(new Date(dataRecebimento), "HH:mm") : "____:____"}h</p></div>
              </div>
            ) : (
              <div className="text-center p-6 border-2 border-dashed border-rose-600 rounded-xl bg-rose-50 flex flex-col items-center justify-center"><p className="font-black text-[10pt] uppercase text-rose-700 italic">RECUSA DE ASSINATURA REGISTRADA</p></div>
            )}
          </div>
        </div>

        {responsavelTecnicoNome && (
          <div className="flex flex-col items-center mt-5 pt-4 border-t border-black/5">
            <div className="min-h-[42pt] flex flex-col items-center justify-end">
              {signatureResponsavelTecnico && <img src={signatureResponsavelTecnico} className="h-10 object-contain mb-0" alt="S" />}
              {!isFinalized && !isGeneratingPdf && <button type="button" onClick={() => onRequestSignature({ type: 'responsavelTecnico' })} className="no-print text-primary text-[6pt] font-black tracking-widest uppercase underline">[Assinar Responsável Técnico]</button>}
            </div>
            <div className="signature-block w-full max-w-[260pt] text-center">
              <p className="signature-name">{responsavelTecnicoNome}</p>
              <p className="signature-title">RESPONSÁVEL TÉCNICO{watch('responsavelTecnicoConselho') ? ` — CONSELHO: ${watch('responsavelTecnicoConselho')}` : ''}{watch('responsavelTecnicoIdentidade') ? ` — RG/CPF: ${watch('responsavelTecnicoIdentidade')}` : ''}</p>
              <p className="text-[7pt] italic mt-1 opacity-70">Ciente em {(signatureResponsavelTecnico && dataRecebimentoTecnico) ? format(new Date(dataRecebimentoTecnico), "dd/MM/yyyy") : "____/____/____"} às {(signatureResponsavelTecnico && dataRecebimentoTecnico) ? format(new Date(dataRecebimentoTecnico), "HH:mm") : "____:____"}h</p>
            </div>
          </div>
        )}

      </div>
    </div>,
  ];

  return (
    <form ref={formRef} onSubmit={onSubmit ?? ((e) => e.preventDefault())}>
      {/* <table>/<thead> é a única estrutura HTML que os navegadores repetem
          automaticamente a cada quebra de página na impressão nativa — por
          isso o cabeçalho fica dentro de <thead> e todo o resto do documento
          dentro de um único <tbody>, em vez de filhos soltos do <form> como
          antes. renderDocumentIntoPdf (geração de PDF) já usa querySelector
          pra achar o header, então continua funcionando sem mudança nele;
          só a leitura dos filhos do corpo precisou ser ajustada lá. */}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><td style={{ padding: 0, border: 'none' }}>
            <header ref={headerRef} className="mb-1">
              <HeaderContent config={config} />
            </header>
            {/* Cópia do MESMO cabeçalho compacto, escondida aqui — só existe pro
                pipeline do PDF (renderDocumentIntoPdf clona e reexibe isso a
                partir da 2ª página) e pra prévia ao vivo saber a altura real
                antes de decidir onde a próxima página quebra. Nunca aparece na
                tela nem na impressão nativa do navegador. */}
            <div data-continuation-header className="hidden">
              <HeaderContent config={config} />
              <div className="text-center border-b border-black/20 pb-1.5 mt-2 mb-3">
                <p className="text-[8pt] font-bold uppercase text-black tracking-wide">{watch('tipoTermo')} <span className="whitespace-nowrap">Nº {watch('numeroProcesso')}</span> — continuação</p>
              </div>
            </div>
          </td></tr>
        </thead>
        <tbody>
          <tr><td style={{ padding: 0, border: 'none' }}>

      {sectionBlocks.map((block, i) => (
        <React.Fragment key={i}>
          {livePageBreaks?.filter(b => b.beforeIndex === i).map((b) => (
            <LivePageHeader key={`lph-${i}`} pageNumber={b.pageNumber} totalPages={b.totalPages} tipoTermo={watch('tipoTermo')} numeroProcesso={watch('numeroProcesso')} config={config} />
          ))}
          {/* data-section-index identifica a posição ORIGINAL no array pro
              cálculo de paginação (intimacao-form.tsx) — sem isso, um bloco
              que às vezes não renderiza nada (ex.: "+ Responsável Técnico"
              quando finalizado sem técnico) deslocaria os índices de todos
              os blocos seguintes. */}
          {React.isValidElement(block) ? React.cloneElement(block as React.ReactElement<any>, {
            'data-section-index': i,
            // pdf-compacto (globals.css): no PDF, célula/linha/campo sem
            // conteúdo some em vez de deixar espaço em branco preenchível.
            // Vai no próprio bloco (não no <form>) para valer também nas
            // cópias que a paginação mede e corta fora do documento.
            className: cn((block as React.ReactElement<any>).props.className, isGeneratingPdf && 'pdf-compacto'),
          }) : block}
        </React.Fragment>
      ))}

          </td></tr>
        </tbody>
        {
          // <tfoot> repete no rodapé de cada página impressa, mesmo truque já
          // usado no <thead> pro cabeçalho. Só existe com texto de rodapé
          // configurado (Identidade Municipal): a nota da assinatura
          // eletrônica, que o mantinha sempre presente, passou para o bloco
          // de assinaturas. Sem rodapé, o PDF desenha só a numeração.
          config.footerRichText && <tfoot>
            <tr><td style={{ padding: 0, border: 'none' }}>
              <footer
                className="pt-1.5 mt-2 border-t border-black/20 text-center text-black"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                {config.footerRichText && <div className="rodape-municipal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(config.footerRichText) }} />}
              </footer>
            </td></tr>
          </tfoot>
        }
      </table>
    </form>
  );
}
