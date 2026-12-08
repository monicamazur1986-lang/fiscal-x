"use client"

import { useState, useEffect } from "react"
import { Search, Loader2, Info, SearchX, AlertTriangle, CalendarClock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { ANVISA_DATASETS, type AnvisaDataset } from "@/lib/anvisa-datasets"
import { searchAnvisaIndex, getAnvisaSyncMeta, MAX_RESULTS, type AnvisaSyncMeta } from "@/lib/anvisa-firestore-search"

// Emoji por tipo de objeto pesquisado — mesmo padrão de badge colorido usado
// no resto do sistema (Biblioteca, Roteiros, menu principal etc.), em vez do
// ícone de linha único repetido pra tudo.
const DATASET_EMOJI: Record<string, string> = {
  empresas: "🏢",
  'produtos-saude': "🏥",
  medicamentos: "💊",
  saneantes: "🧴",
  alimentos: "🍽️",
  cosmeticos: "💅",
  'ensaios-clinicos': "🧪",
  cannabis: "🌿",
  tabaco: "🚬",
};

// Cor de cada base — tons sóbrios, mesma família das categorias da Biblioteca.
const DATASET_COR: Record<string, string> = {
  empresas: "#0E4A44",
  'produtos-saude': "#2F6690",
  medicamentos: "#3D5A73",
  saneantes: "#2B7A8C",
  alimentos: "#1F7A5C",
  cosmeticos: "#B0577E",
  'ensaios-clinicos': "#6B4C80",
  cannabis: "#3F7D3A",
  tabaco: "#8C5A2E",
};

function DatasetPanel({ dataset, query, setQuery, gatilho }: {
  dataset: AnvisaDataset
  query: string
  setQuery: (v: string) => void
  /** Muda a cada clique em "Buscar" no cabeçalho. */
  gatilho: number
}) {
  const { toast } = useToast()
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [rows, setRows] = useState<Record<string, string>[]>([])
  // O termo que produziu o resultado atual — não o que está sendo digitado.
  // Sem isso a mensagem de "nada encontrado" mudaria de texto enquanto a
  // pessoa redigita, dizendo que não achou algo que ainda nem foi buscado.
  const [termoBuscado, setTermoBuscado] = useState("")
  const [syncMeta, setSyncMeta] = useState<AnvisaSyncMeta | null>(null)

  useEffect(() => {
    getAnvisaSyncMeta(dataset.key).then(setSyncMeta).catch(() => setSyncMeta(null));
  }, [dataset.key]);

  // A busca é disparada pelo campo do cabeçalho.
  useEffect(() => {
    if (gatilho > 0) handleSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gatilho]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    setHasSearched(true);
    try {
      const result = await searchAnvisaIndex(dataset, query.trim());
      setRows(result);
      setTermoBuscado(query.trim());
      // A resposta vazia agora é mostrada NA TELA (bloco mais abaixo). O
      // toast sozinho sumia em segundos e deixava a área em branco, sem
      // dizer se a busca tinha rodado.
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao buscar", description: "Não foi possível consultar o índice da ANVISA agora." });
    } finally {
      setIsSearching(false);
    }
  };

  const isActiveStatus = (row: Record<string, string>) => {
    if (!dataset.statusField || !dataset.statusActiveValues) return null;
    const value = (row[dataset.statusField] || "").trim().toUpperCase();
    return dataset.statusActiveValues.some(v => v.toUpperCase() === value);
  };

  return (
    <div className="space-y-6">
      {/* A data dos dados é informação de trabalho, não rodapé: o fiscal
          precisa saber de quando é a base antes de concluir que um produto
          não tem registro. */}
      {syncMeta?.lastSyncAt ? (
        <div className="flex items-center gap-2 rounded-xl border border-[#E4DFD1] bg-[#FAF8F3] px-4 py-2.5 text-xs text-[#4A463D]">
          <CalendarClock className="h-4 w-4 shrink-0 text-[#0E4A44]" />
          <span>
            Dados da ANVISA atualizados em{" "}
            <strong>
              {new Date(syncMeta.lastSyncAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
            </strong>
            {typeof syncMeta.totalRows === 'number' && ` · ${syncMeta.totalRows.toLocaleString('pt-BR')} registros`}
          </span>
        </div>
      ) : (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong>Esta base ainda não foi sincronizada.</strong> Enquanto isso, a consulta não
            encontra nada — e a ausência de resultado aqui <strong>não significa</strong> que o
            produto ou a empresa não tenham registro na ANVISA.
          </span>
        </div>
      )}

      {/* NADA ENCONTRADO — e o que isso quer dizer.
          Este aviso existe por um motivo jurídico, não estético: "não
          encontrado" aqui significa apenas que o termo não bateu no índice
          que temos. Concluir daí que o produto é irregular e lavrar auto por
          falta de registro seria autuar com base numa busca, não numa prova. */}
      {hasSearched && !isSearching && rows.length === 0 && (
        <div className="rounded-xl border border-[#E4DFD1] bg-white px-5 py-8 text-center">
          <SearchX className="mx-auto h-8 w-8 text-[#A39D8C]" />
          <p className="mt-3 font-serif text-lg text-[#262420]">Nenhum registro encontrado</p>
          <p className="mt-1 text-sm text-[#6B6659]">
            A busca por <strong className="text-[#262420]">“{termoBuscado}”</strong> não retornou
            resultados em {dataset.label}.
          </p>
          <div className="mx-auto mt-4 max-w-md space-y-1.5 text-left text-xs leading-relaxed text-[#6B6659]">
            <p>• Confira a grafia e tente um trecho menor do nome.</p>
            <p>• Busque pelo número do registro, sem pontos ou traços.</p>
            <p>• Tente pelo nome da empresa ou pelo CNPJ.</p>
          </div>
          <p className="mx-auto mt-4 max-w-md rounded-xl bg-[#FBF7EE] px-4 py-3 text-xs leading-relaxed text-[#7A5D2A]">
            <strong>Atenção:</strong> não encontrar aqui não comprova, por si só, que o produto ou a
            empresa estejam irregulares — a consulta cobre apenas o que já foi baixado da ANVISA
            {syncMeta?.lastSyncAt
              ? " (base de " + new Date(syncMeta.lastSyncAt).toLocaleDateString("pt-BR") + ")"
              : ""}
            . Antes de autuar por falta de registro, confirme no portal oficial da ANVISA.
          </p>
        </div>
      )}

      {hasSearched && rows.length > 0 && (
        <div className="space-y-2">
          {rows.length >= MAX_RESULTS && (
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-amber-600 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2">
              <Info className="h-3.5 w-3.5" /> Mostrando os {MAX_RESULTS} primeiros resultados. Refine a busca para ver menos linhas.
            </div>
          )}
          <div className="border border-[#E4DFD1] rounded-xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  {dataset.displayColumns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow key={i}>
                    {dataset.displayColumns.map(col => (
                      <TableCell key={col.key} className="text-xs">
                        {col.key === dataset.statusField ? (
                          <Badge className={cn("border-none font-bold", isActiveStatus(row) ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700")}>
                            {row[col.key] || "-"}
                          </Badge>
                        ) : (row[col.key] || "-")}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ConsultaAnvisaPage() {
  const [activeTab, setActiveTab] = useState(ANVISA_DATASETS[0].key);
  const activeDataset = ANVISA_DATASETS.find((dataset) => dataset.key === activeTab) ?? ANVISA_DATASETS[0];
  const [query, setQuery] = useState("");
  const [gatilho, setGatilho] = useState(0);
  const cor = DATASET_COR[activeDataset.key] || "#0E4A44";

  const buscar = () => { if (query.trim()) setGatilho((n) => n + 1); };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-40">
      {/* CABEÇALHO — petróleo, busca em destaque, bases como botões. */}
      <section className="relative overflow-hidden rounded-2xl bg-petroleo px-5 pb-6 pt-7 text-white shadow-flutuante sm:px-10 sm:pb-8 sm:pt-9">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_120%_at_100%_0%,rgba(255,255,255,0.12),transparent_60%)]" />
        <span aria-hidden className="pointer-events-none absolute -right-6 -top-14 select-none font-serif text-[14rem] leading-none text-white/[0.07] sm:-top-20 sm:text-[18rem]">®</span>

        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8D9B0]">Regularização na ANVISA</p>
          <h1 className="mt-1.5 font-serif text-[2rem] leading-tight sm:text-[2.6rem]">Consulta ANVISA</h1>
          <div className="mt-2 h-[2px] w-12 rounded-full bg-dourado" />
        </div>

        {/* Bases. */}
        <div className="relative mt-6">
          <p className="mb-2 text-xs text-white/60">O que você quer consultar?</p>
          <div className="flex flex-wrap gap-2">
            {ANVISA_DATASETS.map((ds) => {
              const ativo = activeTab === ds.key;
              return (
                <button
                  key={ds.key}
                  type="button"
                  onClick={() => setActiveTab(ds.key)}
                  aria-pressed={ativo}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-full pl-1.5 pr-4 text-[13px] font-medium transition-all",
                    ativo
                      ? "bg-white text-tinta shadow-[0_8px_20px_-10px_rgba(0,0,0,0.55)]"
                      : "bg-white/[0.08] text-white/90 ring-1 ring-white/15 hover:bg-white/[0.15]"
                  )}
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full"
                    style={{ backgroundColor: ativo ? `${DATASET_COR[ds.key] || "#0E4A44"}1F` : "rgba(255,255,255,0.12)" }}
                  >
                    <span className="text-[15px] leading-none" aria-hidden>{DATASET_EMOJI[ds.key] || "📄"}</span>
                  </span>
                  {ds.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Busca. */}
        <div className="relative mt-5 flex max-w-3xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: cor }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") buscar(); }}
              placeholder={activeDataset.searchPlaceholder}
              className="h-14 w-full rounded-xl border-0 bg-white pl-12 pr-4 text-[15px] text-tinta shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)] outline-none placeholder:text-pedra focus:ring-4 focus:ring-dourado/50"
            />
          </div>
          <button
            type="button"
            onClick={buscar}
            disabled={!query.trim()}
            className="h-14 shrink-0 rounded-xl bg-dourado px-5 text-[15px] font-semibold text-tinta shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)] transition-colors hover:brightness-105 disabled:opacity-60 sm:px-7"
          >
            Buscar
          </button>
        </div>
        <p className="relative mt-3 max-w-3xl text-xs leading-relaxed text-white/65">{activeDataset.description}</p>
      </section>

      {/* Resultados. A chave reinicia o painel ao trocar de base. */}
      <div className="rounded-2xl border bg-white p-4 shadow-folha sm:p-6" style={{ borderColor: `${cor}2E` }}>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${cor}17` }}>
            <span className="text-[22px] leading-none" aria-hidden>{DATASET_EMOJI[activeDataset.key] || "📄"}</span>
          </span>
          <div>
            <h2 className="font-serif text-xl leading-tight text-tinta">{activeDataset.label}</h2>
            <p className="text-xs text-pedra">Dados públicos da ANVISA (dados.anvisa.gov.br), num índice próprio — busca instantânea.</p>
          </div>
        </div>
        <DatasetPanel key={activeDataset.key} dataset={activeDataset} query={query} setQuery={setQuery} gatilho={gatilho} />
      </div>
    </div>
  );
}
