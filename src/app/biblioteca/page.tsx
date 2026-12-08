"use client"

import { useState, useMemo, useEffect, useRef, useCallback, Suspense } from "react"
import { ListaNormas, MaisConsultados } from "@/components/biblioteca/lista-normas"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  Search,
  BookOpen,
  Loader2,
  ArrowLeft,
  Download,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListTree,
  Highlighter,
  Building2,
  ChevronsUpDown,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn, normalizeId } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import type { LegislacaoDocumento } from "@/lib/types"
import { useAuth } from "@/hooks/use-auth"
import { DocfacilTopbar } from "@/components/docfacil/docfacil-topbar"
import { useBiblioteca } from "@/hooks/use-biblioteca"
import { parseLegalText, splitMarkerLead, buildTableOfContents, type LegalParagraph } from "@/lib/format-legal-text"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import municipiosPR from "@/lib/municipios-pr.json"
import { navegarVoltando, registrarVoltarLocal } from "@/lib/navegacao"

function BibliotecaJuridicaConteudo() {
  const { profile } = useAuth();
  const isRoot = profile?.role === 'root';
  const [municipioPickerOpen, setMunicipioPickerOpen] = useState(false);
  const [municipioSearchTerm, setMunicipioSearchTerm] = useState("");
  const [selectedMunicipioForRoot, setSelectedMunicipioForRoot] = useState("");

  // Pro root, o município efetivo vem do seletor (só acervo geral até
  // escolher um); pros demais papéis, vem sempre do próprio perfil — mesmo
  // padrão já usado em Documentos/Configurações/Suporte/Roteiros.
  const effectiveMunicipioId = isRoot
    ? (selectedMunicipioForRoot ? normalizeId(selectedMunicipioForRoot) : undefined)
    : profile?.municipioId ? normalizeId(profile.municipioId) : undefined;

  const filteredMunicipiosPicker = useMemo(() => {
    const term = normalizeId(municipioSearchTerm);
    if (!term) return municipiosPR;
    return municipiosPR.filter(m => normalizeId(m).includes(term));
  }, [municipioSearchTerm]);

  // Este hook agora gerencia o carregamento de documentos locais (public/docs)
  // + o acervo próprio do município selecionado (se existir).
  const { documents, loading, error, loadingMessage } = useBiblioteca(effectiveMunicipioId);
  const { toast } = useToast();

  const [search, setSearch] = useState("")

  const [viewingDoc, setViewingDoc] = useState<LegislacaoDocumento | null>(null)

  const normalizeText = (text: string) => 
    text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")

  const filteredResults = useMemo(() => {
    const term = normalizeText(search)
    return documents.filter(doc => {
      return !term ||
        normalizeText(doc.titulo).includes(term) ||
        normalizeText(doc.descricao || "").includes(term) ||
        normalizeText(doc.keywords || "").includes(term) ||
        normalizeText(doc.categoria).includes(term)
    })
  }, [documents, search])

  // Pastas por TEMA (assunto/ramo de atividade) — eixo de organização
  // diferente do antigo agrupamento por tipo de norma (Federal/Estadual/RDC/
  // Resolução). "Normas Gerais e Institucionais" recebe os códigos-base
  // (Estadual/Municipal) e normas cuja descrição não aponta um ramo
  // específico — nunca fica sem pasta, mesmo um documento sem `tema`
  // cadastrado (ver LegislacaoDocumento em src/lib/types.ts).
  const TEMA_ORDER = [
    'Normas Gerais e Institucionais',
    'Alimentos e Bebidas',
    'Farmácias e Medicamentos',
    'Laboratórios e Serviços de Diagnóstico',
    'Serviços de Saúde (Assistência)',
    'Cosméticos, Perfumaria, Higiene e Saneantes',
    'Produtos e Equipamentos para Saúde',
    'Estética, Beleza e Bem-estar',
    'Educação Infantil',
    'Hospedagem e Turismo',
    'Serviços Funerários',
    'Saneamento, Resíduos e Meio Ambiente',
    'Produtos Agropecuários e Veterinária',
    'Controle de Pragas e Desinfestação',
    'Radiação Ionizante e Produtos Químicos de Uso em Saúde',
  ] as const;
  type Tema = typeof TEMA_ORDER[number];

  const temaOf = (doc: LegislacaoDocumento): Tema =>
    (TEMA_ORDER as readonly string[]).includes(doc.tema || '') ? (doc.tema as Tema) : 'Normas Gerais e Institucionais';

  // Pasta selecionada na navegação (2º nível) — null = mostrando a grade de
  // pastas (1º nível). Uma busca ativa ignora as pastas e mostra tudo junto,
  // então volta pra grade sozinha quando o campo de busca é limpo de novo.
  // A PASTA ABERTA MORA NA URL (/biblioteca?pasta=Alimentos...), não num
  // useState. Antes era estado interno: entrar numa pasta não criava passo
  // nenhum no histórico, então o "voltar" — do cabeçalho, do navegador ou do
  // botão físico do Android — pulava a Biblioteca inteira e caía na
  // dashboard. Com a pasta no endereço, voltar devolve ao rol de pastas, e
  // de quebra a pasta pode ser recarregada e compartilhada por link.
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedTema = (searchParams.get("pasta") as Tema | null) || null;

  const setSelectedTema = useCallback((tema: Tema | null) => {
    // `push` (e não `replace`) é o que cria o passo de histórico — é dele
    // que o voltar depende.
    // Sair da pasta é voltar: usa a trilha (src/lib/navegacao.ts), que
    // desfaz o passo em vez de empilhar a raiz de novo — senão o voltar
    // seguinte reabria a pasta.
    if (!tema) { navegarVoltando(router, pathname); return; }
    router.push(`${pathname}?pasta=${encodeURIComponent(tema)}`);
  }, [router, pathname]);

  // Documento aberto é uma subtela sem endereço próprio: o Voltar do
  // cabeçalho fecha o documento antes de sair da Biblioteca.
  useEffect(() => registrarVoltarLocal(() => {
    if (!viewingDoc) return false;
    setViewingDoc(null);
    return true;
  }), [viewingDoc]);
  const isSearching = search.trim().length > 0;

  // Contagem por pasta sempre a partir do acervo completo (não filtrado pela
  // busca) — os cartões de pasta não devem "sumir/mudar de número" enquanto
  // o fiscal digita, já que a busca substitui a navegação por pasta, não a
  // complementa.
  const docsByTema = useMemo(() => {
    const groups = {} as Record<Tema, LegislacaoDocumento[]>;
    TEMA_ORDER.forEach((t) => { groups[t] = []; });
    for (const doc of documents) groups[temaOf(doc)].push(doc);
    for (const docs of Object.values(groups)) docs.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
    return groups;
  }, [documents]);

  const groupedResults = useMemo(() => {
    const groups = {} as Record<Tema, LegislacaoDocumento[]>;
    TEMA_ORDER.forEach((t) => { groups[t] = []; });
    for (const doc of filteredResults) groups[temaOf(doc)].push(doc);
    for (const docs of Object.values(groups)) docs.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
    return TEMA_ORDER
      .filter((t) => groups[t].length > 0)
      .filter((t) => isSearching || selectedTema === null || t === selectedTema)
      .map((t) => ({ nome: t, docs: groups[t] }));
  }, [filteredResults, isSearching, selectedTema])

  // Emoji no lugar do ícone de linha — mesmo conceito já aplicado em
  // Roteiros de Inspeção e nos menus de Autuação: o emoji já vem colorido e
  // com volume (fonte do próprio sistema operacional), sem precisar de
  // nenhum arquivo de imagem novo.
  const temaEmoji: Record<Tema, string> = {
    'Normas Gerais e Institucionais': '🏛️',
    'Alimentos e Bebidas': '🍽️',
    'Farmácias e Medicamentos': '💊',
    'Laboratórios e Serviços de Diagnóstico': '🧪',
    'Serviços de Saúde (Assistência)': '🩺',
    'Cosméticos, Perfumaria, Higiene e Saneantes': '🧴',
    'Produtos e Equipamentos para Saúde': '🧰',
    'Estética, Beleza e Bem-estar': '💅',
    'Educação Infantil': '👶',
    'Hospedagem e Turismo': '🏨',
    'Serviços Funerários': '🕊️',
    'Saneamento, Resíduos e Meio Ambiente': '♻️',
    'Produtos Agropecuários e Veterinária': '🌾',
    'Controle de Pragas e Desinfestação': '🐛',
    'Radiação Ionizante e Produtos Químicos de Uso em Saúde': '☢️',
  };

  const paletteByGroup: Record<string, { icon: string; badge: string; chip: string; glow: string }> = {
    'Normas Gerais e Institucionais': {
      icon: 'bg-gradient-to-br from-stone-100 via-stone-200 to-stone-300 text-stone-800 border border-stone-200 shadow-sm',
      badge: 'bg-stone-100 text-stone-700 border border-stone-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-stone-50/80 to-white',
    },
    'Alimentos e Bebidas': {
      icon: 'bg-gradient-to-br from-emerald-100 via-emerald-200 to-emerald-300 text-emerald-800 border border-emerald-200 shadow-sm',
      badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-emerald-50/80 to-white',
    },
    'Farmácias e Medicamentos': {
      icon: 'bg-gradient-to-br from-sky-100 via-sky-200 to-sky-300 text-sky-800 border border-sky-200 shadow-sm',
      badge: 'bg-sky-50 text-sky-700 border border-sky-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-sky-50/80 to-white',
    },
    'Laboratórios e Serviços de Diagnóstico': {
      icon: 'bg-gradient-to-br from-cyan-100 via-cyan-200 to-cyan-300 text-cyan-800 border border-cyan-200 shadow-sm',
      badge: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-cyan-50/80 to-white',
    },
    'Serviços de Saúde (Assistência)': {
      icon: 'bg-gradient-to-br from-violet-100 via-violet-200 to-violet-300 text-violet-800 border border-violet-200 shadow-sm',
      badge: 'bg-violet-50 text-violet-700 border border-violet-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-violet-50/80 to-white',
    },
    'Cosméticos, Perfumaria, Higiene e Saneantes': {
      icon: 'bg-gradient-to-br from-pink-100 via-pink-200 to-pink-300 text-pink-800 border border-pink-200 shadow-sm',
      badge: 'bg-pink-50 text-pink-700 border border-pink-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-pink-50/80 to-white',
    },
    'Produtos e Equipamentos para Saúde': {
      icon: 'bg-gradient-to-br from-indigo-100 via-indigo-200 to-indigo-300 text-indigo-800 border border-indigo-200 shadow-sm',
      badge: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-indigo-50/80 to-white',
    },
    'Estética, Beleza e Bem-estar': {
      icon: 'bg-gradient-to-br from-fuchsia-100 via-fuchsia-200 to-fuchsia-300 text-fuchsia-800 border border-fuchsia-200 shadow-sm',
      badge: 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-fuchsia-50/80 to-white',
    },
    'Educação Infantil': {
      icon: 'bg-gradient-to-br from-yellow-100 via-yellow-200 to-yellow-300 text-yellow-800 border border-yellow-200 shadow-sm',
      badge: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-yellow-50/80 to-white',
    },
    'Hospedagem e Turismo': {
      icon: 'bg-gradient-to-br from-orange-100 via-orange-200 to-orange-300 text-orange-800 border border-orange-200 shadow-sm',
      badge: 'bg-orange-50 text-orange-700 border border-orange-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-orange-50/80 to-white',
    },
    'Serviços Funerários': {
      icon: 'bg-gradient-to-br from-stone-100 via-stone-200 to-stone-300 text-stone-800 border border-stone-200 shadow-sm',
      badge: 'bg-stone-100 text-stone-700 border border-stone-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-stone-50/80 to-white',
    },
    'Saneamento, Resíduos e Meio Ambiente': {
      icon: 'bg-gradient-to-br from-teal-100 via-teal-200 to-teal-300 text-teal-800 border border-teal-200 shadow-sm',
      badge: 'bg-teal-50 text-teal-700 border border-teal-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-teal-50/80 to-white',
    },
    'Produtos Agropecuários e Veterinária': {
      icon: 'bg-gradient-to-br from-lime-100 via-lime-200 to-lime-300 text-lime-800 border border-lime-200 shadow-sm',
      badge: 'bg-lime-50 text-lime-700 border border-lime-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-lime-50/80 to-white',
    },
    'Controle de Pragas e Desinfestação': {
      icon: 'bg-gradient-to-br from-rose-100 via-rose-200 to-rose-300 text-rose-800 border border-rose-200 shadow-sm',
      badge: 'bg-rose-50 text-rose-700 border border-rose-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-rose-50/80 to-white',
    },
    'Radiação Ionizante e Produtos Químicos de Uso em Saúde': {
      icon: 'bg-gradient-to-br from-amber-100 via-amber-200 to-amber-300 text-amber-800 border border-amber-200 shadow-sm',
      badge: 'bg-amber-50 text-amber-700 border border-amber-200',
      chip: 'bg-white text-stone-600 border border-stone-200',
      glow: 'from-amber-50/80 to-white',
    },
  };

  const getSubjectEmoji = (doc: LegislacaoDocumento): string => {
    const haystack = `${doc.titulo} ${doc.descricao} ${doc.categoria} ${doc.keywords || ""}`.toLowerCase();

    if (/(saude|sanidade|higiene|cl ednica|clinica|hospital|farmacia|medica|m e9dica|laborat|veterin|veterinaria)/i.test(haystack)) {
      return '🩺';
    }
    if (/(alimenta|restaurante|supermerc|mercado|padaria|laticinio|bebida|cozinha|comercio)/i.test(haystack)) {
      return '🍽️';
    }
    if (/(resolu|portaria|norma|decreto|ato|instru|manual|orienta)/i.test(haystack)) {
      return '📄';
    }
    if (/(municipal|prefeit|lei municipal|c e2mara|edital|municipio)/i.test(haystack)) {
      return '🏢';
    }
    if (/(estadual|estado|lei estadual|secretaria estadual|governo)/i.test(haystack)) {
      return '⚖️';
    }
    if (/(federal|uni e3o|federa|lei federal|ministerio|ag eancia|anvisa)/i.test(haystack)) {
      return '🏛️';
    }
    if (/(seguran|controle|sanitaria|licen|inspec|vigilancia|patologia)/i.test(haystack)) {
      return '🛡️';
    }
    return '📖';
  };

  // --- INÍCIO: Lógica para segmentar (capítulo/seção/artigo/parágrafo/inciso)
  // e destacar buscas no documento, em vez de exibir um bloco único de texto ---
  const [docSearch, setDocSearch] = useState("");
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const legalParagraphs = useMemo(
    () => parseLegalText(viewingDoc?.conteudoIntegral || ""),
    [viewingDoc?.conteudoIntegral]
  );

  const tableOfContents = useMemo(() => buildTableOfContents(legalParagraphs), [legalParagraphs]);

  // Ao abrir um documento novo, decide se o sumário já vem expandido
  // (documentos curtos) ou recolhido (leis grandes, tipo o Código Sanitário).
  useEffect(() => {
    setIsTocOpen(tableOfContents.length > 0 && tableOfContents.length <= 10);
    setCurrentMatchIndex(0);
    setCurrentPage(1);
    if (contentRef.current) contentRef.current.scrollLeft = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewingDoc?.id]);

  const escapeHtml = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const escapedSearch = docSearch.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const matchCount = useMemo(() => {
    if (!escapedSearch) return 0;
    const regex = new RegExp(escapedSearch, "gi");
    return legalParagraphs.reduce((total, p) => total + (p.text.match(regex) || []).length, 0);
  }, [legalParagraphs, escapedSearch]);

  useEffect(() => {
    setCurrentMatchIndex(0);
  }, [docSearch]);

  // --- Leitura paginada (folha por folha) via colunas CSS: o texto flui em
  // colunas com a largura exata do contêiner (column-width: 100%), então
  // "página N" é só rolar horizontalmente N vezes a largura do contêiner —
  // mesma técnica usada por leitores web de EPUB, preserva seleção/cópia
  // nativa de texto sem precisar de paginação manual em JS. ---
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const recomputePages = useCallback(() => {
    const el = contentRef.current;
    if (!el || el.clientWidth === 0) return;
    const pages = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setTotalPages(pages);
    setCurrentPage((p) => Math.min(p, pages));
  }, []);

  useEffect(() => {
    const t = setTimeout(recomputePages, 50);
    return () => clearTimeout(t);
  }, [legalParagraphs, recomputePages]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => recomputePages());
    observer.observe(el);
    return () => observer.disconnect();
  }, [recomputePages]);

  const goToPage = useCallback((page: number) => {
    const el = contentRef.current;
    if (!el) return;
    const clamped = Math.max(1, Math.min(page, totalPages));
    el.scrollTo({ left: (clamped - 1) * el.clientWidth, behavior: "smooth" });
    setCurrentPage(clamped);
  }, [totalPages]);

  // Acha em qual "página" (coluna) um elemento caiu e rola até ela — usado
  // tanto pelo sumário quanto pela navegação de busca. Antes calculava a
  // posição na mão (getBoundingClientRect do elemento menos a do
  // container, mais scrollLeft) pra achar o índice da página e chamar
  // goToPage — mas isso fica fora de sincronia sempre que o layout em
  // colunas ainda não estabilizou (fonte carregando, troca de município
  // trocando o texto, etc.), fazendo os botões ▲/▼ parecerem não fazer
  // nada. scrollIntoView deixa o próprio navegador calcular a posição real
  // após o layout, e o listener de scroll abaixo mantém currentPage
  // sincronizado com onde a rolagem realmente parou, não importa a causa.
  const scrollToElement = useCallback((el: HTMLElement | null) => {
    if (!el || !contentRef.current) return;
    el.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
  }, []);

  // Mantém currentPage correto após QUALQUER rolagem horizontal do
  // conteúdo (botões de página, sumário ou navegação de busca), em vez de
  // cada chamador ter que acertar o número da página na mão.
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    let raf = 0;
    const handleScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (el.clientWidth === 0) return;
        const page = Math.round(el.scrollLeft / el.clientWidth) + 1;
        setCurrentPage((p) => (p === page ? p : page));
      });
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(raf);
    };
  }, [legalParagraphs]);

  useEffect(() => {
    if (!escapedSearch || matchCount === 0) return;
    scrollToElement(document.getElementById(`match-${currentMatchIndex}`));
  }, [currentMatchIndex, escapedSearch, matchCount, scrollToElement]);

  const goToMatch = (delta: number) => {
    if (matchCount === 0) return;
    setCurrentMatchIndex((i) => (i + delta + matchCount) % matchCount);
  };

  // Contador de ocorrências atravessando todos os parágrafos, pra que cada
  // <mark> receba um id sequencial (match-0, match-1...) e dê pra navegar
  // entre eles com os botões ▲/▼, sem precisar guardar isso em estado.
  let matchCounter = 0;
  const highlightHtml = (text: string): string => {
    const escaped = escapeHtml(text);
    if (!escapedSearch) return escaped;
    const regex = new RegExp(`(${escapedSearch})`, "gi");
    return escaped.replace(regex, (match) => {
      const idx = matchCounter++;
      const isCurrent = idx === currentMatchIndex;
      return `<mark id="match-${idx}" class="${isCurrent ? "text-[#1F1B16] underline decoration-[1.5px] decoration-neutral-500 underline-offset-2" : "text-[#1F1B16] underline decoration-[1px] decoration-neutral-300 underline-offset-2"}">${match}</mark>`;
    });
  };

  const handleSublinhar = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      toast({ variant: "destructive", title: "Selecione um trecho de texto primeiro" });
      return;
    }
    const range = selection.getRangeAt(0);
    if (!contentRef.current || !contentRef.current.contains(range.commonAncestorContainer)) {
      toast({ variant: "destructive", title: "Selecione um trecho dentro do documento" });
      return;
    }
    const mark = document.createElement("mark");
    mark.className = "bg-amber-200 rounded px-0.5";
    try {
      range.surroundContents(mark);
      selection.removeAllRanges();
    } catch {
      toast({ variant: "destructive", title: "Selecione um trecho dentro do mesmo parágrafo" });
    }
  };
  // --- FIM ---

  const paragraphClassName: Record<LegalParagraph["type"], string> = {
    capitulo: "mt-10 mb-2 text-center text-[13pt] font-bold uppercase tracking-wide text-[#262420] first:mt-0",
    secao: "mt-8 mb-2 text-center text-[11pt] font-bold uppercase tracking-wide text-[#3D3A34]",
    subsecao: "mt-6 mb-2 text-center text-[10pt] font-semibold uppercase tracking-wide text-[#6B6659]",
    artigo: "mt-4 text-justify leading-relaxed",
    paragrafo: "mt-3 pl-6 text-justify leading-relaxed",
    inciso: "mt-2 pl-6 text-justify leading-relaxed",
    alinea: "mt-1 pl-12 text-justify leading-relaxed",
    texto: "mt-3 text-justify leading-relaxed",
  };

  if (viewingDoc) {
    return (
      <div className="flex-1 bg-[#F5F2EA] font-sans">
        <div className="max-w-6xl mx-auto w-full p-4 sm:p-8">
          <div className="bg-white rounded-lg border border-[#E4DFD1] shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between gap-4 px-6 sm:px-10 py-5 border-b border-[#F1EEE4]">
                  <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                          <Badge className="bg-[#E4EEEC] text-[#0E4A44] border-none font-medium text-[10px] px-2 uppercase">{viewingDoc.esfera}</Badge>
                          <span className="text-xs text-[#A39D8C]">{viewingDoc.categoria}</span>
                      </div>
                      <h1 className="font-serif text-xl sm:text-2xl text-[#262420] leading-tight truncate">{viewingDoc.titulo}</h1>
                  </div>
                  <Button onClick={() => setViewingDoc(null)} variant="ghost" size="sm" className="h-9 rounded-md px-3 text-xs font-medium text-[#6B6659] hover:bg-[#F5F2EA] gap-1.5 shrink-0 no-print">
                      <ArrowLeft className="h-4 w-4" /> Voltar
                  </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 px-6 sm:px-10 py-3 border-b border-[#F1EEE4] bg-[#FAF8F3] no-print">
                  <div className="relative flex-1 min-w-[220px] max-w-md">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A39D8C]" />
                      <Input
                          placeholder="Localizar no texto..."
                          value={docSearch}
                          onChange={(e) => { setDocSearch(e.target.value); }}
                          className="pl-9 pr-20 h-9 rounded-md border-[#E4DFD1] bg-white text-sm"
                      />
                      {docSearch && matchCount > 0 && (
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                              <span className="text-xs text-[#A39D8C] mr-1 tabular-nums">{currentMatchIndex + 1}/{matchCount}</span>
                              <button type="button" onClick={() => goToMatch(-1)} className="h-6 w-6 rounded hover:bg-[#E4EEEC] flex items-center justify-center text-[#6B6659]">
                                  <ChevronUp className="h-3.5 w-3.5" />
                              </button>
                              <button type="button" onClick={() => goToMatch(1)} className="h-6 w-6 rounded hover:bg-[#E4EEEC] flex items-center justify-center text-[#6B6659]">
                                  <ChevronDown className="h-3.5 w-3.5" />
                              </button>
                          </div>
                      )}
                      {docSearch && matchCount === 0 && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#C9C2AC]">0 resultados</span>
                      )}
                  </div>
                  <Button onClick={handleSublinhar} variant="outline" size="sm" className="h-9 rounded-md text-xs font-medium gap-1.5 border-[#E4DFD1] bg-white text-[#9C7A3C] hover:bg-[#F1E9D6] shrink-0">
                      <Highlighter className="h-4 w-4" /> Sublinhar
                  </Button>
                  {tableOfContents.length > 0 && (
                      <button
                          type="button"
                          onClick={() => setIsTocOpen((v) => !v)}
                          className="flex items-center gap-1.5 h-9 rounded-md px-3 text-xs font-medium border border-[#E4DFD1] bg-white text-[#6B6659] hover:bg-[#F5F2EA] shrink-0"
                      >
                          <ListTree className="h-4 w-4" /> Sumário ({tableOfContents.length})
                          {isTocOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                  )}
              </div>

              {isTocOpen && tableOfContents.length > 0 && (
                  <nav className="px-6 sm:px-10 py-4 border-b border-[#F1EEE4] max-h-[240px] overflow-y-auto custom-scrollbar space-y-1 no-print">
                      {tableOfContents.map((entry) => (
                          <button
                              type="button"
                              key={entry.id}
                              onClick={() => scrollToElement(document.getElementById(entry.id))}
                              className={cn(
                                  "block w-full text-left rounded-md px-3 py-1.5 text-xs font-medium hover:bg-[#F1E9D6] hover:text-[#9C7A3C] transition-colors",
                                  entry.level === "capitulo" ? "text-[#262420] uppercase tracking-wide" : "text-[#6B6659] pl-6"
                              )}
                          >
                              {entry.label}
                          </button>
                      ))}
                  </nav>
              )}

              {legalParagraphs.length > 0 ? (
                  <div
                      ref={contentRef}
                      className="px-6 sm:px-14 py-10 bg-white overflow-x-hidden"
                      style={{ height: "62vh", minHeight: 420, columnWidth: "100%", columnGap: 0 }}
                  >
                      <div className="text-[#262420] font-serif text-[11pt] sm:text-[12pt] selection:bg-[#E4EEEC]">
                          {legalParagraphs.map((paragraph, i) => {
                              const { lead, rest } = splitMarkerLead(paragraph);
                              const isHeading = paragraph.type === 'capitulo' || paragraph.type === 'secao';
                              return (
                                  <p key={i} id={isHeading ? `legal-heading-${i}` : undefined} className={paragraphClassName[paragraph.type]}>
                                      {lead && (
                                          <strong dangerouslySetInnerHTML={{ __html: highlightHtml(lead) }} />
                                      )}
                                      {lead && rest ? " " : ""}
                                      <span dangerouslySetInnerHTML={{ __html: highlightHtml(rest) }} />
                                  </p>
                              );
                          })}
                      </div>
                  </div>
              ) : (
                  <div className="py-40 flex flex-col items-center justify-center text-center gap-6">
                      <div className="p-8 rounded-full bg-[#F5F2EA]">
                          <BookOpen className="h-16 w-16 text-[#D8D2C0]" />
                      </div>
                      <p className="text-xs font-medium text-[#A39D8C]">Conteúdo não cadastrado</p>
                  </div>
              )}

              <footer className="flex items-center justify-between gap-4 px-6 sm:px-10 py-3 border-t border-[#F1EEE4] bg-[#FAF8F3] no-print">
                  <button
                      type="button"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage <= 1}
                      className="flex items-center gap-1.5 text-xs font-medium text-[#6B6659] hover:text-[#0E4A44] disabled:opacity-30 disabled:pointer-events-none"
                  >
                      <ChevronLeft className="h-4 w-4" /> Página anterior
                  </button>
                  <span className="text-xs text-[#A39D8C] tabular-nums">Página {currentPage} de {totalPages}</span>
                  <button
                      type="button"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage >= totalPages}
                      className="flex items-center gap-1.5 text-xs font-medium text-[#6B6659] hover:text-[#0E4A44] disabled:opacity-30 disabled:pointer-events-none"
                  >
                      Próxima página <ChevronRight className="h-4 w-4" />
                  </button>
              </footer>

              {viewingDoc.pdfUrl && (
                  <div className="px-6 sm:px-10 py-3 border-t border-[#F1EEE4] flex justify-end no-print">
                      <Button asChild variant="ghost" size="sm" className="h-8 rounded-md text-xs font-medium text-[#0E4A44] hover:bg-[#E4EEEC] gap-1.5">
                          <a href={viewingDoc.pdfUrl} target="_blank" rel="noopener noreferrer">
                              <Download className="h-3.5 w-3.5" /> Baixar PDF original
                          </a>
                      </Button>
                  </div>
              )}
          </div>
        </div>
      </div>
    )
  }

  // Cor de cada categoria — tons sóbrios, ancorados no petróleo e no
  // dourado oficiais; servem de fundo leve do ladrilho e da faixa da pasta.
  const temaCor: Record<Tema, string> = {
    'Normas Gerais e Institucionais': '#0E4A44',
    'Alimentos e Bebidas': '#1F7A5C',
    'Farmácias e Medicamentos': '#2F6690',
    'Laboratórios e Serviços de Diagnóstico': '#2B7A8C',
    'Serviços de Saúde (Assistência)': '#6B4C80',
    'Cosméticos, Perfumaria, Higiene e Saneantes': '#A34E6E',
    'Produtos e Equipamentos para Saúde': '#3D5A73',
    'Estética, Beleza e Bem-estar': '#B0577E',
    'Educação Infantil': '#C2853A',
    'Hospedagem e Turismo': '#9C7A3C',
    'Serviços Funerários': '#5E5A55',
    'Saneamento, Resíduos e Meio Ambiente': '#3F7D3A',
    'Produtos Agropecuários e Veterinária': '#7A6A2E',
    'Controle de Pragas e Desinfestação': '#8C5A2E',
    'Radiação Ionizante e Produtos Químicos de Uso em Saúde': '#B5862A',
  };

  // Sugestões da busca: termos que o fiscal mais procura em campo.
  const SUGESTOES = ["Boas práticas", "Licença sanitária", "Código de Saúde", "Infrações", "Odontologia"];

  const emojiDoTema = (t: string) => temaEmoji[t as Tema] || "📄";
  const pastaAberta = selectedTema as string | null;
  const temasComDocs = TEMA_ORDER.filter((t) => (docsByTema[t]?.length || 0) > 0);

  const seletorMunicipio = isRoot ? (
    <Popover open={municipioPickerOpen} onOpenChange={setMunicipioPickerOpen}>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-1.5 rounded-full bg-white/[0.12] px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/20 hover:bg-white/20 transition-colors">
                <Building2 className="h-3.5 w-3.5" />
                {selectedMunicipioForRoot || "Selecionar município"}
                <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-[280px] p-0 bg-white border-[#E4DFD1] rounded-lg shadow-lg">
              <Command className="bg-transparent" shouldFilter={false}>
                <CommandInput
                  placeholder="Pesquisar município..."
                  value={municipioSearchTerm}
                  onValueChange={setMunicipioSearchTerm}
                  className="h-10 border-none focus:ring-0 text-sm"
                />
                <CommandList className="max-h-[300px] overflow-y-auto">
                  {filteredMunicipiosPicker.length === 0 && (
                    <CommandEmpty className="p-4 text-center text-xs text-[#A39D8C] font-medium">Não encontrado.</CommandEmpty>
                  )}
                  <CommandGroup>
                    <div
                      onClick={() => { setSelectedMunicipioForRoot(""); setMunicipioPickerOpen(false); setMunicipioSearchTerm(""); }}
                      className="hover:bg-[#E4EEEC] cursor-pointer py-2.5 px-4 transition-colors font-medium text-sm text-[#0E4A44] border-b border-[#F1EEE4]"
                    >
                      Nenhum (só acervo geral)
                    </div>
                    {filteredMunicipiosPicker.map((m) => (
                      <div
                        key={m}
                        onClick={() => { setSelectedMunicipioForRoot(m); setMunicipioPickerOpen(false); setMunicipioSearchTerm(""); }}
                        className="hover:bg-[#E4EEEC] cursor-pointer py-2.5 px-4 transition-colors font-medium text-sm border-b border-[#F1EEE4] last:border-0"
                      >
                        {m}
                      </div>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
  ) : null;

  return (
    <div className="flex-1">
      <div className="max-w-6xl mx-auto w-full space-y-8 pb-32">

      {/* CABEÇALHO — petróleo oficial, título em serifa e a busca em destaque. */}
      <section className="relative overflow-hidden rounded-2xl bg-petroleo px-5 pb-7 pt-7 text-white shadow-flutuante sm:px-10 sm:pb-10 sm:pt-9">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_120%_at_100%_0%,rgba(255,255,255,0.12),transparent_60%)]" />
        <span aria-hidden className="pointer-events-none absolute -right-4 -top-16 select-none font-serif text-[15rem] leading-none text-white/[0.07] sm:-top-20 sm:text-[19rem]">§</span>

        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8D9B0]">Legislação sanitária</p>
            <h1 className="mt-1.5 font-serif text-[2rem] leading-tight sm:text-[2.6rem]">Biblioteca</h1>
            <div className="mt-2 h-[2px] w-12 rounded-full bg-dourado" />
          </div>
          {seletorMunicipio}
        </div>

        <div className="relative mt-6 max-w-2xl">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-petroleo" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Busque por número, assunto ou palavra — ex.: RDC 216, açougue"
            className="h-14 w-full rounded-xl border-0 bg-white pl-12 pr-4 text-[15px] text-tinta shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)] outline-none placeholder:text-pedra focus:ring-4 focus:ring-dourado/50"
          />
        </div>

        <div className="relative mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-white/60">Sugestões:</span>
          {SUGESTOES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSearch(s)}
              className="rounded-full bg-white/[0.12] px-3 py-1 text-xs text-white/90 ring-1 ring-white/15 transition-colors hover:bg-white/20"
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          <p className="font-semibold">Não foi possível carregar o acervo.</p>
          <p className="mt-1 font-mono text-xs">{error}</p>
        </div>
      )}

      {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-6 w-6 animate-spin text-petroleo" />
              <p className="text-sm text-grafite">{loadingMessage}</p>
          </div>
      ) : isSearching ? (
          // Busca: procura em tudo, ignora a categoria.
          <ListaNormas docs={filteredResults} temas={TEMA_ORDER} emojiDoTema={emojiDoTema} onAbrir={(d) => setViewingDoc(d)} />
      ) : pastaAberta ? (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setSelectedTema(null)}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-grafite hover:text-petroleo transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Todas as categorias
            </button>
            {pastaAberta === 'todos' ? (
              <h2 className="font-serif text-2xl text-tinta">Todos os documentos</h2>
            ) : (
              <div
                className="flex items-center gap-4 rounded-2xl px-5 py-4"
                style={{ backgroundColor: `${temaCor[pastaAberta as Tema] || '#0E4A44'}14` }}
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-folha">
                  <span className="text-[30px] leading-none" aria-hidden>{emojiDoTema(pastaAberta)}</span>
                </span>
                <div className="min-w-0">
                  <h2 className="font-serif text-2xl leading-tight text-tinta">{pastaAberta}</h2>
                  <p className="text-sm text-grafite">{docsByTema[pastaAberta as Tema]?.length || 0} documentos</p>
                </div>
              </div>
            )}
            <ListaNormas
              docs={pastaAberta === 'todos' ? documents : (docsByTema[pastaAberta as Tema] || [])}
              temas={TEMA_ORDER}
              emojiDoTema={emojiDoTema}
              mostrarTema={pastaAberta === 'todos'}
              onAbrir={(d) => setViewingDoc(d)}
            />
          </div>
      ) : (
          <div className="space-y-9">
            <MaisConsultados docs={documents} emojiDoTema={emojiDoTema} onAbrir={(d) => setViewingDoc(d)} />

            <section>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="text-[13px] font-semibold text-grafite">Categorias</h2>
                <span className="text-xs text-pedra">{documents.length} documentos no acervo</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {temasComDocs.map((tema) => {
                  const cor = temaCor[tema];
                  const n = docsByTema[tema].length;
                  return (
                    <button
                      key={tema}
                      type="button"
                      onClick={() => setSelectedTema(tema)}
                      className="group relative flex min-h-[8.5rem] flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-flutuante"
                      style={{ backgroundColor: `${cor}12`, borderColor: `${cor}2E` }}
                    >
                      <span className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full opacity-60 transition-transform duration-300 group-hover:scale-125" style={{ backgroundColor: `${cor}14` }} />
                      <span className="relative flex items-start justify-between gap-2">
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-folha">
                          <span className="text-[26px] leading-none" aria-hidden>{temaEmoji[tema]}</span>
                        </span>
                        <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white" style={{ backgroundColor: cor }}>{n}</span>
                      </span>
                      <span className="relative mt-3 block font-serif text-[15px] leading-snug text-tinta sm:text-base">{tema}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedTema('todos' as Tema)}
                  className="group flex min-h-[8.5rem] flex-col justify-between rounded-2xl bg-petroleo p-4 text-left text-white transition-all duration-200 hover:-translate-y-1 hover:shadow-flutuante"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                    <span className="text-[26px] leading-none" aria-hidden>📚</span>
                  </span>
                  <span className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-serif text-base">Ver todos</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              </div>
            </section>
          </div>
      )}
      </div>
    </div>
  )
}

/**
 * useSearchParams() precisa de um limite de Suspense no App Router — sem ele
 * o build acusa e a rota inteira perde a pré-renderização.
 */
export default function BibliotecaJuridicaPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#6B6659]">Abrindo a biblioteca...</div>}>
      <BibliotecaJuridicaConteudo />
    </Suspense>
  )
}
