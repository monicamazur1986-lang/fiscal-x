
"use client"

import { use, useState, useMemo, useRef, useEffect, useCallback } from "react"
import { 
  ArrowLeft, 
  Building2, 
  FileSearch, 
  Loader2, 
  Camera, 
  PenTool, 
  Check, 
  X, 
  Trash2, 
  Maximize2, 
  Minimize2, 
  FileText, 
  Save, 
  MessageSquare, 
  Plus, 
  ClipboardList, 
  Mic, 
  MicOff, 
  Sparkles, 
  Smartphone, 
  Search,
  CheckCircle2,
  ListFilter,
  CheckSquare,
  Square,
  Cloud,
  CloudOff,
  Image as ImageIcon,
  Eraser,
  Landmark,
  Pencil,
  ScrollText,
  ChevronRight,
  Users,
  Share2,
  Bookmark,
  BookmarkCheck,
  EyeOff,
  ListTodo,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { cn, normalizeId, ehMinhaAssinatura } from "@/lib/utils"
import { useEscalaFolha } from "@/hooks/use-escala-folha"
import { useDitadoPorVoz } from "@/hooks/use-ditado-por-voz"
import { baseLegalDoMunicipio } from "@/lib/base-legal-municipal"
import { conclusaoDoDesfecho, type DesfechoInspecao } from "@/lib/roteiro-textos-padrao"
import { montarEnderecoCnpj } from "@/lib/endereco-cnpj"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { useToast } from "@/hooks/use-toast"
import { storage, auth as firebaseAuth } from "@/lib/firebase"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { useAppConfig } from "@/hooks/use-app-config"
import { useAuth } from "@/hooks/use-auth"
import { useInspecoes } from "@/hooks/use-inspecoes"
import { CompartilharEdicaoDialog } from "@/components/compartilhar-edicao-dialog"
import { GerarAutuacaoDialog } from "@/components/roteiros/gerar-autuacao-dialog"
import { darkenHex } from "@/lib/dashboard-menu-items"
import { useMunicipiosAtivos } from "@/hooks/use-municipios-ativos"
import { setChecklistExitGuard } from "@/hooks/use-checklist-exit-guard"
import { navegarVoltando, registrarVoltarLocal } from "@/lib/navegacao"
import { SelecionarAutoridadeParaFormulario } from "@/components/selecionar-autoridade-dialog"
import { SignaturePad } from "@/components/signature-pad"
import type { Autoridade, Inspecao } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog"
import { compressImage, compressImageToBudget, blobToDataUrl } from "@/lib/compress-image"
import { RichTextEditor } from "@/components/rich-text-editor"
import { getDefaultIntroHtml, getDefaultConclusaoHtml, fillRoteiroTextoTokens, resolverIntroHtml, resolverConclusaoHtml } from "@/lib/roteiro-textos-padrao"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { NOTA_CONFORME } from "@/lib/roteiro-roi-radiologia"
import type { Criticality, ChecklistItem, ChecklistSection, ChecklistData } from "@/lib/roteiros/checklists/tipos"
import { carregarChecklist } from "@/lib/roteiros/checklists/carregar"
import Carregando from "@/app/loading"
import { useSearchParams } from "next/navigation"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup } from "@/components/ui/command"
import municipiosPR from "@/lib/municipios-pr.json"
import { ChevronsUpDown, Building2 as IconeEstab, UserRound as IconeResp, NotebookPen as IconeNotas, Hourglass as IconePrazo, CirclePlus as IconeMais, Scale as IconeLegal, Signature as IconeAssinatura } from "lucide-react"
import type { IconeTraco } from "@/components/ui/cartao-icone"
import { AutoinspecaoDialog, DeclaracaoDoItem, useAutoinspecao } from "@/components/roteiros/autoinspecao-fiscal"
import { roteiroTemAutoinspecao } from "@/lib/autoinspecao"
import { Send as IconeEnviarLink } from "lucide-react"

/** SIM/NÃO/ND nos roteiros comuns; '0'..'5' nos roteiros ROI da ANVISA. */
type NotaRoi = '0' | '1' | '2' | '3' | '4' | '5'
type RespostaItem = 'SIM' | 'NAO' | 'ND' | NotaRoi

/**
 * Um item é não conformidade quando foi respondido "NÃO" (roteiros comuns) ou
 * recebeu nota abaixo de NOTA_CONFORME (roteiros ROI) — nos dois casos é o que
 * entra no relatório como exigência a regularizar.
 */
/** Minúsculas e sem acento — o fiscal digita "esterilizacao" e precisa achar
 *  "ESTERILIZAÇÃO". */
function normalizarTexto(texto: string): string {
  return (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Cabeçalho das etapas recolhíveis do roteiro.
 *
 * Antes cada uma era uma linha de texto de 11px, toda em versalete com
 * espaçamento largo ("TEXTO DE ABERTURA DO RELATÓRIO"), todas iguais entre si
 * — o fiscal precisava ler a frase inteira pra descobrir do que se tratava, e
 * nada indicava o que já estava preenchido. Agora cada etapa tem nome curto,
 * uma linha explicando, ícone com cor e um distintivo com o estado atual.
 */
function TituloEtapa({
  icone: Icone,
  titulo,
  descricao,
  distintivo,
  preenchida,
}: {
  /** Ícone de traço da etapa (cartões de traço, ver components/ui/cartao-icone.tsx). */
  icone: IconeTraco;
  titulo: string;
  descricao: string;
  /** Resumo do estado (ex.: "15 dias", "3 de 40 respondidos"). */
  distintivo?: string;
  /** Pinta o distintivo de verde quando a etapa já foi cumprida. */
  preenchida?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 flex-1 min-w-0 text-left">
      <Icone aria-hidden strokeWidth={1.5} className={cn("h-8 w-8 shrink-0", preenchida ? "text-petroleo" : "text-pedra")} />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-tinta leading-tight">{titulo}</p>
        <p className="text-[12px] text-[#6B6659] leading-snug mt-0.5">{descricao}</p>
      </div>
      {distintivo && (
        <span className={cn(
          "rounded-full px-2.5 py-1 text-[11px] font-bold leading-none shrink-0 tabular-nums",
          preenchida ? "bg-[#E4EEEC] text-[#0E4A44]" : "bg-[#F1EEE4] text-[#6B6659]"
        )}>
          {distintivo}
        </span>
      )}
    </div>
  );
}

function ehNaoConformidade(resposta: RespostaItem | undefined): boolean {
  if (resposta === undefined) return false;
  if (resposta === 'NAO') return true;
  return /^\d$/.test(resposta) && Number(resposta) < NOTA_CONFORME;
}

type PhotoSize = 'P' | 'M' | 'G';

interface PhotoEvidence {
  url: string;
  timestamp: string;
  /** Tamanho de exibição escolhido pelo fiscal — ausente equivale a 'M'. */
  size?: PhotoSize;
}

/**
 * Não conformidade incluída manualmente pelo fiscal — para fatos constatados
 * que não estão previstos em nenhum item do roteiro oficial. Entra na lista
 * de não conformidades do relatório do mesmo jeito que um item do roteiro
 * (observação e fotos incluídas), só que ao final do grupo de criticidade
 * escolhido, em vez de vir de uma pergunta do checklist.
 */
interface CustomItem {
  id: string;
  text: string;
  crit: Criticality;
}

// Controla o tamanho da foto pela largura (não mais por uma altura fixa) —
// a imagem sempre mantém a proporção natural (sem cortar e sem sobrar espaço
// vazio na caixa), P só fica visualmente menor por ocupar menos largura.
const PHOTO_SIZE_MAX_WIDTH: Record<PhotoSize, string> = { P: 'max-w-[55%]', M: 'max-w-full', G: 'max-w-full' };

/** Separa "requisito" de "Base legal: ..." num enunciado de checklist. */
function partirBaseLegal(texto: string): { requisito: string; baseLegal?: string } {
  const m = (texto || "").match(/^([\s\S]*?)\s*base\s+legal\s*:\s*(.+)$/i);
  if (!m) return { requisito: texto };
  return { requisito: m[1].trim().replace(/[.;]\s*$/, "."), baseLegal: m[2].trim() };
}

/**
 * CRITICIDADE DO ITEM.
 *
 * Era um selo colorido repetido em toda linha, disputando atenção com a
 * resposta — que é a informação que muda a cada item. Agora a cor vai para a
 * barra lateral do card (sempre visível, sem ocupar linha) e o rótulo fica
 * discreto ao lado do número do item. A palavra continua ali porque
 * imprescindível/necessário/recomendável entra no cálculo da conformidade —
 * não é enfeite.
 */
const CRITICIDADE: Record<string, { rotulo: string; barra: string }> = {
  I: { rotulo: 'Imprescindível', barra: 'border-l-red-400' },
  N: { rotulo: 'Necessário', barra: 'border-l-amber-400' },
  R: { rotulo: 'Recomendável', barra: 'border-l-sky-400' },
};
const criticidadeDoItem = (crit?: string) => CRITICIDADE[crit || 'R'] || CRITICIDADE.R;

/**
 * Entrada da rota: busca só o checklist deste roteiro (ver
 * src/lib/roteiros/checklists/carregar.ts) e então monta a tela. Enquanto
 * carrega, o mesmo "Abrindo…" das demais telas.
 */
export default function DynamicChecklistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [carregado, setCarregado] = useState<{ id: string; checklist: ChecklistData } | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let vivo = true;
    setFalhou(false);
    carregarChecklist(id)
      .then((checklist) => { if (vivo) setCarregado({ id, checklist }); })
      .catch(() => { if (vivo) setFalhou(true); });
    return () => { vivo = false; };
  }, [id, tentativa]);

  if (falhou) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-grafite">Não foi possível abrir este roteiro. Verifique a conexão.</p>
        <Button onClick={() => setTentativa((t) => t + 1)}>Tentar de novo</Button>
      </div>
    );
  }
  if (!carregado || carregado.id !== id) return <Carregando />;
  return <RoteiroChecklist key={id} id={id} checklistCompleto={carregado.checklist} />;
}

function RoteiroChecklist({ id, checklistCompleto }: { id: string; checklistCompleto: ChecklistData }) {
  const { profile, updateProfileData } = useAuth()
  // Itens que o fiscal ocultou do PRÓPRIO roteiro (perfil, vale para todas as vistorias dele).
  const itensOcultos = useMemo(() => profile?.roteirosItensOcultos?.[id] ?? [], [profile?.roteirosItensOcultos, id]);
  // Tipo de serviço marcado pelo fiscal (só nos roteiros com perfisServico).
  // Tudo o mais na página lê `checklist`, então filtrar aqui basta para tela,
  // progresso, relatório e conformidade ignorarem o que não se aplica.
  const [perfilServico, setPerfilServico] = useState<string[]>([]);
  // Quadro do perfil: aberto enquanto nada foi marcado; recolhido (só o resumo) depois.
  const [perfilAberto, setPerfilAberto] = useState(true);
  const checklist = useMemo<ChecklistData>(() => {
    const filtraPerfil = !!checklistCompleto.perfisServico && perfilServico.length > 0;
    if (!filtraPerfil && itensOcultos.length === 0) return checklistCompleto;
    const aplica = (item: ChecklistItem) =>
      !itensOcultos.includes(item.id) &&
      (!filtraPerfil || !item.aplicaSeTipos || item.aplicaSeTipos.some(t => perfilServico.includes(t)));
    return {
      ...checklistCompleto,
      secoes: checklistCompleto.secoes
        .map(secao => ({ ...secao, itens: secao.itens.filter(aplica) }))
        .filter(secao => secao.itens.some(item => !item.isHeader)),
    };
  }, [checklistCompleto, perfilServico, itensOcultos]);
  // Respostas de itens que o perfil tirou do roteiro não são gravadas: a PAS
  // lê toda resposta "NAO" salva e levaria ao processo uma exigência que não
  // se aplica. Em memória elas continuam — remarcar o tipo as traz de volta.
  // Ref (e não dependência) para os salvamentos lerem sempre o perfil atual.
  const idsForaDoPerfilRef = useRef<Set<string>>(new Set());
  idsForaDoPerfilRef.current = useMemo(() => {
    if (checklist === checklistCompleto) return new Set<string>();
    const visiveis = new Set(checklist.secoes.flatMap(s => s.itens.map(i => i.id)));
    return new Set(checklistCompleto.secoes.flatMap(s => s.itens.map(i => i.id)).filter(itemId => !visiveis.has(itemId)));
  }, [checklist, checklistCompleto]);
  const semItensForaDoPerfil = useCallback(<T,>(registro: Record<string, T>): Record<string, T> => {
    const fora = idsForaDoPerfilRef.current;
    if (fora.size === 0) return registro;
    return Object.fromEntries(Object.entries(registro).filter(([itemId]) => !fora.has(itemId)));
  }, []);
  const totalItensCompleto = useMemo(() => checklistCompleto.secoes.flatMap(s => s.itens).filter(i => !i.isHeader).length, [checklistCompleto]);
  const rotuloPerfil = useMemo(() => (checklistCompleto.perfisServico || []).flatMap(g => g.opcoes).filter(o => perfilServico.includes(o.id)).map(o => o.resumo ?? o.label), [checklistCompleto, perfilServico]);
  // ROI da ANVISA: sem "Considerações Gerais"/"Conclusão e Prazo Legal" — nem
  // no formulário, nem no relatório, nem gerados em memória.
  const isRoi = !!checklist.roi;
  const { toast } = useToast()
  const isRoot = profile?.role === 'root'

  // A conta root pertence ao município fictício "geral", que não tem
  // identidade visual configurada — por isso o relatório dela saía com o
  // brasão genérico e o cabeçalho padrão do código. Como nas demais telas
  // (Biblioteca, Configurações, lista de Roteiros), o root escolhe de qual
  // município usar a identidade; a escolha fica lembrada pra não ter que
  // repetir a cada roteiro aberto. Os outros papéis seguem pelo próprio
  // município, sem seletor.
  const MUNICIPIO_ROOT_KEY = 'fiscal_x_roteiro_municipio_root';
  const [municipioPickerOpen, setMunicipioPickerOpen] = useState(false);
  const [municipioSearchTerm, setMunicipioSearchTerm] = useState("");
  const [selectedMunicipioForRoot, setSelectedMunicipioForRoot] = useState("");

  useEffect(() => {
    if (!isRoot) return;
    setSelectedMunicipioForRoot(localStorage.getItem(MUNICIPIO_ROOT_KEY) || "");
  }, [isRoot]);

  const escolherMunicipioRoot = (municipio: string) => {
    setSelectedMunicipioForRoot(municipio);
    localStorage.setItem(MUNICIPIO_ROOT_KEY, municipio);
    setMunicipioPickerOpen(false);
    setMunicipioSearchTerm("");
  };

  // Prioriza, no seletor do root, os municípios que já têm cadastro ativo —
  // mesmo tratamento do seletor em roteiros/page.tsx (ver
  // src/hooks/use-municipios-ativos.ts).
  const municipiosAtivos = useMunicipiosAtivos();
  const { ativos: municipiosAtivosLista, inativos: municipiosInativosLista } = useMemo(() => {
    const ativos: string[] = [];
    const inativos: string[] = [];
    municipiosPR.forEach((m) => (municipiosAtivos.has(normalizeId(m)) ? ativos : inativos).push(m));
    return { ativos, inativos };
  }, [municipiosAtivos]);

  const filteredMunicipiosPicker = useMemo(() => {
    const termo = normalizeId(municipioSearchTerm);
    const aplicarFiltro = (lista: string[]) => termo ? lista.filter((m) => normalizeId(m).includes(termo)) : lista;
    return { ativos: aplicarFiltro(municipiosAtivosLista), inativos: aplicarFiltro(municipiosInativosLista) };
  }, [municipioSearchTerm, municipiosAtivosLista, municipiosInativosLista]);

  const { config } = useAppConfig({
    municipioIdOverride: isRoot
      ? (selectedMunicipioForRoot ? normalizeId(selectedMunicipioForRoot) : undefined)
      : profile?.municipioId,
  })
  const router = useRouter()
  const { saveInspecao, deleteInspecao, inspecoes, compartilharInspecao, assinarAutoridadeInspecaoCompartilhada, compartilharComAutoridadesInspecao, loading: loadingInspecoes } = useInspecoes()
  const reportRef = useRef<HTMLDivElement>(null)
  // Encolhe só a APARÊNCIA da folha A4 pra caber na tela do celular — nunca a
  // largura real (offsetWidth), que é a base de todo o cálculo de paginação
  // do PDF em generate-roteiro-pdf.tsx. `transform: scale` não altera
  // offsetWidth/offsetHeight, então o PDF gerado continua idêntico
  // independente do quanto a prévia está reduzida na tela.
  const searchParams = useSearchParams()

  // Roteiro exclusivo de Prudentópolis — mesmo que alguém digite a URL direto,
  // fiscais/gestores de outros municípios são levados de volta pra lista.
  useEffect(() => {
    if (id === 'odontologia-prudentopolis' && profile && profile.municipioId !== 'prudentopolis' && profile.role !== 'root') {
      router.replace('/roteiros/nova-inspecao');
    }
  }, [id, profile, router]);

  // Estado inicial (inspeção nova, em branco) — extraído numa função porque
  // também é usado por resetToBlank() ("Nova Inspeção"/excluir sem ter salvo
  // ainda), não só no useState de montagem.
  const buildInitialIdData = useCallback(() => ({
    fantasia: '',
    cnpj: '',
    endereco: '',
    bairro: '',
    telefone: '',
    email: '',
    cnae: '',
    responsavel: '',
    responsavelCpf: '',
    responsavelTecnico: '',
    responsavelTecnicoRegistro: '',
    signatureResponsavel: '',
    dataHorario: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    prazoDias: id === 'odontologia-prudentopolis' ? '30' : '15',
    // BASE LEGAL DO PRAZO — vem do código sanitário aplicável ao MUNICÍPIO,
    // não do roteiro.
    //
    // Quem concede prazo de regularização é o código sanitário: o estadual
    // (Lei 13.331/2001, art. 66, §1º) ou, onde existe código próprio, o
    // municipal (Prudentópolis, Lei 2.276/2017, art. 25, §2º). Antes o padrão
    // saía do roteiro escolhido e alguns citavam RDC da ANVISA — norma técnica
    // não fixa prazo de adequação, ela diz o que tem de ser cumprido.
    //
    // O campo segue editável: inspeção apoiada em outra legislação é ajustada
    // à mão pelo fiscal.
    baseLegalPrazo: baseLegalDoMunicipio(profile?.municipioId).prazoRegularizacao.citacao,
    // Desfecho da vistoria — ver DesfechoInspecao. Começa em 'prazo', que é o
    // caso comum, e a sugestão automática ajusta conforme o preenchimento.
    desfecho: 'prazo' as DesfechoInspecao,
  }), [id, profile?.municipioId]);

  const [idData, setIdData] = useState(buildInitialIdData)
  // Responsável Técnico e e-mail são opcionais — somem da tela até o fiscal
  // clicar para adicionar, igual ao padrão do "+ Responsável Técnico" na
  // autuação (documento-oficial-body.tsx). Continuam aparecendo sozinhos se a
  // inspeção já tiver esses dados (ex.: ao reabrir um rascunho). Já o
  // responsável que acompanhou a inspeção é praticamente sempre preenchido,
  // então fica sempre visível (sem toggle).
  const [mostrarResponsavelTecnico, setMostrarResponsavelTecnico] = useState(false)
  const [mostrarEmail, setMostrarEmail] = useState(false)

  const [currentInspecaoId, setCurrentInspecaoId] = useState<string | null>(null);
  // Compartilhar edição — mesmo mecanismo da autuação (CompartilharEdicaoDialog).
  // Um rascunho que nunca foi salvo não tem id nenhum pra marcar o acesso do
  // colega — abrirCompartilharRoteiro (abaixo, perto de handleSaveDraft) salva
  // primeiro nesse caso, em vez de escondendo o botão até o fiscal salvar
  // sozinho (mesmo raciocínio de abrirCompartilhar em intimacao-form.tsx).
  const [compartilharAberto, setCompartilharAberto] = useState(false);
  const [isAbrindoCompartilhar, setIsAbrindoCompartilhar] = useState(false);
  const inspecaoAtual = useMemo(
    () => inspecoes.find(i => i.id === currentInspecaoId),
    [inspecoes, currentInspecaoId]
  );
  // Vigia de edição simultânea — mesmo mecanismo de intimacao-form.tsx. O
  // snapshot do Firestore chega sozinho (dentro de `inspecoes`); se o último
  // salvamento foi de outra pessoa, quem está aqui precisa saber ANTES de
  // continuar preenchendo, senão os dois textos se alternam a cada
  // salvamento e ninguém entende o que aconteceu.
  const carimboDoColega = inspecaoAtual?.updatedBy && inspecaoAtual.updatedBy !== profile?.uid ? String(inspecaoAtual.updatedAt || '') : '';
  // O carimbo que já estava gravado quando o roteiro abriu NÃO é alteração
  // "enquanto você estava aqui": a tela foi carregada justamente dessa versão.
  // Sem essa linha de base, o colega que abria o roteiro compartilhado (para
  // editar junto ou só assinar) já dava de cara com o balão "Fulano alterou
  // este roteiro", que não sumia. Mesma correção de intimacao-form.tsx.
  const carimboInicialRef = useRef<{ id: string; carimbo: string } | null>(null);
  if (inspecaoAtual?.id && carimboInicialRef.current?.id !== inspecaoAtual.id) {
    carimboInicialRef.current = { id: inspecaoAtual.id, carimbo: carimboDoColega };
  }
  // Status da inspeção carregada — null enquanto é uma inspeção nova/em
  // branco, ainda sem nenhum save. Controla, na visualização do relatório, se
  // mostra "Finalizar e Exportar" (rascunho) ou só "Exportar" (já concluída,
  // reaberta pra conferir ou reenviar).
  const [inspecaoStatus, setInspecaoStatus] = useState<'rascunho' | 'concluido' | null>(null);
  // Mesma ideia de souOAutor/souAssinanteApenas em intimacao-form.tsx:
  // compartilhamento em modo 'assinar' trava a vistoria pra leitura, pro
  // colega marcado — só a própria linha de assinatura fica ativa, por uma
  // transação isolada (assinarAutoridadeInspecaoCompartilhada), nunca pelo
  // salvamento normal do formulário inteiro.
  const souOAutorInspecao = !inspecaoAtual?.fiscalId || inspecaoAtual.fiscalId === profile?.uid;
  const souAssinanteApenasInspecao = !souOAutorInspecao && inspecaoAtual?.modoCompartilhamento === 'assinar' && inspecaoStatus !== 'concluido';
  // Nos roteiros ROI a resposta é a nota da escala, guardada como string
  // ('0'..'5') no mesmo mapa — evita um segundo estado só pra isso e faz o
  // rascunho/relatório continuarem lendo de um lugar só.
  const [answers, setAnswers] = useState<Record<string, RespostaItem>>({})
  const [observations, setObservations] = useState<Record<string, string>>({})
  /** Orientação da Norma Comentada levada ao relatório, por item — desmarcada por padrão. */
  const [orientacaoNoRelatorio, setOrientacaoNoRelatorio] = useState<Record<string, boolean>>({})
  /** Itens marcados para "responder depois" nesta vistoria. */
  const [marcadosParaDepois, setMarcadosParaDepois] = useState<string[]>([])
  const [mostrarPendentes, setMostrarPendentes] = useState(false)
  const [mostrarOcultos, setMostrarOcultos] = useState(false)
  const [itemDestacado, setItemDestacado] = useState<string | null>(null)
  const [showObsInput, setShowObsInput] = useState<Record<string, boolean>>({})
  // Ditado por voz da Observação/Relato de Irregularidade — mesmo padrão já
  // usado no Fiscal AI (gerar-rascunho.tsx/assistente-ia-form-dialog.tsx),
  // adaptado pra várias observações (uma por item do checklist) em vez de um
  // campo só: guarda QUAL item está sendo ditado (não um boolean simples),
  // já que só pode haver um microfone ativo por vez.
  // Ditado das observações da vistoria. A gravação segue ouvindo nas pausas
  // (ver use-ditado-por-voz.ts): o fiscal olha o equipamento, volta e
  // continua falando, sem o microfone desligar sozinho no meio.
  const [recordingItemId, setRecordingItemId] = useState<string | null>(null)
  const recordingItemIdRef = useRef<string | null>(null)

  const ditado = useDitadoPorVoz({
    aoTranscrever: (texto) => {
      const alvo = recordingItemIdRef.current;
      if (!alvo) return;
      setObservations(prev => ({ ...prev, [alvo]: (prev[alvo] ? prev[alvo] + ' ' : '') + texto }));
    },
    aoErrar: (mensagem) => {
      recordingItemIdRef.current = null;
      setRecordingItemId(null);
      toast({ variant: 'destructive', title: 'Microfone indisponível', description: mensagem });
    },
  });

  // O hook sabe SE está gravando; o item de destino é controle desta tela.
  // Quando o ditado para por qualquer motivo, o destaque do item some junto.
  useEffect(() => {
    if (!ditado.gravando) {
      recordingItemIdRef.current = null;
      setRecordingItemId(null);
    }
  }, [ditado.gravando]);

  const toggleRecordingObservacao = (itemId: string) => {
    if (recordingItemIdRef.current === itemId) {
      ditado.parar();
      return;
    }
    // Trocar de item no meio do ditado: o navegador só mantém um
    // reconhecimento ativo, então o destino muda e a sessão segue.
    recordingItemIdRef.current = itemId;
    setRecordingItemId(itemId);
    ditado.iniciar();
  };
  const [itemPhotos, setItemPhotos] = useState<Record<string, PhotoEvidence[]>>({})
  const [customItems, setCustomItems] = useState<CustomItem[]>([])
  const [newCustomText, setNewCustomText] = useState("")
  const [newCustomCrit, setNewCustomCrit] = useState<Criticality>('N')
  // Quando preenchido, o formulário acima passa a editar este item em vez
  // de criar um novo — a criticidade escolhida na hora de adicionar não
  // podia mais ser alterada depois, então isso reaproveita o mesmo
  // formulário pra editar um item já existente.
  const [editingCustomItemId, setEditingCustomItemId] = useState<string | null>(null)
  // Controlado (em vez de descontrolado) só pra poder abrir sozinho quando o
  // fiscal clica em editar um item já existente — senão o formulário some
  // dentro do accordion recolhido sem nenhuma pista de onde foi parar.
  const [nnConformidadeAberto, setNnConformidadeAberto] = useState<string | undefined>(undefined)
  // Textos de "Considerações Gerais" (introdução) e "Conclusão e Prazo Legal"
  // do relatório — editáveis pelo fiscal. Até o fiscal editar manualmente
  // (introTravadaRef/conclusaoTravadaRef), ficam sincronizados automaticamente
  // com o padrão do município (ou o fixo do código, na falta de um) e com os
  // dados já preenchidos (nome do estabelecimento, CNPJ, prazo etc.) — a
  // primeira edição manual "trava" o texto, que passa a ser conteúdo livre.
  const [introducaoHtml, setIntroducaoHtml] = useState("")
  const [conclusaoHtml, setConclusaoHtml] = useState("")
  const introTravadaRef = useRef(false)
  const conclusaoTravadaRef = useRef(false)
  const [uploadingItem, setUploadingItem] = useState<string | null>(null)
  const [view, setView] = useState<'checklist' | 'report'>('checklist')

  // Compartilhado em modo "somente assinar": trava na visualização de
  // relatório (read-only) em vez do checklist editável — o botão "Editar"
  // do cabeçalho do relatório fica escondido nesse modo (ver mais abaixo),
  // então não dá pra sair dali de volta pro formulário.
  useEffect(() => {
    if (souAssinanteApenasInspecao) setView('report');
  }, [souAssinanteApenasInspecao]);


  // Encaixe da folha A4 na tela — ver use-escala-folha.ts. Só liga quando a
  // prévia do relatório está aberta.
  const escalaFolha = useEscalaFolha({ ativo: view === 'report' })

  /**
   * A FOLHA DO RELATÓRIO TEM DOIS DONOS.
   *
   * `reportRef` é lido pela geração do PDF; `escalaFolha.paperRef` é medido
   * para calcular quanto a folha precisa encolher para caber na tela. Ao
   * migrar esta tela para o hook, só o wrapper passou a usar a referência
   * nova — a folha continuou apenas com `reportRef`, e `paperRef` ficou nulo.
   *
   * O efeito do hook começa com `if (!wrapperEl || !paperEl) return`, então
   * ele desistia antes de medir: a escala ficava travada em 1, o
   * ResizeObserver nunca era ligado, e o relatório abria em tamanho real,
   * cortado na borda da tela. Nenhum ajuste de CSS ou de medição aparecia,
   * porque o cálculo simplesmente não rodava.
   */
  const definirFolhaDoRelatorio = useCallback((el: HTMLDivElement | null) => {
    (reportRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    (escalaFolha.paperRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [escalaFolha.paperRef]);
  const [isSearchingCnpj, setIsSearchingCnpj] = useState(false)
  const [fiscais, setFiscais] = useState<Autoridade[]>([])
  const [signingFiscalIndex, setSigningFiscalIndex] = useState<number | null>(null)
  const [signingResponsavel, setSigningResponsavel] = useState(false)
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false)
  const [isSharingPdf, setIsSharingPdf] = useState(false)
  const [isSavingDraft, setIsSavingDraft] = useState(false)
  const [isFinalizing, setIsFinalizing] = useState(false)
  // Finalizar pela barra do checklist não pode gerar o PDF na hora: a folha
  // do relatório não está montada (é outra árvore de render), e sem ela a
  // vistoria seria encerrada sem o arquivo. A confirmação vira esta bandeira,
  // a tela troca para o relatório e o efeito abaixo finaliza quando a folha
  // existe de fato.
  const [finalizarAoAbrirRelatorio, setFinalizarAoAbrirRelatorio] = useState(false)
  const [confirmarFinalizarAberto, setConfirmarFinalizarAberto] = useState(false)
  const [isDeletingDraft, setIsDeletingDraft] = useState(false)
  // Diálogo de saída (clique em "Início"/logo no cabeçalho com uma vistoria em
  // andamento) — ver registro do guard mais abaixo e src/hooks/use-checklist-exit-guard.ts.
  const [showExitDialog, setShowExitDialog] = useState(false)
  const [pendingExitHref, setPendingExitHref] = useState<string | null>(null)
  const [isExitSaving, setIsExitSaving] = useState(false)
  const [isExitDeleting, setIsExitDeleting] = useState(false)
  // Lista completa vinda da consulta de CNPJ (BrasilAPI), salva junto da
  // inspeção — ver cnaesDisponiveis em src/lib/types.ts.
  const [foundCnaes, setFoundCnaes] = useState<string[]>([]);
  // Quais dessas atividades o fiscal marcou como inspecionadas. A fonte é
  // idData.cnae (string separada por ";"), que é o que vai pro relatório.
  const cnaesSelecionados = useMemo(
    () => (idData.cnae || "").split(';').map((s: string) => s.trim()).filter(Boolean),
    [idData.cnae]
  );
  const [lastAutoSave, setLastAutoSave] = useState<Date | null>(null);
  /**
   * ONDE A VISTORIA ESTÁ, de verdade.
   *
   * O indicador dizia "Salvo" com ícone de nuvem no instante em que a
   * gravação era disparada, sem esperar resposta do servidor. Numa vistoria
   * que não conseguia subir — sem sinal, ou grande demais — o fiscal via nuvem
   * verde o tempo todo e ia embora acreditando que estava tudo na nuvem.
   *
   * Isso importa mais aqui do que pareceria: o relatório é gerado e
   * compartilhado na hora, em campo. Se o fiscal souber que a vistoria está só
   * no aparelho, ele exporta o PDF antes de sair. Se acreditar que subiu, não
   * exporta — e um cache limpo leva o trabalho junto.
   */
  const [ondeEstaSalvo, setOndeEstaSalvo] = useState<'nuvem' | 'aparelho' | 'grande' | null>(null);
  // Seletor de inspeções deste roteiro (rascunhos em andamento + já
  // finalizadas) — substitui o antigo popup de "um único rascunho recuperável"
  // (que usava .find() e só enxergava a mais recente).
  const isDirtyRef = useRef(false);
  // Um aviso por sessão de edição: o salvamento automático roda a cada 8
  // segundos, e repetir o alerta a cada tentativa enterraria a tela em toasts.
  const avisoTamanhoMostradoRef = useRef(false);
  // Vigia de edição simultânea — mesmo mecanismo de intimacao-form.tsx.
  // Enquanto houver uma alteração de colega não reconhecida, o heartbeat de 8
  // segundos fica parado: sem isso, ele mandaria o texto antigo por cima do
  // que o colega acabou de gravar, sem ninguém perceber.
  const [alteracaoDoColega, setAlteracaoDoColega] = useState<{ nome: string; quando: string } | null>(null);
  const bloqueiaAutosaveRef = useRef(false);
  // Sempre aponta para a versão mais recente de handleSaveDraft — sem isso, o
  // heartbeat abaixo (que só recria o intervalo quando answers/idData mudam)
  // podia acabar chamando uma versão antiga da função, salvando uma cópia
  // desatualizada caso só uma foto/observação tivesse mudado nesse meio-tempo.
  const handleSaveDraftRef = useRef<(showToast?: boolean) => Promise<string | undefined>>();

  // Menu retrátil por categoria (seção do roteiro) — a inspeção em campo
  // raramente segue a ordem do formulário, então deixar tudo sempre
  // expandido dificultava achar o item certo em roteiros longos (o de
  // odontologia, por exemplo, tem 183 itens). Começa tudo fechado; o fiscal
  // abre a seção que quiser a qualquer momento, e o sistema também guia
  // sozinho: abre a primeira seção pendente ao entrar (ou ao trocar de
  // inspeção) e, sempre que uma seção aberta é concluída, fecha ela e abre a
  // próxima pendente — vale pra cada seção aberta, mesmo com várias abertas
  // ao mesmo tempo, sem travar a navegação manual.
  const [openSections, setOpenSections] = useState<string[]>([]);
  // BUSCA DENTRO DO ROTEIRO — roteiro grande chega a 183 itens em dezenas de
  // seções recolhidas, e achar um item específico (principalmente um que o
  // fiscal percebeu fora de ordem, já no fim da vistoria) exigia abrir seção
  // por seção. Aqui a busca filtra os itens e deixa cada um respondível no
  // lugar, sem tirar o fiscal da tela.
  const [buscaItem, setBuscaItem] = useState("");
  const [isGerarIntimacaoOpen, setIsGerarIntimacaoOpen] = useState(false);

  const termoBusca = useMemo(() => normalizarTexto(buscaItem), [buscaItem]);

  /** Seções com os itens que casam com a busca. Vazio = sem busca ativa. */
  const secoesFiltradas = useMemo(() => {
    if (!termoBusca) return null;
    return checklist.secoes
      .map(secao => ({
        ...secao,
        // Cabeçalho de agrupamento não tem resposta própria; só entra quando o
        // texto dele casa, pra não poluir o resultado com linhas inúteis.
        itens: secao.itens.filter(item =>
          normalizarTexto(item.text).includes(termoBusca) ||
          normalizarTexto(item.id).includes(termoBusca) ||
          (item.roi ? normalizarTexto(item.roi.indicador).includes(termoBusca) : false)
        ),
      }))
      .filter(secao => secao.itens.length > 0);
  }, [checklist.secoes, termoBusca]);

  const totalAchados = useMemo(
    () => (secoesFiltradas || []).reduce((soma, s) => soma + s.itens.filter(i => !i.isHeader).length, 0),
    [secoesFiltradas]
  );

  // Com busca ativa, tudo que casou já aparece aberto — ter de expandir a
  // seção depois de buscar anularia o ganho.
  const secoesVisiveis = secoesFiltradas ?? checklist.secoes;
  const secoesAbertas = secoesFiltradas ? secoesFiltradas.map(s => s.id) : openSections;

  const expandirTodasSecoes = () => setOpenSections(checklist.secoes.map(s => s.id));
  const recolherTodasSecoes = () => setOpenSections([]);
  // [respondidos, total] — só itens com resposta própria contam (isHeader é
  // só um rótulo de agrupamento, sem SIM/NÃO/ND/nota).
  // Progresso do roteiro inteiro — alimenta o distintivo da etapa "Itens da
  // vistoria" ("12 de 183"), que antes não existia: o fiscal só descobria o
  // quanto faltava abrindo seção por seção.
  const [totalRespondidos, totalRespondiveis] = useMemo(() => {
    const respondiveis = checklist.secoes.flatMap(s => s.itens).filter(i => !i.isHeader);
    return [respondiveis.filter(i => answers[i.id] !== undefined).length, respondiveis.length];
  }, [checklist.secoes, answers]);

  // PENDENTES: o que o fiscal marcou para depois e o que ainda está sem
  // resposta, na ordem do roteiro — para não precisar caçar seção por seção.
  const pendentes = useMemo(() => {
    const itens = checklist.secoes.flatMap(secao => secao.itens.filter(i => !i.isHeader).map(item => ({ item, secao })));
    return {
      marcados: itens.filter(({ item }) => marcadosParaDepois.includes(item.id)),
      semResposta: itens.filter(({ item }) => answers[item.id] === undefined && !marcadosParaDepois.includes(item.id)),
    };
  }, [checklist.secoes, answers, marcadosParaDepois]);

  const alternarMarcado = (itemId: string) =>
    setMarcadosParaDepois(prev => prev.includes(itemId) ? prev.filter(x => x !== itemId) : [...prev, itemId]);

  /** Abre a seção do item, rola até ele e o destaca por um instante. */
  const irParaItem = (itemId: string) => {
    const secao = checklist.secoes.find(s => s.itens.some(i => i.id === itemId));
    if (!secao) return;
    setBuscaItem("");
    setOpenSections([secao.id]);
    setMostrarPendentes(false);
    // Depois da animação do Accordion e do scroll da seção (350 ms).
    setTimeout(() => {
      document.getElementById(`item-${itemId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setItemDestacado(itemId);
      setTimeout(() => setItemDestacado(atual => atual === itemId ? null : atual), 2000);
    }, 500);
  };

  const gravarOcultos = async (lista: string[]) => {
    const proximo = { ...(profile?.roteirosItensOcultos || {}) };
    if (lista.length) proximo[id] = lista; else delete proximo[id];
    try {
      await updateProfileData({ roteirosItensOcultos: proximo });
    } catch {
      toast({ variant: "destructive", title: "Não foi possível salvar", description: "Verifique a conexão e tente de novo." });
      return false;
    }
    return true;
  };
  const ocultarItem = async (itemId: string) => {
    if (await gravarOcultos([...itensOcultos, itemId])) {
      setMarcadosParaDepois(prev => prev.filter(x => x !== itemId));
      toast({ title: `Item ${itemId} ocultado do seu roteiro`, description: "Para trazê-lo de volta, use \"Itens ocultos\" no topo da lista de itens." });
    }
  };
  const mostrarItem = (itemId: string) => gravarOcultos(itensOcultos.filter(x => x !== itemId));
  const textoDoItem = (itemId: string) => {
    const item = checklistCompleto.secoes.flatMap(s => s.itens).find(i => i.id === itemId);
    return item ? (item.roi ? item.roi.indicador : partirBaseLegal(item.text).requisito) : itemId;
  };

  const progressoSecao = (secao: ChecklistSection): [number, number] => {
    const itensRespondiveis = secao.itens.filter(i => !i.isHeader);
    const respondidos = itensRespondiveis.filter(i => answers[i.id] !== undefined).length;
    return [respondidos, itensRespondiveis.length];
  };

  // Guia o preenchimento por seção: quais seções já foram concluídas e
  // avançadas sozinhas (evita reabrir a próxima toda vez que `answers`
  // muda) — zerado sempre que troca de roteiro ou de inspeção.
  const secoesAvancadasRef = useRef<Set<string>>(new Set());

  // Referência ao card de cada seção, só pra rolar a tela até a próxima
  // assim que ela abre sozinha (ver useEffect abaixo) — sem isso, fechar uma
  // seção grande encolhia a página e a posição de rolagem continuava a
  // mesma em pixels, "pulando" pra qualquer trecho que sobrasse naquele
  // ponto (às vezes o fim do roteiro) em vez de mostrar a próxima pergunta.
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const prevOpenSectionsRef = useRef<string[]>([]);
  useEffect(() => {
    const secIdRecemAberta = openSections.find(secId => !prevOpenSectionsRef.current.includes(secId));
    prevOpenSectionsRef.current = openSections;
    if (!secIdRecemAberta) return;
    // Espera a animação de recolher/abrir do Accordion terminar antes de
    // rolar — calcular a posição durante a animação rola pro lugar errado.
    const timer = setTimeout(() => {
      sectionRefs.current[secIdRecemAberta]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
    return () => clearTimeout(timer);
  }, [openSections]);

  // Abre a primeira seção pendente ao entrar no roteiro ou ao trocar de
  // inspeção (rascunho carregado, ou "Nova inspeção") — não roda a cada
  // resposta, só nessas trocas, pra não brigar com o fechamento manual do
  // fiscal em seguida.
  // TROCAR de inspeção recolhe tudo; GANHAR um id, não.
  //
  // Uma vistoria nova começa sem `currentInspecaoId`, e é a PRIMEIRA resposta
  // que cria o rascunho e atribui o id. Como este efeito depende desse id, ele
  // disparava exatamente aí: o fiscal respondia o primeiro item, a seção
  // recolhia junto com todas as outras e o avanço guiado morria na largada —
  // `secoesAvancadasRef` também era zerado, então nem o "seção a seção"
  // voltava a funcionar depois.
  //
  // A transição "sem id -> com id" no mesmo roteiro é a continuação da MESMA
  // vistoria e não pode recolher nada. Trocar de rascunho (id A -> id B) ou
  // começar do zero (id -> sem id) continua recolhendo, que é o certo.
  const chaveInspecaoRef = useRef(`${id}|${currentInspecaoId ?? ''}`);
  useEffect(() => {
    const anterior = chaveInspecaoRef.current;
    const atual = `${id}|${currentInspecaoId ?? ''}`;
    if (anterior === atual) return;
    chaveInspecaoRef.current = atual;

    const [roteiroAnterior, inspecaoAnterior] = anterior.split('|');
    if (roteiroAnterior === id && !inspecaoAnterior && currentInspecaoId) return;

    secoesAvancadasRef.current = new Set();
    // Tudo recolhido ao abrir a tela — inclusive as seções de itens. A
    // vistoria começa pelo botão "Iniciar inspeção", que abre a primeira
    // pendente; daí em diante o avanço é automático (ver o efeito abaixo,
    // que fecha a seção concluída e abre a seguinte).
    setOpenSections([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, currentInspecaoId]);

  /** Abre a primeira seção ainda não concluída (ou a primeira, se tudo pronto)
   *  e rola até ela — o efeito de scroll acima reage à abertura. */
  const iniciarInspecao = useCallback(() => {
    const primeiraPendente = checklist.secoes.find(s => {
      const [respondidos, total] = progressoSecao(s);
      return total > 0 && respondidos < total;
    });
    const alvo = primeiraPendente ?? checklist.secoes.find(s => progressoSecao(s)[1] > 0);
    if (alvo) setOpenSections([alvo.id]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checklist.secoes, answers]);

  // Sempre que uma seção aberta é concluída, fecha ela e abre sozinho a
  // próxima seção pendente — é o "sistema guiando" de uma seção pra outra.
  // Roda pra CADA seção aberta (não só quando há uma única aberta) — se o
  // fiscal tiver duas ou mais abertas ao mesmo tempo, cada uma que for
  // concluída avança pra próxima por conta própria, sem esperar as outras.
  useEffect(() => {
    const concluidasAgora = openSections.filter(secId => {
      const secao = checklist.secoes.find(s => s.id === secId);
      if (!secao) return false;
      const [respondidos, total] = progressoSecao(secao);
      return total > 0 && respondidos === total && !secoesAvancadasRef.current.has(secId);
    });
    if (concluidasAgora.length === 0) return;
    concluidasAgora.forEach(secId => secoesAvancadasRef.current.add(secId));

    setOpenSections(prev => {
      const next = prev.filter(secId => !concluidasAgora.includes(secId));
      concluidasAgora.forEach(secId => {
        const idxAtual = checklist.secoes.findIndex(s => s.id === secId);
        const proxima = checklist.secoes.slice(idxAtual + 1).find(s => {
          const [r, t] = progressoSecao(s);
          return t > 0 && r < t;
        });
        if (proxima && !next.includes(proxima.id)) next.push(proxima.id);
      });
      // Mesma regra do clique: só a seção da vez fica aberta. Sem isto, uma
      // seção que o fiscal tinha deixado aberta e incompleta continuaria
      // aberta ao lado da próxima, e voltariam a ser duas.
      return next.slice(-1);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);

  // Auto-save em tempo real (Heartbeat a cada 8 segundos).
  // Antes a condição extra `(Object.keys(answers).length > 0 || idData.fantasia)`
  // lia `answers`/`idData` direto da closure deste efeito — como o efeito só
  // recria o `setInterval` quando `profile`/`view` mudam (praticamente nunca
  // durante o preenchimento), essa checagem ficava presa no valor do
  // primeiro render (form vazio) e nunca mais virava verdadeira. Resultado:
  // o heartbeat nunca chamava handleSaveDraft, e só os cliques em SIM/NÃO/ND
  // (que salvam direto) escapavam da perda de dados ao dar F5 — identificação
  // do estabelecimento, observações e itens personalizados dependiam só
  // deste heartbeat quebrado. isDirtyRef já é mantido corretamente por ref
  // (ver efeito abaixo, que reage a answers/observations/itemPhotos/idData/
  // introducaoHtml/conclusaoHtml), então basta confiar nele.
  // Trava contra gravações sobrepostas. O heartbeat dispara a cada 8
  // segundos; se uma gravação demora mais do que isso (conexão ruim), o
  // tique seguinte começava outra por cima, e o anterior. Numa rede que não
  // responde, isso empilhava uma escrita do mesmo documento a cada 8
  // segundos até estourar a fila do SDK.
  const salvandoPeloHeartbeatRef = useRef(false);
  useEffect(() => {
    if (view === 'report' || !profile) return;
    const timer = setInterval(() => {
        if (!isDirtyRef.current || salvandoPeloHeartbeatRef.current || bloqueiaAutosaveRef.current) return;
        salvandoPeloHeartbeatRef.current = true;
        // Sem setLastAutoSave aqui: quem carimba a hora é o handleSaveDraft,
        // DEPOIS de saber se a gravação chegou. Carimbar no disparo era o que
        // fazia o indicador mostrar nuvem verde para uma vistoria que nunca
        // saiu do aparelho.
        Promise.resolve(handleSaveDraftRef.current?.(false))
          .catch(() => {})
          .finally(() => { salvandoPeloHeartbeatRef.current = false; });
    }, 8000);
    return () => clearInterval(timer);
  }, [profile, view]);

  // Avisa antes de fechar/recarregar a aba se houver alteração ainda não
  // salva pelo autosave (foto/observação em andamento, etc.).
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirtyRef.current && view !== 'report') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [view]);

  // Registra o guard de saída (ver src/hooks/use-checklist-exit-guard.ts) —
  // enquanto há uma vistoria em andamento (rascunho salvo ou algo já
  // preenchido), clicar em "Início"/logo no cabeçalho não navega direto: abre
  // o diálogo de salvar rascunho ou excluir. Sem nada preenchido, não há o
  // que perguntar — navega normal.
  useEffect(() => {
    setChecklistExitGuard((targetHref) => {
      const temAlgoParaDecidir = view === 'checklist' && (
        !!currentInspecaoId || isDirtyRef.current || Object.keys(answers).length > 0 || !!idData.fantasia
      );
      if (temAlgoParaDecidir) {
        setPendingExitHref(targetHref);
        setShowExitDialog(true);
      } else {
        navegarVoltando(router, targetHref);
      }
    });
    return () => setChecklistExitGuard(null);
  }, [view, currentInspecaoId, answers, idData.fantasia, router]);

  // Voltar do cabeçalho com o relatório aberto de uma vistoria ainda em
  // edição: volta para o checklist (de onde a pessoa abriu o relatório), em
  // vez de sair do roteiro inteiro. Vistoria concluída ou só para assinar
  // não tem checklist para onde voltar — aí o voltar sai normalmente.
  useEffect(() => {
    return registrarVoltarLocal(() => {
      if (view !== 'report' || inspecaoStatus === 'concluido' || souAssinanteApenasInspecao) return false;
      setView('checklist');
      window.scrollTo(0, 0);
      return true;
    });
  }, [view, inspecaoStatus, souAssinanteApenasInspecao]);

  // Carrega uma inspeção específica (rascunho ou já finalizada) no
  // formulário — hoje só por ?inspecaoId= na URL, que é como as telas
  // Roteiros › Inspeções em Andamento e › Relatórios abrem uma vistoria.
  // Declarada antes de carregarInspecao porque os dois se usam: o efeito da
  // URL arma a trava depois de carregar, e carregarInspecao arma ao ser
  // chamada por outro caminho.
  const jaCarregouPorUrlRef = useRef(false);

  const carregarInspecao = useCallback((inspecao: Inspecao, opcoes?: { acompanhando?: boolean }) => {
    if (!inspecao.checklistData) return;
    // acompanhando = só trazer o que o colega salvou, sem mexer na tela em que
    // a pessoa está (nem na seção aberta, nem no endereço).
    const acompanhando = !!opcoes?.acompanhando;
    const cd = inspecao.checklistData;
    const carregadaIdData = cd.idData || {};
    setAnswers(cd.answers || {});
    setObservations(cd.observations || {});
    setOrientacaoNoRelatorio(cd.orientacaoNoRelatorio || {});
    setPerfilServico(cd.perfilServico || []);
    if (!acompanhando) setPerfilAberto(!(cd.perfilServico && cd.perfilServico.length));
    setMarcadosParaDepois(cd.marcadosParaDepois || []);
    setItemPhotos(cd.itemPhotos || {});
    setCustomItems(cd.customItems || []);
    setFoundCnaes(cd.cnaesDisponiveis || []);
    setIdData(carregadaIdData);
    setFiscais(cd.fiscais || []);
    // "Trava" antes de setar — sem isso, os efeitos de sincronização (que
    // rodam a cada mudança de idData) recalculariam por cima do texto
    // carregado assim que setIdData disparasse o próximo render.
    introTravadaRef.current = true;
    conclusaoTravadaRef.current = true;
    if (isRoi) {
      // ROI não tem esses textos — nem os do padrão municipal, nem os do
      // código. Zera pra não ressuscitar texto de uma inspeção antiga salva
      // antes de o roteiro passar a ser ROI.
      setIntroducaoHtml("");
      setConclusaoHtml("");
    } else {
      setIntroducaoHtml(cd.introducaoHtml || resolverIntroHtml(id, profile?.roteiroTextos, config.roteiroTextos));
      setConclusaoHtml(cd.conclusaoHtml || resolverConclusaoHtml(id, profile?.roteiroTextos, config.roteiroTextos));
    }
    setCurrentInspecaoId(inspecao.id);
    setInspecaoStatus(inspecao.status === 'concluido' ? 'concluido' : 'rascunho');
    // Concluída reabre direto na visualização do relatório (é o que dá pra
    // fazer com ela agora — rever/baixar o PDF de novo); rascunho volta pro
    // formulário de preenchimento.
    if (!acompanhando || inspecao.status === 'concluido') setView(inspecao.status === 'concluido' ? 'report' : 'checklist');
    isDirtyRef.current = false;
    ignorarSujeiraAteRef.current = Date.now() + 500;
    if (acompanhando) return;
    // Esta inspeção acabou de ser carregada aqui: marca a trava para o efeito
    // da URL não repetir o carregamento quando vir o ?inspecaoId= aparecer.
    jaCarregouPorUrlRef.current = true;
    router.replace(`/roteiros/${id}?inspecaoId=${inspecao.id}`, { scroll: false });
  }, [config, id, isRoi, profile?.roteiroTextos, router]);

  // ACOMPANHAR O COLEGA. Quando o outro fiscal salva (o snapshot do Firestore
  // chega sozinho em `inspecoes`), quem está com o roteiro aberto recebe a
  // versão dele em silêncio — sem mensagem e sem recarregar — desde que não
  // tenha nada próprio por salvar. Só quando há alteração local ainda não
  // gravada (os dois mexeram ao mesmo tempo) aparece o aviso, porque aí trazer
  // a versão do colega apagaria o que a pessoa escreveu. Quem só assina nunca
  // vê aviso: não edita nada, só acompanha.
  useEffect(() => {
    if (!carimboDoColega || !inspecaoAtual) return;
    if (carimboDoColega === carimboInicialRef.current?.carimbo) return;
    if (!isDirtyRef.current || souAssinanteApenasInspecao || view === 'report') {
      carregarInspecao(inspecaoAtual, { acompanhando: true });
      carimboInicialRef.current = { id: inspecaoAtual.id, carimbo: carimboDoColega };
      bloqueiaAutosaveRef.current = false;
      setAlteracaoDoColega(null);
      return;
    }
    const quando = (() => {
      const d = new Date(carimboDoColega);
      return isNaN(d.getTime()) ? 'agora há pouco' : `às ${format(d, "HH:mm")}`;
    })();
    bloqueiaAutosaveRef.current = true;
    setAlteracaoDoColega({ nome: inspecaoAtual?.updatedByName || 'Um colega', quando });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carimboDoColega, view, souAssinanteApenasInspecao]);

  // Reseta pra uma inspeção nova em branco — nem toca no que já está salvo
  // (diferente do antigo "Novo Zero", que apagava o rascunho anterior; agora
  // várias inspeções do mesmo roteiro coexistem, então "começar nova" nunca
  // deveria apagar outra).
  const resetToBlank = useCallback(() => {
    setAnswers({}); setObservations({}); setOrientacaoNoRelatorio({}); setPerfilServico([]); setPerfilAberto(true); setMarcadosParaDepois([]); setItemPhotos({}); setCustomItems([]); setFoundCnaes([]); setFiscais([]);
    setIdData(buildInitialIdData());
    introTravadaRef.current = false;
    conclusaoTravadaRef.current = false;
    setCurrentInspecaoId(null);
    setInspecaoStatus(null);
    setView('checklist');
    isDirtyRef.current = false;
    ignorarSujeiraAteRef.current = Date.now() + 500;
    router.replace(`/roteiros/${id}`, { scroll: false });
  }, [id, router, buildInitialIdData]);

  // Abre uma inspeção específica vinda da URL (?inspecaoId=) — link direto,
  // recarregar a página, ou voltar depois de sair. Só entra em ação uma vez;
  // depois disso quem decide trocar de inspeção é a navegação pelas telas do
  // menu de Roteiros.
  useEffect(() => {
    if (jaCarregouPorUrlRef.current || loadingInspecoes) return;
    const inspecaoId = searchParams.get('inspecaoId');
    if (!inspecaoId) return;
    const inspecao = inspecoes.find(i => i.id === inspecaoId);
    if (inspecao) {
      carregarInspecao(inspecao);
      jaCarregouPorUrlRef.current = true;
    }
  }, [searchParams, inspecoes, loadingInspecoes, carregarInspecao]);

  // Marca alterações pendentes para o heartbeat/beforeunload saberem que há
  // algo ainda não confirmado como salvo na nuvem.
  const isFirstDirtyCheckRef = useRef(true);
  // Carregar/zerar uma vistoria troca todos esses estados de uma vez — isso
  // não é alteração do fiscal e não pode marcar como pendente (senão o
  // heartbeat regravaria a vistoria recém-aberta sem ninguém mexer).
  const ignorarSujeiraAteRef = useRef(0);
  useEffect(() => {
    if (isFirstDirtyCheckRef.current) { isFirstDirtyCheckRef.current = false; return; }
    if (Date.now() < ignorarSujeiraAteRef.current) return;
    isDirtyRef.current = true;
  }, [answers, observations, orientacaoNoRelatorio, perfilServico, marcadosParaDepois, itemPhotos, idData, introducaoHtml, conclusaoHtml, fiscais, customItems, foundCnaes]);

  // Sincroniza a introdução/conclusão com o padrão do município (ou o fixo do
  // código) e com os dados já preenchidos, até o fiscal editar manualmente —
  // a partir daí, introTravadaRef/conclusaoTravadaRef "trava" o texto (ver
  // handleIntroducaoChange/handleConclusaoChange) e essa sincronização para.
  useEffect(() => {
    if (isRoi || introTravadaRef.current) return;
    const base = resolverIntroHtml(id, profile?.roteiroTextos, config.roteiroTextos);
    setIntroducaoHtml(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, id, isRoi, profile?.roteiroTextos, idData.fantasia, idData.cnpj, idData.dataHorario]);

  useEffect(() => {
    if (isRoi || conclusaoTravadaRef.current) return;
    const base = resolverConclusaoHtml(id, profile?.roteiroTextos, config.roteiroTextos);
    setConclusaoHtml(conclusaoDoDesfecho(idData.desfecho || 'prazo', base, getDefaultConclusaoHtml(id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, id, isRoi, profile?.roteiroTextos, idData.prazoDias, idData.baseLegalPrazo, idData.desfecho]);

  const handleIntroducaoChange = (html: string) => {
    introTravadaRef.current = true;
    setIntroducaoHtml(html);
  };

  const handleConclusaoChange = (html: string) => {
    conclusaoTravadaRef.current = true;
    setConclusaoHtml(html);
  };

  // Padrão PESSOAL do fiscal: guarda o texto que ele acabou de escrever no
  // próprio perfil, e a partir daí toda inspeção nova deste roteiro já nasce
  // com ele. Tem precedência sobre o padrão do município — ver
  // resolverIntroHtml em src/lib/roteiro-textos-padrao.ts.
  // Versões prontas para leitura — é o que vai para a tela, para o relatório
  // e para o PDF. Ver comentário sobre tokens mais acima.
  const introducaoExibida = fillRoteiroTextoTokens(introducaoHtml, idData);
  const conclusaoExibida = fillRoteiroTextoTokens(conclusaoHtml, idData);

  const [salvandoPadrao, setSalvandoPadrao] = useState<'introducaoHtml' | 'conclusaoHtml' | null>(null);

  const salvarComoMeuPadrao = async (campo: 'introducaoHtml' | 'conclusaoHtml', html: string) => {
    setSalvandoPadrao(campo);
    try {
      await updateProfileData({
        roteiroTextos: {
          ...profile?.roteiroTextos,
          [id]: { ...profile?.roteiroTextos?.[id], [campo]: html },
        },
      });
      toast({
        title: "Salvo como seu padrão",
        description: "Suas próximas inspeções deste roteiro já começam com este texto.",
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Erro ao salvar seu padrão", description: e?.message });
    } finally {
      setSalvandoPadrao(null);
    }
  };

  // Volta ao texto padrão vigente (o seu, se houver; senão o do município ou o
  // do código), já com os dados da inspeção preenchidos. Continua "travado",
  // porque é uma escolha explícita do fiscal e não deve ser sobrescrita pela
  // sincronização automática depois.
  const restaurarPadraoIntroducao = () => {
    setIntroducaoHtml(resolverIntroHtml(id, profile?.roteiroTextos, config.roteiroTextos));
    introTravadaRef.current = false;
  };

  /**
   * Trocar o desfecho reescreve a conclusão — é escolha explícita do fiscal,
   * do mesmo naipe de "Restaurar padrão", e por isso sobrepõe o texto atual.
   * Fica destravado para os tokens continuarem sendo preenchidos.
   */
  const escolherDesfecho = (desfecho: DesfechoInspecao) => {
    setIdData((atual: any) => ({ ...atual, desfecho }));
    setConclusaoHtml(
      conclusaoDoDesfecho(
        desfecho,
        resolverConclusaoHtml(id, profile?.roteiroTextos, config.roteiroTextos),
        getDefaultConclusaoHtml(id)
      )
    );
    conclusaoTravadaRef.current = false;
  };

  const restaurarPadraoConclusao = () => {
    setConclusaoHtml(conclusaoDoDesfecho(idData.desfecho || 'prazo', resolverConclusaoHtml(id, profile?.roteiroTextos, config.roteiroTextos), getDefaultConclusaoHtml(id)));
    conclusaoTravadaRef.current = false;
  };

  /**
   * `respostasAgora` existe porque quem marca um item chama esta função no
   * mesmo instante do `setAnswers`, e o estado do React ainda não mudou: sem
   * o parâmetro, o save gravava o `answers` ANTERIOR — a primeira resposta da
   * vistoria ia pra nuvem faltando justamente o item que acabou de ser
   * marcado. Quem não precisa disso continua chamando sem o segundo argumento.
   */
  const handleSaveDraft = useCallback(async (showToast = true, respostasAgora?: Record<string, RespostaItem>) => {
    if (!profile) return;
    setIsSavingDraft(true);
    try {
      const data: Partial<Inspecao> = {
        titulo: idData.fantasia || "INSPEÇÃO EM CURSO",
        status: 'rascunho',
        data: new Date(),
        // Autoria preservada: gravar profile.uid aqui transferia a vistoria
        // para o colega que salvasse uma compartilhada — e o autor original,
        // que não está em compartilhadoCom, perdia o acesso (firestore.rules).
        fiscalId: inspecaoAtual?.fiscalId || profile.uid,
        fiscalNome: inspecaoAtual?.fiscalId ? (inspecaoAtual.fiscalNome || "Fiscal") : (profile.displayName || "Fiscal"),
        checklistData: { answers: semItensForaDoPerfil(respostasAgora ?? answers), observations, orientacaoNoRelatorio, perfilServico, marcadosParaDepois, itemPhotos, customItems, idData, cnaesDisponiveis: foundCnaes, roteiroId: id, introducaoHtml, conclusaoHtml, fiscais }
      };
      const res = await saveInspecao(data, currentInspecaoId || undefined);
      if (res?.id) {
        setCurrentInspecaoId(res.id);
        setInspecaoStatus(prev => prev ?? 'rascunho');
        // Primeiro save de uma inspeção nova (sem ?inspecaoId= ainda) — reflete
        // o id na URL pra sobreviver a um refresh ou ser reaberta pelo link.
        //
        // E marca a inspeção como JÁ CARREGADA: sem isso, colocar o id na URL
        // acordava o efeito que abre inspeção por link, que então recarregava
        // por cima o que acabara de ser gravado — apagando da tela a resposta
        // recém-marcada. Esta tela já É essa inspeção; não há o que carregar.
        if (!currentInspecaoId) {
          jaCarregouPorUrlRef.current = true;
          router.replace(`/roteiros/${id}?inspecaoId=${res.id}`, { scroll: false });
        }
      }
      isDirtyRef.current = false;
      setLastAutoSave(new Date());
      setOndeEstaSalvo(res?.excedeuTamanho ? 'grande' : res?.synced ? 'nuvem' : 'aparelho');

      // VISTORIA GRANDE DEMAIS PARA A NUVEM
      //
      // Este aviso não é opcional nem silenciável: enquanto a vistoria não
      // couber, ela existe SÓ neste aparelho. Some se o cache for limpo, e
      // não abre em outro dispositivo. Aparece também no salvamento
      // automático (ao contrário do aviso de conexão), porque "sem sinal"
      // se resolve sozinho e "não cabe" não — depende do fiscal agir.
      if (res?.excedeuTamanho && !avisoTamanhoMostradoRef.current) {
        avisoTamanhoMostradoRef.current = true;
        toast({
          variant: "destructive",
          title: `Vistoria grande demais (${res.tamanhoKb} KB)`,
          description: "As fotos estão sendo guardadas dentro da vistoria porque o envio de imagens falhou. Ela não cabe na nuvem e está salva só neste aparelho — remova algumas fotos ou finalize o relatório agora.",
          duration: 15000,
        });
      } else if (showToast) {
        // saveInspecao nunca lança erro; sem isto, uma falha de gravação
        // passaria despercebida. Só nos saves explícitos (botão "Salvar Rascunho"),
        // não a cada heartbeat — senão vira spam de toast toda vez que o
        // sinal cai por um instante.
        if (res?.synced) toast({ title: "Sincronizado" });
        else toast({ variant: "destructive", title: "Salvo só neste aparelho", description: "Sem conexão com a nuvem — não abra esta vistoria em outro dispositivo até sincronizar." });
      }
      // QUEM ESTÁ NA LISTA DE FISCAIS JÁ VÊ O ROTEIRO, SEM PRECISAR QUE
      // ALGUÉM COMPARTILHE À MÃO — mesmo mecanismo já usado na autuação
      // (compartilharComAutoridades), casando os nomes com contas do
      // município. Roda a cada save (não só ao concluir): "se ajudar durante
      // o preenchimento" só funciona se o colega já enxergar o roteiro
      // enquanto ele ainda está sendo escrito, não só no final.
      const idGravado = res?.id || currentInspecaoId;
      if (idGravado && fiscais.length > 0) {
        compartilharComAutoridadesInspecao(idGravado, fiscais.map((f) => f.nome)).catch((e) => {
          console.warn('Falha ao compartilhar automaticamente com os fiscais:', e);
        });
      }

      // Devolve o id gravado — abrirCompartilharRoteiro precisa dele na hora,
      // sem esperar o próximo render (currentInspecaoId só atualiza depois).
      return res?.id || currentInspecaoId || undefined;
    } catch (e) {
      if (showToast) toast({ variant: "destructive", title: "Erro na Nuvem" });
      return undefined;
    } finally {
      setIsSavingDraft(false);
    }
  }, [profile, idData, answers, observations, orientacaoNoRelatorio, perfilServico, marcadosParaDepois, itemPhotos, id, saveInspecao, currentInspecaoId, toast, introducaoHtml, conclusaoHtml, foundCnaes, router, fiscais, compartilharComAutoridadesInspecao, inspecaoAtual?.fiscalId, inspecaoAtual?.fiscalNome]);

  // O heartbeat (acima) chama handleSaveDraftRef — que nunca era preenchido,
  // então o salvamento automático de 8 s não gravava nada desde que foi
  // criado. Atualizado no render, para estar fresco antes dos efeitos.
  handleSaveDraftRef.current = handleSaveDraft;

  // SALVAR DEPOIS DO RENDER. Chamar handleSaveDraft logo após um setState
  // (setFiscais, setCustomItems, setIdData...) gravava a versão ANTERIOR:
  // a função ainda enxerga o estado da closure do render em que foi criada.
  // Assim se perdiam assinatura de fiscal, fiscal incluído na equipe, item
  // adicional, foto removida. agendarSalvamento só pede o save; o efeito
  // abaixo roda depois do render, já com o estado novo.
  const [pedidoDeSalvamento, setPedidoDeSalvamento] = useState(0);
  const agendarSalvamento = useCallback(() => setPedidoDeSalvamento(n => n + 1), []);
  useEffect(() => {
    if (!pedidoDeSalvamento) return;
    handleSaveDraftRef.current?.(false);
  }, [pedidoDeSalvamento]);

  // Compartilhar exige um documento gravado — é o id que vai no
  // compartilhadoCom do colega. Num rascunho que nunca foi salvo, salva
  // primeiro em vez de deixar o fiscal sem nenhum jeito de compartilhar
  // (mesmo raciocínio de abrirCompartilhar em intimacao-form.tsx).
  const abrirCompartilharRoteiro = async () => {
    if (currentInspecaoId) { setCompartilharAberto(true); return; }
    setIsAbrindoCompartilhar(true);
    try {
      const id = await handleSaveDraft(false);
      if (id) setCompartilharAberto(true);
      else toast({ variant: "destructive", title: "Não foi possível salvar antes de compartilhar" });
    } finally {
      setIsAbrindoCompartilhar(false);
    }
  };

  // AUTOINSPEÇÃO: link para o estabelecimento responder a parte documental
  // (src/lib/autoinspecao.ts). Como no compartilhar, precisa da inspeção
  // gravada — o link fica preso ao id dela.
  const temAutoinspecao = roteiroTemAutoinspecao(id);
  const autoinsp = useAutoinspecao(currentInspecaoId, temAutoinspecao);
  const [autoinspecaoAberta, setAutoinspecaoAberta] = useState(false);
  const [isAbrindoAutoinspecao, setIsAbrindoAutoinspecao] = useState(false);
  const abrirAutoinspecao = async () => {
    if (currentInspecaoId) { setAutoinspecaoAberta(true); autoinsp.atualizar(); return; }
    setIsAbrindoAutoinspecao(true);
    try {
      const salvo = await handleSaveDraft(false);
      if (salvo) setAutoinspecaoAberta(true);
      else toast({ variant: "destructive", title: "Não foi possível salvar antes de gerar o link" });
    } finally {
      setIsAbrindoAutoinspecao(false);
    }
  };
  const confirmarDeclaracao = (itemId: string, valor: RespostaItem) => {
    const proximas = { ...answers, [itemId]: valor };
    setAnswers(proximas);
    handleSaveDraft(false, proximas);
  };
  const aplicarTodasDeclaracoes = () => {
    const respostas = autoinsp.link?.respostas || {};
    const proximas = { ...answers };
    let n = 0;
    for (const [itemId, r] of Object.entries(respostas)) {
      if (r.valor && proximas[itemId] === undefined) { proximas[itemId] = r.valor; n++; }
    }
    if (n) { setAnswers(proximas); handleSaveDraft(false, proximas); }
    return n;
  };

  // Salva a observação explicitamente e fecha o campo — sem isso, o campo
  // ficava "aberto" pra sempre depois de digitar (a condição de exibição
  // dependia só de ter texto, não do estado do botão), e não havia nenhuma
  // confirmação de que o relato tinha sido salvo.
  // Responder NAO e descrever o que foi encontrado andam sempre juntos: sem o
  // relato, a nao conformidade nao vira exigencia no relatorio nem embasa uma
  // intimacao depois. Em vez de esperar o fiscal lembrar de abrir a nota, a
  // tela abre — e some de novo se ele voltar atras e nao tiver escrito nada.
  const abrirNotaSeNaoConforme = (itemId: string, resposta: string) => {
    const naoConforme = resposta === 'NAO';
    setShowObsInput(prev => {
      if (naoConforme) return prev[itemId] ? prev : { ...prev, [itemId]: true };
      if (prev[itemId] && !(observations[itemId] || '').trim()) return { ...prev, [itemId]: false };
      return prev;
    });
  };

  // Confirmação vem de um AlertDialog no botão (ver cabeçalho) — chega aqui só
  // depois de confirmado. Sem inspeção salva ainda, não há o que confirmar:
  // só reseta o formulário em branco.
  const handleDeleteDraft = async () => {
    if (!currentInspecaoId) {
        resetToBlank();
        return;
    }
    setIsDeletingDraft(true);
    try {
        await deleteInspecao(currentInspecaoId);
        toast({ title: "Rascunho Excluído" });
        // replace: o rascunho apagado não pode ficar no histórico.
        router.replace("/roteiros/em-andamento");
    } catch (e: any) {
      // Mostra o motivo real (ex.: falha de permissão) em vez de um erro
      // genérico — sem isso, uma exclusão que falha silenciosamente no
      // servidor parece ter dado certo (o item some da tela local mesmo
      // assim) e só reaparece depois, num recarregamento.
      console.error("Erro ao excluir rascunho:", e);
      toast({ variant: "destructive", title: "Erro ao excluir", description: e?.message || "Verifique sua conexão e tente novamente." });
    } finally { setIsDeletingDraft(false); }
  };

  // As duas ações do diálogo de saída (ver registro do guard acima e o
  // AlertDialog no fim do componente). "Salvar e Sair" reaproveita
  // handleSaveDraft; "Excluir e Sair" NÃO salva nada antes — corta a edição
  // atual e apaga de vez (se já existia um rascunho salvo na nuvem).
  const handleExitSaveAndLeave = async () => {
    setIsExitSaving(true);
    try {
      await handleSaveDraft(false);
      toast({ title: "Rascunho Salvo" });
      setShowExitDialog(false);
      navegarVoltando(router, pendingExitHref || "/dashboard");
    } finally {
      setIsExitSaving(false);
    }
  };

  const handleExitDeleteAndLeave = async () => {
    setIsExitDeleting(true);
    try {
      if (currentInspecaoId) await deleteInspecao(currentInspecaoId);
      isDirtyRef.current = false;
      toast({ title: "Rascunho Excluído" });
      setShowExitDialog(false);
      navegarVoltando(router, pendingExitHref || "/dashboard");
    } catch (e: any) {
      console.error("Erro ao excluir rascunho:", e);
      toast({ variant: "destructive", title: "Erro ao excluir", description: e?.message || "Verifique sua conexão e tente novamente." });
    } finally {
      setIsExitDeleting(false);
    }
  };

  // Exclusão direto da lista do seletor — sem precisar abrir a inspeção
  // primeiro. Se for a que está carregada no formulário agora, reseta pra
  // não deixar o formulário apontando pra algo que acabou de ser apagado.
  const [deletandoDaListaId, setDeletandoDaListaId] = useState<string | null>(null);
  const handleDeleteInspecaoDaLista = async (inspecao: Inspecao) => {
    setDeletandoDaListaId(inspecao.id);
    try {
      await deleteInspecao(inspecao.id);
      toast({ title: "Excluído Permanentemente" });
      if (inspecao.id === currentInspecaoId) resetToBlank();
    } catch (e: any) {
      console.error("Erro ao excluir inspeção:", e);
      toast({ variant: "destructive", title: "Erro ao excluir", description: e?.message || "Verifique sua conexão e tente novamente." });
    } finally {
      setDeletandoDaListaId(null);
    }
  };

  // Vinda da Programação da Agenda ("Iniciar inspeção", ?daProgramacao=<id>):
  // começa uma vistoria nova já com os dados da empresa. Com CNPJ, roda a
  // mesma consulta da lupa logo abaixo — traz endereço, bairro, telefone,
  // responsável e CNAEs, e já grava o rascunho; sem CNPJ, preenche o que a
  // programação tem. Assim que a vistoria ganha id, o item da programação
  // guarda o link para ela ("Abrir inspeção").
  const programacaoOrigemRef = useRef<Inspecao | null>(null);
  const consultarCnpjDaProgramacaoRef = useRef(false);
  useEffect(() => {
    if (loadingInspecoes || jaCarregouPorUrlRef.current || programacaoOrigemRef.current) return;
    const origemId = searchParams.get('daProgramacao');
    if (!origemId || searchParams.get('inspecaoId')) return;
    const origem = inspecoes.find(i => i.id === origemId);
    if (!origem) return;
    programacaoOrigemRef.current = origem;
    // Esta tela passa a ser a vistoria nova: o efeito da URL não recarrega
    // nada por cima quando o ?inspecaoId= aparecer.
    jaCarregouPorUrlRef.current = true;
    const cnpj = (origem.cnpj || '').trim();
    consultarCnpjDaProgramacaoRef.current = cnpj.replace(/D/g, '').length === 14;
    setIdData(prev => ({ ...prev, fantasia: origem.razaoSocial || origem.titulo || '', cnpj, endereco: origem.local || '' }));
  }, [searchParams, inspecoes, loadingInspecoes]);
  useEffect(() => {
    if (!consultarCnpjDaProgramacaoRef.current || !idData.cnpj) return;
    consultarCnpjDaProgramacaoRef.current = false;
    handleCnpjLookup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idData.cnpj]);
  useEffect(() => {
    const origem = programacaoOrigemRef.current;
    if (!origem || !currentInspecaoId) return;
    programacaoOrigemRef.current = null;
    saveInspecao({
      fiscalId: origem.fiscalId, fiscalNome: origem.fiscalNome, data: origem.data,
      inspecaoVinculadaHref: `/roteiros/${id}?inspecaoId=${currentInspecaoId}`,
    }, origem.id).catch((e) => console.warn("Não foi possível ligar a programação à vistoria:", e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentInspecaoId]);

  const handleCnpjLookup = async () => {
    const val = idData.cnpj.replace(/\D/g, "");
    if (val.length !== 14) {
      // Campo aceita "CNPJ / CPF", mas a consulta automática só existe pra
      // CNPJ (a BrasilAPI não tem uma base pública de CPF) — sem este aviso,
      // digitar um CPF (11 dígitos) ou colar um número com caractere sobrando
      // fazia o clique na lupa não fazer nada visível, parecendo travado.
      toast({
        variant: "destructive",
        title: val.length === 11 ? "Busca automática só para CNPJ" : "CNPJ incompleto",
        description: val.length === 11
          ? "Para CPF (autônomo/MEI), preencha os dados do estabelecimento manualmente."
          : "Confira se o CNPJ tem os 14 dígitos.",
      });
      return;
    }
    setIsSearchingCnpj(true);
    try {
      // A rota /api/cnpj exige token (senão qualquer um na internet usaria o
      // endpoint como consulta grátis de CNPJ às nossas custas) — sem este
      // header a consulta voltava 401 e nenhum CNAE chegava à tela. Mesmo
      // padrão já usado em src/components/intimacao-form.tsx.
      const idToken = await firebaseAuth?.currentUser?.getIdToken();
      const res = await fetch(`/api/cnpj/${val}`, {
        headers: idToken ? { Authorization: `Bearer ${idToken}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        const cnaesDaConsulta: string[] = data.cnaes_list || [];
        const updated = { ...idData, fantasia: data.razao_social, endereco: montarEnderecoCnpj(data), bairro: data.bairro, responsavel: data.responsavel_legal, telefone: data.telefone || "", cnae: data.cnae || "" };
        setIdData(updated);
        setFoundCnaes(cnaesDaConsulta);
        toast({ title: "Empresa Localizada" });
        // Trigger save with new data
        setIsSavingDraft(true);
        const resSave = await saveInspecao({
            titulo: data.razao_social,
            status: 'rascunho',
            data: new Date(),
            fiscalId: inspecaoAtual?.fiscalId || profile!.uid,
            fiscalNome: inspecaoAtual?.fiscalId ? (inspecaoAtual.fiscalNome || "Fiscal") : (profile!.displayName || "Fiscal"),
            // Usa a lista que ACABOU de chegar, não o estado: setFoundCnaes
            // acima só vale no próximo render, então `foundCnaes` aqui ainda
            // seria o valor anterior (vazio na primeira consulta) e o rascunho
            // era gravado sem nenhum CNAE.
            checklistData: { answers: semItensForaDoPerfil(answers), observations, orientacaoNoRelatorio, perfilServico, marcadosParaDepois, itemPhotos, customItems, idData: updated, cnaesDisponiveis: cnaesDaConsulta, roteiroId: id, introducaoHtml, conclusaoHtml, fiscais }
        }, currentInspecaoId || undefined);
        if (resSave?.id) {
          setCurrentInspecaoId(resSave.id);
          setInspecaoStatus(prev => prev ?? 'rascunho');
          if (!currentInspecaoId) {
            // Arma a trava ANTES de trocar a URL, igual ao handleSaveDraft.
            // Sem isto, o ?inspecaoId= recém-criado acorda o efeito que
            // carrega inspeção pela URL: ele chama carregarInspecao e escreve
            // por cima o que acabou de ser gravado — inclusive travando a
            // introdução e a conclusão, que param de acompanhar os dados.
            // Esta tela já É essa inspeção; não há o que carregar.
            jaCarregouPorUrlRef.current = true;
            router.replace(`/roteiros/${id}?inspecaoId=${resSave.id}`, { scroll: false });
          }
        }
        setIsSavingDraft(false);
      } else {
        const errData = await res.json().catch(() => null);
        toast({ variant: "destructive", title: "CNPJ não localizado", description: errData?.message });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao consultar CNPJ", description: "Verifique sua conexão e tente novamente." });
    } finally { setIsSearchingCnpj(false); }
  }

  const handlePhotoUpload = async (itemId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !profile) return;
    setUploadingItem(itemId);
    try {
      const compressed = await compressImage(file);
      let url: string;
      try {
        if (!storage) throw new Error('Storage indisponível.');
        const storageRef = ref(storage, `inspecoes/${profile.uid}/${itemId}_${Date.now()}.jpg`);
        // O SDK do Storage tem retry interno que pode levar bem mais de um
        // minuto pra desistir sozinho quando o bucket não responde — sem um
        // prazo nosso, isso parece um travamento (loop de carregamento) em
        // vez de simplesmente cair no fallback abaixo.
        const uploadWithTimeout = (async () => {
          await uploadBytes(storageRef, compressed);
          return getDownloadURL(storageRef);
        })();
        const timeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Tempo esgotado ao enviar para o Storage.')), 20000)
        );
        url = await Promise.race([uploadWithTimeout, timeout]);
      } catch (storageErr) {
        // Sem Storage (bucket fora do ar, plano sem Blaze, rede bloqueando) —
        // a foto vai embutida no próprio documento, como já é feito com a
        // assinatura. Só que aqui ela é reprocessada com ORÇAMENTO DE BYTES,
        // não com a compressão de sempre: embutida, cada byte da imagem ocupa
        // ~1,33 byte de texto dentro da vistoria, e o documento tem teto de
        // 1 MiB. Na compressão do Storage (1280px, q0.7), duas fotos já podem
        // estourar o documento — e estourar trava a fila de gravações do
        // aparelho inteiro (ver use-inspecoes.ts).
        //
        // Vale usar o arquivo original de novo, e não `compressed`: comprimir
        // em cima de JPEG já comprimido acumula artefato sem ganhar tamanho.
        const { blob: paraEmbutir, coube } = await compressImageToBudget(file);
        url = await blobToDataUrl(paraEmbutir);
        toast({
          variant: coube ? "default" : "destructive",
          title: coube ? "Foto reduzida e guardada na vistoria" : "Foto guardada, mas pesada",
          description: coube
            ? "O envio de imagens falhou, então ela foi compactada e embutida no rascunho. A qualidade caiu um pouco para a vistoria continuar cabendo na nuvem."
            : "O envio de imagens falhou e esta foto continua grande mesmo compactada. Com poucas fotos assim a vistoria deixa de ser salva na nuvem — evite anexar mais.",
        });
      }
      const newPhoto: PhotoEvidence = {
        url,
        timestamp: format(new Date(), "dd/MM/yyyy 'às' HH:mm"),
      };
      setItemPhotos(prev => ({ ...prev, [itemId]: [...(prev[itemId] || []), newPhoto] }));
      toast({ title: "Foto Anexada" });
      agendarSalvamento();
    } catch (err) {
      toast({ variant: "destructive", title: "Erro ao Processar Foto" });
    } finally {
      setUploadingItem(null);
    }
  };

  const handleRemovePhoto = (itemId: string, index: number) => {
    setItemPhotos(prev => ({ ...prev, [itemId]: (prev[itemId] || []).filter((_, i) => i !== index) }));
    agendarSalvamento();
  };

  const handleSetPhotoSize = (itemId: string, index: number, size: PhotoSize) => {
    setItemPhotos(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || []).map((p, i) => i === index ? { ...p, size } : p)
    }));
    agendarSalvamento();
  };

  // Monta o PDF e devolve sem decidir o destino. Usado por "Baixar PDF" e
  // por "Compartilhar" — mesma rotina de geração, dois destinos, como já
  // acontece na autuação.
  const buildPdf = async (): Promise<{ pdf: any; filename: string } | null> => {
    if (!reportRef.current) return null;
    setIsGeneratingPdf(true);
    let stagingEl: HTMLDivElement | null = null;
    try {
      const { jsPDF } = await import("jspdf");
      const { renderReportIntoPdf } = await import("@/lib/generate-roteiro-pdf");

      stagingEl = document.createElement('div');
      stagingEl.style.position = 'fixed';
      stagingEl.style.left = '-99999px';
      stagingEl.style.top = '0';
      document.body.appendChild(stagingEl);

      const pdf = new jsPDF('p', 'mm', 'a4');
      await renderReportIntoPdf(pdf, reportRef.current, stagingEl);
      return { pdf, filename: `RELATÓRIO - ${idData.fantasia || 'INSPEÇÃO'}.pdf` };
    } finally {
      if (stagingEl) document.body.removeChild(stagingEl);
      setIsGeneratingPdf(false);
    }
  };

  const downloadPdf = async () => {
    const result = await buildPdf();
    if (!result) return;
    result.pdf.save(result.filename);
  };

  // Mandar o relatório por WhatsApp ou e-mail só funciona de verdade com o
  // arquivo anexado pela Web Share API — links wa.me/mailto: pré-preenchem
  // texto e nunca levam o PDF junto. Onde o navegador não suporta (quase
  // todo desktop), cai no download com o aviso de anexar à mão.
  const handleSharePdf = async () => {
    setIsSharingPdf(true);
    try {
      const result = await buildPdf();
      if (!result) return;
      const blob = result.pdf.output('blob') as Blob;
      const file = new File([blob], result.filename, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: result.filename });
          return;
        } catch (e: any) {
          if (e?.name === 'AbortError') return; // Fiscal fechou a folha de compartilhamento.
        }
      }

      result.pdf.save(result.filename);
      toast({ title: "PDF baixado", description: "Seu navegador não suporta compartilhamento direto de arquivo — anexe o PDF baixado manualmente." });
    } finally {
      setIsSharingPdf(false);
    }
  };

  // Baixa o PDF oficial (mesma rotina de downloadPdf) e só then encerra a
  // vistoria no sistema (status: 'concluido') — assim nunca existe um
  // relatório marcado como finalizado sem o PDF correspondente já ter sido
  // gerado. Confirmação vem de um AlertDialog no botão (ver visualização do
  // relatório), não mais de window.confirm. Depois de finalizada, a inspeção
  // continua acessível pelo seletor (aba "Finalizadas") ou por
  // ?inspecaoId= — não fica mais órfã.
  const handleFinalizarRelatorio = async () => {
    if (!profile) return;
    setIsFinalizing(true);
    try {
      await downloadPdf();
      const data: Partial<Inspecao> = {
        titulo: idData.fantasia || "INSPEÇÃO EM CURSO",
        status: 'concluido',
        data: new Date(),
        // Autoria preservada: gravar profile.uid aqui transferia a vistoria
        // para o colega que salvasse uma compartilhada — e o autor original,
        // que não está em compartilhadoCom, perdia o acesso (firestore.rules).
        fiscalId: inspecaoAtual?.fiscalId || profile.uid,
        fiscalNome: inspecaoAtual?.fiscalId ? (inspecaoAtual.fiscalNome || "Fiscal") : (profile.displayName || "Fiscal"),
        checklistData: { answers: semItensForaDoPerfil(answers), observations, orientacaoNoRelatorio, perfilServico, marcadosParaDepois, itemPhotos, customItems, idData, cnaesDisponiveis: foundCnaes, roteiroId: id, introducaoHtml, conclusaoHtml, fiscais }
      };
      const res = await saveInspecao(data, currentInspecaoId || undefined);
      if (res?.id) setCurrentInspecaoId(res.id);
      setInspecaoStatus('concluido');
      // Sem redirecionar para a lista: finalizar é justamente quando o
      // fiscal precisa mandar o relatório ao estabelecimento, e a tela de
      // lista não tem o "Exportar". A inspeção continua acessível pelo
      // seletor e por ?inspecaoId=, então nada se perde em ficar aqui.
      toast({ title: "Relatório Finalizado", description: "O PDF foi baixado e a vistoria encerrada. Use \"Exportar\" para enviar por WhatsApp ou e-mail." });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao finalizar relatório" });
    } finally {
      setIsFinalizing(false);
    }
  };

  // Ponte entre o "Finalizar" da barra do checklist e a geração do PDF: só
  // dispara depois que a folha do relatório entrou no DOM. O respiro de 400ms
  // é para o brasão e a logo do cabeçalho terminarem de carregar — o
  // html2canvas fotografa o que estiver na tela, e uma imagem a meio caminho
  // sairia em branco no documento oficial.
  // O QUE FALTA PARA O RELATÓRIO SAIR ASSINADO
  //
  // Sem nenhum fiscal adicionado, o campo "Equipe de Fiscalização" cai no
  // nome de login de quem está usando o sistema — no documento isso fica
  // idêntico a um fiscal do cadastro, e o relatório sai sem bloco de
  // assinatura nenhum. Foi o que aconteceu no relatório da Lidiane Kuchla.
  //
  // Assinar não é obrigatório (há vistoria em que se colhe a assinatura
  // depois, no papel), então isto avisa — não bloqueia.
  const semFiscalNaEquipe = fiscais.length === 0;
  const fiscaisSemAssinar = fiscais.filter((f: any) => !f.signature).length;
  const avisoDeAssinatura = semFiscalNaEquipe
    ? 'Nenhum fiscal foi adicionado à equipe. O relatório sairá com o seu nome de login no lugar da equipe e sem bloco de assinatura do fiscal.'
    : fiscaisSemAssinar > 0
      ? `${fiscaisSemAssinar === 1 ? 'Um fiscal da equipe ainda não assinou' : `${fiscaisSemAssinar} fiscais da equipe ainda não assinaram`}. O relatório sairá com a linha de assinatura em branco.`
      : null;

  const finalizandoPelaBarraRef = useRef(false);
  useEffect(() => {
    if (!finalizarAoAbrirRelatorio || view !== 'report' || finalizandoPelaBarraRef.current) return;
    finalizandoPelaBarraRef.current = true;
    setFinalizarAoAbrirRelatorio(false);
    setTimeout(async () => {
      try { await handleFinalizarRelatorio(); }
      finally { finalizandoPelaBarraRef.current = false; }
    }, 400);
    // Sem função de limpeza de propósito: a linha acima zera a bandeira, o
    // efeito roda de novo e uma limpeza cancelaria o próprio disparo antes
    // dos 400ms. Quem impede a repetição é a ref, não a dependência.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalizarAoAbrirRelatorio, view]);

  // Ordem de gravidade usada só pra ordenar itens DENTRO de um mesmo grupo —
  // o agrupamento em si agora é por seção/assunto do roteiro (pedido do
  // usuário: "manicure (lista), esterilização (lista) e por diante"), não
  // mais por criticidade primeiro.
  const CRIT_ORDER: Record<Criticality, number> = { I: 0, N: 1, R: 2 };

  // Uma não conformidade por grupo = uma seção do roteiro (na mesma ordem em
  // que aparecem no checklist oficial). Itens manuais do fiscal formam um
  // grupo à parte, sempre por último.
  const nonConformitiesBySection = useMemo(() => {
    const grupos: { label: string; itens: (ChecklistItem | CustomItem)[] }[] = [];
    checklist.secoes.forEach(sec => {
      const itensNaoConformes = sec.itens.filter(i => ehNaoConformidade(answers[i.id]));
      if (itensNaoConformes.length === 0) return;
      const label = sec.titulo.replace(/^\d+(\.\d+)*\.\s*/, '').trim();
      grupos.push({ label, itens: [...itensNaoConformes].sort((a, b) => CRIT_ORDER[a.crit] - CRIT_ORDER[b.crit]) });
    });
    if (customItems.length > 0) {
      grupos.push({ label: 'ITENS ADICIONAIS DO FISCAL', itens: [...customItems].sort((a, b) => CRIT_ORDER[a.crit] - CRIT_ORDER[b.crit]) });
    }
    return grupos;
  }, [answers, checklist, customItems]);

  const handleSaveCustomItem = () => {
    const text = newCustomText.trim();
    if (!text) return;
    if (editingCustomItemId) {
      setCustomItems(prev => prev.map(i => i.id === editingCustomItemId ? { ...i, text, crit: newCustomCrit } : i));
      setEditingCustomItemId(null);
    } else {
      setCustomItems(prev => [...prev, { id: `manual-${Date.now()}`, text, crit: newCustomCrit }]);
    }
    setNewCustomText("");
    setNewCustomCrit('N');
    agendarSalvamento();
  };

  const handleEditCustomItem = (item: CustomItem) => {
    setEditingCustomItemId(item.id);
    setNewCustomText(item.text);
    setNewCustomCrit(item.crit);
    setNnConformidadeAberto('nova-nao-conformidade');
  };

  const handleCancelEditCustomItem = () => {
    setEditingCustomItemId(null);
    setNewCustomText("");
    setNewCustomCrit('N');
  };

  const handleRemoveCustomItem = (itemId: string) => {
    setCustomItems(prev => prev.filter(i => i.id !== itemId));
    setObservations(prev => { const next = { ...prev }; delete next[itemId]; return next; });
    setItemPhotos(prev => { const next = { ...prev }; delete next[itemId]; return next; });
    if (editingCustomItemId === itemId) handleCancelEditCustomItem();
    agendarSalvamento();
  };

  // Numeração própria da lista de não conformidades no relatório (1, 2, 3...)
  // — sem vínculo com o número do item no roteiro (que reflete a estrutura
  // interna do checklist, não a ordem em que aparecem como inconformidade).
  const nonConformityNumber = useMemo(() => {
    const map = new Map<string, number>();
    let n = 1;
    nonConformitiesBySection.forEach(grupo => grupo.itens.forEach(item => map.set(item.id, n++)));
    return map;
  }, [nonConformitiesBySection]);

  // Sem brasão municipal configurado, mostra um espaço neutro (ícone
  // genérico) em vez de qualquer imagem específica — nunca a marca do
  // sistema (mascote do login) nem qualquer outra logo que não seja a do
  // próprio município.
  // Campos da identificação do relatório, em ordem. `full` ocupa a linha
  // inteira; os demais são emparelhados de dois em dois, aproveitando as duas
  // colunas da tabela. Campo sem valor é OMITIDO — antes todos apareciam, e um
  // "---" de e-mail ou responsável técnico gastava uma linha inteira do
  // documento sem informar nada.
  const camposIdentificacao: { label: string; valor: string; full?: boolean; classe?: string }[] = [
    { label: 'RAZÃO SOCIAL / NOME FANTASIA', valor: idData.fantasia, full: true, classe: 'font-black text-[11pt]' },
    { label: 'CNPJ / CPF', valor: idData.cnpj },
    { label: 'TELEFONE', valor: idData.telefone },
    { label: 'E-MAIL', valor: idData.email },
    { label: 'DATA/HORÁRIO DA INSPEÇÃO', valor: idData.dataHorario ? format(new Date(idData.dataHorario), "dd/MM/yyyy 'às' HH:mm") : '' },
    { label: 'ATIVIDADES (CNAE)', valor: idData.cnae, full: true, classe: 'font-bold text-[9pt] leading-tight text-stone-800 uppercase' },
    { label: 'ENDEREÇO', valor: [idData.endereco, idData.bairro].filter(Boolean).join(' - '), full: true },
    { label: 'RESPONSÁVEL TÉCNICO', valor: idData.responsavelTecnico ? `${idData.responsavelTecnico}${idData.responsavelTecnicoRegistro ? ` — ${idData.responsavelTecnicoRegistro}` : ''}` : '' },
    { label: 'RESPONSÁVEL LEGAL', valor: idData.responsavel ? `${idData.responsavel}${idData.responsavelCpf ? ` — ${idData.responsavelCpf}` : ''}` : '' },
    { label: 'FISCAL / EQUIPE DE FISCALIZAÇÃO', valor: fiscais.length > 0 ? fiscais.map(f => f.cargo ? `${f.nome} (${f.cargo})` : f.nome).join('; ') : (profile?.displayName || ''), full: true },
  ].filter((campo) => campo.valor && campo.valor.trim());

  // Agrupa em linhas da tabela: um campo `full` ocupa a linha sozinho; os
  // curtos vão de dois em dois (e o último sozinho, com colSpan, se sobrar).
  const linhasIdentificacao: (typeof camposIdentificacao)[] = [];
  for (let i = 0; i < camposIdentificacao.length; i++) {
    const campo = camposIdentificacao[i];
    if (campo.full) { linhasIdentificacao.push([campo]); continue; }
    const proximo = camposIdentificacao[i + 1];
    if (proximo && !proximo.full) { linhasIdentificacao.push([campo, proximo]); i++; }
    else linhasIdentificacao.push([campo]);
  }

  const hasLogo = !!config.logoUrl;
  const isDataUrl = hasLogo && config.logoUrl!.startsWith('data:');
  const displayLogoUrl = hasLogo
    ? (isDataUrl ? config.logoUrl! : `/api/proxy-image?url=${encodeURIComponent(config.logoUrl!)}`)
    : undefined;


  if (view === 'report') {
    return (
      <div className="document-container font-serif pb-40">
        <header className="flex flex-wrap items-center justify-between no-print mb-10 gap-3 w-full max-w-[210mm] px-4">
            {/* Tres acoes, sempre: Editar, Revisar com IA e Exportar. O
                cabecalho tinha quatro botoes e dois deles ("Baixar Previa" e
                "Finalizar e Baixar PDF") baixavam o mesmo arquivo, mudando so
                o efeito colateral — a diferenca entre eles nao estava no rotulo,
                e a barra so era legivel para quem ja sabia o que cada um fazia. */}
            {/* Compartilhado em modo "somente assinar": sem "Editar" (volta
                pro checklist, editável) — quem só vai
                assinar não deveria conseguir alterar nada do conteúdo. */}
            {!souAssinanteApenasInspecao ? (
              <Button onClick={() => setView('checklist')} variant="outline" className="rounded-xl h-11 px-6 font-semibold text-sm bg-white shadow-sm"><Pencil className="h-4 w-4 mr-2" /> Editar</Button>
            ) : (
              <Badge variant="outline" className="text-xs font-medium h-9 px-3 border-[#7A4F9C]/30 bg-[#F6F1FB] text-[#7A4F9C] gap-1.5"><PenTool className="h-3.5 w-3.5" /> Travado para leitura — só sua assinatura liberada</Badge>
            )}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {/* Autuação a partir das não conformidades — só depois de
                  finalizar, quando o que é ou não conformidade já está
                  decidido. Abre em diálogo sobre o relatório, com o tipo de
                  documento (intimação, auto de infração, interdição,
                  apreensão/inutilização) escolhido ali: o fiscal não sai da
                  tela nem perde o que estava fazendo. */}
              {inspecaoStatus === 'concluido' && !isRoi && nonConformitiesBySection.length > 0 && (
                <Button
                  onClick={() => setIsGerarIntimacaoOpen(true)}
                  variant="outline"
                  className="rounded-xl h-11 px-6 font-semibold text-sm bg-[#E4EEEC] text-[#0E4A44] border-[#0E4A44]/20 shadow-sm hover:bg-[#d5e5e2]"
                >
                  <ScrollText className="h-4 w-4 mr-2" /> Gerar Autuação
                </Button>
              )}
              {souAssinanteApenasInspecao ? null : inspecaoStatus === 'concluido' ? (
                /* Um so "Exportar": no celular abre a folha do sistema (WhatsApp,
                   e-mail, salvar no aparelho); no computador, que nao tem Web Share,
                   baixa o PDF direto. Sao dois comportamentos de uma unica intencao,
                   e separa-los em dois botoes obrigava o fiscal a saber de antemao o
                   que o navegador dele suporta. */
                <Button onClick={handleSharePdf} disabled={isGeneratingPdf || isSharingPdf} className="bg-primary text-white rounded-xl h-11 px-8 font-semibold text-sm shadow-flutuante">{isGeneratingPdf || isSharingPdf ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Share2 className="h-4 w-4 mr-2" />} Exportar</Button>
              ) : (
                /* "Baixar Previa" saiu: esta tela ja e a previa, em tamanho de
                   folha, e baixar um PDF so para conferir o que esta na frente do
                   fiscal criava um arquivo a mais na pasta de downloads para depois
                   ter que distinguir do definitivo. */
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button disabled={isGeneratingPdf || isFinalizing} className="bg-primary text-white rounded-xl h-11 px-8 font-semibold text-sm shadow-flutuante">{isFinalizing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />} Finalizar e Exportar</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-semibold text-xl">Finalizar este relatório?</AlertDialogTitle>
                      <AlertDialogDescription>O PDF é baixado no aparelho e a vistoria é encerrada no sistema — só finalizar de fato conta como concluída. Depois ainda dá pra reabrir e exportar de novo pela lista de inspeções deste roteiro, mas não pra continuar editando.</AlertDialogDescription>
                      {avisoDeAssinatura && (
                        <div className="mt-3 flex gap-2.5 rounded-xl border-2 border-amber-300 bg-amber-50 px-3.5 py-3">
                          <PenTool className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                          <p className="text-[13px] leading-snug text-amber-900">{avisoDeAssinatura}</p>
                        </div>
                      )}
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-xl font-semibold text-xs">Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handleFinalizarRelatorio} className="rounded-xl font-semibold text-xs bg-primary hover:bg-primary/90">Finalizar</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
        </header>

        {/* Banner de assinatura isolada — fora do document-paper de propósito
            (não pode entrar na captura do PDF, ver data-pdf-block abaixo). A
            imagem assinada, uma vez salva, aparece normalmente no bloco de
            assinaturas do relatório (mais abaixo); aqui é só o CONVITE/botão
            pra assinar. */}
        {souAssinanteApenasInspecao && (() => {
          const meuIndice = fiscais.findIndex((f) => ehMinhaAssinatura((f as any).nome, profile?.displayName));
          if (meuIndice === -1) return null;
          const jaAssinei = !!(fiscais[meuIndice] as any).signature;
          return (
            <div className="no-print max-w-[210mm] mx-auto mb-6 px-5 py-4 rounded-xl border-2 border-[#7A4F9C]/40 bg-[#F6F1FB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-serif text-base text-[#262420]">{jaAssinei ? 'Você já assinou este relatório' : 'Falta a sua assinatura'}</p>
                <p className="text-xs text-[#6B6659] mt-1">
                  {jaAssinei
                    ? 'Os demais campos continuam travados — só o autor pode editar ou finalizar.'
                    : 'Travado para leitura: você só consegue assinar a própria linha; o resto do relatório não é editável por aqui.'}
                </p>
              </div>
              {!jaAssinei && (
                <Button type="button" onClick={() => setSigningFiscalIndex(meuIndice)} className="rounded-xl font-semibold text-sm gap-2 h-12 px-6 shrink-0 bg-[#7A4F9C] text-white shadow-md hover:bg-[#693F8A]">
                  <PenTool className="h-4 w-4" /> Assinar
                </Button>
              )}
            </div>
          );
        })()}

        <div ref={escalaFolha.wrapperRef} className="document-paper-wrapper custom-scrollbar" style={escalaFolha.estiloWrapper}>
          <div ref={definirFolhaDoRelatorio} className="document-paper h-auto bg-white" style={escalaFolha.estiloFolha}>
              {/* TIMBRE — repetido em TODA folha do PDF (data-pdf-header), por
                  isso enxuto: brasão, instituição e um fio. Grade de três
                  colunas com a da direita do mesmo tamanho do brasão, para o
                  texto ficar centralizado na folha e não no espaço que sobra. */}
              <div data-pdf-header className="pb-3 mb-3">
                <div className="grid items-center gap-4" style={{ gridTemplateColumns: '84px 1fr 84px' }}>
                  <div className="h-[84px] w-[84px] flex items-center justify-center overflow-hidden">
                    {hasLogo ? (
                      <img src={displayLogoUrl} className="max-w-full max-h-full object-contain block" alt="Brasão" crossOrigin={isDataUrl ? undefined : "anonymous"} />
                    ) : (
                      <Landmark className="w-2/3 h-2/3 text-stone-300" strokeWidth={1} />
                    )}
                  </div>
                  <div className="text-center leading-tight">
                    {config.headerRichText ? (<div style={{ fontFamily: "'Times New Roman', Times, serif" }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(config.headerRichText) }} />) : (<><p className="text-[9.5pt] font-bold uppercase tracking-wide text-stone-700">Prefeitura Municipal de {config.municipioNome || "Prudentópolis"}</p><p className="text-[12pt] font-black uppercase text-stone-900 mt-0.5">{config.secretaria || "Secretaria Municipal de Saúde"}</p><p className="text-[9.5pt] font-bold uppercase tracking-wide text-[#0E4A44] mt-0.5">{config.departamento || "Vigilância Sanitária"}</p></>)}
                  </div>
                  <div aria-hidden="true" />
                </div>
                <div className="mt-3 border-t-[2pt] border-[#0E4A44]" />
                <div className="mt-[2pt] border-t border-[#0E4A44]/40" />
              </div>

              {/* TÍTULO — só na primeira folha (é um bloco, não o timbre). */}
              <div data-pdf-block className="mb-5 text-center">
                <p className="text-[16pt] font-black uppercase tracking-[0.06em] text-stone-900 leading-tight">Relatório de Inspeção Sanitária</p>
                {checklist.especialidade && <p className="text-[9.5pt] font-bold uppercase tracking-[0.12em] text-[#0E4A44] mt-1.5">{checklist.especialidade}</p>}
                {(checklist.lei || idData.dataHorario) && (
                  <p className="text-[8.5pt] text-stone-500 mt-1.5">
                    {checklist.lei && <>Base normativa: <span className="font-semibold text-stone-700">{checklist.lei}</span></>}
                    {checklist.lei && idData.dataHorario && <span className="mx-2 text-stone-300">|</span>}
                    {idData.dataHorario && <>Inspeção em <span className="font-semibold text-stone-700">{format(new Date(idData.dataHorario), "dd/MM/yyyy")}</span></>}
                  </p>
                )}
                {(rotuloPerfil.length > 0 || itensOcultos.length > 0) && (
                  <div className="mt-3 mx-auto max-w-[92%] rounded border border-stone-200 bg-stone-50 px-3 py-2 text-left text-[8pt] leading-snug text-stone-600">
                    <span className="font-semibold tracking-wide text-stone-500">Escopo da inspeção: </span>
                    {rotuloPerfil.length > 0 && <>{rotuloPerfil.join(' · ')}. Itens que não se aplicam a este perfil foram excluídos do roteiro.</>}
                    {itensOcultos.length > 0 && <>{rotuloPerfil.length > 0 ? ' ' : ''}{itensOcultos.length} {itensOcultos.length === 1 ? 'item do roteiro oficial não foi verificado' : 'itens do roteiro oficial não foram verificados'} (roteiro personalizado do fiscal).</>}
                  </div>
                )}
              </div>

              <div data-pdf-block className="mb-4">
                  <div className="sub-header-row">1. IDENTIFICAÇÃO DO ESTABELECIMENTO</div>
                  <table className="w-full border border-[#DDD4C0]" style={{ borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                      <tbody>
                          {linhasIdentificacao.map((linha, i) => (
                            <tr key={i}>
                              {linha.map((campo) => (
                                <td key={campo.label} colSpan={linha.length === 1 ? 2 : 1} className="border border-[#E8E1D0] align-top" style={{ padding: '4pt 9pt' }}>
                                  <span className="data-label">{campo.label}:</span>
                                  <div className={campo.classe || "font-bold text-[10pt]"} style={{ overflowWrap: 'anywhere' }}>{campo.valor}</div>
                                </td>
                              ))}
                            </tr>
                          ))}
                      </tbody>
                  </table>
              </div>

              {!isRoi && (
              <div data-pdf-block className="mb-4">
                  <div className="sub-header-row">2. CONSIDERAÇÕES GERAIS</div>
                  <div
                    className="border border-stone-300 p-4 bg-stone-50/50"
                    style={{ fontSize: '8.5pt', lineHeight: 1.55, textAlign: 'justify', fontWeight: 400, color: '#3f3f46' }}
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(introducaoExibida) }}
                  />
              </div>
              )}

              <div className="mb-4">
                  {/* No ROI não existem as seções 2 e 4, então as seguintes
                      sobem de número em vez de deixar buraco na sequência. */}
                  <div data-pdf-block className="sub-header-row">{isRoi ? 2 : 3}. NÃO CONFORMIDADES DETECTADAS</div>
                  {nonConformitiesBySection.length > 0 && (() => {
                    const totalNc = nonConformitiesBySection.reduce((soma, g) => soma + g.itens.length, 0);
                    const interditado = (idData.desfecho || 'prazo') === 'interdicao';
                    // Na interdição a lista não é um rol de pendências com
                    // prazo: é a motivação do ato. O prazo que corre é o de
                    // defesa, e ele vive no auto de infração, não aqui.
                    const alvo = totalNc === 1 ? 'do item abaixo' : `dos ${totalNc} itens abaixo`;
                    const motivo = totalNc === 1 ? 'da não conformidade abaixo' : 'das não conformidades abaixo';
                    return (
                      <div data-pdf-block className="border-2 border-stone-800 bg-white px-4 py-3 mb-4">
                        <p className="text-[11pt] font-black text-stone-900 leading-snug">
                          {interditado
                            ? `A interdição decorre ${motivo}. O prazo de defesa consta do Auto de Infração lavrado em conjunto.`
                            : `O estabelecimento deve providenciar a regularização ${alvo}${idData.prazoDias ? ` no prazo de ${idData.prazoDias} dias` : ''}.`}
                        </p>
                      </div>
                    );
                  })()}
                  {nonConformitiesBySection.length > 0 ? (
                      nonConformitiesBySection.map((grupo) => (
                          <div key={grupo.label} className="mt-4 first:mt-0 space-y-2">
                              {grupo.itens.map((item, idx) => {
                                      const critLabel = item.crit === 'I' ? "IMPRESCINDÍVEL" : item.crit === 'N' ? "NECESSÁRIO" : "RECOMENDÁVEL";
                                      const critClasses = item.crit === 'I' ? "bg-red-50 text-red-700 border-red-200" : item.crit === 'N' ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-blue-50 text-blue-700 border-blue-200";
                                      const sectionHeader = idx === 0 ? (
                                          <p className="text-[9.5pt] font-black uppercase tracking-wider text-stone-700 mt-3 mb-1.5 pb-1 border-b-2 border-stone-300">{grupo.label}</p>
                                      ) : null;
                                      const itemBody = (
                                          <>
                                              {/* Selos numa linha, exigência na seguinte — SEMPRE.

                                                  Com `sm:basis-auto` o texto subia para o lado dos selos
                                                  quando era curto e caía para baixo quando era longo, então
                                                  a lista saía com dois desenhos diferentes no mesmo
                                                  documento (no relatório da Lidiane Kuchla, os itens 7 e 16
                                                  contra os outros dezesseis). Numa lista que se lê de cima
                                                  a baixo, o olho usa a margem esquerda como trilho: o item
                                                  que foge dela parece de outra categoria.

                                                  A exigência também é o que mais importa ler, e ficava
                                                  espremida no resto da linha justamente nos itens curtos. */}
                                              <div className="mb-2">
                                                <div className="flex items-center gap-2 mb-1.5">
                                                  <span className="font-black text-[8pt] text-stone-900 bg-stone-50 h-6 px-2 flex items-center justify-center rounded shrink-0 whitespace-nowrap">ITEM {nonConformityNumber.get(item.id)}</span>
                                                  <span className={cn("text-[7.5pt] font-black uppercase px-2 h-6 flex items-center rounded border shrink-0 whitespace-nowrap", critClasses)}>{critLabel}</span>
                                                </div>
                                                <p className="text-[10.5pt] leading-snug text-stone-900 font-semibold">{partirBaseLegal(item.text).requisito}</p>
                                                {partirBaseLegal(item.text).baseLegal && (
                                                  <p className="text-[8pt] leading-snug text-stone-500 mt-0.5">{partirBaseLegal(item.text).baseLegal}</p>
                                                )}
                                                {(item as ChecklistItem).orientacao && orientacaoNoRelatorio[item.id] && (
                                                  <p className="text-[8.5pt] leading-snug text-stone-600 italic mt-1"><span className="not-italic font-bold text-stone-500">Orientação (Norma Comentada):</span> {(item as ChecklistItem).orientacao}</p>
                                                )}
                                              </div>
                                              {observations[item.id] && (<div className="ml-8 mb-2 p-3 bg-stone-50 border-l-2 border-stone-300 rounded-r-lg"><p className="text-[7pt] font-black uppercase text-stone-400 mb-0.5">Observação do fiscal:</p><p className="text-[9.5pt] text-stone-800 leading-relaxed whitespace-pre-wrap font-sans">{observations[item.id]}</p></div>)}
                                              {itemPhotos[item.id] && itemPhotos[item.id].length > 0 && (
                                                <div className="ml-8 mb-2 grid grid-cols-2 gap-2">
                                                  {itemPhotos[item.id].map((photo, pIdx) => {
                                                    const photoIsDataUrl = photo.url.startsWith('data:');
                                                    const photoSrc = photoIsDataUrl ? photo.url : `/api/proxy-image?url=${encodeURIComponent(photo.url)}`;
                                                    const size = photo.size || 'M';
                                                    return (
                                                      <div key={pIdx} className={cn("border border-stone-200 rounded-lg bg-stone-50", size === 'G' && "col-span-2")}>
                                                        {/* Sem altura fixa nem object-fit — a imagem sempre mostra na
                                                            proporção natural (w-full h-auto), preenchendo a caixa por
                                                            completo, sem cortar e sem sobrar espaço vazio. O tamanho
                                                            P/M/G agora controla a largura máxima, não mais a altura.
                                                            Arredondado só no topo (rounded-t-lg), na própria imagem —
                                                            não por overflow-hidden no contêiner, que cortava o texto
                                                            da legenda de cantos quando ela quebrava linha. */}
                                                        <img
                                                          src={photoSrc}
                                                          alt={`Evidência ${pIdx + 1}`}
                                                          crossOrigin={photoIsDataUrl ? undefined : "anonymous"}
                                                          className={cn("block mx-auto w-full h-auto rounded-t-lg", PHOTO_SIZE_MAX_WIDTH[size])}
                                                        />
                                                        {/* LEGENDA DE IDENTIFICAÇÃO DA FOTO

                                                            Uma foto solta não prova nada: fora do relatório ela é
                                                            uma imagem sem dono, sem lugar e sem data. Quem a
                                                            receber por outro caminho — anexada a um processo,
                                                            encaminhada por mensagem — precisa saber de onde veio.

                                                            A legenda antiga trazia só o horário, em 6,5pt cinza
                                                            claro: some no papel impresso e não identifica nada.
                                                            Agora carrega estabelecimento e data/hora, legível.

                                                            O horário é o da FOTO (quando foi anexada), não o da
                                                            inspeção: numa vistoria longa as duas coisas se
                                                            distanciam, e o que vale como registro é quando aquela
                                                            cena foi capturada. */}
                                                        <div className="px-2 py-1 border-t border-stone-200 leading-tight">
                                                          {idData.fantasia && (
                                                            <p className="text-[6.5pt] font-bold uppercase text-stone-600 break-words">
                                                              {idData.fantasia}
                                                            </p>
                                                          )}
                                                          <p className="text-[6.5pt] font-bold uppercase text-stone-400">
                                                            {photo.timestamp}
                                                          </p>
                                                        </div>
                                                      </div>
                                                    );
                                                  })}
                                                </div>
                                              )}
                                          </>
                                      );
                                      // O subtítulo de assunto (só no primeiro item do grupo) vai junto do
                                      // item num único bloco — assim ele nunca fica sozinho no fim de uma
                                      // página, separado dos itens que descreve, quando a quebra cai ali.
                                      return (idx === 0) ? (
                                          <div key={item.id} data-pdf-block>
                                              {sectionHeader}
                                              <div className="pl-4 pb-4 border-b border-stone-100">{itemBody}</div>
                                          </div>
                                      ) : (
                                          <div key={item.id} data-pdf-block className="pl-4 pb-4 border-b border-stone-100">
                                              {itemBody}
                                          </div>
                                      );
                              })}
                          </div>
                      ))
                  ) : <div data-pdf-block className="py-12 text-center border-2 border-dashed border-stone-100 rounded-xl mx-2"><CheckCircle2 className="h-10 w-10 text-emerald-100 mx-auto mb-2" /><p className="font-black text-stone-300 uppercase text-[10pt] tracking-widest italic">Nenhuma irregularidade detectada.</p></div>}
              </div>


              {!isRoi && (
              <div data-pdf-block className="mb-6">
                  <div className="sub-header-row">4. CONCLUSÃO E PRAZO LEGAL</div>
                  <div
                    className="border border-stone-300 p-4 bg-stone-50/50"
                    style={{ fontSize: '8.5pt', lineHeight: 1.55, textAlign: 'justify', fontWeight: 400, color: '#3f3f46' }}
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(conclusaoExibida) }}
                  />
              </div>
              )}

              {/* Assinaturas e a base legal da assinatura eletrônica num bloco
                  só (nunca separadas no PDF): a nota vem discreta no topo do
                  bloco, como abaixo do título "Ciência digital" nas autuações,
                  e não no rodapé de toda página. */}
              <div data-pdf-block className="mt-10">
              <p className="mb-8 text-center text-[6.5pt] italic leading-snug text-stone-500">Assinatura eletrônica simples, admitida para este ato nos termos dos arts. 4º, I, e 5º da Lei nº 14.063/2020 e do art. 10, § 2º, da Medida Provisória nº 2.200-2/2001.</p>
              <div className="grid grid-cols-2 gap-8 text-center">
                  <div className="space-y-10 flex flex-col items-center">
                      {fiscais.map((f, i) => (
                          <div key={i} className="w-full max-w-[220px]"><div className="min-h-[40pt] flex flex-col items-center justify-end">{(f as any).signature && <img src={(f as any).signature} className="h-10 object-contain mb-0" alt="S" />}<div className="signature-block w-full"><p className="signature-name">{(f as any).nome}</p><p className="signature-title">{(f as any).cargo}</p></div></div></div>
                      ))}
                  </div>
                  <div className="space-y-10 flex flex-col items-center">
                      <div className="w-full max-w-[220px]"><div className="min-h-[40pt] flex flex-col items-center justify-end">{idData.signatureResponsavel && <img src={idData.signatureResponsavel} className="h-10 object-contain mb-0" alt="S" />}<div className="signature-block w-full"><p className="signature-name">{idData.responsavel || "INSPECIONADO"}</p><p className="signature-title">CIÊNCIA DO AUTUADO</p></div></div></div>
                  </div>
              </div>
              </div>
              {/* Rodapé sempre presente (mesmo sem texto configurado em
                  Identidade Municipal) porque agora também carrega a
                  numeração de página — renderReportIntoPdf clona esse bloco
                  em toda página gerada, igual ao [data-pdf-header], e
                  substitui o texto de [data-pdf-pagenum] em cada cópia
                  pelo número real daquela página. */}
              <div
                data-pdf-footer
                className="pt-2 mt-4 border-t border-black/20 text-center text-[8pt] text-black"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                {config.footerRichText && <div className="rodape-municipal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(config.footerRichText) }} />}
                <p data-pdf-pagenum className="mt-1">Página 1 de 1</p>
              </div>
          </div>
        </div>

        <GerarAutuacaoDialog
          aberto={isGerarIntimacaoOpen}
          onOpenChange={setIsGerarIntimacaoOpen}
          dados={idData}
          grupos={nonConformitiesBySection}
          inspecaoId={currentInspecaoId}
          tituloRoteiro={checklist.titulo}
        />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto w-full px-3 py-4 md:p-8 space-y-6 md:space-y-8 pb-32 sm:pb-40 font-sans">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 md:p-6 rounded-xl border border-[#E4DFD1] shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)] no-print">
        <div className="flex items-center gap-4">
          <div className="p-4 rounded-xl bg-[#E4EEEC] text-[#0E4A44]"><ClipboardList className="h-6 w-6" /></div>
          <div>
            <h1 className="font-serif text-xl md:text-2xl text-[#262420] leading-none">{checklist.titulo}</h1>
            <p className="text-[11px] text-[#A39D8C] font-semibold mt-1">{checklist.subtitulo}</p>
          </div>
        </div>
        {/* Indicador de salvamento e compartilhar a edição com um colega —
            mesmo mecanismo da autuação. Sempre visível, mesmo sem save
            ainda: abrirCompartilharRoteiro salva primeiro se precisar, em
            vez de escondido até o fiscal salvar sozinho (rascunho sem
            nenhuma resposta ainda não tem o que compartilhar, mas isso o
            próprio salvamento resolve). O histórico ("Minhas inspeções
            deste roteiro") saiu daqui: repetia a tela Roteiros › Inspeções
            em Andamento, e a exclusão desceu pra barra fixa, junto das
            outras duas ações. */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {temAutoinspecao && (
              <button
                type="button"
                onClick={abrirAutoinspecao}
                disabled={isAbrindoAutoinspecao}
                title="Link para o estabelecimento responder a parte documental e anexar comprovantes"
                className={cn(
                  "flex items-center gap-1.5 text-xs font-medium transition-colors border rounded-full px-3 py-1.5 disabled:opacity-50",
                  autoinsp.link?.status === "enviado" ? "border-[#1F7A5C]/40 bg-[#E4EEEC]/70 text-[#1F7A5C]" : "border-[#E4DFD1] text-[#6B6659] hover:text-[#0E4A44]"
                )}
              >
                {isAbrindoAutoinspecao ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <IconeEnviarLink className="h-3.5 w-3.5" />}
                {autoinsp.link?.status === "enviado" ? "Autoinspeção recebida" : autoinsp.link ? "Autoinspeção enviada" : "Autoinspeção"}
              </button>
            )}
            <button
              type="button"
              onClick={abrirCompartilharRoteiro}
              disabled={isAbrindoCompartilhar}
              className="flex items-center gap-1.5 text-xs font-medium text-[#6B6659] hover:text-[#0E4A44] transition-colors border border-[#E4DFD1] rounded-full px-3 py-1.5 disabled:opacity-50"
            >
              {isAbrindoCompartilhar ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Users className="h-3.5 w-3.5" />}
              {inspecaoAtual?.compartilhadoComNomes?.length ? `Compartilhado (${inspecaoAtual.compartilhadoComNomes.length})` : 'Compartilhar'}
            </button>
            {lastAutoSave && (
              <div className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full border",
                ondeEstaSalvo === 'nuvem' && "text-[#1F7A5C] bg-[#E4EEEC]/70 border-[#1F7A5C]/20",
                ondeEstaSalvo === 'aparelho' && "text-[#9C7A3C] bg-amber-50 border-amber-300",
                ondeEstaSalvo === 'grande' && "text-rose-700 bg-rose-50 border-rose-300",
                !ondeEstaSalvo && "text-[#6B6659] bg-[#F1EEE4] border-[#E4DFD1]"
              )}>
                {ondeEstaSalvo === 'nuvem' ? <Cloud className="h-3 w-3" /> : <CloudOff className="h-3 w-3" />}
                <span className="text-xs font-semibold whitespace-nowrap">
                  {ondeEstaSalvo === 'nuvem' && `Na nuvem, ${format(lastAutoSave, "HH:mm")}`}
                  {ondeEstaSalvo === 'aparelho' && 'Só neste aparelho'}
                  {ondeEstaSalvo === 'grande' && 'Não cabe na nuvem'}
                  {!ondeEstaSalvo && `Salvo às ${format(lastAutoSave, "HH:mm")}`}
                </span>
              </div>
            )}
        </div>
      </header>

      <div className="space-y-8 no-print">
          {/* Só o root escolhe: a conta dele fica no município fictício
              "geral", que não tem brasão nem cabeçalho configurados. Fiscal e
              gestor usam o próprio município, sem nada a selecionar. */}
          {isRoot && (
            <div className="bg-white px-6 py-4 rounded-lg border border-[#E4DFD1] shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-[#9C7A3C]">Identidade do documento</p>
                <p className="text-[11px] text-[#6B6659] mt-1">De qual município usar brasão, cabeçalho e rodapé no relatório.</p>
              </div>
              <Popover open={municipioPickerOpen} onOpenChange={setMunicipioPickerOpen}>
                <PopoverTrigger asChild>
                  <button className="flex items-center gap-1.5 text-xs font-medium text-[#6B6659] hover:text-[#0E4A44] transition-colors border border-[#E4DFD1] rounded-xl px-3 h-10">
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
                      {filteredMunicipiosPicker.ativos.length === 0 && filteredMunicipiosPicker.inativos.length === 0 && (
                        <CommandEmpty className="p-4 text-center text-xs text-[#A39D8C] font-medium">Não encontrado.</CommandEmpty>
                      )}
                      <CommandGroup>
                        {filteredMunicipiosPicker.ativos.length > 0 && (
                          <>
                            <p className="px-4 pt-2.5 pb-1 text-xs font-semibold text-primary/70">Com cadastro ativo</p>
                            {filteredMunicipiosPicker.ativos.map((m) => (
                              <div
                                key={m}
                                onClick={() => escolherMunicipioRoot(m)}
                                className="hover:bg-[#E4EEEC] cursor-pointer py-2.5 px-4 transition-colors font-medium text-sm border-b border-[#F1EEE4] last:border-b-0"
                              >
                                {m}
                              </div>
                            ))}
                          </>
                        )}
                        {filteredMunicipiosPicker.inativos.length > 0 && (
                          <>
                            <p className="px-4 pt-2.5 pb-1 text-xs font-semibold text-[#A39D8C]">Demais municípios</p>
                            {filteredMunicipiosPicker.inativos.map((m) => (
                              <div
                                key={m}
                                onClick={() => escolherMunicipioRoot(m)}
                                className="hover:bg-[#E4EEEC] cursor-pointer py-2.5 px-4 transition-colors font-medium text-sm border-b border-[#F1EEE4] last:border-b-0"
                              >
                                {m}
                              </div>
                            ))}
                          </>
                        )}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="bg-white p-5 md:p-6 rounded-xl border border-[#E4DFD1] shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)] space-y-4">
            <div className="space-y-2">
                <TituloEtapa icone={IconeEstab} titulo="Estabelecimento" descricao="Quem está sendo inspecionado" preenchida={!!idData.fantasia} />
                <div className="bg-[#FAF8F3] border border-[#E4DFD1] divide-y divide-[#E4DFD1]">
                   {/* PONTO DE PARTIDA DO PREENCHIMENTO.
                       Consultar o CNPJ traz razão social, endereço, bairro,
                       telefone e atividades. O campo vinha DEPOIS da razão
                       social e com a lupa apagada no canto, convidando a
                       digitar à mão justamente o que a consulta preenche. */}
                   <div className={cn(
                     "flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 px-4 py-2.5 transition-colors",
                     !idData.cnpj.trim() && "bg-[#E4EEEC]/60 border-l-[3px] border-l-[#0E4A44]"
                   )}>
                      <Label className="sm:w-28 shrink-0 text-xs font-semibold text-[#0E4A44]">CNPJ / CPF</Label>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Input value={idData.cnpj} onChange={e => setIdData({...idData, cnpj: e.target.value})} placeholder="Digite o CNPJ e busque" className="h-9 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold focus-visible:ring-0 focus-visible:ring-offset-0" />
                        <Button
                          onClick={handleCnpjLookup}
                          disabled={isSearchingCnpj}
                          size="sm"
                          className="h-9 shrink-0 gap-1.5 rounded-lg bg-[#0E4A44] px-4 text-sm font-semibold text-white hover:bg-[#0B3A35]"
                        >
                          {isSearchingCnpj ? <Loader2 className="animate-spin h-3.5 w-3.5" /> : <Search className="h-3.5 w-3.5" />} Buscar
                        </Button>
                      </div>
                   </div>
                   {!idData.cnpj.trim() && (
                     <p className="px-4 py-2 text-[11px] leading-snug text-[#0E4A44] bg-[#E4EEEC]/40">
                       Comece por aqui: com o CNPJ, a busca preenche sozinha razão social, endereço, bairro, telefone e atividades.
                     </p>
                   )}
                   <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                      <Label className="sm:w-28 shrink-0 text-xs font-semibold text-[#6B6659]">Razão Social</Label>
                      <Input value={idData.fantasia} onChange={e => setIdData({...idData, fantasia: e.target.value.toUpperCase()})} className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold uppercase focus-visible:ring-0 focus-visible:ring-offset-0" />
                   </div>
                   <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                      <Label className="sm:w-28 shrink-0 text-xs font-semibold text-[#6B6659]">Telefone</Label>
                      <Input value={idData.telefone} onChange={e => setIdData({...idData, telefone: e.target.value})} placeholder="(00) 00000-0000" className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold focus-visible:ring-0 focus-visible:ring-offset-0" />
                   </div>
                   <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                      <Label className="sm:w-28 shrink-0 text-xs font-semibold text-[#6B6659]">Bairro</Label>
                      <Input value={idData.bairro} onChange={e => setIdData({...idData, bairro: e.target.value.toUpperCase()})} className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold uppercase focus-visible:ring-0 focus-visible:ring-offset-0" />
                   </div>
                   <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                      <Label className="sm:w-28 shrink-0 text-xs font-semibold text-[#6B6659]">Endereço</Label>
                      <Input value={idData.endereco} onChange={e => setIdData({...idData, endereco: e.target.value.toUpperCase()})} className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold uppercase focus-visible:ring-0 focus-visible:ring-offset-0" />
                   </div>
                   {(mostrarEmail || idData.email) ? (
                     <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                        <Label className="sm:w-28 shrink-0 text-xs font-semibold text-[#6B6659]">E-mail</Label>
                        <Input type="email" value={idData.email} onChange={e => setIdData({...idData, email: e.target.value})} placeholder="contato@estabelecimento.com" className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold focus-visible:ring-0 focus-visible:ring-offset-0" />
                        <button type="button" onClick={() => { setIdData({...idData, email: ''}); setMostrarEmail(false); }} className="shrink-0 h-6 w-6 flex items-center justify-center text-[#A39D8C] hover:text-rose-500" title="Remover e-mail"><X className="h-3.5 w-3.5" /></button>
                     </div>
                   ) : (
                     <button type="button" onClick={() => setMostrarEmail(true)} className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-primary/70 hover:text-primary hover:bg-primary/5 transition-colors">
                        <Plus className="h-3.5 w-3.5" /> Adicionar e-mail
                     </button>
                   )}
                </div>

                {foundCnaes.length > 0 && (
                  <div className="p-4 bg-blue-50 border border-blue-100 space-y-3">
                    {/* Um estabelecimento pode ter dezenas de atividades e
                        raramente todas são objeto da inspeção — daí a seleção
                        manual, com atalho pra marcar/limpar todas de uma vez
                        em vez de clicar uma a uma. */}
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                      <Label className="text-[11px] font-semibold text-blue-600 flex items-center gap-2">
                        <ListFilter className="h-3 w-3" /> Atividades inspecionadas ({cnaesSelecionados.length}/{foundCnaes.length})
                      </Label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => { setIdData({ ...idData, cnae: foundCnaes.map(c => c.toUpperCase()).join('; ') }); agendarSalvamento(); }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-100 transition-colors"
                        >
                          Marcar todas
                        </button>
                        <button
                          type="button"
                          onClick={() => { setIdData({ ...idData, cnae: '' }); agendarSalvamento(); }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#6B6659] hover:bg-blue-100 transition-colors"
                        >
                          Limpar
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar">
                      {foundCnaes.map((c, i) => {
                        // Antes comparava idData.cnae (sempre salvo em MAIÚSCULAS)
                        // com `c` no formato original da API — como as caixas
                        // quase nunca batiam, a seleção nunca "desmarcava" e cada
                        // clique só ia empilhando o mesmo CNAE de novo.
                        const cUpper = c.toUpperCase();
                        const items = cnaesSelecionados;
                        const isSelected = items.includes(cUpper);
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              const newItems = isSelected ? items.filter((item) => item !== cUpper) : [...items, cUpper];
                              setIdData({ ...idData, cnae: newItems.join('; ') });
                            }}
                            className={cn("w-full text-left p-3 text-[11px] font-bold uppercase transition-all border flex items-center gap-3", isSelected ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-blue-100 text-blue-500")}
                          >
                            {isSelected ? <Check className="h-4 w-4" /> : <div className="h-4 w-4 border border-blue-200" />}
                            <span className="flex-1 leading-tight">{c}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>

            <div className="h-px bg-[#F1EEE4]" />

            <Accordion type="single" collapsible>
              <AccordionItem value="responsavel" className="border border-[#E4DFD1] rounded-xl bg-white px-4 transition-all duration-200 hover:border-[#0E4A44]/30 data-[state=open]:border-[#0E4A44]/40 data-[state=open]:bg-[#FCFBF7] data-[state=open]:shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)]">
                <AccordionTrigger className="py-3 hover:no-underline [&>svg]:text-primary">
                  <TituloEtapa icone={IconeResp} titulo="Responsável pelo estabelecimento" descricao="Quem acompanhou a vistoria e quando ela foi feita" preenchida={!!idData.responsavel} />
                </AccordionTrigger>
                <AccordionContent className="pt-3 space-y-2">
                {(mostrarResponsavelTecnico || idData.responsavelTecnico || idData.responsavelTecnicoRegistro) ? (
                  <div className="bg-[#FAF8F3] border border-[#E4DFD1] relative">
                     <button type="button" onClick={() => { setIdData({...idData, responsavelTecnico: '', responsavelTecnicoRegistro: ''}); setMostrarResponsavelTecnico(false); }} className="absolute right-2 top-2 h-6 w-6 flex items-center justify-center text-[#A39D8C] hover:text-rose-500 z-10" title="Remover responsável técnico"><X className="h-3.5 w-3.5" /></button>
                     <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E4DFD1]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                           <Label className="sm:w-40 shrink-0 text-xs font-semibold text-[#6B6659]">Responsável Técnico</Label>
                           <Input value={idData.responsavelTecnico} onChange={e => setIdData({...idData, responsavelTecnico: e.target.value.toUpperCase()})} className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold uppercase focus-visible:ring-0 focus-visible:ring-offset-0 pr-6" />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                           <Label className="sm:w-40 shrink-0 text-xs font-semibold text-[#6B6659]">Registro (ex.: CRO)</Label>
                           <Input value={idData.responsavelTecnicoRegistro} onChange={e => setIdData({...idData, responsavelTecnicoRegistro: e.target.value})} placeholder="CRO-PR 00000" className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold focus-visible:ring-0 focus-visible:ring-offset-0" />
                        </div>
                     </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setMostrarResponsavelTecnico(true)} className="w-full flex items-center gap-2 px-4 py-2.5 border border-dashed border-primary/30 text-xs font-semibold text-primary/70 hover:text-primary hover:bg-primary/5 transition-colors">
                    <Plus className="h-3.5 w-3.5" /> Adicionar responsável técnico
                  </button>
                )}

                <div className="bg-[#FAF8F3] border border-[#E4DFD1] divide-y divide-[#E4DFD1]">
                   {/* Um campo por linha. Nome, RG/CPF e horário dividiam a
                       largura em duas colunas, mas o rótulo já ocupa 160px: o que
                       sobrava não cabia um nome completo, e o RG/CPF cortava no
                       meio. Nenhum dos três é curto o bastante para dividir. */}
                   <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                      <Label className="sm:w-40 shrink-0 text-xs font-semibold text-[#6B6659]">Responsável (acompanhou a inspeção)</Label>
                      <Input value={idData.responsavel} onChange={e => setIdData({...idData, responsavel: e.target.value.toUpperCase()})} className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold uppercase focus-visible:ring-0 focus-visible:ring-offset-0" />
                   </div>
                   <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                      <Label className="sm:w-40 shrink-0 text-xs font-semibold text-[#6B6659]">RG/CPF</Label>
                      <Input value={idData.responsavelCpf} onChange={e => setIdData({...idData, responsavelCpf: e.target.value})} placeholder="000.000.000-00" className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold focus-visible:ring-0 focus-visible:ring-offset-0" />
                   </div>
                   <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 px-4 py-2">
                      <Label className="sm:w-40 shrink-0 text-xs font-semibold text-[#6B6659]">Data e Horário da Inspeção</Label>
                      <Input type="datetime-local" value={idData.dataHorario} onChange={e => setIdData({...idData, dataHorario: e.target.value})} className="h-8 flex-1 min-w-0 bg-transparent border-none shadow-none px-0 rounded-none font-bold focus-visible:ring-0 focus-visible:ring-offset-0" />
                   </div>
                   {/* Equipe logo abaixo de quem acompanhou: é a mesma lista
                       (fiscais) usada nas assinaturas ao final — preencher aqui
                       ou lá dá no mesmo. Quem já assinou não sai por aqui, para
                       não apagar uma assinatura sem querer. */}
                   <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3 px-4 py-2">
                      <Label className="sm:w-40 shrink-0 text-xs font-semibold text-[#6B6659] sm:pt-2">Fiscal e equipe de fiscalização</Label>
                      <div className="flex-1 min-w-0 space-y-2">
                        {fiscais.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {fiscais.map((f, i) => (
                              <span key={`${f.id || f.nome}-${i}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DFD1] bg-[#FAF8F3] pl-3 pr-1.5 py-1 text-[12px] font-semibold text-[#262420]">
                                {f.nome}{f.cargo ? <span className="font-medium text-[#6B6659]">· {f.cargo}</span> : null}
                                {f.signature ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1F7A5C]" aria-label="Assinado" />
                                ) : (
                                  <button type="button" aria-label={`Remover ${f.nome}`} onClick={() => { setFiscais(prev => prev.filter((_, j) => j !== i)); agendarSalvamento(); }} className="rounded-full p-0.5 text-[#A39D8C] hover:bg-[#F1EEE4] hover:text-[#262420]"><X className="h-3.5 w-3.5" /></button>
                                )}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="pt-1.5 text-[12px] text-[#A39D8C]">Ninguém adicionado: o relatório sai com o seu nome{profile?.displayName ? ` (${profile.displayName})` : ''}.</p>
                        )}
                        <SelecionarAutoridadeParaFormulario onSelect={(f) => { setFiscais(prev => [...prev, f]); agendarSalvamento(); }} />
                      </div>
                   </div>
                </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* ROI da ANVISA não usa os textos narrativos — ver checklist.roi. */}
            {!isRoi && (
            <>
            <div className="h-px bg-[#F1EEE4]" />

            <Accordion type="single" collapsible>
              <AccordionItem value="introducao" className="border border-[#E4DFD1] rounded-xl bg-white px-4 transition-all duration-200 hover:border-[#0E4A44]/30 data-[state=open]:border-[#0E4A44]/40 data-[state=open]:bg-[#FCFBF7] data-[state=open]:shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)]">
                <AccordionTrigger className="py-3 hover:no-underline [&>svg]:text-primary">
                  <TituloEtapa
                    icone={IconeNotas}
                    titulo="Introdução"
                    descricao="Texto que abre o relatório"
                    preenchida={!!introducaoHtml}
                  />
                </AccordionTrigger>
                <AccordionContent className="pt-3 space-y-3">
                <p className="text-[11px] font-medium text-[#6B6659]">Texto que abre o relatório final ("Considerações Gerais") — editável. Pré-preenchido com o padrão do município e os dados acima.</p>
                <div className="p-2 bg-[#FAF8F3] rounded-lg border border-[#E4DFD1] font-serif">
                  <RichTextEditor value={introducaoExibida} onChange={handleIntroducaoChange} fontSize="10.5pt" minHeight="140px" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => salvarComoMeuPadrao('introducaoHtml', introducaoHtml)}
                    disabled={salvandoPadrao === 'introducaoHtml'}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-primary hover:bg-[#E4EEEC] transition-colors disabled:opacity-50"
                  >
                    {salvandoPadrao === 'introducaoHtml' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                    Salvar como meu padrão
                  </button>
                  <button
                    type="button"
                    onClick={restaurarPadraoIntroducao}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#6B6659] hover:bg-[#F1EEE4] transition-colors"
                  >
                    <Eraser className="h-3 w-3" />
                    Restaurar padrão
                  </button>
                </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            </>
            )}

            {/* ROI da ANVISA: formulario de alimentacao da base da ANVISA,
                nao gera exigencia de adequacao — logo, nao tem prazo nem
                base legal de prazo a preencher.

                O PRAZO TAMBEM SOME NA INTERDICAO: interditar nao e conceder
                prazo para corrigir e seguir funcionando. O funcionamento para
                na hora, e o prazo que passa a correr e o de DEFESA, no auto de
                infracao lavrado em conjunto. Um "prazo para se adequar" num
                relatorio que interditou o estabelecimento diz o contrario do
                que o documento faz. */}
            {!isRoi && (idData.desfecho || 'prazo') !== 'interdicao' && (
            <>
            <div className="h-px bg-[#F1EEE4]" />

            <Accordion type="single" collapsible>
              <AccordionItem value="prazo" className="border border-[#E4DFD1] rounded-xl bg-white px-4 transition-all duration-200 hover:border-[#0E4A44]/30 data-[state=open]:border-[#0E4A44]/40 data-[state=open]:bg-[#FCFBF7] data-[state=open]:shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)]">
                <AccordionTrigger className="py-3 hover:no-underline [&>svg]:text-primary">
                  <TituloEtapa
                    icone={IconePrazo}
                    titulo="Prazo"
                    descricao="Dias para o estabelecimento se adequar"
                    distintivo={idData.prazoDias ? `${idData.prazoDias} dias` : undefined}
                    preenchida={!!idData.prazoDias && !!idData.baseLegalPrazo}
                  />
                </AccordionTrigger>
                <AccordionContent className="pt-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                   <div className="space-y-1.5"><Label className="text-xs font-semibold text-[#6B6659]">Prazo (dias)</Label><Input type="number" min="1" value={idData.prazoDias} onChange={e => setIdData({...idData, prazoDias: e.target.value})} className="h-10 rounded-xl bg-[#FAF8F3] border-none font-bold" /></div>
                   <div className="space-y-1.5 md:col-span-2"><Label className="text-xs font-semibold text-[#6B6659]">Base Legal do Prazo</Label><Input value={idData.baseLegalPrazo} onChange={e => setIdData({...idData, baseLegalPrazo: e.target.value})} placeholder="Ex.: Lei Municipal nº 0000/0000" className="h-10 rounded-xl bg-[#FAF8F3] border-none font-bold" /></div>
                </div>
                {/* TETO LEGAL DO PRAZO.
                    O código sanitário fixa o limite do que a autoridade pode
                    conceder para regularizar: 90 dias, tanto no estadual
                    (Art. 66, §1º da Lei 13.331/2001) quanto em Prudentópolis
                    (Art. 25, §2º da Lei 2.276/2017). Prazo acima disso é
                    concessão sem amparo — avisa, mas não impede: a prorrogação
                    excepcional existe e quem responde por ela é o fiscal. */}
                {(() => {
                  const teto = baseLegalDoMunicipio(profile?.municipioId).prazoRegularizacao.tetoDias;
                  const dias = parseInt(idData.prazoDias || '0', 10);
                  if (!Number.isFinite(dias) || dias <= teto) return null;
                  return (
                    <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-snug text-amber-900">
                      <strong>{dias} dias ultrapassa o teto legal de {teto} dias.</strong>{' '}
                      O prazo de regularização não pode ser maior que isso ({baseLegalDoMunicipio(profile?.municipioId).prazoRegularizacao.citacao}).
                      Prorrogação além do prazo inicial é excepcional, exige motivo relevante comprovado e pedido do interessado.
                    </p>
                  );
                })()}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            </>
            )}

            <div className="h-px bg-[#F1EEE4]" />

            <div className="space-y-10">
              {/* Rótulo sem citar a SESA: este cabeçalho vale pra qualquer
                  roteiro, e nem todos são estaduais (farmácia é lei federal,
                  os ROI são da ANVISA). */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
                {/* Ação principal da tela: é aqui que a vistoria de fato
                    acontece. Ganha o mesmo peso visual do botão primário, em
                    vez de parecer só mais um cabeçalho de seção. */}
                <button
                  type="button"
                  onClick={iniciarInspecao}
                  className="group w-full sm:flex-1 sm:min-w-[260px] rounded-xl px-5 py-4 text-white text-left shadow-[0_10px_24px_-12px_rgba(38,36,32,0.45)] transition-all duration-200 hover:shadow-[0_16px_32px_-14px_rgba(38,36,32,0.5)]"
                  style={{ background: `linear-gradient(135deg, #1F7A5C 0%, ${darkenHex('#1F7A5C', 28)} 100%)` }}
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <FileSearch className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif font-bold text-[19px] leading-tight">
                        {totalRespondidos === 0 ? "Iniciar inspeção" : "Continuar inspeção"}
                      </p>
                      <p className="text-[12px] text-white/75 leading-snug mt-0.5">
                        {totalRespondidos === 0
                          ? `${totalRespondiveis} itens para verificar`
                          : `${totalRespondidos} de ${totalRespondiveis} respondidos`}
                      </p>
                    </div>
                    {totalRespondiveis > 0 && totalRespondidos === totalRespondiveis
                      ? <CheckCircle2 className="h-6 w-6 text-white shrink-0" />
                      : <ChevronRight className="h-6 w-6 text-white/60 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />}
                  </div>
                </button>
                <div className="flex items-center justify-end gap-2 no-print">
                  <button
                    type="button"
                    onClick={() => setMostrarPendentes(v => !v)}
                    aria-expanded={mostrarPendentes}
                    className={cn("mr-auto flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-semibold transition-colors", mostrarPendentes ? "bg-amber-100 text-amber-800" : "text-[#6B6659] hover:bg-[#F1EEE4]")}
                  >
                    <ListTodo className="h-4 w-4" />
                    Pendentes
                    <span className="rounded-full bg-white/80 border border-[#E4DFD1] px-1.5 text-[10px]">{pendentes.marcados.length + pendentes.semResposta.length}</span>
                  </button>
                  <button type="button" onClick={expandirTodasSecoes} className="px-3 py-2 rounded-lg text-[11px] font-bold text-[#6B6659] hover:bg-[#F1EEE4] transition-colors">Expandir tudo</button>
                  <button type="button" onClick={recolherTodasSecoes} className="px-3 py-2 rounded-lg text-[11px] font-bold text-[#6B6659] hover:bg-[#F1EEE4] transition-colors">Recolher tudo</button>
                </div>
              </div>

              {mostrarPendentes && (
                <div className="no-print rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-4">
                  {pendentes.marcados.length + pendentes.semResposta.length === 0 ? (
                    <p className="text-[13px] font-semibold text-[#3F3B33]">Nada pendente: todos os itens foram respondidos.</p>
                  ) : (
                    <>
                      {pendentes.marcados.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold tracking-wide text-amber-800">Marcados para depois ({pendentes.marcados.length})</p>
                          {pendentes.marcados.map(({ item, secao }) => (
                            <div key={item.id} className="flex items-start gap-2">
                              <button type="button" onClick={() => irParaItem(item.id)} className="flex-1 text-left rounded-lg px-3 py-2 bg-white border border-amber-200 hover:border-amber-400 transition-colors">
                                <span className="block text-xs font-semibold text-[#A39D8C]">Item {item.id} · {secao.titulo}{answers[item.id] !== undefined ? ' · respondido' : ''}</span>
                                <span className="block text-[13px] leading-snug text-[#262420] line-clamp-2">{item.roi ? item.roi.indicador : partirBaseLegal(item.text).requisito}</span>
                              </button>
                              <button type="button" onClick={() => alternarMarcado(item.id)} title="Desmarcar" className="p-2 rounded-lg text-amber-700 hover:bg-amber-100"><X className="h-4 w-4" /></button>
                            </div>
                          ))}
                        </div>
                      )}
                      {pendentes.semResposta.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-semibold tracking-wide text-[#6B6659]">Ainda sem resposta ({pendentes.semResposta.length})</p>
                          <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1">
                            {pendentes.semResposta.map(({ item, secao }) => (
                              <button key={item.id} type="button" onClick={() => irParaItem(item.id)} className="w-full text-left rounded-lg px-3 py-2 bg-white border border-[#E4DFD1] hover:border-primary/50 transition-colors">
                                <span className="block text-xs font-semibold text-[#A39D8C]">Item {item.id} · {secao.titulo}</span>
                                <span className="block text-[13px] leading-snug text-[#262420] line-clamp-2">{item.roi ? item.roi.indicador : partirBaseLegal(item.text).requisito}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {itensOcultos.length > 0 && (
                <div className="no-print rounded-xl border border-[#E4DFD1] bg-[#FAF8F3] px-4 py-3 space-y-2">
                  <button type="button" onClick={() => setMostrarOcultos(v => !v)} aria-expanded={mostrarOcultos} className="flex w-full items-center gap-2 text-left text-[12px] font-bold text-[#6B6659]">
                    <EyeOff className="h-4 w-4" />
                    <span className="flex-1">Itens ocultos do seu roteiro: {itensOcultos.length}</span>
                    <span className="text-primary">{mostrarOcultos ? 'Fechar' : 'Ver / restaurar'}</span>
                  </button>
                  {mostrarOcultos && (
                    <div className="space-y-1.5">
                      {itensOcultos.map(itemId => (
                        <div key={itemId} className="flex items-start gap-2 rounded-lg bg-white border border-[#E4DFD1] px-3 py-2">
                          <span className="flex-1 text-[12px] leading-snug text-[#3F3B33]"><span className="font-semibold">Item {itemId}</span> — {textoDoItem(itemId)}</span>
                          <button type="button" onClick={() => mostrarItem(itemId)} className="shrink-0 text-[11px] font-semibold text-primary hover:underline">Mostrar</button>
                        </div>
                      ))}
                      <button type="button" onClick={() => gravarOcultos([])} className="text-[11px] font-semibold text-primary hover:underline">Restaurar todos</button>
                    </div>
                  )}
                </div>
              )}

              {checklistCompleto.perfisServico && (() => {
                const grupos = checklistCompleto.perfisServico!;
                const alternarOpcao = (grupo: (typeof grupos)[number], opcaoId: string) => {
                  setPerfilServico(prev => {
                    if (prev.includes(opcaoId)) {
                      // Desmarcar a opção de que um grupo depende limpa o grupo junto.
                      const dependentes = grupos.filter(g => g.dependeDe === opcaoId).flatMap(g => g.opcoes.map(o => o.id));
                      return prev.filter(x => x !== opcaoId && !dependentes.includes(x));
                    }
                    const semIrmaos = grupo.exclusivo ? prev.filter(x => !grupo.opcoes.some(o => o.id === x)) : prev;
                    return [...semIrmaos, opcaoId];
                  });
                };
                return (
                <div className="no-print rounded-xl border border-[#E4DFD1] bg-[#FAF8F3]">
                  <button
                    type="button"
                    onClick={() => setPerfilAberto(v => !v)}
                    aria-expanded={perfilAberto}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#262420]">Perfil do estabelecimento</p>
                      <p className="text-[12px] leading-snug text-[#6B6659] truncate">
                        {rotuloPerfil.length === 0 ? 'Marque o que existe no local para ver só os itens que se aplicam.' : rotuloPerfil.join(' · ')}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white border border-[#E4DFD1] px-2.5 py-1 text-[11px] font-semibold text-[#262420]">
                      {perfilServico.length === 0 ? `${totalItensCompleto} itens` : `${totalRespondiveis} de ${totalItensCompleto}`}
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-primary">{perfilAberto ? 'Fechar' : 'Alterar'}</span>
                  </button>
                  {perfilAberto && (
                    <div className="border-t border-[#E4DFD1] px-4 py-4 space-y-4">
                      {grupos.map(grupo => {
                        if (grupo.dependeDe && !perfilServico.includes(grupo.dependeDe)) return null;
                        return (
                          <div key={grupo.grupo} className="space-y-1.5">
                            {grupo.pergunta && <p className="pt-1 text-[13px] font-bold text-[#262420]">{grupo.pergunta}</p>}
                            <div className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3">
                              <p className="sm:w-32 shrink-0 sm:pt-1.5 text-xs font-semibold tracking-wide text-[#A39D8C]">{grupo.grupo}{grupo.exclusivo ? ' (uma)' : ''}</p>
                              <div className="flex flex-wrap gap-1.5">
                                {grupo.opcoes.map(opcao => {
                                  const marcado = perfilServico.includes(opcao.id);
                                  return (
                                    <button
                                      key={opcao.id}
                                      type="button"
                                      role={grupo.exclusivo ? 'radio' : undefined}
                                      aria-checked={grupo.exclusivo ? marcado : undefined}
                                      aria-pressed={grupo.exclusivo ? undefined : marcado}
                                      onClick={() => alternarOpcao(grupo, opcao.id)}
                                      className={cn("px-3 py-1.5 rounded-full border text-[12px] font-semibold transition-colors", marcado ? "bg-primary text-white border-primary" : "bg-white text-[#3F3B33] border-[#E4DFD1] hover:border-primary/50")}
                                    >
                                      {marcado ? '✓ ' : ''}{opcao.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DFD1] pt-3">
                        <p className="text-[11px] leading-snug text-[#6B6659]">Itens que valem para todos os serviços aparecem sempre.</p>
                        <div className="flex gap-2">
                          {perfilServico.length > 0 && <button type="button" onClick={() => setPerfilServico([])} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-[#6B6659] hover:bg-[#F1EEE4]">Limpar</button>}
                          <button type="button" onClick={() => setPerfilAberto(false)} className="px-3 py-1.5 rounded-lg bg-primary text-white text-[11px] font-semibold">Pronto</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                );
              })()}

              {/* Busca por palavra-chave: o item aparece já respondível, no
                  lugar — sem precisar caçar a seção onde ele mora. */}
              <div className="no-print space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A39D8C]" />
                  <Input
                    value={buscaItem}
                    onChange={(e) => setBuscaItem(e.target.value)}
                    placeholder="Buscar item por palavra-chave (ex.: esterilização, lixeira, alvará)..."
                    className="pl-9 pr-9 h-11 rounded-xl bg-[#FAF8F3] border-[#E4DFD1] text-sm font-medium"
                  />
                  {buscaItem && (
                    <button
                      type="button"
                      onClick={() => setBuscaItem("")}
                      aria-label="Limpar busca"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A39D8C] hover:text-[#262420] transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {termoBusca && (
                  <p className="px-1 text-[11px] font-bold text-[#6B6659]">
                    {totalAchados === 0
                      ? "Nenhum item encontrado. Verifique a palavra ou limpe a busca."
                      : `${totalAchados} ${totalAchados === 1 ? 'item encontrado' : 'itens encontrados'} em ${secoesFiltradas!.length} ${secoesFiltradas!.length === 1 ? 'seção' : 'seções'}. Responda aqui mesmo — a resposta é salva no roteiro inteiro.`}
                  </p>
                )}
              </div>
              {/* Uma seção aberta por vez. Abrir outra fecha a anterior, mesmo
                  que ela ainda tenha pergunta sem resposta.

                  Continua `type="multiple"` (e não "single") de propósito: a
                  busca abre TODAS as seções que casam com o termo, e o modo
                  "single" do Radix não admite mais de uma. Quem limita a uma é
                  a regra abaixo, que só vale para o clique do fiscal — a busca
                  passa por outro caminho (secoesFiltradas).

                  Por que fechar a anterior: numa vistoria o fiscal responde de
                  seção em seção, e com várias abertas a lista vira uma coluna
                  longa onde a próxima pergunta some no meio do que já foi
                  respondido — perde-se o lugar a cada rolagem. */}
              <Accordion
                type="multiple"
                value={secoesAbertas}
                onValueChange={(valores) => {
                  const recemAberta = valores.find(v => !openSections.includes(v));
                  // Abriu uma: fica só ela. Fechou uma: respeita o que sobrou
                  // (senão fechar a única aberta reabriria alguma coisa).
                  setOpenSections(recemAberta ? [recemAberta] : valores);
                }}
                className="space-y-4"
              >
              {secoesVisiveis.map((secao) => {
                // O contador é sempre o da seção INTEIRA, não o do recorte da
                // busca — senão o distintivo mostraria "1/1" e daria a
                // impressão de seção concluída.
                const secaoCompleta = checklist.secoes.find(s => s.id === secao.id) ?? secao;
                const [respondidos, totalItens] = progressoSecao(secaoCompleta);
                // Seção vencida. A que já foi respondida inteira se fecha sozinha
                // (ver o efeito de avanço), e a partir daí ela é só uma faixa
                // fechada no meio de outras faixas fechadas — idêntica às que
                // ainda faltam. Rolando uma lista de oito, não havia como saber
                // onde se parou sem abrir uma por uma; o contador "4/4" só se lê
                // depois de procurar por ele.
                const secaoConcluida = totalItens > 0 && respondidos === totalItens;
                return (
                <AccordionItem
                  key={secao.id}
                  value={secao.id}
                  ref={(el) => { sectionRefs.current[secao.id] = el; }}
                  className={cn(
                    "border rounded-xl px-5 transition-all duration-200",
                    "data-[state=open]:shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)]",
                    secaoConcluida
                      // Verde de "pronto", e apagado de propósito: o trabalho que
                      // resta é nas outras, e a concluída não deve disputar a
                      // atenção com elas.
                      ? "border-[#1F7A5C]/35 bg-[#F4F9F6] data-[state=open]:border-[#1F7A5C]/50"
                      : "border-[#E4DFD1] bg-white hover:border-[#0E4A44]/30 data-[state=open]:border-[#0E4A44]/40"
                  )}
                >
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-3 flex-1 text-left">
                      <h3 className={cn(
                        "text-sm font-semibold border-l-4 pl-4",
                        secaoConcluida ? "text-[#4A6B5E] border-[#1F7A5C]" : "text-[#262420] border-primary"
                      )}>
                        {secao.titulo}
                      </h3>
                      {secaoConcluida ? (
                        // O símbolo lê-se antes do número: "esta está pronta" sem
                        // precisar comparar 4 com 4.
                        <Badge className="text-xs font-semibold shrink-0 gap-1 bg-[#1F7A5C] text-white hover:bg-[#1F7A5C]">
                          <CheckCircle2 className="h-3 w-3" /> {respondidos}/{totalItens}
                        </Badge>
                      ) : (
                        <Badge className="text-xs font-semibold shrink-0 bg-[#F1EEE4] text-[#6B6659]">
                          {respondidos}/{totalItens}
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                  <div className="space-y-4 pt-2">
                    {secao.itens.map((item) => (
                      item.isHeader ? (
                        <p key={item.id} className="pt-2 text-[11px] font-semibold text-[#6B6659]">{item.text}</p>
                      ) : (
                      // Item já respondido ganha um traço verde na lateral e
                      // fundo branco — o fiscal enxerga o avanço percorrendo a
                      // seção, sem precisar reler cada resposta. Discreto de
                      // propósito: são até 183 cartões numa tela só.
                      <div
                        key={item.id}
                        id={`item-${item.id}`}
                        className={cn(
                          "px-4 py-5 sm:p-6 rounded-xl border space-y-5 transition-colors duration-200 border-l-[3px] border-[#E4DFD1] scroll-mt-24",
                          criticidadeDoItem(item.crit).barra,
                          answers[item.id] !== undefined ? "bg-white" : "bg-[#FAF8F3]",
                          marcadosParaDepois.includes(item.id) && "ring-2 ring-amber-300",
                          itemDestacado === item.id && "ring-2 ring-primary/40"
                        )}
                      >
                        {/* No ROI as alternativas são textos longos: empilha
                            sempre, em vez de dividir em duas colunas. */}
                        <div className={cn("flex gap-6", item.roi ? "flex-col" : "flex-col md:flex-row md:items-start justify-between")}>
                          <div className="flex-1 space-y-2"><div className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-[#A39D8C]"><span>{item.roi ? `Indicador ${item.roi.numero}` : `Item ${item.id}`}</span><span aria-hidden="true">·</span><span>{criticidadeDoItem(item.crit).rotulo}</span></div><p className="text-[15px] font-semibold text-[#262420] leading-relaxed">{item.roi ? item.roi.indicador : partirBaseLegal(item.text).requisito}</p>{(item.roi?.baseLegal || partirBaseLegal(item.text).baseLegal) && <p className="text-[11px] font-medium text-[#A39D8C] leading-snug">{item.roi ? item.roi.baseLegal : partirBaseLegal(item.text).baseLegal}</p>}{item.aplicaSe && <p className="text-[11px] font-medium text-[#6B6656] leading-snug"><span className="font-bold">Aplica-se a:</span> {item.aplicaSe}</p>}{item.orientacao && <details className="group text-[12px] text-[#6B6656]"><summary className="cursor-pointer select-none font-semibold text-[#8A8472] hover:text-[#262420] list-none">ⓘ Orientação{orientacaoNoRelatorio[item.id] && <span className="ml-1.5 font-bold text-primary">· no relatório</span>}</summary><p className="mt-1 italic leading-snug">{item.orientacao}</p><label className="mt-2 inline-flex items-center gap-2 cursor-pointer select-none not-italic font-semibold text-[#3F3B33]"><input type="checkbox" className="h-4 w-4 accent-[var(--primary,#2F6668)]" checked={!!orientacaoNoRelatorio[item.id]} onChange={(e) => { const marcado = e.target.checked; setOrientacaoNoRelatorio(prev => { const next = { ...prev }; if (marcado) next[item.id] = true; else delete next[item.id]; return next; }); }} />Incluir esta orientação no relatório</label></details>}</div>
                          {item.roi ? (
                            // Escala 0–5: cada nota tem a descrição do que a
                            // caracteriza, então vira uma lista de opções
                            // legíveis em vez dos três botões curtos. A faixa
                            // colorida à esquerda separa à distância o que é
                            // não conformidade (abaixo de NOTA_CONFORME) do
                            // que já cumpre a norma.
                            <RadioGroup
                              value={answers[item.id]}
                              onValueChange={(v: any) => { const proximas = { ...answers, [item.id]: v }; setAnswers(proximas); handleSaveDraft(false, proximas); }}
                              className="flex flex-col gap-2"
                            >
                              {item.roi.alternativas.map((alternativa, nota) => {
                                const valor = String(nota);
                                const selecionada = answers[item.id] === valor;
                                const abaixoDoCorte = nota < NOTA_CONFORME;
                                return (
                                  <label
                                    key={valor}
                                    className={cn(
                                      "flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-all bg-white",
                                      selecionada
                                        ? abaixoDoCorte ? "border-red-300 bg-red-50/60 ring-1 ring-red-200" : "border-primary bg-[#E4EEEC]/50 ring-1 ring-primary/30"
                                        : "border-[#E4DFD1] hover:bg-[#FAF8F3]"
                                    )}
                                  >
                                    <RadioGroupItem value={valor} className="sr-only" />
                                    <span
                                      className={cn(
                                        "flex items-center justify-center shrink-0 h-8 w-8 rounded-lg text-[13px] font-semibold transition-all",
                                        selecionada
                                          ? abaixoDoCorte ? "bg-red-500 text-white" : "bg-primary text-white"
                                          : abaixoDoCorte ? "bg-red-50 text-red-400" : "bg-[#E4EEEC] text-[#0E4A44]"
                                      )}
                                    >
                                      {nota}
                                    </span>
                                    <span className={cn("text-[13px] leading-relaxed", selecionada ? "text-[#262420] font-medium" : "text-[#6B6659]")}>
                                      {alternativa}
                                    </span>
                                  </label>
                                );
                              })}
                            </RadioGroup>
                          ) : (
                          <RadioGroup value={answers[item.id]} onValueChange={(v: any) => { const proximas = { ...answers, [item.id]: v }; setAnswers(proximas); handleSaveDraft(false, proximas); abrirNotaSeNaoConforme(item.id, v); }} className="flex items-center gap-1 bg-[#FAF8F3] p-1 rounded-xl border border-[#E4DFD1]">{['SIM', 'NAO', 'ND'].map(opt => (<label key={opt} className={cn("flex items-center justify-center h-10 px-5 rounded-lg text-sm font-semibold cursor-pointer transition-all duration-150", answers[item.id] !== opt ? "text-[#6B6659] hover:bg-white hover:shadow-sm" : opt === 'SIM' ? "bg-[#1F7A5C] text-white shadow-sm" : opt === 'NAO' ? "bg-[#A15437] text-white shadow-sm" : "bg-[#6B6659] text-white shadow-sm")}><RadioGroupItem value={opt} className="sr-only" /> {opt}</label>))}</RadioGroup>
                          )}
                        </div>
                        {autoinsp.link && (
                          <DeclaracaoDoItem
                            resposta={autoinsp.link.respostas?.[item.id]}
                            anexos={autoinsp.link.anexos?.[item.id]}
                            respostaDoFiscal={answers[item.id]}
                            onConfirmar={(v) => confirmarDeclaracao(item.id, v)}
                            fotosNoRelatorio={(itemPhotos[item.id] || []).map((p) => p.url)}
                            onLevarFoto={(a) => { setItemPhotos(prev => ({ ...prev, [item.id]: [...(prev[item.id] || []), { url: a.url, timestamp: new Date().toISOString() }] })); agendarSalvamento(); }}
                          />
                        )}
                        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E4DFD1]">
                          <button type="button" onClick={() => alternarMarcado(item.id)} aria-pressed={marcadosParaDepois.includes(item.id)} className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-semibold transition-all", marcadosParaDepois.includes(item.id) ? "bg-amber-100 text-amber-800" : "text-[#6B6659] hover:bg-[#F1EEE4]")}>{marcadosParaDepois.includes(item.id) ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}{marcadosParaDepois.includes(item.id) ? "Marcado p/ depois" : "Responder depois"}</button>
                          <button type="button" onClick={() => ocultarItem(item.id)} title="Ocultar este item do seu roteiro (vale para as próximas vistorias)" className="flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-semibold transition-all text-[#A39D8C] hover:bg-[#F1EEE4] hover:text-[#6B6659]"><EyeOff className="h-3.5 w-3.5" />Ocultar</button>
                          <button type="button" onClick={() => setShowObsInput(prev => ({ ...prev, [item.id]: !prev[item.id] }))} className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-semibold transition-all", (observations[item.id] || showObsInput[item.id]) ? "bg-primary/10 text-primary" : "text-[#6B6659] hover:bg-[#F1EEE4]")}><MessageSquare className="h-3.5 w-3.5" /> {showObsInput[item.id] ? "Fechar Nota" : observations[item.id] ? "Ver Nota" : "Observação"}</button>
                            {/* DOIS CAMINHOS PARA A MESMA FOTO

                                "Foto" abre a câmera direto (capture): é o caminho de
                                campo, um toque, e continua sendo o principal. A imagem
                                nasce e morre dentro do app — não fica na galeria.

                                "Galeria" abre o seletor do sistema, para anexar uma foto
                                tirada pelo app de câmera. Aí o original fica no aparelho
                                em resolução cheia e o sistema guarda só a cópia
                                compactada — importante porque a foto é prova, e a cópia
                                que vai no relatório é reduzida.

                                Ter só o primeiro apagava o original; ter só o segundo
                                custava um toque a mais em toda foto de campo. */}
                            <label className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer", (itemPhotos[item.id]?.length ?? 0) > 0 ? "bg-primary/10 text-primary" : "text-[#6B6659] hover:bg-[#F1EEE4]")}>
                              {uploadingItem === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                              {(itemPhotos[item.id]?.length ?? 0) > 0 ? `Fotos (${itemPhotos[item.id].length})` : "Foto"}
                              <input type="file" accept="image/*" capture="environment" className="hidden" disabled={uploadingItem === item.id} onChange={(e) => handlePhotoUpload(item.id, e)} />
                            </label>
                            <label className={cn("flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer text-[#6B6659] hover:bg-[#F1EEE4]")} title="Anexar foto tirada pelo app de câmera — o original fica no aparelho">
                              <ImageIcon className="h-3.5 w-3.5" />
                              Galeria
                              <input type="file" accept="image/*" className="hidden" disabled={uploadingItem === item.id} onChange={(e) => handlePhotoUpload(item.id, e)} />
                            </label>
                        </div>
                        {(itemPhotos[item.id]?.length ?? 0) > 0 && (
                          <div className="grid grid-cols-2 gap-3">
                            {itemPhotos[item.id].map((photo, pIdx) => {
                              const size = photo.size || 'M';
                              return (
                              <div key={pIdx} className={cn("relative group/photo rounded-xl border border-[#E4DFD1] bg-white", size === 'G' && "col-span-2")}>
                                {/* Arredondado na própria imagem, não por overflow-hidden no
                                    contêiner: overflow-hidden cortava o cantinho dos botões de
                                    excluir/tamanho (absolute, encostados no canto) — mesmo
                                    problema do menu de base legal do Fiscal AI, corrigido antes. */}
                                <img src={photo.url} alt={`Evidência ${pIdx + 1}`} className={cn("block mx-auto w-full h-auto rounded-xl", PHOTO_SIZE_MAX_WIDTH[size])} />
                                {/* Sempre visíveis por padrão — em toque (celular/tablet, o uso
                                    predominante em campo) não existe estado de :hover pra revelar
                                    esses controles, então ficavam invisíveis e intocáveis. Some só
                                    em telas md+ (mouse), onde o hover pra revelar faz sentido. */}
                                <button type="button" onClick={() => handleRemovePhoto(item.id, pIdx)} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-100 md:opacity-0 md:group-hover/photo:opacity-100 transition-opacity"><X className="h-3.5 w-3.5" /></button>
                                <div className="absolute bottom-1 left-1 flex gap-0.5 opacity-100 md:opacity-0 md:group-hover/photo:opacity-100 transition-opacity">
                                  {(['P', 'M', 'G'] as PhotoSize[]).map(s => (
                                    <button
                                      key={s}
                                      type="button"
                                      onClick={() => handleSetPhotoSize(item.id, pIdx, s)}
                                      className={cn("h-8 w-8 rounded-md text-xs font-semibold flex items-center justify-center transition-colors", size === s ? "bg-primary text-white" : "bg-black/60 text-white/80 hover:bg-black/80")}
                                    >
                                      {s}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              );
                            })}
                          </div>
                        )}
                        {!showObsInput[item.id] && (observations[item.id] || "").trim() && (
                          <button
                            type="button"
                            onClick={() => setShowObsInput(prev => ({ ...prev, [item.id]: true }))}
                            className="w-full text-left rounded-lg border border-[#E4DFD1] bg-white px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-[#FAF8F3]"
                          >
                            <span className="block text-[11px] font-semibold text-primary/70">Observação do fiscal</span>
                            <span className="mt-0.5 block text-[13px] leading-snug text-[#3F3B33] line-clamp-2">{observations[item.id]}</span>
                          </button>
                        )}
                        {!showObsInput[item.id] && (observations[item.id] || "").trim() && (
                        <button
                          type="button"
                          onClick={() => setShowObsInput(prev => ({ ...prev, [item.id]: true }))}
                          className="w-full text-left rounded-lg border border-[#E4DFD1] bg-white px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-[#FAF8F3]"
                        >
                          <span className="block text-[11px] font-semibold text-primary/70">Observação do fiscal</span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-[#3F3B33] line-clamp-2">{observations[item.id]}</span>
                        </button>
                      )}
                      {showObsInput[item.id] && (<div className="space-y-3 animate-in fade-in slide-in-from-top-2"><Label className="text-xs font-semibold text-primary">Observação do fiscal</Label><Textarea value={observations[item.id] || ""} onChange={e => { setObservations(prev => ({ ...prev, [item.id]: e.target.value })); }} onBlur={() => handleSaveDraft(false)} placeholder="Descreva a situação..." spellCheck autoCorrect="on" autoCapitalize="sentences" className="min-h-[100px] rounded-lg bg-white border-[#E4DFD1] text-sm font-medium" /><div className="flex flex-wrap items-center gap-2"><Button type="button" onClick={() => toggleRecordingObservacao(item.id)} variant="outline" size="sm" className={cn("h-9 w-full sm:w-auto px-4 rounded-xl font-semibold text-sm gap-2", recordingItemId === item.id ? "bg-red-500 text-white border-red-500 animate-pulse hover:bg-red-500 hover:text-white" : "text-[#6B6659] border-[#E4DFD1]")}>{recordingItemId === item.id ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />} {recordingItemId === item.id ? "Parar" : "Ditar por voz"}</Button></div></div>)}
                      </div>
                      )
                    ))}
                  </div>
                  </AccordionContent>
                </AccordionItem>
                );
              })}
              </Accordion>
            </div>

            <div className="h-px bg-[#F1EEE4]" />

            <div className="space-y-6">
              <Accordion type="single" collapsible value={nnConformidadeAberto} onValueChange={setNnConformidadeAberto}>
                <AccordionItem value="nova-nao-conformidade" className="border border-[#E4DFD1] rounded-xl bg-white px-4 transition-all duration-200 hover:border-[#0E4A44]/30 data-[state=open]:border-[#0E4A44]/40 data-[state=open]:bg-[#FCFBF7] data-[state=open]:shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)]">
                  <AccordionTrigger className="py-3 hover:no-underline [&>svg]:text-primary">
                    <TituloEtapa
                      icone={IconeMais}
                      titulo="Item fora do roteiro"
                      descricao="Registre algo que o roteiro oficial não prevê"
                      distintivo={customItems.length > 0 ? `${customItems.length}` : undefined}
                      preenchida={customItems.length > 0}
                    />
                  </AccordionTrigger>
                  <AccordionContent className="pt-3 space-y-4">
                  <p className="text-xs text-[#6B6659]">Para fatos constatados que não estão previstos em nenhum item do roteiro oficial — entra no relatório junto com os demais, ao final do grupo de criticidade escolhido.</p>
                  <div className="p-6 bg-[#FAF8F3] rounded-lg border border-[#E4DFD1] space-y-4">
                    <Textarea
                      value={newCustomText}
                      onChange={e => setNewCustomText(e.target.value)}
                      placeholder="Descreva o fato constatado..."
                      className="min-h-[80px] rounded-lg bg-white border-[#E4DFD1] text-sm font-medium"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <RadioGroup value={newCustomCrit} onValueChange={(v: any) => setNewCustomCrit(v)} className="flex items-center gap-2 bg-white p-1 rounded-lg border border-[#E4DFD1]">
                        {(['I', 'N', 'R'] as Criticality[]).map(c => (
                          <label key={c} className={cn("flex items-center justify-center h-10 px-4 rounded-xl text-sm font-semibold cursor-pointer transition-all", newCustomCrit === c ? "bg-primary text-white" : "text-[#6B6659] hover:bg-[#F1EEE4]")}>
                            <RadioGroupItem value={c} className="sr-only" /> {c === 'I' ? 'IMPRESCINDÍVEL' : c === 'N' ? 'NECESSÁRIO' : 'RECOMENDÁVEL'}
                          </label>
                        ))}
                      </RadioGroup>
                      <Button type="button" onClick={handleSaveCustomItem} disabled={!newCustomText.trim()} className="h-10 px-6 rounded-xl bg-primary text-white font-semibold text-sm gap-2">
                        {editingCustomItemId ? <><Pencil className="h-4 w-4" /> Salvar Alteração</> : <><Plus className="h-4 w-4" /> Adicionar</>}
                      </Button>
                      {editingCustomItemId && (
                        <Button type="button" onClick={handleCancelEditCustomItem} variant="ghost" className="h-10 px-4 rounded-xl text-[#A39D8C] font-semibold text-sm">
                          Cancelar
                        </Button>
                      )}
                    </div>
                  </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {customItems.length > 0 && (
                <div className="space-y-4">
                  {customItems.map((item) => (
                    <div key={item.id} className={cn("px-4 py-5 sm:p-6 bg-[#FAF8F3] rounded-lg border border-l-[3px] space-y-5", criticidadeDoItem(item.crit).barra, editingCustomItemId === item.id ? "border-primary/40 ring-2 ring-primary/20" : "border-[#E4DFD1]")}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <p className="text-[11px] font-semibold tracking-wide text-[#A39D8C]">{criticidadeDoItem(item.crit).rotulo}</p>
                          <p className="text-[15px] font-bold text-[#262420] leading-relaxed">{item.text}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button type="button" onClick={() => handleEditCustomItem(item)} variant="ghost" size="icon" className="h-8 w-8 rounded-full text-[#A39D8C] hover:bg-[#F1EEE4]"><Pencil className="h-4 w-4" /></Button>
                          <Button type="button" onClick={() => handleRemoveCustomItem(item.id)} variant="ghost" size="icon" className="h-8 w-8 rounded-full text-rose-500 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E4DFD1]">
                        <button type="button" onClick={() => setShowObsInput(prev => ({ ...prev, [item.id]: !prev[item.id] }))} className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-semibold transition-all", (observations[item.id] || showObsInput[item.id]) ? "bg-primary/10 text-primary" : "text-[#6B6659] hover:bg-[#F1EEE4]")}><MessageSquare className="h-3.5 w-3.5" /> {showObsInput[item.id] ? "Fechar Nota" : observations[item.id] ? "Ver Nota" : "Observação"}</button>
                        {/* DOIS CAMINHOS PARA A MESMA FOTO

                            "Foto" abre a câmera direto (capture): é o caminho de
                            campo, um toque, e continua sendo o principal. A imagem
                            nasce e morre dentro do app — não fica na galeria.

                            "Galeria" abre o seletor do sistema, para anexar uma foto
                            tirada pelo app de câmera. Aí o original fica no aparelho
                            em resolução cheia e o sistema guarda só a cópia
                            compactada — importante porque a foto é prova, e a cópia
                            que vai no relatório é reduzida.

                            Ter só o primeiro apagava o original; ter só o segundo
                            custava um toque a mais em toda foto de campo. */}
                        <label className={cn("flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer", (itemPhotos[item.id]?.length ?? 0) > 0 ? "bg-primary/10 text-primary" : "text-[#6B6659] hover:bg-[#F1EEE4]")}>
                          {uploadingItem === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                          {(itemPhotos[item.id]?.length ?? 0) > 0 ? `Fotos (${itemPhotos[item.id].length})` : "Foto"}
                          <input type="file" accept="image/*" capture="environment" className="hidden" disabled={uploadingItem === item.id} onChange={(e) => handlePhotoUpload(item.id, e)} />
                        </label>
                        <label className={cn("flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer text-[#6B6659] hover:bg-[#F1EEE4]")} title="Anexar foto tirada pelo app de câmera — o original fica no aparelho">
                          <ImageIcon className="h-3.5 w-3.5" />
                          Galeria
                          <input type="file" accept="image/*" className="hidden" disabled={uploadingItem === item.id} onChange={(e) => handlePhotoUpload(item.id, e)} />
                        </label>
                      </div>
                      {(itemPhotos[item.id]?.length ?? 0) > 0 && (
                        <div className="grid grid-cols-2 gap-3">
                          {itemPhotos[item.id].map((photo, pIdx) => {
                            const size = photo.size || 'M';
                            return (
                            <div key={pIdx} className={cn("relative group/photo rounded-xl border border-[#E4DFD1] bg-white", size === 'G' && "col-span-2")}>
                              <img src={photo.url} alt={`Evidência ${pIdx + 1}`} className={cn("block mx-auto w-full h-auto rounded-xl", PHOTO_SIZE_MAX_WIDTH[size])} />
                              <button type="button" onClick={() => handleRemovePhoto(item.id, pIdx)} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-100 md:opacity-0 md:group-hover/photo:opacity-100 transition-opacity"><X className="h-3.5 w-3.5" /></button>
                              <div className="absolute bottom-1 left-1 flex gap-0.5 opacity-100 md:opacity-0 md:group-hover/photo:opacity-100 transition-opacity">
                                {(['P', 'M', 'G'] as PhotoSize[]).map(s => (
                                  <button key={s} type="button" onClick={() => handleSetPhotoSize(item.id, pIdx, s)} className={cn("h-8 w-8 rounded-md text-xs font-semibold flex items-center justify-center transition-colors", size === s ? "bg-primary text-white" : "bg-black/60 text-white/80 hover:bg-black/80")}>{s}</button>
                                ))}
                              </div>
                            </div>
                            );
                          })}
                        </div>
                      )}
                      {showObsInput[item.id] && (<div className="space-y-3 animate-in fade-in slide-in-from-top-2"><Label className="text-xs font-semibold text-primary">Observação do fiscal</Label><Textarea value={observations[item.id] || ""} onChange={e => setObservations(prev => ({ ...prev, [item.id]: e.target.value }))} onBlur={() => handleSaveDraft(false)} placeholder="Descreva a situação..." spellCheck autoCorrect="on" autoCapitalize="sentences" className="min-h-[100px] rounded-lg bg-white border-[#E4DFD1] text-sm font-medium" /><div className="flex flex-wrap items-center gap-2"><Button type="button" onClick={() => toggleRecordingObservacao(item.id)} variant="outline" size="sm" className={cn("h-9 w-full sm:w-auto px-4 rounded-xl font-semibold text-sm gap-2", recordingItemId === item.id ? "bg-red-500 text-white border-red-500 animate-pulse hover:bg-red-500 hover:text-white" : "text-[#6B6659] border-[#E4DFD1]")}>{recordingItemId === item.id ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />} {recordingItemId === item.id ? "Parar" : "Ditar por voz"}</Button></div></div>)}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!isRoi && (
            <>
            <div className="h-px bg-[#F1EEE4]" />

            <Accordion type="single" collapsible>
              <AccordionItem value="conclusao" className="border border-[#E4DFD1] rounded-xl bg-white px-4 transition-all duration-200 hover:border-[#0E4A44]/30 data-[state=open]:border-[#0E4A44]/40 data-[state=open]:bg-[#FCFBF7] data-[state=open]:shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)]">
                <AccordionTrigger className="py-3 hover:no-underline [&>svg]:text-primary">
                  <TituloEtapa
                    icone={IconeLegal}
                    titulo="Conclusão"
                    descricao="Texto que encerra o relatório"
                    preenchida={!!conclusaoHtml}
                  />
                </AccordionTrigger>
                <AccordionContent className="pt-3 space-y-3">
                {/* DESFECHO — a vistoria termina de três maneiras, e cada uma
                    pede uma conclusão diferente. Antes havia só o texto de
                    prazo, então o relatório de um estabelecimento regular
                    afirmava irregularidades que não existiam. */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-[#6B6659]">Como termina esta inspeção?</Label>
                  <div className="grid gap-2">
                    {([
                      { valor: 'conforme' as const, titulo: 'Está tudo certo', desc: 'Sem não conformidades. Apto ao documento sanitário.', cor: '#1F7A5C' },
                      { valor: 'prazo' as const, titulo: 'Corrigir dentro do prazo', desc: 'Há itens a regularizar, sem risco iminente.', cor: '#9C7A3C' },
                      { valor: 'interdicao' as const, titulo: 'Risco iminente — interdição', desc: 'Termo de Interdição com Auto de Infração.', cor: '#A15437' },
                    ]).map((opcao) => {
                      const marcada = (idData.desfecho || 'prazo') === opcao.valor;
                      return (
                        <button
                          key={opcao.valor}
                          type="button"
                          onClick={() => escolherDesfecho(opcao.valor)}
                          style={{ ['--tom' as any]: `${opcao.cor}14`, ['--tom-borda' as any]: `${opcao.cor}66`, ['--tom-texto' as any]: darkenHex(opcao.cor, 30) }}
                          className={cn(
                            "w-full text-left rounded-xl border px-3.5 py-3 transition-colors",
                            marcada
                              ? "border-[var(--tom-borda)] bg-[var(--tom)]"
                              : "border-[#E4DFD1] bg-white hover:bg-[#FAF8F3]"
                          )}
                        >
                          <p className={cn("text-[13px] font-bold leading-tight", marcada ? "text-[var(--tom-texto)]" : "text-[#3F3B33]")}>{opcao.titulo}</p>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#6B6659]">{opcao.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                  {/* A contagem não escolhe sozinha: quem decide se há risco
                      iminente é o fiscal. Ela só avisa quando a escolha atual
                      contradiz o que foi preenchido. */}
                  {(() => {
                    const desfecho = idData.desfecho || 'prazo';
                    const totalNc = nonConformitiesBySection.reduce((soma, g) => soma + g.itens.length, 0);
                    if (desfecho === 'conforme' && totalNc > 0) {
                      return (
                        <p className="rounded-lg bg-[#FBF7EE] px-3 py-2 text-[11px] leading-snug text-[#7A5D2A]">
                          Atenção: o relatório listará <strong>{totalNc}</strong> {totalNc === 1 ? 'não conformidade' : 'não conformidades'}, mas a conclusão diz que está tudo certo.
                        </p>
                      );
                    }
                    if (desfecho !== 'conforme' && totalNc === 0) {
                      return (
                        <p className="rounded-lg bg-[#FBF7EE] px-3 py-2 text-[11px] leading-snug text-[#7A5D2A]">
                          Atenção: nenhuma não conformidade foi assinalada, mas a conclusão cobra regularização.
                        </p>
                      );
                    }
                    return null;
                  })()}
                </div>
                <p className="text-[11px] font-medium text-[#6B6659]">Texto que fecha o relatório — editável. Escolher um desfecho acima reescreve este texto.</p>
                <div className="p-2 bg-[#FAF8F3] rounded-lg border border-[#E4DFD1] font-serif">
                  <RichTextEditor value={conclusaoExibida} onChange={handleConclusaoChange} fontSize="10.5pt" minHeight="140px" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* "Meu padrão" guarda UM texto de conclusão só, e ele serve
                      ao desfecho de prazo. Salvar com interdição ou conforme na
                      tela gravava aquele texto ali, e desde então todo relatório
                      de prazo abria falando em interdição. O botão some fora do
                      desfecho a que o padrão pertence. */}
                  {(idData.desfecho || 'prazo') === 'prazo' && (
                  <button
                    type="button"
                    onClick={() => salvarComoMeuPadrao('conclusaoHtml', conclusaoHtml)}
                    disabled={salvandoPadrao === 'conclusaoHtml'}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-primary hover:bg-[#E4EEEC] transition-colors disabled:opacity-50"
                  >
                    {salvandoPadrao === 'conclusaoHtml' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                    Salvar como meu padrão
                  </button>
                  )}
                  <button
                    type="button"
                    onClick={restaurarPadraoConclusao}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#6B6659] hover:bg-[#F1EEE4] transition-colors"
                  >
                    <Eraser className="h-3 w-3" />
                    Restaurar padrão
                  </button>
                </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            </>
            )}

            <div className="h-px bg-[#F1EEE4]" />

            <div className="space-y-10 pt-4">
                {/* ASSINATURAS — reescrito pra quem nunca usou o sistema.
                    Era um bloco escuro com a explicação em branco a 40% de
                    opacidade (ilegível no sol, que é onde a vistoria acontece)
                    e rótulos em jargão ("Ciência do Inspecionado"). Agora é
                    claro como o resto do app, com o passo dizendo o que fazer
                    e cada pessoa mostrando se já assinou ou não, em texto. */}
                <div className="bg-white border border-[#E4DFD1] rounded-xl shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#F1EEE4] bg-[#FAF8F3]">
                      <div className="flex items-center gap-3 min-w-0">
                        <IconeAssinatura aria-hidden strokeWidth={1.5} className="h-8 w-8 shrink-0 text-petroleo" />
                        <div className="min-w-0">
                          <h3 className="font-serif font-bold text-[17px] text-[#262420] leading-tight">Assinaturas</h3>
                          <p className="text-xs text-[#6B6659]">Última etapa antes de gerar o relatório</p>
                        </div>
                      </div>
                      {/* Antes mostrava a contagem de ITENS respondidos, aqui no
                          card de assinaturas — "0 itens" ao lado de "Assinaturas"
                          não queria dizer nada. Agora mostra o que a etapa
                          realmente controla. */}
                      {(() => {
                        const previstas = fiscais.length + 1;
                        const feitas = fiscais.filter(f => f.signature).length + (idData.signatureResponsavel ? 1 : 0);
                        const completo = feitas === previstas && fiscais.length > 0;
                        return (
                          <Badge className={cn(
                            "border-none text-[11px] font-bold px-3 h-7 shrink-0 tabular-nums",
                            completo ? "bg-[#E4EEEC] text-[#0E4A44]" : "bg-[#F1EEE4] text-[#6B6659]"
                          )}>
                            {feitas} de {previstas} assinadas
                          </Badge>
                        );
                      })()}
                    </div>

                    <div className="p-5 sm:p-6 space-y-6">
                      <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <span className="h-6 w-6 rounded-full bg-[#0E4A44] text-white text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                            <div className="min-w-0">
                              <p className="text-[15px] font-bold text-[#262420] leading-tight">Quem fez a vistoria</p>
                              <p className="text-[13px] text-[#6B6659] leading-snug mt-0.5">Adicione os fiscais presentes. Depois toque no nome de cada um para assinar.</p>
                            </div>
                          </div>

                          {fiscais.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-9">
                                {fiscais.map((f, i) => {
                                  // Só a pessoa logada com este nome assina esta
                                  // linha — nunca um colega, mesmo com acesso ao
                                  // roteiro (ver ehMinhaAssinatura em lib/utils.ts).
                                  const ehMinhaLinha = ehMinhaAssinatura((f as any).nome, profile?.displayName);
                                  const aplicarAssinaturaSalva = () => {
                                    const updated = [...fiscais];
                                    updated[i] = { ...updated[i], signature: profile!.assinaturaSalva! };
                                    setFiscais(updated);
                                    agendarSalvamento();
                                  };
                                  return (
                                  <Button
                                    key={i}
                                    onClick={() => {
                                      if (!ehMinhaLinha) return;
                                      if (!f.signature && profile?.assinaturaSalva) aplicarAssinaturaSalva();
                                      else setSigningFiscalIndex(i);
                                    }}
                                    disabled={!ehMinhaLinha}
                                    variant="outline"
                                    className={cn(
                                      "h-auto min-h-[56px] py-2.5 rounded-xl justify-between px-4 gap-3 text-left normal-case",
                                      f.signature
                                        ? "border-[#1F7A5C]/30 bg-[#E4EEEC]/70 hover:bg-[#E4EEEC]"
                                        : "border-[#E4DFD1] bg-white hover:bg-[#FAF8F3]",
                                      !ehMinhaLinha && "opacity-50"
                                    )}
                                  >
                                    <span className="min-w-0 flex flex-col items-start">
                                      <span className="text-[14px] font-bold text-[#262420] truncate max-w-full">{(f as any).nome}</span>
                                      <span className={cn("text-[12px] font-medium", f.signature ? "text-[#0E4A44]" : "text-[#9C7A3C]")}>
                                        {f.signature ? "Assinado" : ehMinhaLinha ? "Toque para assinar" : "Aguardando esta pessoa, logada"}
                                      </span>
                                    </span>
                                    {f.signature
                                      ? <CheckCircle2 className="h-5 w-5 text-[#1F7A5C] shrink-0" />
                                      : <PenTool className="h-5 w-5 text-[#9C7A3C] shrink-0" />}
                                  </Button>
                                  );
                                })}
                            </div>
                          )}
                          <div className="pl-9">
                            <SelecionarAutoridadeParaFormulario onSelect={(f) => { setFiscais(prev => [...prev, f]); agendarSalvamento(); }} />
                          </div>
                      </div>

                      <div className="h-px bg-[#F1EEE4]" />

                      <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <span className="h-6 w-6 rounded-full bg-[#0E4A44] text-white text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                            <div className="min-w-0">
                              <p className="text-[15px] font-bold text-[#262420] leading-tight">Quem recebeu o relatório</p>
                              <p className="text-[13px] text-[#6B6659] leading-snug mt-0.5">O responsável pelo estabelecimento assina confirmando que recebeu o documento.</p>
                            </div>
                          </div>
                          <div className="pl-9">
                            <Button
                              onClick={() => setSigningResponsavel(true)}
                              variant="outline"
                              className={cn(
                                "w-full sm:max-w-sm h-auto min-h-[56px] py-2.5 rounded-xl justify-between px-4 gap-3 text-left normal-case",
                                idData.signatureResponsavel
                                  ? "border-[#1F7A5C]/30 bg-[#E4EEEC]/70 hover:bg-[#E4EEEC]"
                                  : "border-[#E4DFD1] bg-white hover:bg-[#FAF8F3]"
                              )}
                            >
                              <span className="min-w-0 flex flex-col items-start">
                                <span className="text-[14px] font-bold text-[#262420] truncate max-w-full">
                                  {idData.responsavel || "Responsável do estabelecimento"}
                                </span>
                                <span className={cn("text-[12px] font-medium", idData.signatureResponsavel ? "text-[#0E4A44]" : "text-[#9C7A3C]")}>
                                  {idData.signatureResponsavel ? "Assinado" : "Toque para assinar"}
                                </span>
                              </span>
                              {idData.signatureResponsavel
                                ? <CheckCircle2 className="h-5 w-5 text-[#1F7A5C] shrink-0" />
                                : <PenTool className="h-5 w-5 text-[#9C7A3C] shrink-0" />}
                            </Button>
                          </div>
                      </div>
                    </div>
                </div>
            </div>
          </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-[100] no-print px-4 pb-8 pt-4 bg-white/90 backdrop-blur-xl border-t border-[#E4DFD1] shadow-[0_-25px_50px_rgba(0,0,0,0.15)]">
          {/* Barra sempre em UMA linha. Empilhada no celular, eram dois botões
              de 64px + espaçamento = ~160px fixos, quase um quarto da tela de
              um aparelho pequeno, justamente onde a vistoria é preenchida.
              "Salvar" encolhe pra ícone + rótulo curto, já que o rascunho
              também é salvo sozinho a cada 8 segundos. */}
          {/* Mesmas ações, mesma ordem e mesmos nomes da barra da autuação:
              Visualizar, Apagar, Salvar, Finalizar. As duas telas fazem a
              mesma coisa e trocavam de vocabulário ("Excluir" aqui, "Apagar"
              lá) e de posição, obrigando a reaprender a barra ao mudar de tela.

              O destaque fica no "Finalizar", como na autuação — "Visualizar"
              volta a ser secundário, já que agora não é mais o único caminho
              para encerrar a vistoria. */}
          <div className="max-w-4xl mx-auto grid grid-cols-4 items-stretch gap-2 sm:gap-3">
              <Button
                type="button"
                onClick={async () => { await handleSaveDraft(false); setView('report'); window.scrollTo(0,0); }}
                disabled={Object.keys(answers).length === 0}
                variant="outline"
                className="h-16 flex-col gap-1 rounded-xl border-[#E4DFD1] text-[#6B6659] font-semibold text-sm sm:text-[11px] shadow-md"
              >
                <FileText className="h-5 w-5" />
                Visualizar
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-16 w-full flex-col gap-1 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-semibold text-sm sm:text-[11px] shadow-md"
                  >
                    {isDeletingDraft ? <Loader2 className="animate-spin h-5 w-5" /> : <Trash2 className="h-5 w-5" />}
                    Apagar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-semibold text-xl">Excluir esta vistoria?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Apaga permanentemente as respostas, fotos e observações desta inspeção. Não é possível desfazer.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-xl font-semibold text-xs">Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteDraft} className="rounded-xl font-semibold text-xs bg-rose-600 hover:bg-rose-700">Excluir</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Button
                type="button"
                onClick={() => handleSaveDraft()}
                disabled={isSavingDraft}
                variant="outline"
                className="h-16 flex-col gap-1 rounded-xl border-[#E4DFD1] text-[#6B6659] font-semibold text-sm sm:text-[11px] shadow-md"
              >
                {isSavingDraft ? <Loader2 className="animate-spin h-5 w-5" /> : <Save className="h-5 w-5" />}
                Salvar
              </Button>

              {/* Encerra a vistoria sem passar pelo relatorio a mao. A folha
                  precisa existir no DOM para virar PDF, entao a confirmacao
                  troca a tela e o efeito finaliza quando ela monta — o fiscal
                  ve o documento que acabou de fechar, com o "Exportar" a mao. */}
              <AlertDialog open={confirmarFinalizarAberto} onOpenChange={setConfirmarFinalizarAberto}>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    disabled={Object.keys(answers).length === 0 || isFinalizing || isGeneratingPdf}
                    className="h-16 w-full flex-col gap-1 rounded-xl bg-primary text-white font-semibold text-sm sm:text-[11px] shadow-flutuante transition-all hover:bg-primary/90"
                  >
                    {isFinalizing || isGeneratingPdf ? <Loader2 className="animate-spin h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                    Finalizar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-semibold text-xl">Finalizar este relatório?</AlertDialogTitle>
                    <AlertDialogDescription>O relatório é aberto, o PDF é baixado no aparelho e a vistoria é encerrada no sistema — só finalizar de fato conta como concluída. Depois ainda dá pra reabrir e exportar de novo pela lista de inspeções deste roteiro, mas não pra continuar editando.</AlertDialogDescription>
                      {avisoDeAssinatura && (
                        <div className="mt-3 flex gap-2.5 rounded-xl border-2 border-amber-300 bg-amber-50 px-3.5 py-3">
                          <PenTool className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                          <p className="text-[13px] leading-snug text-amber-900">{avisoDeAssinatura}</p>
                        </div>
                      )}
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-xl font-semibold text-xs">Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={async () => { await handleSaveDraft(false); setView('report'); window.scrollTo(0, 0); setFinalizarAoAbrirRelatorio(true); }}
                      className="rounded-xl font-semibold text-xs bg-primary hover:bg-primary/90"
                    >
                      Finalizar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
          </div>
      </div>

      <SignaturePad
        isOpen={signingFiscalIndex !== null}
        onOpenChange={(open) => !open && setSigningFiscalIndex(null)}
        onSave={async (sig) => {
          if (signingFiscalIndex === null) return;
          // Compartilhado em modo "somente assinar": grava por uma transação
          // isolada (só o campo da assinatura, lendo o servidor fresco na
          // hora) em vez de handleSaveDraft, que regravaria a vistoria
          // inteira a partir do estado local — que aqui nem tem o resto do
          // conteúdo carregado de verdade, pois a tela está travada pra
          // leitura (ver assinarAutoridadeInspecaoCompartilhada).
          if (souAssinanteApenasInspecao && currentInspecaoId) {
            const nomeFiscal = fiscais[signingFiscalIndex]?.nome;
            try {
              await assinarAutoridadeInspecaoCompartilhada(currentInspecaoId, nomeFiscal, sig);
              const updated = [...fiscais];
              updated[signingFiscalIndex] = { ...updated[signingFiscalIndex], signature: sig };
              setFiscais(updated);
              toast({ title: "Assinatura registrada" });
            } catch (e: any) {
              toast({ variant: "destructive", title: "Erro ao assinar", description: e?.message });
            }
            setSigningFiscalIndex(null);
            return;
          }
          const updated = [...fiscais];
          updated[signingFiscalIndex] = { ...updated[signingFiscalIndex], signature: sig };
          setFiscais(updated);
          agendarSalvamento();
        }}
        title="Assinatura Fiscal"
      />
      <SignaturePad isOpen={signingResponsavel} onOpenChange={setSigningResponsavel} onSave={(sig) => { setIdData({...idData, signatureResponsavel: sig}); agendarSalvamento(); }} title="Ciência Inspecionado" />

      {alteracaoDoColega && (
        // bottom-36 (144px) — acima da barra de ações fixa no rodapé
        // (Visualizar/Apagar/Salvar/Finalizar, ~113px de altura): antes esta
        // caixa ficava em bottom-4, bem na mesma faixa da barra, cobrindo os
        // botões e impedindo o fiscal de continuar (inclusive assinar, que
        // depende de abrir o relatório/finalizar por ali).
        <div className="fixed bottom-36 left-1/2 -translate-x-1/2 z-[150] no-print w-[calc(100%-2rem)] max-w-xl">
          <div className="rounded-xl border-2 border-amber-300 bg-amber-50 px-5 py-4 shadow-[0_10px_30px_-10px_rgba(38,36,32,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-serif text-base text-amber-900">{alteracaoDoColega.nome} alterou este roteiro {alteracaoDoColega.quando}</p>
              <p className="text-xs text-amber-800 mt-1">
                O salvamento automático está parado para não apagar o que ele escreveu. Recarregue para ver a versão dele — o que você preencheu e ainda não salvou será perdido — ou mantenha a sua e salve por cima.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => { bloqueiaAutosaveRef.current = false; setAlteracaoDoColega(null); }}
                className="rounded-xl font-semibold text-sm h-11 px-4 border-amber-300 text-amber-900 hover:bg-amber-100"
              >
                Manter a minha
              </Button>
              <Button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-xl font-semibold text-sm h-11 px-4 bg-amber-600 hover:bg-amber-700 text-white"
              >
                Recarregar
              </Button>
            </div>
          </div>
        </div>
      )}

      <AlertDialog open={showExitDialog} onOpenChange={(open) => { if (!isExitSaving && !isExitDeleting) setShowExitDialog(open); }}>
        <AlertDialogContent className="rounded-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-xl text-[#262420]">Sair sem finalizar?</AlertDialogTitle>
            <AlertDialogDescription>Esta vistoria ainda não foi finalizada. Salve como rascunho para continuar depois, ou exclua permanentemente se não quer mantê-la.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <Button type="button" onClick={handleExitSaveAndLeave} disabled={isExitSaving || isExitDeleting} className="w-full h-11 rounded-xl font-semibold text-sm gap-2 bg-primary hover:bg-primary/90 text-white">
              {isExitSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Salvar Rascunho e Sair
            </Button>
            <Button type="button" onClick={handleExitDeleteAndLeave} disabled={isExitSaving || isExitDeleting} variant="outline" className="w-full h-11 rounded-xl font-semibold text-sm gap-2 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700">
              {isExitDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Excluir e Sair
            </Button>
            <AlertDialogCancel disabled={isExitSaving || isExitDeleting} className="w-full mt-0 rounded-xl font-semibold text-xs text-[#6B6659] border-none shadow-none hover:bg-[#F1EEE4]">Continuar Editando</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {temAutoinspecao && (
        <AutoinspecaoDialog
          aberto={autoinspecaoAberta}
          onOpenChange={setAutoinspecaoAberta}
          inspecaoId={currentInspecaoId}
          roteiroId={id}
          link={autoinsp.link}
          setLink={autoinsp.setLink}
          atualizar={autoinsp.atualizar}
          carregando={autoinsp.carregando}
          onAplicarTodas={aplicarTodasDeclaracoes}
        />
      )}
      <CompartilharEdicaoDialog
        open={compartilharAberto}
        onOpenChange={setCompartilharAberto}
        compartilhadoCom={inspecaoAtual?.compartilhadoComNomes || []}
        modo={inspecaoAtual?.modoCompartilhamento || 'editar'}
        onConfirmar={async (colegas, modo) => {
          if (!currentInspecaoId) return;
          const { synced } = await compartilharInspecao(currentInspecaoId, colegas, modo);
          toast(
            !synced
              ? { title: "Compartilhamento salvo localmente", description: "Vai valer pra quem foi marcado assim que a conexão voltar." }
              : colegas.length === 0
              ? { title: "Compartilhamento removido" }
              : modo === 'assinar'
                ? { title: "Compartilhado só para assinatura", description: "Travado para leitura — só a assinatura da pessoa marcada fica liberada." }
                : { title: "Vistoria compartilhada" }
          );
        }}
      />
    </div>
  )
}
