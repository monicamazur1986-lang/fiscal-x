"use client"

import { use, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  Loader2, Send, Paperclip,
  ChevronDown, Download, X, FileDown, Landmark, Pencil, Trash2,
  MoreHorizontal, MoreVertical, Eye, Undo2, ExternalLink,
  ArrowUp, ArrowDown, History, FilePen, Archive,
} from "lucide-react"
import { FolderOpen as FolderOpenTraco } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { DocfacilTopbar } from "@/components/docfacil/docfacil-topbar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel,
} from "@/components/ui/alert-dialog"
import { PasDica } from "@/components/pas/pas-dica"
import { PasAbas, abaInicialDaFase, type AbaPas } from "@/components/pas/pas-abas"
import { PasTimbreOficial } from "@/components/pas/pas-timbre-oficial"
import { PasPecaReviewDialog, type PasPecaRevisao } from "@/components/pas/pas-peca-review-dialog"
import { PasPecaVisualizarDialog } from "@/components/pas/pas-peca-visualizar-dialog"
import { PasCorrigirPecaDialog, type CorrecaoPeca } from "@/components/pas/pas-corrigir-peca-dialog"
import { PasDadosDialog, type DadosPas } from "@/components/pas/pas-dados-dialog"
import { PasJuntadaDialog, type DadosJuntada } from "@/components/pas/pas-juntada-dialog"
import { PasRelatorioDialog } from "@/components/pas/pas-relatorio-dialog"
import { PasVersoesDialog } from "@/components/pas/pas-versoes-dialog"
import { AcoesDoChefe, PasAnexarAssinadoDialog, PasPrepararDialog, type AtoAssinado, type Chefe } from "@/components/pas/pas-ato-chefe"
import { BarraEtapas, EtapaPas, type ResumoEtapa } from "@/components/pas/pas-etapa"
import { AVISO_ASSINATURA, FechoPas, type IdentificacaoFolha } from "@/components/pas/folha-pas"
import { PasEncaminharDialog } from "@/components/pas/pas-encaminhar-dialog"
import municipiosPR from "@/lib/municipios-pr.json"
import { usePas, usePasPecas } from "@/hooks/use-pas"
import { useInspecoes } from "@/hooks/use-inspecoes"
import { useIntimacoes } from "@/hooks/use-intimacoes"
import { useAuth } from "@/hooks/use-auth"
import { useAppConfig } from "@/hooks/use-app-config"
import { useToast } from "@/hooks/use-toast"
import { addPrazo, calculateDeadline } from "@/lib/prazo"
import { baseLegalDoMunicipio } from "@/lib/base-legal-municipal"
import { prazoTextoDoTipo } from "@/lib/schema"
import { criarLembretePrazo, cancelarLembretePrazo } from "@/lib/prazo-lembrete"
import { storage } from "@/lib/firebase"
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage"
import { blobToDataUrl, compressImage } from "@/lib/compress-image"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { renderPasIntoPdf } from "@/lib/generate-pas-pdf"
import { gerarPdfBlobDeIntimacao } from "@/lib/generate-intimacao-pdf"
import type { PasPeca, PasFase, PasPecaTipo } from "@/lib/types"
import {
  textoDocumentoOrigem,
  textoDespachoInicial,
  textoDespachoInstrucao,
  textoTermoJuntadaInstrucao,
  textoAnexosDoRelatorio,
  textoTermoJuntadaDefesa,
  textoTermoInformacaoSemDefesa,
  textoDespachoEncerramentoInstrucao,
  textoAdmissibilidadeJulgamento,
  textoJulgamento,
  textoTermoJuntadaDocumento,
  textoDespachoEncaminhamentoTip,
  textoTermoRetificacao,
  textoDespachoArquivamento,
  textoArquivamentoPorDecisao,
  textoJuntadaAtoAssinado,
  textoMemorandoCobranca,
  fundamentacaoInicial,
  CARGO_CHEFE,
  DECISOES_PRONTAS,
  PAS_PECA_TITULOS,
  PAS_FASE_LABEL,
  PAS_FASE_ORDEM,
  PAS_FASE_APOS_PECA,
} from "@/lib/pas-textos-padrao"
import { escaparHtml, quadro, type ItemQuadro } from "@/lib/pas-quadros"
import { baseLegalComDispositivos } from "@/lib/transcricao-dispositivos"
import { PARTES_RELATORIO, buscarNaoConformidades, comporRelatorio, lerRelatorio, relatorioInicial, relatorioVazio, temConteudo, textoDeHtml, type TextoRelatorio } from "@/lib/pas-relatorio"
import { diasDesde, haDias } from "@/lib/pas-situacao"
import { cn, normalizeId } from "@/lib/utils"

/** Atos decisórios: só o gestor (ou quem lavrou) corrige — igual à regra de
 *  pas/{id}/pecas em firestore.rules. */
const PECAS_DO_GESTOR: PasPecaTipo[] = ['despacho_instrucao', 'julgamento_primeira_instancia', 'despacho_encaminhamento_tip', 'despacho_arquivamento'];

/** Atos do chefe. Quem não é chefe prepara o documento e junta o papel
 *  assinado; só quem tem o papel de chefe no sistema assina na tela. */
type AtoDoChefe = 'despacho_instrucao' | 'julgamento_primeira_instancia' | 'despacho_encaminhamento_tip' | 'termo_imposicao_penalidade' | 'despacho_arquivamento';

/** Peça só para imprimir, ainda fora dos autos: sem número e sem data. */
type PecaParaPdf = PasPeca & { paraAssinar?: boolean };

/** Compara por DIA: defesa recebida no último dia do prazo é tempestiva, a
 *  qualquer hora. */
function tempestividadeDe(recebida: Date, prazo: Date | null): 'tempestiva' | 'intempestiva' {
  return prazo && format(recebida, "yyyy-MM-dd") <= format(prazo, "yyyy-MM-dd") ? 'tempestiva' : 'intempestiva';
}

/** Sobe o anexo externo escolhido na revisão (ver PasPecaReviewDialog),
 * quando houver — usado por todas as peças pra destravar uma etapa que não
 * foi feita pelo sistema (documento já pronto, escaneado). */
/** Falha na geração do PDF costuma vir de biblioteca (html2canvas/pdf.js) com
 *  formato imprevisível — inclusive um `Event` cru, que vira "[object Event]"
 *  se for jogado direto na tela. Aqui sempre sai um texto legível. */
function descreverErro(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === 'string') return e;
  if (e && typeof e === 'object' && 'type' in e) return `Falha ao carregar um recurso (${(e as Event).type}).`;
  return 'Tente novamente.';
}

async function uploadAnexoExterno(pas: { id: string; municipioId: string }, file?: File): Promise<string | undefined> {
  if (!file) return undefined;
  return uploadArquivoPas(pas, file);
}

// Acima disso, cair pra base64 dentro do próprio documento do Firestore
// quase certamente estoura o limite de 1 MiB por documento — melhor
// falhar alto e claro do que gravar a peça pela metade. Foi exatamente
// essa combinação (arquivo grande em base64 dentro do campo) que já
// travou a fila de gravações da vistoria antes (ver comentário em
// saveInspecao, use-inspecoes.ts) — ali era foto; aqui é PDF de
// relatório, tipicamente maior ainda, e o efeito é o mesmo: a peça nunca
// termina de gravar, o processo não avança, e não fica claro por quê.
const TETO_BASE64_ANEXO_BYTES = 700 * 1024;

/** Foto tirada direto da câmera do aparelho facilmente passa de vários MB —
 * sem reduzir antes, o upload é lento/instável numa conexão de campo fraca
 * e, quando falha, cai no fallback abaixo, que aí sim recusa arquivo
 * grande. Mesma compressão já usada nas fotos de vistoria
 * (compress-image.ts) — 1280px/q0.7 mantém o suficiente pra ler um rótulo
 * ou enxergar sujidade num equipamento, mas fica ~leve o bastante pra
 * subir rápido e até caber no fallback base64 se precisar. PDF (relatório
 * pronto) e outros formatos passam direto — comprimir é coisa de imagem. */
async function comoAnexoPas(file: File): Promise<File | Blob> {
  const ehImagem = file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name);
  if (!ehImagem) return file;
  try {
    return await compressImage(file);
  } catch (e) {
    console.warn('Falha ao comprimir imagem antes do upload — enviando original:', e);
    return file;
  }
}

/** Nome de arquivo digital raramente é um bom nome pro documento nos autos —
 * vem com sufixo de data/hora do celular/scanner (ex.: "..._260921_153309.pdf")
 * e sublinhados em vez de espaço. É só um PONTO DE PARTIDA editável: quem
 * anexa uma prova sempre confirma/digita o nome de verdade antes dele entrar
 * no texto do relatório (ver handleSalvarRelatorio) — o arquivo em si
 * continua o mesmo, só o nome exibido nos autos deixa de ser esse. */
function sugerirNomeDocumento(nomeArquivo: string): string {
  const semExtensao = nomeArquivo.replace(/\.[^.\s]+$/, '');
  const limpo = semExtensao
    .replace(/[_-]?\d{6}[_-]\d{6}(_compressed)?$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return limpo || nomeArquivo;
}

/** true quando o "texto" da peça é só uma legenda genérica de uma linha sem
 * conteúdo próprio de verdade — o modo "já pronto (anexar PDF)" do
 * Relatório/Julgamento (handleSalvarRelatorio/handleEmitirJulgamento) —,
 * mesmo critério do documento de origem: "ver"/"baixar" deve mostrar o
 * documento anexado em si, não a legenda com timbre/assinatura do PAS por
 * cima dele. NÃO vale para um Termo de Juntada de verdade (tipo
 * 'termo_juntada'): ali o texto é o próprio ato assinado que precede um
 * documento SEPARADO, então importa de verdade.
 *
 * Também vale para o TIP gerado como autuação de verdade (handleAnexarTip):
 * o texto/assinatura já são os da autuação lavrada em Autuações, e o que
 * entra nos autos do PAS é o PDF dela — sem isso, o PAS empilharia uma
 * capa vazia do sistema por cima do documento real. Um TIP antigo (peças
 * criadas antes deste mecanismo, texto redigido direto na peça) não tem
 * anexoUrl e continua exibido como texto normal. */
function ehPecaSoLegendaDeAnexo(peca: { tipo: PasPecaTipo; titulo: string; anexoUrl?: string; soAnexo?: boolean }): boolean {
  if (peca.soAnexo) return true;
  if (peca.tipo === 'termo_imposicao_penalidade' && !!peca.anexoUrl) return true;
  return peca.tipo !== 'termo_juntada' && peca.titulo.startsWith(`${PAS_PECA_TITULOS.termo_juntada} — `);
}

async function uploadArquivoPas(pas: { id: string; municipioId: string }, file: File): Promise<string> {
  const paraEnviar = await comoAnexoPas(file);
  try {
    if (!storage) throw new Error('Storage indisponível.');
    // municipioId no caminho — não no Firestore — porque as regras do
    // Storage não conseguem checar o dono/gestor do processo lendo o
    // documento em pas/{id} (firestore.get() cross-service sempre nega
    // neste projeto, ver storage.rules); o município já vem junto no
    // caminho, sem precisar dessa leitura.
    const path = `pas/${pas.municipioId}/${pas.id}/${Date.now()}_${file.name}`;
    const ref = storageRef(storage, path);
    await uploadBytes(ref, paraEnviar);
    return await getDownloadURL(ref);
  } catch (e) {
    if (paraEnviar.size > TETO_BASE64_ANEXO_BYTES) {
      throw new Error(`Não foi possível enviar "${file.name}" (${Math.round(paraEnviar.size / 1024)} KB) — sem conexão com o Storage neste momento, e o arquivo é grande demais para gravar direto no documento. Tente de novo.`);
    }
    // Arquivo pequeno (ex.: assinatura, ou foto já comprimida) e Storage
    // indisponível — guarda direto no documento (mesmo fallback já usado
    // nas fotos de roteiro).
    return blobToDataUrl(paraEnviar);
  }
}

/** PDF já gerado a partir de uma autuação de verdade (ex.: o TIP lavrado em
 * Autuações, ver handleAnexarTip) — mesmo caminho de uploadArquivoPas, mas a
 * partir de um Blob já pronto, sem passar pela compressão de imagem (que só
 * se aplica a foto). */
async function uploadPdfBlobPas(pas: { id: string; municipioId: string }, nomeArquivo: string, blob: Blob): Promise<string> {
  if (!storage) throw new Error('Storage indisponível.');
  const path = `pas/${pas.municipioId}/${pas.id}/${nomeArquivo}`;
  const ref = storageRef(storage, path);
  await uploadBytes(ref, blob);
  return await getDownloadURL(ref);
}

export default function PasDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const { profile } = useAuth();
  const { processos, loading: loadingPas, atualizarPas, apagarRascunhoPeca, excluirPas, anexarDocumentosOrigemAoPas } = usePas();
  const { pecas, loading: loadingPecas, adicionarPeca, adicionarPecas, excluirPeca, corrigirPeca, moverPeca, buscarVersoes, corrigirTextoNasPecas } = usePasPecas(id);
  const { inspecoes, saveInspecao, deleteInspecao } = useInspecoes();
  const { intimacoes, updateIntimacaoMeta, saveIntimacao, generateNewNumeroProcesso } = useIntimacoes();
  const { config } = useAppConfig({ municipioIdOverride: profile?.municipioId });

  const pas = useMemo(() => processos.find(p => p.id === id), [processos, id]);
  // Aba aberta: segue a fase do processo até a pessoa escolher outra. A
  // escolha vale só para a fase em que foi feita — quando o processo avança
  // (ou volta uma etapa), a tela abre de novo onde está a próxima ação.
  // Etapa aberta à mão na barra; vale até o processo mudar de passo, quando a
  // tela volta a mostrar sozinha a etapa do passo de agora.
  const [etapaEscolhida, setEtapaEscolhida] = useState<{ etapa: number; passo: number } | null>(null);
  const [abaEscolhida, setAbaEscolhida] = useState<{ aba: AbaPas; fase: PasFase } | null>(null);
  const abaAtiva: AbaPas = !pas ? 'andamento' : abaEscolhida?.fase === pas.fase ? abaEscolhida.aba : abaInicialDaFase(pas.fase);
  const isGestor = profile?.role === 'admin' || profile?.role === 'root';
  const isAutuante = pas?.autuanteUid === profile?.uid;
  // Colega com quem o PAS foi compartilhado (ver compartilharComAutoridades
  // em use-intimacoes.ts, e handleCriarPas em pas/page.tsx, que copia
  // compartilhadoCom do Auto de Infração pro PAS que nasce dele) — antes só
  // dava LEITURA, igual num acervo qualquer; ele via o processo mas nenhum
  // botão de ação aparecia, porque essas checagens não incluíam
  // compartilhadoCom. Autuações (intimações) já tratam o colega
  // compartilhado como o próprio autor pode editar/assinar; o PAS passa a
  // seguir a mesma regra.
  const souCompartilhado = !!profile?.uid && !!pas?.compartilhadoCom?.includes(profile.uid);
  const podeAgirNoPas = isGestor || isAutuante || pas?.responsavelAtualUid === profile?.uid || souCompartilhado;

  // A TRILHA ATÉ A VISTORIA
  //
  // O PAS nasce do Auto de Infração; o Auto guarda o id da inspeção que o
  // originou (campo inspecaoId, herdado do Termo de Intimação gerado pelo
  // relatório). É por aqui que o processo alcança os itens não conformes
  // apurados em campo, em vez de depender do fiscal redigitá-los.
  const autoInfracao = useMemo(
    () => intimacoes.find(i => String(i.id) === String(pas?.autoInfracaoId)),
    [intimacoes, pas?.autoInfracaoId]
  );
  // O TIP, quando já gerado como autuação de verdade em Autuações (ver
  // handleEncaminharTip), mas ainda não assinado/anexado aos autos (ver
  // handleAnexarTip) — pas.tipAutuacaoId aponta pra ele enquanto isso.
  const tipAutuacao = useMemo(
    () => intimacoes.find(i => String(i.id) === String(pas?.tipAutuacaoId)),
    [intimacoes, pas?.tipAutuacaoId]
  );
  // Objeto cru (Intimacao) do termo vinculado — usado pra gerar o PDF real
  // dele (ver handleAnexarDocumentosOrigem). `termoVinculado` abaixo é só a
  // versão resumida, pro texto do relatório/capa.
  const termoVinculadoIntimacao = useMemo(() => {
    const idVinculado = autoInfracao?.documentoOrigemId || autoInfracao?.autoInfracaoVinculadaId;
    return idVinculado ? intimacoes.find(i => String(i.id) === String(idVinculado)) : undefined;
  }, [intimacoes, autoInfracao?.documentoOrigemId, autoInfracao?.autoInfracaoVinculadaId]);
  const termoVinculado = useMemo(() => {
    const t = termoVinculadoIntimacao;
    if (!t) return undefined;
    return {
      tipo: t.tipoTermo || 'Termo vinculado',
      numero: t.numeroProcesso,
      teor: (t.teor || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
      itens: (t.itensApreendidos || [])
        .map((b: any) => [b.produto, b.marcaLote, b.quantidade && `${b.quantidade} ${b.unidade || ''}`.trim()].filter(Boolean).join(' — '))
        .filter(Boolean),
    };
  }, [termoVinculadoIntimacao]);

  const inspecaoOrigem = useMemo(() => {
    const idInspecao = autoInfracao?.inspecaoId;
    return idInspecao ? inspecoes.find(i => String(i.id) === String(idInspecao)) : undefined;
  }, [inspecoes, autoInfracao?.inspecaoId]);

  // O número do AUTO, não o do processo: os dois nascem iguais, mas o do
  // processo pode ser corrigido, e as peças citam o auto.
  const numeroAI = autoInfracao?.numeroProcesso || pas?.numeroProcesso || '';
  const numeroEhDoAuto = !autoInfracao || autoInfracao.numeroProcesso === pas?.numeroProcesso;

  // O relatório, parte por parte (ver pas-relatorio.ts).
  const [relatorio, setRelatorio] = useState<TextoRelatorio>(relatorioVazio);

  const [isSalvandoRelatorio, setIsSalvandoRelatorio] = useState(false);
  const [isDefesaDialogOpen, setIsDefesaDialogOpen] = useState(false);
  const [isRegistrandoDefesa, setIsRegistrandoDefesa] = useState(false);

  const [isRelatorioOpen, setIsRelatorioOpen] = useState(false);
  // Nome digitado pela autoridade, não o nome bruto do arquivo (ver
  // sugerirNomeDocumento acima e provaParaNomear abaixo) — é o que entra no
  // texto do relatório, nos autos.
  const [provasSelecionadas, setProvasSelecionadas] = useState<{ file: File; nome: string }[]>([]);
  // Arquivo recém-escolhido, ainda sem nome confirmado — abre o diálogo de
  // nomear antes de entrar na lista (ver input de "Anexar arquivo" abaixo).
  const [provaParaNomear, setProvaParaNomear] = useState<File | null>(null);
  const [nomeProvaParaNomear, setNomeProvaParaNomear] = useState("");
  // RASCUNHO DO RELATÓRIO, guardado no processo para continuar em outro
  // aparelho. provasRascunho são os anexos já enviados ao Storage: um `File`
  // do navegador não sobrevive à troca de aparelho, o endereço na nuvem sim.
  const [provasRascunho, setProvasRascunho] = useState<{ url: string; nome: string }[]>([]);
  const [isSalvandoRascunhoRelatorio, setIsSalvandoRascunhoRelatorio] = useState(false);
  const rascunhoRelatorioCarregadoRef = useRef(false);
  // Último estado que não precisa ser salvo de novo ao fechar a janela.
  const relatorioSalvoRef = useRef(JSON.stringify(relatorioVazio()));
  useEffect(() => {
    if (rascunhoRelatorioCarregadoRef.current || !pas) return;
    rascunhoRelatorioCarregadoRef.current = true;
    const rascunho = pas.rascunhosPecas?.relatorio_instrucao;
    if (!rascunho) return;
    const salvo = lerRelatorio(rascunho.conteudoHtml);
    setRelatorio(salvo);
    relatorioSalvoRef.current = JSON.stringify(salvo);
    if (rascunho.provas?.length) setProvasRascunho(rascunho.provas);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pas]);

  const defesaArquivoRef = useRef<HTMLInputElement>(null);
  const [defesaArquivo, setDefesaArquivo] = useState<File | null>(null);
  const [defesaData, setDefesaData] = useState(format(new Date(), "yyyy-MM-dd"));
  const [defesaProtocolo, setDefesaProtocolo] = useState("");

  // Toda peça passa por aqui antes de ser gravada — revisão do texto +
  // assinatura obrigatória (ver PasPecaReviewDialog).
  const [revisao, setRevisao] = useState<PasPecaRevisao | null>(null);

  // config.municipioNome vem "MUNICÍPIO" por padrão quando o gestor nunca
  // preencheu esse campo à parte (comum quando ele já customizou o timbre
  // inteiro via "Identidade Municipal" > cabeçalho rico) — pra não imprimir
  // esse texto genérico no "local" do fechamento do documento, prioriza o
  // nome oficial do próprio município (a partir do id salvo no perfil, que
  // esse sim é sempre confiável) antes de cair no campo de config.
  const nomeMunicipioExibicao = useMemo(() => {
    const porId = (municipiosPR as string[]).find(m => normalizeId(m) === normalizeId(profile?.municipioId || ''));
    if (porId) return porId;
    if (config.municipioNome && config.municipioNome !== 'MUNICÍPIO') return config.municipioNome;
    return 'Prudentópolis';
  }, [profile?.municipioId, config.municipioNome]);

  // PDF — gerador próprio dos autos (renderPasIntoPdf): folhas A4 de verdade,
  // um documento por folha, numeração contínua a partir da capa e os arquivos
  // anexados juntados logo depois da peça a que se referem. Serve tanto pra
  // baixar uma peça isolada quanto várias juntas (processo completo ou só
  // uma etapa) — a lista sempre tem 1+ peças; o "papel" fica sempre montado,
  // mas fora da tela (position:fixed, left:-99999px) — precisa estar de
  // verdade no DOM (não display:none) pra offsetWidth/offsetHeight terem
  // valor real na hora de gerar o PDF.
  const [pecasParaBaixar, setPecasParaBaixar] = useState<PecaParaPdf[] | null>(null);
  const [nomeArquivoBaixar, setNomeArquivoBaixar] = useState("");
  // true pra download de etapa/processo completo (a capa entra junto, pronta
  // pra imprimir); false pra baixar uma peça avulsa, onde uma capa seria
  // redundante.
  const [incluirCapaNoDownload, setIncluirCapaNoDownload] = useState(true);
  const [isBaixandoPdf, setIsBaixandoPdf] = useState(false);
  // Autos completos com anexos escaneados chegam fácil a algumas dezenas de
  // folhas — sem um "folha 7 de 32" o usuário acha que travou.
  const [progressoPdf, setProgressoPdf] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pecasParaBaixar || !pas) return;
    let stagingEl: HTMLDivElement | null = null;
    (async () => {
      // Um frame de espera garante que o React já pintou o conteúdo no
      // printRef antes de medir/capturar — sem isso, a primeira geração
      // depois de trocar a lista podia capturar o HTML anterior.
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      try {
        const { jsPDF } = await import("jspdf");
        stagingEl = document.createElement('div');
        stagingEl.style.position = 'fixed';
        stagingEl.style.left = '-99999px';
        stagingEl.style.top = '0';
        document.body.appendChild(stagingEl);
        const pdf = new jsPDF('p', 'mm', 'a4');
        if (!printRef.current) throw new Error('Modelo de impressão não encontrado.');
        await renderPasIntoPdf(pdf, printRef.current, stagingEl, {
          onProgress: (folha, total) => setProgressoPdf(`${folha}/${total}`),
        });
        pdf.save(`${nomeArquivoBaixar} - PAS ${pas.numeroProcesso}.pdf`.replace(/[\\/:*?"<>|]/g, '_'));
      } catch (e) {
        console.error('Erro ao gerar PDF do PAS:', e);
        toast({ variant: "destructive", title: "Erro ao gerar o PDF", description: descreverErro(e) });
      } finally {
        if (stagingEl) document.body.removeChild(stagingEl);
        setIsBaixandoPdf(false);
        setProgressoPdf("");
        setPecasParaBaixar(null);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pecasParaBaixar]);

  const iniciarDownload = (pecasList: PecaParaPdf[], nomeArquivo: string, comCapa = true) => {
    if (pecasList.length === 0) return;
    setNomeArquivoBaixar(nomeArquivo);
    setIncluirCapaNoDownload(comCapa);
    setIsBaixandoPdf(true);
    setPecasParaBaixar(pecasList);
  };

  const handleBaixarPeca = (peca: PasPeca) => iniciarDownload([peca], peca.titulo, false);
  const handleBaixarProcessoCompleto = () => iniciarDownload(pecas, "Processo Completo");

  // Agrupa as peças por etapa pra download avulso — peças não guardam a
  // fase em que nasceram, então o agrupamento é posicional: tudo até o
  // despacho inicial é Instauração, dali até o encerramento da instrução é
  // Instrução, dali até o TIP é Julgamento (cobre também o Termo de Juntada
  // do julgamento, que tem `tipo: 'termo_juntada'` igual aos da Instrução —
  // agrupar por posição em vez de por tipo evita misturar etapas erradas).
  /**
   * Cor de cada etapa do rito. Mesma paleta das fases (pas-textos-padrao.ts),
   * para a etapa de uma peça nos autos e a fase mostrada na régua do topo
   * falarem a mesma língua — um processo em Instrução tem a régua em âmbar e
   * as peças daquela etapa em âmbar.
   *
   * A cor fica na borda lateral e no rótulo, não no fundo da linha: colorir a
   * linha inteira faria a lista competir com o conteúdo das peças.
   */
  const CORES_ETAPA: Record<string, { rotulo: string; texto: string; barra: string; fundo: string }> = {
    instauracao: { rotulo: 'Instauração', texto: 'text-sky-700', barra: 'bg-sky-400', fundo: 'bg-sky-50' },
    instrucao: { rotulo: 'Instrução', texto: 'text-amber-700', barra: 'bg-amber-400', fundo: 'bg-amber-50' },
    julgamento: { rotulo: 'Julgamento', texto: 'text-violet-700', barra: 'bg-violet-400', fundo: 'bg-violet-50' },
    posTip: { rotulo: 'Recursal / Arquivamento', texto: 'text-stone-600', barra: 'bg-stone-300', fundo: 'bg-stone-50' },
  };

  const etapasParaDownload = useMemo(() => {
    const idxInicial = pecas.findIndex(p => p.tipo === 'despacho_inicial');
    const idxEncerramento = pecas.findIndex(p => p.tipo === 'despacho_encerramento_instrucao');
    const idxTip = pecas.findIndex(p => p.tipo === 'termo_imposicao_penalidade');
    const grupos = [
      { key: 'instauracao', label: 'Etapa 1 — Instauração', pecas: idxInicial >= 0 ? pecas.slice(0, idxInicial + 1) : [] },
      { key: 'instrucao', label: 'Etapa 2 — Instrução', pecas: idxInicial >= 0 ? pecas.slice(idxInicial + 1, idxEncerramento >= 0 ? idxEncerramento + 1 : undefined) : [] },
      { key: 'julgamento', label: 'Etapa 3 — Julgamento', pecas: idxEncerramento >= 0 ? pecas.slice(idxEncerramento + 1, idxTip >= 0 ? idxTip + 1 : undefined) : [] },
      { key: 'posTip', label: 'Etapa 4 — Recursal/Arquivamento', pecas: idxTip >= 0 ? pecas.slice(idxTip + 1) : [] },
    ];
    return grupos.filter(g => g.pecas.length > 0);
  }, [pecas]);

  // Etiqueta de capa — não é uma peça dos autos, é só uma folha de
  // identificação pra colar na pasta física do processo (prática comum em
  // processos administrativos em papel). PDF próprio, mais simples, sem
  // paginação (sempre cabe numa folha só).
  const [isBaixandoCapa, setIsBaixandoCapa] = useState(false);
  const capaRef = useRef<HTMLDivElement>(null);

  const handleBaixarEtiquetaCapa = async () => {
    if (!pas) return;
    setIsBaixandoCapa(true);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    let stagingEl: HTMLDivElement | null = null;
    try {
      const { jsPDF } = await import("jspdf");
      stagingEl = document.createElement('div');
      stagingEl.style.position = 'fixed';
      stagingEl.style.left = '-99999px';
      stagingEl.style.top = '0';
      document.body.appendChild(stagingEl);
      const pdf = new jsPDF('p', 'mm', 'a4');
      if (!capaRef.current) throw new Error('Modelo de etiqueta não encontrado.');
      await renderPasIntoPdf(pdf, capaRef.current, stagingEl);
      pdf.save(`Etiqueta de Capa - PAS ${pas.numeroProcesso}.pdf`.replace(/[\\/:*?"<>|]/g, '_'));
    } catch (e) {
      console.error('Erro ao gerar a etiqueta de capa do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao gerar a etiqueta", description: descreverErro(e) });
    } finally {
      if (stagingEl) document.body.removeChild(stagingEl);
      setIsBaixandoCapa(false);
    }
  };

  // Peça aberta para leitura. Ver o documento como foi lavrado — timbre,
  // identificação do processo, assinatura — sem gerar o PDF do processo
  // inteiro só para conferir uma folha.
  const [pecaEmLeitura, setPecaEmLeitura] = useState<PasPeca | null>(null);

  const [isEncaminharOpen, setIsEncaminharOpen] = useState(false);

  // CORREÇÕES. Tudo o que já foi lavrado pode ser corrigido: a peça (texto,
  // título, data, anexos, assinatura, ordem) e os dados do processo. O teor
  // anterior de cada peça fica guardado (ver corrigirPeca em use-pas.ts).
  const [pecaEmCorrecao, setPecaEmCorrecao] = useState<PasPeca | null>(null);
  const [pecaComVersoes, setPecaComVersoes] = useState<PasPeca | null>(null);
  const [isDadosOpen, setIsDadosOpen] = useState(false);

  const podeCorrigir = (peca: PasPeca) =>
    podeAgirNoPas && (!PECAS_DO_GESTOR.includes(peca.tipo) || isGestor || peca.criadoPorUid === profile?.uid);

  const handleSalvarCorrecao = async (peca: PasPeca, { dados, motivo }: CorrecaoPeca) => {
    if (!pas) return;
    await corrigirPeca(peca.id, dados, motivo);
    // O processo aponta para o arquivo da defesa — troca junto com a peça.
    if (dados.anexoUrl && pas.defesa && pas.defesa.anexoUrl === peca.anexoUrl) {
      await atualizarPas(pas.id, { defesa: { ...pas.defesa, anexoUrl: dados.anexoUrl } });
    }
    toast({ title: `Peça nº ${peca.numero} corrigida`, description: "A versão anterior ficou no histórico da peça." });
  };

  const handleMoverPeca = async (peca: PasPeca, passo: -1 | 1) => {
    try {
      await moverPeca(peca.id, passo);
    } catch (e) {
      console.error('Erro ao mudar a ordem da peça:', e);
      toast({ variant: "destructive", title: "Erro ao mudar a ordem" });
    }
  };

  const handleSalvarDados = async (f: DadosPas): Promise<boolean> => {
    if (!pas) return false;
    try {
      const dia = (iso: string) => format(new Date(iso), "yyyy-MM-dd");
      const cienciaMudou = !!f.ciencia && f.ciencia !== (pas.dataCienciaAI ? dia(pas.dataCienciaAI) : '');
      // Meio-dia local: meia-noite em UTC cairia no dia anterior no Brasil.
      const ciencia = cienciaMudou ? new Date(`${f.ciencia}T12:00:00`).toISOString() : pas.dataCienciaAI;
      const base = baseLegalDoMunicipio(pas.municipioId);
      const prazo = ciencia ? addPrazo(new Date(ciencia), base.defesa.dias, base.contagemPrazo) : null;

      let agendaLembreteId: string | undefined;
      const prazoCorrendo = pas.fase === 'instrucao' && !pas.defesa && !pecas.some(p => p.tipo === 'termo_informacao');
      if (cienciaMudou && prazo && pas.agendaLembreteId && prazoCorrendo) {
        await cancelarLembretePrazo(deleteInspecao, pas.agendaLembreteId);
        agendaLembreteId = await criarLembretePrazo(saveInspecao, {
          titulo: `Prazo de defesa (PAS) vence em breve — ${f.fantasia.trim()}`,
          prazoISO: prazo.toISOString(),
          fiscalId: pas.autuanteUid,
          fiscalNome: f.autuanteNome.trim(),
          municipioId: pas.municipioId,
          origemHref: `/pas/${pas.id}`,
        });
      }

      const recebidaEm = pas.defesa && f.defesaRecebida && f.defesaRecebida !== dia(pas.defesa.recebidaEm)
        ? new Date(`${f.defesaRecebida}T12:00:00`).toISOString()
        : pas.defesa?.recebidaEm;

      await atualizarPas(pas.id, {
        numeroProcesso: f.numeroProcesso.trim(),
        // '' (e não ausente) para apagar: a gravação mescla com o que já existe.
        estabelecimento: { fantasia: f.fantasia.trim(), cnpj: f.cnpj.trim(), endereco: f.endereco.trim() },
        autuanteNome: f.autuanteNome.trim(),
        dataCienciaAI: ciencia,
        ...(cienciaMudou && prazo && pas.prazoDefesaData ? { prazoDefesaData: prazo.toISOString() } : {}),
        ...(agendaLembreteId ? { agendaLembreteId } : {}),
        ...(pas.defesa && recebidaEm ? { defesa: { ...pas.defesa, recebidaEm, tempestividade: tempestividadeDe(new Date(recebidaEm), prazo) } } : {}),
      });

      let pecasCorrigidas = 0;
      if (f.corrigirPecas) {
        const r = await corrigirTextoNasPecas([
          ...(numeroEhDoAuto ? [] : [{ de: pas.numeroProcesso, para: f.numeroProcesso }]),
          { de: pas.estabelecimento.fantasia, para: f.fantasia },
          { de: pas.estabelecimento.cnpj || '', para: f.cnpj },
          { de: pas.estabelecimento.endereco || '', para: f.endereco },
        ]);
        pecasCorrigidas = r.pecasCorrigidas;
      }
      toast({
        title: "Dados do processo corrigidos",
        description: pecasCorrigidas > 0 ? `${pecasCorrigidas} ${pecasCorrigidas === 1 ? 'peça também foi atualizada' : 'peças também foram atualizadas'}.` : undefined,
      });
      return true;
    } catch (e) {
      console.error('Erro ao corrigir os dados do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao salvar", description: descreverErro(e) });
      return false;
    }
  };

  // JUNTADA — qualquer documento, em qualquer fase: a pessoa diz o que é,
  // preenche os dados, e o termo já vem montado para revisar e assinar.
  const [isJuntadaOpen, setIsJuntadaOpen] = useState(false);

  const handleContinuarJuntada = async (d: DadosJuntada): Promise<boolean> => {
    if (!pas) return false;
    try {
      const enviados: { url: string; nome: string }[] = [];
      for (const arquivo of d.arquivos) {
        // eslint-disable-next-line no-await-in-loop -- poucos arquivos, e a ordem importa
        enviados.push({ url: await uploadArquivoPas(pas, arquivo), nome: sugerirNomeDocumento(arquivo.name) });
      }
      const titulo = `${PAS_PECA_TITULOS.termo_juntada} — ${d.documento}`;
      setRevisao({
        titulo,
        conteudoInicial: textoTermoJuntadaDocumento({
          documento: d.documento,
          origem: d.origem,
          numero: d.numero,
          dataRecebimento: format(new Date(`${d.recebidoEm}T12:00:00`), "dd/MM/yyyy"),
        }),
        onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
          try {
            const termoPronto = await uploadAnexoExterno(pas, anexoExternoFile);
            const extras = [...enviados.slice(1), ...(termoPronto ? [{ url: termoPronto, nome: 'Termo assinado' }] : [])];
            await adicionarPeca({
              tipo: 'termo_juntada',
              titulo,
              conteudoHtml: conteudoFinal,
              anexoUrl: enviados[0].url,
              anexosAdicionais: extras,
              assinaturaUrl,
              assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile,
              criadoEm: dataAto,
            });
            await limparEncaminhamento();
            toast({ title: "Documento juntado aos autos" });
            setRevisao(null);
          } catch (e) {
            console.error('Erro ao juntar documento ao PAS:', e);
            toast({ variant: "destructive", title: "Erro ao juntar o documento", description: descreverErro(e) });
          }
        },
      });
      return true;
    } catch (e) {
      console.error('Erro ao enviar os arquivos da juntada:', e);
      toast({ variant: "destructive", title: "Erro ao enviar o arquivo", description: descreverErro(e) });
      return false;
    }
  };

  // Documento de origem inserido à mão — quando o Auto de Infração não está no
  // sistema (excluído, ou lavrado em papel).
  const [isOrigemManualOpen, setIsOrigemManualOpen] = useState(false);
  const [origemManualNumero, setOrigemManualNumero] = useState("");
  const origemManualArquivoRef = useRef<HTMLInputElement>(null);
  const [origemManualArquivo, setOrigemManualArquivo] = useState<File | null>(null);
  const [isSalvandoOrigemManual, setIsSalvandoOrigemManual] = useState(false);

  const handleSalvarOrigemManual = async () => {
    if (!pas || !origemManualArquivo) {
      toast({ variant: "destructive", title: "Anexe o arquivo do Auto de Infração" });
      return;
    }
    setIsSalvandoOrigemManual(true);
    try {
      const url = await uploadArquivoPas(pas, origemManualArquivo);
      const numero = origemManualNumero.trim();
      await adicionarPeca({
        tipo: 'documento_origem',
        titulo: `Auto de Infração${numero ? ` nº ${numero}` : ''} (inserido manualmente)`,
        conteudoHtml: textoDocumentoOrigem(),
        anexoUrl: url,
        assinadoForaDoSistema: true,
      });
      await limparEncaminhamento();
      setIsOrigemManualOpen(false);
      setOrigemManualNumero("");
      setOrigemManualArquivo(null);
      toast({ title: "Documento de origem inserido" });
    } catch (e) {
      console.error('Erro ao inserir manualmente o documento de origem do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao inserir o documento" });
    } finally {
      setIsSalvandoOrigemManual(false);
    }
  };

  // Julgamento — texto livre (mesmo padrão do Relatório Técnico: estado
  // local, editável a qualquer momento, sem depender de nada estar fechado
  // antes) e emissão de verdade só quando handlePodeEmitirJulgamento liberar
  // mais abaixo (relatório + defesa/informação já completos).
  const [julgamentoFundamentacao, setJulgamentoFundamentacao] = useState("");
  const [julgamentoDecisao, setJulgamentoDecisao] = useState("");
  const [atoPreparando, setAtoPreparando] = useState<{ ato: AtoDoChefe; titulo: string; conteudoHtml: string } | null>(null);
  const [atoAnexando, setAtoAnexando] = useState<AtoDoChefe | null>(null);
  const [houvePenalidade, setHouvePenalidade] = useState(false);
  const [isEmitindoJulgamento, setIsEmitindoJulgamento] = useState(false);
  const [isEncaminhandoTip, setIsEncaminhandoTip] = useState(false);
  const [isAnexandoTip, setIsAnexandoTip] = useState(false);
  const [isArquivando, setIsArquivando] = useState(false);
  const [isVoltandoEtapa, setIsVoltandoEtapa] = useState(false);
  const [faseParaVoltar, setFaseParaVoltar] = useState<PasFase | null>(null);

  const [isExcluindoPas, setIsExcluindoPas] = useState(false);

  const handleExcluirPas = async () => {
    if (!pas) return;
    setIsExcluindoPas(true);
    try {
      await cancelarLembretePrazo(deleteInspecao, pas.agendaLembreteId);
      await cancelarLembretePrazo(deleteInspecao, pas.encaminhamentoLembreteId);
      await excluirPas(pas.id);
      // Libera o Auto de Infração pra abrir um PAS novo de novo — limpeza de
      // referência, não pode impedir a exclusão do PAS em si (que já
      // aconteceu na linha acima). Um PAS aberto a partir de um auto
      // compartilhado por um colega (a lista de "Abrir PAS" já inclui os
      // compartilhados, ver aisElegiveis em pas/page.tsx) deixa o usuário
      // como dono do PAS, mas não necessariamente com acesso de escrita no
      // auto original — sem isolar esta chamada, uma negativa de permissão
      // aqui fazia o catch de fora achar que o PAS não tinha sido excluído,
      // quando na verdade já tinha.
      try {
        await updateIntimacaoMeta(pas.autoInfracaoId, { pasId: null });
      } catch (e) {
        console.warn('PAS excluído, mas não foi possível liberar o Auto de Infração de origem:', e);
      }
      toast({ title: "Processo excluído" });
      router.replace('/pas');
    } catch (e) {
      console.error('Erro ao excluir o PAS:', e);
      toast({ variant: "destructive", title: "Erro ao excluir", description: descreverErro(e) });
      setIsExcluindoPas(false);
    }
  };

  // Processos abertos antes deste mecanismo existir ficam sem o documento de
  // origem anexado nos autos — este botão anexa depois, sem precisar apagar
  // e recriar o processo. `pecas.length` vira o número inicial pra não
  // colidir com peças já existentes (ver anexarDocumentosOrigemAoPas em
  // use-pas.ts).
  const [isAnexandoOrigem, setIsAnexandoOrigem] = useState(false);
  const handleAnexarDocumentosOrigem = async () => {
    if (!pas || !autoInfracao) return;
    setIsAnexandoOrigem(true);
    try {
      const documentosOrigem = [autoInfracao, ...(termoVinculadoIntimacao ? [termoVinculadoIntimacao] : [])];
      const anexos = [];
      for (const documento of documentosOrigem) {
        const titulo = documento.id === autoInfracao.id
          ? `Auto de Infração nº ${documento.numeroProcesso}`
          : `${documento.tipoTermo || 'Termo Vinculado'}${documento.numeroProcesso ? ` nº ${documento.numeroProcesso}` : ''}`;
        // eslint-disable-next-line no-await-in-loop -- geração de PDF é pesada, uma por vez
        const blob = await gerarPdfBlobDeIntimacao(documento, config);
        anexos.push({ id: documento.id, titulo, blob, dataIntimacao: documento.dataIntimacao });
      }
      await anexarDocumentosOrigemAoPas(pas.id, pas.municipioId, anexos, pecas);
      toast({ title: "Documento de origem anexado aos autos" });
    } catch (e) {
      console.error('Erro ao anexar documento(s) de origem:', e);
      toast({ variant: "destructive", title: "Erro ao anexar", description: descreverErro(e) });
    } finally {
      setIsAnexandoOrigem(false);
    }
  };

  // Remoção de peça juntada por engano (documento errado ou duplicado). Para
  // consertar o conteúdo de uma peça válida existe "Corrigir"; aqui é o caso
  // em que a peça simplesmente não deveria existir.
  const [pecaParaExcluir, setPecaParaExcluir] = useState<PasPeca | null>(null);
  const [isExcluindoPeca, setIsExcluindoPeca] = useState(false);
  // Quem está com o processo encaminhado (responsavelAtualUid) age no lugar
  // do autuante — inconsistente deixar essa pessoa emitir despacho e
  // registrar defesa, mas não conseguir corrigir uma peça lavrada errada
  // nem usar "Voltar etapa".
  const podeExcluirPeca = podeAgirNoPas;

  const handleExcluirPeca = async () => {
    if (!pecaParaExcluir || !pas) return;
    setIsExcluindoPeca(true);
    try {
      const { renumerado } = await excluirPeca(pecaParaExcluir.id);

      // Sem isto o processo continuava "com defesa" depois de excluída a peça
      // que a juntou, e o passo não reabria.
      if (pas.defesa && pecaParaExcluir.anexoUrl && pas.defesa.anexoUrl === pecaParaExcluir.anexoUrl) {
        await atualizarPas(pas.id, { defesa: null });
      }

      // O SISTEMA VOLTA SOZINHO PRO FLUXO PADRÃO.
      //
      // Certas peças SÃO o próprio ato que avança a fase (despacho inicial,
      // encerramento da instrução, julgamento, TIP — ver PAS_FASE_APOS_PECA).
      // Excluir uma dessas por ter sido lavrada errada não podia deixar o
      // processo preso na fase que ela abriu: os botões pra redigir de novo
      // (relatório, termos) ficam escondidos assim que a fase avança, e sem
      // reverter a fase eles não voltavam a aparecer mesmo com a peça já
      // fora dos autos. Só reverte quando a fase ainda é exatamente a que
      // essa peça abriu — se o processo já seguiu adiante (ex.: excluiu o
      // despacho de instauração depois de já ter julgamento emitido), a
      // fase não recua sozinha; use "Voltar etapa" (no card de ações) pra
      // decidir isso manualmente.
      const faseQueEstaPecaAbriu = PAS_FASE_APOS_PECA[pecaParaExcluir.tipo];
      let faseAnteriorRestaurada: PasFase | null = null;
      if (faseQueEstaPecaAbriu && pas.fase === faseQueEstaPecaAbriu) {
        const idx = PAS_FASE_ORDEM.indexOf(faseQueEstaPecaAbriu);
        if (idx > 0) {
          faseAnteriorRestaurada = PAS_FASE_ORDEM[idx - 1];
          await atualizarPas(pas.id, { fase: faseAnteriorRestaurada });
        }
      }

      const descricaoFase = faseAnteriorRestaurada ? ` A etapa voltou para ${PAS_FASE_LABEL[faseAnteriorRestaurada]}.` : '';
      toast(renumerado
        ? { title: "Peça excluída", description: `As peças seguintes foram renumeradas.${descricaoFase}` }
        : { title: "Peça excluída", description: `A numeração das peças seguintes não pôde ser ajustada — publique as regras do Firestore e reabra o processo.${descricaoFase}` });
      setPecaParaExcluir(null);
    } catch (e) {
      console.error('Erro ao excluir peça do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao excluir a peça", description: descreverErro(e) });
    } finally {
      setIsExcluindoPeca(false);
    }
  };

  // Passa a "vez de agir" pra alguém — mesma mecânica tanto pro
  // encaminhamento manual (handleEscolherEncaminhamento, abaixo) quanto pras
  // devoluções automáticas de fase (ex.: handleEncaminharJulgamento, quando a
  // instrução termina e o despacho retorna pro gestor que o emitiu): cria
  // uma notificação quase imediata na Agenda/push já existentes (sem
  // antecedência nenhuma) e marca quem passou a vez, pra avisar essa pessoa
  // de volta quando o processo "voltar" pra ela (ver limparEncaminhamento).
  const notificarProximaAcao = async (destino: { uid: string; nome: string }, titulo: string) => {
    if (!pas || !profile?.municipioId) return;
    const lembreteId = await criarLembretePrazo(saveInspecao, {
      titulo,
      prazoISO: new Date().toISOString(),
      diasAntecedencia: 0,
      fiscalId: destino.uid,
      fiscalNome: destino.nome,
      municipioId: profile.municipioId,
      origemHref: `/pas/${pas.id}`,
    });
    await atualizarPas(pas.id, {
      responsavelAtualUid: destino.uid,
      responsavelAtualNome: destino.nome,
      encaminhamentoLembreteId: lembreteId,
      encaminhadoPorUid: profile.uid,
      encaminhadoPorNome: profile.displayName || 'Fiscal',
    });
  };

  const handleEscolherEncaminhamento = async (colega: { uid: string; displayName: string }) => {
    if (!pas) return;
    try {
      await notificarProximaAcao({ uid: colega.uid, nome: colega.displayName }, `PAS encaminhado pra você — ${pas.estabelecimento.fantasia} (nº ${pas.numeroProcesso})`);
      toast({ title: `Encaminhado para ${colega.displayName}` });
    } catch (e) {
      console.error('Erro ao encaminhar o PAS:', e);
      toast({ variant: "destructive", title: "Erro ao encaminhar" });
    }
  };

  // Sempre que alguém efetivamente age (uma peça nova entra nos autos), o
  // encaminhamento pendente se resolve sozinho — sem isso, o aviso "com
  // fulano" continuaria aparecendo mesmo depois de resolvido. A DEVOLUÇÃO
  // avisa quem tinha encaminhado/despachado (encaminhadoPorUid) que a vez
  // voltou pra ele — não avisa quando é a própria pessoa agindo (ela já
  // sabe, foi ela mesma).
  const limparEncaminhamento = async () => {
    if (!pas?.responsavelAtualUid) return;
    if (pas.encaminhadoPorUid && pas.encaminhadoPorUid !== profile?.uid) {
      try {
        await criarLembretePrazo(saveInspecao, {
          titulo: `Devolvido pra você — ${pas.estabelecimento.fantasia} (nº ${pas.numeroProcesso})`,
          prazoISO: new Date().toISOString(),
          diasAntecedencia: 0,
          fiscalId: pas.encaminhadoPorUid,
          fiscalNome: pas.encaminhadoPorNome || 'Fiscal',
          municipioId: pas.municipioId,
          origemHref: `/pas/${pas.id}`,
        });
      } catch (e) {
        // Aviso de devolução é conveniência, não pode travar a ação
        // principal (registrar defesa, emitir julgamento etc.).
        console.error('Erro ao avisar a devolução do PAS:', e);
      }
    }
    await atualizarPas(pas.id, { responsavelAtualUid: null, responsavelAtualNome: null, encaminhadoPorUid: null, encaminhadoPorNome: null });
    await cancelarLembretePrazo(deleteInspecao, pas.encaminhamentoLembreteId);
  };

  if (loadingPas || loadingPecas) {
    return <div className="flex-1 bg-[#F5F2EA] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-[#A39D8C]" /></div>;
  }
  if (!pas) {
    return (
      <div className="flex-1 bg-[#F5F2EA]">
        <DocfacilTopbar title="PAS" backHref="/pas" />
        <p className="text-center text-sm text-[#6B6659] py-20">Processo não encontrado.</p>
      </div>
    );
  }

  const temDocumentoOrigem = pecas.some(p => p.tipo === 'documento_origem');
  const temDespachoInstrucao = pecas.some(p => p.tipo === 'despacho_instrucao');
  const temRelatorioInstrucao = pecas.some(p => p.tipo === 'relatorio_instrucao');
  const temDefesaOuInformacao = !!pas.defesa || pecas.some(p => p.tipo === 'termo_informacao');
  // O prazo de defesa sempre dá pra calcular a partir da ciência do auto (a
  // mesma conta que o despacho de instrução formal faz ao ser emitido, ver
  // handleEmitirDespachoInstrucao) — não precisa esperar esse despacho
  // (exclusivo do gestor) pra saber quando a defesa vence. Antes o campo de
  // "Registrar defesa" só abria depois de pas.prazoDefesaData existir, e
  // como só o gestor emite esse despacho, qualquer outro perfil ficava
  // travado ali mesmo já com o relatório técnico pronto — exatamente a cara
  // de "sistema sem a opção de anexar defesa" que isso causava. A lista de
  // processos (lista-pas.tsx) já calcula o prazo assim, direto da ciência;
  // aqui passa a fazer o mesmo, pros dois nunca mais divergirem.
  const baseLegalPas = baseLegalDoMunicipio(pas.municipioId);
  const prazoDefesaDate = pas.dataCienciaAI ? addPrazo(new Date(pas.dataCienciaAI), baseLegalPas.defesa.dias, baseLegalPas.contagemPrazo) : null;
  const deadline = pas.dataCienciaAI ? calculateDeadline({ status: 'finalizado', dataIntimacao: pas.dataCienciaAI, prazoDias: baseLegalPas.defesa.dias, municipioId: pas.municipioId }) : null;
  const dataCienciaTexto = pas.dataCienciaAI ? format(new Date(pas.dataCienciaAI), "dd/MM/yyyy") : undefined;
  const prazoVencido = deadline ? deadline.remaining < 0 : false;
  // Não existe um cadastro de "coordenador(a)" no sistema — o modelo de
  // referência sempre endereça os despachos/termos a uma pessoa específica,
  // então usamos dinamicamente quem já emitiu o despacho de instrução deste
  // processo (a autoridade que já está de fato acompanhando o caso). Antes
  // disso existir, os textos caem num endereçamento genérico ao cargo.
  const gestorResponsavel = pecas.find(p => p.tipo === 'despacho_instrucao');
  const esperaDoAto = (ato: AtoDoChefe) => pas.rascunhosPecas?.[ato]?.paraAssinar;
  // Quem assina pelos atos do chefe: o deste processo ou, na falta, o último
  // informado em outro processo do município.
  const chefe: Chefe = pas.chefe
    || (gestorResponsavel ? { nome: gestorResponsavel.autoridadeNome || gestorResponsavel.criadoPorNome, cargo: gestorResponsavel.autoridadeCargo || CARGO_CHEFE } : undefined)
    || processos.filter(p => p.chefe && p.municipioId === pas.municipioId).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))[0]?.chefe
    || { nome: '', cargo: CARGO_CHEFE };
  const destinatarioGestor = chefe.nome ? chefe : undefined;

  // Julgamento: só a EMISSÃO de verdade exige a instrução completa (julgar
  // com o processo incompleto é ato prematuro, invalidável — Título III,
  // Cap.3 do manual); redigir a fundamentação não depende de nada disso, por
  // isso o bloco de Julgamento aparece sempre, mesmo em fases anteriores.
  const temJulgamento = pecas.some(p => p.tipo === 'julgamento_primeira_instancia');
  const temTip = pecas.some(p => p.tipo === 'termo_imposicao_penalidade');
  const podeEmitirJulgamento = temRelatorioInstrucao && temDefesaOuInformacao;

  // A TRILHA. Cada passo está feito quando a peça dele está nos autos — e não
  // quando a fase passou: excluída a peça, o passo reabre para ser refeito.
  const pecasDe = (...tipos: PasPecaTipo[]) => pecas.filter(p => tipos.includes(p.tipo));
  const feito = [
    temDocumentoOrigem,
    pecasDe('despacho_inicial').length > 0,
    temDespachoInstrucao,
    temRelatorioInstrucao,
    temDefesaOuInformacao,
    pecasDe('despacho_encerramento_instrucao').length > 0,
    temJulgamento,
    temTip,
    pas.fase === 'arquivamento',
  ];
  // Fase (índice em PAS_FASE_ORDEM) até a qual cada passo ainda é "o de agora".
  const faseDoPasso = [0, 0, 1, 1, 1, 1, 3, 3, 5];
  const idxFase = PAS_FASE_ORDEM.indexOf(pas.fase);
  const emAberto = feito.map((f, i) => i).filter(i => !feito[i] && faseDoPasso[i] >= idxFase);
  // Com o despacho de instrução na mão do chefe, "agora" é o relatório, que
  // não depende dele.
  const passoAtual = emAberto.find(i => i !== 2 || !esperaDoAto('despacho_instrucao')) ?? emAberto[0] ?? -1;
  const estadoDoPasso = (i: number) => (feito[i] ? 'feita' as const : i === passoAtual ? 'atual' as const : 'pendente' as const);
  const instaurado = feito[1] || pas.fase !== 'instauracao';

  // AS QUATRO ETAPAS que a pessoa vê, e os passos de cada uma.
  const ETAPAS = [
    { rotulo: 'Instauração', passos: [0, 1] },
    { rotulo: 'Instrução', passos: [2, 3, 4, 5] },
    { rotulo: 'Julgamento', passos: [6, 7] },
    { rotulo: 'Arquivamento', passos: [8] },
  ];
  const encerrado = pas.fase === 'arquivamento';
  const etapaAtual = encerrado ? 3 : Math.max(0, ETAPAS.findIndex(e => e.passos.includes(passoAtual)));
  const etapaVista = etapaEscolhida?.passo === passoAtual ? etapaEscolhida.etapa : etapaAtual;
  const verEtapa = (etapa: number) => setEtapaEscolhida({ etapa, passo: passoAtual });
  const resumoEtapas: ResumoEtapa[] = ETAPAS.map((e, i) => ({
    rotulo: e.rotulo,
    total: e.passos.length,
    // Processo encerrado sem TIP: a decisão não aplicou penalidade, nada falta.
    feitos: e.passos.filter(n => feito[n] || (n === 7 && encerrado)).length,
    atual: i === etapaAtual && !encerrado,
    passou: i < etapaAtual,
  }));
  const faltaParaEncerrar = [!temRelatorioInstrucao && 'o relatório técnico', !temDefesaOuInformacao && 'a defesa'].filter(Boolean).join(' e ');

  // Ver: o arquivo, quando a peça É o arquivo; senão a folha do termo, que
  // traz os anexos listados embaixo.
  const verPeca = (peca: PasPeca) => {
    if (peca.anexoUrl && (peca.tipo === 'documento_origem' || ehPecaSoLegendaDeAnexo(peca))) window.open(peca.anexoUrl, '_blank', 'noopener');
    else setPecaEmLeitura(peca);
  };
  const corrigirSePuder = (peca: PasPeca) => (podeCorrigir(peca) ? () => setPecaEmCorrecao(peca) : undefined);
  const acoesDaPeca = { onVer: verPeca, onCorrigir: corrigirSePuder };

  const identificacao: IdentificacaoFolha = {
    numeroProcesso: pas.numeroProcesso,
    autuado: pas.estabelecimento.fantasia,
    cnpj: pas.estabelecimento.cnpj,
    nomeMunicipioExibicao,
    logoUrl: config.logoUrl,
    headerRichText: config.headerRichText,
    secretaria: config.secretaria,
    departamento: config.departamento,
  };

  // RASCUNHO DE DESPACHO/TERMO ANTES DE ASSINAR.
  //
  // A revisão (PasPecaReviewDialog) só grava a peça de verdade quando tem
  // assinatura, anexo ou "assinado fora do sistema" — até lá, fechar o
  // diálogo (ou sair da tela) perdia qualquer ajuste feito no texto padrão.
  // Guardado no próprio documento do PAS (não como peça dos autos: um
  // rascunho não é ato processual, não tem número, não deveria aparecer na
  // lista de peças), por tipo — cada despacho/termo só tem um rascunho
  // pendente por vez, e ele some assim que a peça de verdade é gravada.
  const salvarRascunhoPeca = async (chave: string, titulo: string, conteudoHtml: string, provas?: { url: string; nome: string }[]): Promise<boolean> => {
    try {
      // `provas` só vem preenchido quando quem chama tem provas pra guardar
      // (hoje, só o relatório) — omitido (undefined), preserva as que já
      // estavam salvas em vez de apagá-las (ex.: um "salvar rascunho" feito
      // de dentro da revisão, depois de provas já terem sido guardadas na
      // tela anterior).
      const existente = pas.rascunhosPecas?.[chave];
      await atualizarPas(pas.id, {
        rascunhosPecas: {
          ...(pas.rascunhosPecas || {}),
          [chave]: {
            titulo,
            conteudoHtml,
            atualizadoEm: new Date().toISOString(),
            ...(provas !== undefined ? { provas } : (existente?.provas ? { provas: existente.provas } : {})),
          },
        },
      });
      toast({ title: "Rascunho salvo", description: "Para continuar, abra o mesmo passo." });
      return true;
    } catch (e) {
      console.error('Erro ao salvar rascunho de peça do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao salvar o rascunho" });
      return false;
    }
  };

  const guardarRascunhoDaRevisao = async (chave: string, titulo: string, html: string) => { await salvarRascunhoPeca(chave, titulo, html); };

  const limparRascunhoPeca = async (chave: string) => {
    try {
      await apagarRascunhoPeca(pas.id, chave);
    } catch (e) {
      // A peça já foi gravada — um rascunho velho sobrando não trava nada,
      // só reaparece (inofensivamente) na próxima vez que essa ação abrir.
      console.error('Erro ao limpar rascunho de peça do PAS já gravada:', e);
    }
  };

  // Só anda para a frente: lavrar de novo uma peça que faltava, com o processo
  // já adiante, não pode fazê-lo recuar.
  const faseSeAvanca = (fase: PasFase): { fase?: PasFase } =>
    PAS_FASE_ORDEM.indexOf(fase) > PAS_FASE_ORDEM.indexOf(pas.fase) ? { fase } : {};

  // O que está escrito na tela vale; sem nada escrito, vale o rascunho salvo.
  const rascunhoJulgamento = pas.rascunhosPecas?.julgamento_primeira_instancia?.conteudoHtml;
  const textoDoJulgamento = () => (!julgamentoFundamentacao.trim() && !julgamentoDecisao.trim() && rascunhoJulgamento) || textoJulgamento({
    admissibilidade: textoAdmissibilidadeJulgamento({ temDefesa: !!pas.defesa, tempestividade: pas.defesa?.tempestividade }),
    fundamentacaoHtml: escaparHtml(julgamentoFundamentacao).replace(/\n/g, '<br>'),
    decisaoHtml: escaparHtml(julgamentoDecisao || 'A definir.').replace(/\n/g, '<br>'),
  });
  const julgamentoEscrito = () => {
    if (rascunhoJulgamento && !julgamentoFundamentacao.trim() && !julgamentoDecisao.trim()) return true;
    if (julgamentoFundamentacao.trim() && julgamentoDecisao.trim()) return true;
    toast({ variant: "destructive", title: "Escreva a fundamentação e a decisão antes" });
    return false;
  };
  const limparJulgamento = () => { setJulgamentoFundamentacao(""); setJulgamentoDecisao(""); };

  const juntadaDoJulgamento = (dataAto: string) => ({ tipo: 'termo_juntada' as const, titulo: PAS_PECA_TITULOS.termo_juntada, conteudoHtml: quadro('Juntada:', [{ texto: 'Junto aos autos o Julgamento em 1ª Instância proferido nesta data, para os devidos fins.' }]), criadoEm: dataAto });

  const preencherFundamentacao = () => setJulgamentoFundamentacao(fundamentacaoInicial({
    numeroAI,
    autuado: pas.estabelecimento.fantasia,
    teor: textoDeHtml(autoInfracao?.teor),
    legislacao: textoDeHtml(baseLegalComDispositivos(autoInfracao?.legislacaoBase, autoInfracao?.dispositivosTranscritos)),
    relatorio: pecas.find(p => p.tipo === 'relatorio_instrucao')?.numero,
    defesa: pas.defesa ? `O autuado apresentou defesa em ${format(new Date(pas.defesa.recebidaEm), "dd/MM/yyyy")} (${pas.defesa.tempestividade}).` : 'O autuado não apresentou defesa no prazo.',
  }));

  const handleEmitirJulgamento = () => {
    if (!julgamentoEscrito()) return;
    const chaveRascunho = 'julgamento_primeira_instancia';
    setRevisao({
      titulo: PAS_PECA_TITULOS.julgamento_primeira_instancia,
      conteudoInicial: textoDoJulgamento(),
      chaveRascunho,
      onSalvarRascunho: async (chave, titulo, html) => { if (await salvarRascunhoPeca(chave, titulo, html)) limparJulgamento(); },
      onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        setIsEmitindoJulgamento(true);
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          // Regra de ouro do manual: o Termo de Juntada vem sempre antes do
          // documento a que se refere.
          await adicionarPecas([
            juntadaDoJulgamento(dataAto),
            { tipo: 'julgamento_primeira_instancia', titulo: PAS_PECA_TITULOS.julgamento_primeira_instancia, conteudoHtml: conteudoFinal, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, criadoEm: dataAto },
          ]);
          await depoisDoAto('julgamento_primeira_instancia', dataAto);
          toast({ title: "Julgamento emitido" });
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao emitir o julgamento do PAS:', e);
          toast({ variant: "destructive", title: "Erro ao emitir o julgamento" });
        } finally {
          setIsEmitindoJulgamento(false);
        }
      },
    });
  };

  const criarTipEmAutuacoes = async (dataAto: string) => {
    // O TIP passa a nascer como AUTUAÇÃO DE VERDADE em Autuações — mesmo
    // mecanismo do "Gerar Autuação" do roteiro (ver
    // GerarAutuacaoDialog) — e não mais como texto redigido direto
    // aqui. Fica RASCUNHO até o fiscal completar/assinar em Autuações;
    // handleAnexarTip traz o PDF dela pros autos quando estiver pronta.
    // Prazo/data de ciência ficam de fora daqui de propósito: só se
    // sabe a data real de ciência quando o TIP for de fato entregue,
    // lá em Autuações — não no instante deste despacho interno.
    const numeroProcesso = await generateNewNumeroProcesso();
    const resultado = await saveIntimacao({
      numeroProcesso,
      tipoTermo: 'TERMO DE IMPOSIÇÃO DE PENALIDADE',
      status: 'rascunho',
      autor: pas.estabelecimento.fantasia,
      reu: autoInfracao?.reu || '',
      reuCargo: autoInfracao?.reuCargo || '',
      responsavelLegalIdentidade: autoInfracao?.responsavelLegalIdentidade || '',
      cnpj: pas.estabelecimento.cnpj || autoInfracao?.cnpj || '',
      endereco: pas.estabelecimento.endereco || autoInfracao?.endereco || '',
      bairro: autoInfracao?.bairro || '',
      telefone: autoInfracao?.telefone || '',
      cnae: autoInfracao?.cnae || '',
      prazo: prazoTextoDoTipo('TERMO DE IMPOSIÇÃO DE PENALIDADE', config.autuacaoTextos, profile?.municipioId),
      teor: `Em decorrência do julgamento em 1ª instância proferido no Processo Administrativo Sanitário nº <strong>${pas.numeroProcesso}</strong> (Auto de Infração nº <strong>${autoInfracao?.numeroProcesso || pas.numeroProcesso}</strong>), fica imposta ao autuado a seguinte penalidade:<br><br><mark>[DESCREVER A PENALIDADE APLICADA, COM O RESPECTIVO VALOR/PRAZO SE FOR O CASO]</mark>`,
      dataIntimacao: new Date(dataAto),
      // Mesmo campo que Termo de Interdição/Apreensão usam pra se ligar
      // ao Auto de Infração lavrado junto (ver AutuacaoTextos e
      // documentoOrigemId em schema.ts) — o TIP é, do mesmo jeito, um
      // documento amarrado ao AI que o originou.
      autoInfracaoVinculadaId: pas.autoInfracaoId,
    } as any);
    const tipId = String(resultado?.id ?? '');
    // pasId não é campo do schema da autuação (some em silêncio se
    // for junto no saveIntimacao acima, mesmo problema que o
    // inspecaoId já teve) — updateIntimacaoMeta grava por fora dele.
    if (tipId) await updateIntimacaoMeta(tipId, { pasId: pas.id });
    await atualizarPas(pas.id, { tipAutuacaoId: tipId });
    toast({ title: `TIP nº ${numeroProcesso} criado em Autuações`, description: "Abra para completar e assinar." });
  };

  const lembrarRecurso = async (dataCiencia: Date, dias?: number) => {
    const baseLegal = baseLegalDoMunicipio(profile?.municipioId);
    const prazoRecursal = addPrazo(dataCiencia, dias || baseLegal.recurso.dias, baseLegal.contagemPrazo);
    const lembreteId = await criarLembretePrazo(saveInspecao, {
      titulo: `Prazo recursal (PAS) vence em breve — ${pas.estabelecimento.fantasia}`,
      prazoISO: prazoRecursal.toISOString(),
      fiscalId: pas.autuanteUid,
      fiscalNome: pas.autuanteNome,
      municipioId: profile!.municipioId,
      origemHref: `/pas/${pas.id}`,
    });
    await atualizarPas(pas.id, { ...faseSeAvanca('recursal'), agendaLembreteId: lembreteId });
  };

  const concluirArquivamento = () => atualizarPas(pas.id, { fase: 'arquivamento', arquivado: true, arquivadoEm: new Date().toISOString() });

  // O que cada ato do chefe põe em movimento, tenha sido assinado na tela ou
  // juntado em papel.
  const depoisDoAto = async (ato: AtoDoChefe, dataAto: string, ciencia?: string) => {
    if (ato === 'despacho_instrucao' && pas.dataCienciaAI) {
      const baseLegal = baseLegalDoMunicipio(pas.municipioId);
      const prazoData = addPrazo(new Date(pas.dataCienciaAI), baseLegal.defesa.dias, baseLegal.contagemPrazo);
      const jaPassou = prazoData < new Date() || temDefesaOuInformacao;
      const lembreteId = jaPassou ? undefined : await criarLembretePrazo(saveInspecao, {
        titulo: `Prazo de defesa (PAS) vence em breve — ${pas.estabelecimento.fantasia}`,
        prazoISO: prazoData.toISOString(),
        fiscalId: pas.autuanteUid,
        fiscalNome: pas.autuanteNome,
        municipioId: pas.municipioId,
        origemHref: `/pas/${pas.id}`,
      });
      await atualizarPas(pas.id, { prazoDefesaData: prazoData.toISOString(), ...(lembreteId ? { agendaLembreteId: lembreteId } : {}) });
    }
    if (ato === 'julgamento_primeira_instancia') { await atualizarPas(pas.id, faseSeAvanca('julgamento')); limparJulgamento(); }
    if (ato === 'despacho_encaminhamento_tip') await criarTipEmAutuacoes(dataAto);
    if (ato === 'termo_imposicao_penalidade') await lembrarRecurso(new Date(ciencia || dataAto));
    if (ato === 'despacho_arquivamento') await concluirArquivamento();
    await limparRascunhoPeca(ato);
    await limparEncaminhamento();
  };

  const textoDoAto = (ato: AtoDoChefe) =>
    ato === 'julgamento_primeira_instancia' ? textoDoJulgamento()
    : pas.rascunhosPecas?.[ato]?.conteudoHtml
      || (ato === 'despacho_instrucao' ? textoDespachoInstrucao({ numeroAI, prazoDefesaData: prazoDefesaDate ? format(prazoDefesaDate, "dd/MM/yyyy") : '', municipioId: pas.municipioId })
        // O chefe é quem assina este despacho, não quem o recebe.
        : ato === 'despacho_encaminhamento_tip' ? textoDespachoEncaminhamentoTip()
        : textoDespachoArquivamento());

  const handlePreparar = (ato: AtoDoChefe) => {
    if (ato === 'julgamento_primeira_instancia' && !julgamentoEscrito()) return;
    setAtoPreparando({ ato, titulo: PAS_PECA_TITULOS[ato], conteudoHtml: textoDoAto(ato) });
  };

  const handleSalvarPreparado = async (conteudoHtml: string, quem: Chefe): Promise<boolean> => {
    if (!atoPreparando || !profile) return false;
    const { ato, titulo } = atoPreparando;
    const agora = new Date().toISOString();
    try {
      await atualizarPas(pas.id, {
        chefe: quem,
        rascunhosPecas: { ...(pas.rascunhosPecas || {}), [ato]: { titulo, conteudoHtml, atualizadoEm: agora, paraAssinar: { ...quem, desde: esperaDoAto(ato)?.desde || agora } } },
      });
    } catch (e) {
      console.error('Erro ao guardar o documento do chefe:', e);
      toast({ variant: "destructive", title: "Não foi possível salvar", description: descreverErro(e) });
      return false;
    }
    if (ato === 'julgamento_primeira_instancia') limparJulgamento();
    iniciarDownload([{ id: 'para-assinar', numero: 0, tipo: ato, titulo, conteudoHtml, autoridadeNome: quem.nome, autoridadeCargo: quem.cargo, criadoPorUid: profile.uid, criadoPorNome: profile.displayName || 'Fiscal', criadoEm: agora, paraAssinar: true }], `${titulo} (para assinar)`, false);
    toast({ title: "Documento pronto para assinar", description: `Imprima e leve para ${quem.nome}.` });
    return true;
  };

  const handleJuntarAssinado = async ({ arquivo, chefe: quem, dataAto, ciencia, assinaturaUrl }: AtoAssinado): Promise<boolean> => {
    if (!atoAnexando) return false;
    const ato = atoAnexando;
    const titulo = PAS_PECA_TITULOS[ato];
    const dia = format(new Date(dataAto), "dd/MM/yyyy");
    try {
      const anexoUrl = await uploadArquivoPas(pas, arquivo);
      await adicionarPecas([
        { tipo: 'termo_juntada', titulo: `${PAS_PECA_TITULOS.termo_juntada} — ${titulo}`, conteudoHtml: textoJuntadaAtoAssinado({ ato: titulo, nome: quem.nome, cargo: quem.cargo, dataAto: dia }), assinaturaUrl, assinadoForaDoSistema: !assinaturaUrl },
        { tipo: ato, titulo, conteudoHtml: escaparHtml(`${titulo}, assinado em papel por ${quem.nome} em ${dia}.`), anexoUrl, soAnexo: true, assinadoForaDoSistema: true, autoridadeNome: quem.nome, autoridadeCargo: quem.cargo, criadoEm: dataAto },
      ]);
      // Daqui em diante o documento já está nos autos: uma falha não pode
      // deixar a janela aberta, ou ele seria juntado duas vezes.
      try {
        await atualizarPas(pas.id, { chefe: quem });
        await depoisDoAto(ato, dataAto, ciencia);
      } catch (e) {
        console.error('Ato juntado, mas o andamento do PAS não foi concluído:', e);
        toast({ variant: "destructive", title: "Documento juntado, mas o andamento não foi atualizado", description: "Confira o prazo e a etapa do processo." });
        return true;
      }
      if (ato !== 'despacho_encaminhamento_tip') toast({ title: ato === 'despacho_arquivamento' ? "Processo arquivado" : "Documento juntado aos autos" });
      return true;
    } catch (e) {
      console.error('Erro ao juntar o ato assinado em papel:', e);
      toast({ variant: "destructive", title: "Não foi possível juntar", description: descreverErro(e) });
      return false;
    }
  };

  // Cobrança formal: fica nos autos desde quando, e de quem, o processo espera.
  const handleCobrar = (ato: AtoDoChefe) => {
    const ultima = [...pecas].reverse().find(p => p.tipo !== 'memorando');
    const desde = esperaDoAto(ato)?.desde || ultima?.criadoEm || pas.createdAt;
    const titulo = PAS_PECA_TITULOS.memorando;
    setRevisao({
      titulo,
      conteudoInicial: textoMemorandoCobranca({ numeroProcesso: pas.numeroProcesso, autuado: pas.estabelecimento.fantasia, ato: PAS_PECA_TITULOS[ato], desde: format(new Date(desde), "dd/MM/yyyy"), dias: diasDesde(desde), destinatario: destinatarioGestor }),
      onConfirmar: async (conteudoHtml, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          await adicionarPeca({ tipo: 'memorando', titulo, conteudoHtml, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, criadoEm: dataAto });
          toast({ title: "Memorando juntado aos autos", description: "Para imprimir, abra a aba Autos." });
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao juntar o memorando do PAS:', e);
          toast({ variant: "destructive", title: "Erro ao juntar o memorando" });
        }
      },
    });
  };

  // A decisão já mandou arquivar: quem cumpre é o próprio fiscal.
  const handleArquivarPorDecisao = () => {
    setRevisao({
      titulo: 'Termo de Arquivamento',
      conteudoInicial: textoArquivamentoPorDecisao(pecas.find(p => p.tipo === 'julgamento_primeira_instancia')?.numero),
      onConfirmar: async (conteudoHtml, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          await adicionarPeca({ tipo: 'despacho_arquivamento', titulo: 'Termo de Arquivamento', conteudoHtml, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, criadoEm: dataAto });
          await depoisDoAto('despacho_arquivamento', dataAto);
          toast({ title: "Processo arquivado" });
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao arquivar o PAS:', e);
          toast({ variant: "destructive", title: "Erro ao arquivar" });
        }
      },
    });
  };

  const acoesDoChefe = (ato: AtoDoChefe) => ({
    esperando: !!esperaDoAto(ato),
    onPreparar: () => handlePreparar(ato),
    onAnexar: () => setAtoAnexando(ato),
    onCobrar: () => handleCobrar(ato),
  });
  const textoEspera = (ato: AtoDoChefe) => {
    const e = esperaDoAto(ato);
    return e ? `Aguardando a assinatura de ${e.nome} ${haDias(diasDesde(e.desde))}.` : undefined;
  };

  const handleEncaminharTip = () => {
    const chaveRascunho = 'despacho_encaminhamento_tip';
    setRevisao({
      titulo: PAS_PECA_TITULOS.despacho_encaminhamento_tip,
      conteudoInicial: textoDoAto(chaveRascunho),
      chaveRascunho,
      onSalvarRascunho: guardarRascunhoDaRevisao,
      onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        setIsEncaminhandoTip(true);
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          await adicionarPecas([
            { tipo: 'despacho_encaminhamento_tip', titulo: PAS_PECA_TITULOS.despacho_encaminhamento_tip, conteudoHtml: conteudoFinal, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, criadoEm: dataAto },
          ]);
          await depoisDoAto('despacho_encaminhamento_tip', dataAto);
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao encaminhar o TIP do PAS:', e);
          toast({ variant: "destructive", title: "Erro ao encaminhar o TIP" });
        } finally {
          setIsEncaminhandoTip(false);
        }
      },
    });
  };

  // Depois do TIP assinado/finalizado em Autuações (tipAutuacao), traz o PDF
  // real dele pros autos do PAS — mesmos moldes do Auto de Infração e do
  // termo vinculado em handleAnexarDocumentosOrigem: o documento que entra
  // nos autos é o PDF da autuação de verdade, não um texto redigido aqui. A
  // prescrição do prazo recursal só é calculada aqui, a partir da ciência
  // real do TIP (dataRecebimento, quando preenchida; senão dataIntimacao) —
  // nunca da data do despacho interno que encaminhou pra TIP.
  const handleAnexarTip = async () => {
    if (!pas || !tipAutuacao) return;
    setIsAnexandoTip(true);
    try {
      const blob = await gerarPdfBlobDeIntimacao(tipAutuacao, config);
      const anexoUrl = await uploadPdfBlobPas(pas, `tip_${tipAutuacao.id}.pdf`, blob);

      const dataCiencia = tipAutuacao.dataRecebimento
        ? new Date(tipAutuacao.dataRecebimento)
        : new Date(tipAutuacao.dataIntimacao);
      // tipAutuacao.prazoDias, não baseLegal.recurso.dias direto: o TIP pode
      // ter sido ajustado pro prazo de multa (diasMulta, Art. 30, VI, em
      // Prudentópolis) pelo ajuste manual de prazo em Documentos — ignorar
      // esse valor e recalcular sempre do "demais casos" fazia o recurso de
      // uma multa aparecer com 5 dias a mais do que a lei permite.

      await adicionarPecas([{
        tipo: 'termo_imposicao_penalidade',
        titulo: `${PAS_PECA_TITULOS.termo_imposicao_penalidade} nº ${tipAutuacao.numeroProcesso}`,
        conteudoHtml: '',
        anexoUrl,
        origemIntimacaoId: tipAutuacao.id,
        assinadoForaDoSistema: true,
      }]);
      await lembrarRecurso(dataCiencia, tipAutuacao.prazoDias);
      await limparRascunhoPeca('despacho_encaminhamento_tip');
      toast({ title: "TIP anexado aos autos — prazo recursal em andamento" });
    } catch (e) {
      console.error('Erro ao anexar o TIP aos autos do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao anexar o TIP", description: descreverErro(e) });
    } finally {
      setIsAnexandoTip(false);
    }
  };

  const handleArquivarProcesso = async () => {
    setIsArquivando(true);
    try {
      // Também marca `arquivado` (o mesmo campo usado pra tirar da vista na
      // lista do PAS) — sem isso, encerrar o processo aqui não bastava: ele
      // continuava aparecendo em "Todos" até alguém arquivar de novo, à mão,
      // pelo menu da lista.
      await concluirArquivamento();
      await limparRascunhoPeca('despacho_arquivamento');
      toast({ title: "Processo arquivado" });
    } catch (e) {
      console.error('Erro ao arquivar o PAS:', e);
      toast({ variant: "destructive", title: "Erro ao arquivar" });
    } finally {
      setIsArquivando(false);
    }
  };

  // Escape hatch manual — pra quando a peça errada já foi excluída ANTES
  // deste recurso existir (ou numa situação que o revert automático de
  // handleExcluirPeca não cobre) e o processo ficou preso numa fase cujas
  // ações já sumiram da tela. Não apaga nem restaura peça nenhuma: só muda
  // qual etapa está "aberta", pra a autoridade poder redigir de novo o que
  // precisar. Mesmo acesso de quem já pode excluir peça (isGestor || isAutuante).
  // Só as etapas que aparecem na barra. Voltar para o Julgamento cai no ponto
  // em que ele parou (sem decisão, decidido ou com TIP).
  const faseDoJulgamento: PasFase = temTip ? 'recursal' : temJulgamento ? 'julgamento' : 'aguardando_julgamento';
  const etapasAnteriores: { rotulo: string; fase: PasFase }[] = ([
    { rotulo: 'Instauração', fase: 'instauracao' },
    { rotulo: 'Instrução', fase: 'instrucao' },
    { rotulo: 'Julgamento', fase: faseDoJulgamento },
  ] as { rotulo: string; fase: PasFase }[]).slice(0, pas.fase === 'arquivamento' ? 3 : pas.fase === 'instauracao' ? 0 : pas.fase === 'instrucao' ? 1 : 2);

  const handleVoltarEtapa = async (fase: PasFase) => {
    setIsVoltandoEtapa(true);
    try {
      await atualizarPas(pas.id, {
        fase,
        // Encerrar marca também `arquivado` (handleArquivarProcesso); reabrir desfaz.
        ...(pas.fase === 'arquivamento' ? { arquivado: false, arquivadoEm: '' } : {}),
      });
      setFaseParaVoltar(null);
      setEtapaEscolhida(null);
      setAbaEscolhida({ aba: 'andamento', fase });
      toast({ title: `O processo voltou para ${etapasAnteriores.find(e => e.fase === fase)?.rotulo || PAS_FASE_LABEL[fase]}`, description: "Nenhuma peça foi apagada." });
    } catch (e) {
      console.error('Erro ao voltar a etapa do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao voltar a etapa" });
    } finally {
      setIsVoltandoEtapa(false);
    }
  };

  // Termo de Retificação: alternativa a "Corrigir" para quando a peça já foi
  // entregue ao autuado (Título III, Cap.2, §1.1–1.2 do manual). A original
  // fica como está e um ato novo, que a cita pelo número, traz a correção.
  const handleRetificarPeca = (pecaOriginal: PasPeca) => {
    const chaveRascunho = `termo_retificacao_${pecaOriginal.numero}`;
    setRevisao({
      titulo: `${PAS_PECA_TITULOS.termo_retificacao} — Peça nº ${pecaOriginal.numero}`,
      conteudoInicial: pas.rascunhosPecas?.[chaveRascunho]?.conteudoHtml
        || textoTermoRetificacao({ pecaOriginalTitulo: pecaOriginal.titulo, pecaOriginalNumero: pecaOriginal.numero }) + pecaOriginal.conteudoHtml,
      chaveRascunho,
      onSalvarRascunho: guardarRascunhoDaRevisao,
      onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          await adicionarPeca({
            tipo: 'termo_retificacao',
            titulo: `${PAS_PECA_TITULOS.termo_retificacao} — Peça nº ${pecaOriginal.numero}`,
            conteudoHtml: conteudoFinal,
            assinaturaUrl,
            assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile,
            anexoUrl,
            refPecaId: pecaOriginal.id,
            refPecaNumero: pecaOriginal.numero,
            criadoEm: dataAto,
          });
          await limparRascunhoPeca(chaveRascunho);
          toast({ title: "Termo de retificação registrado" });
          await limparEncaminhamento();
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao retificar peça do PAS:', e);
          toast({ variant: "destructive", title: "Erro ao registrar a retificação" });
        }
      },
    });
  };

  const handleIniciarInstrucao = () => {
    const chaveRascunho = 'despacho_inicial';
    setRevisao({
      titulo: PAS_PECA_TITULOS.despacho_inicial,
      conteudoInicial: pas.rascunhosPecas?.[chaveRascunho]?.conteudoHtml
        || textoDespachoInicial({
          numeroAI,
          estabelecimento: pas.estabelecimento.fantasia,
          cnpj: pas.estabelecimento.cnpj,
          endereco: pas.estabelecimento.endereco,
          dataCiencia: dataCienciaTexto,
          autuante: pas.autuanteNome,
          termoVinculado: termoVinculado ? `${termoVinculado.tipo}${termoVinculado.numero ? ` nº ${termoVinculado.numero}` : ''}` : undefined,
          destinatario: destinatarioGestor,
        }),
      chaveRascunho,
      onSalvarRascunho: guardarRascunhoDaRevisao,
      onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          await adicionarPeca({ tipo: 'despacho_inicial', titulo: PAS_PECA_TITULOS.despacho_inicial, conteudoHtml: conteudoFinal, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, criadoEm: dataAto });
          await atualizarPas(pas.id, faseSeAvanca('instrucao'));
          await limparRascunhoPeca(chaveRascunho);
          toast({ title: "Instrução iniciada" });
          await limparEncaminhamento();
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao iniciar a instrução do PAS:', e);
          toast({ variant: "destructive", title: "Erro ao iniciar a instrução" });
        }
      },
    });
  };

  const handleEmitirDespachoInstrucao = () => {
    const ato = 'despacho_instrucao';
    setRevisao({
      titulo: PAS_PECA_TITULOS[ato],
      conteudoInicial: textoDoAto(ato),
      chaveRascunho: ato,
      onSalvarRascunho: guardarRascunhoDaRevisao,
      onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          await adicionarPeca({ tipo: ato, titulo: PAS_PECA_TITULOS[ato], conteudoHtml: conteudoFinal, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, criadoEm: dataAto });
          await depoisDoAto(ato, dataAto);
          toast({ title: "Despacho de instrução emitido" });
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao emitir o despacho de instrução do PAS:', e);
          toast({ variant: "destructive", title: "Erro ao emitir o despacho" });
        }
      },
    });
  };

  // Quadro de identificação do relatório: vai sozinho na peça.
  const identificacaoRelatorio: ItemQuadro[] = [
    { par: [['Auto de Infração nº:', numeroAI], ['Ciência em:', dataCienciaTexto]] },
    ['Autuado:', pas.estabelecimento.fantasia],
    { par: [['Endereço:', pas.estabelecimento.endereco], ['CNPJ/CPF:', pas.estabelecimento.cnpj]] },
  ];

  // Outros documentos lavrados contra o mesmo estabelecimento, entre os que
  // esta pessoa enxerga.
  const antecedentesNoSistema = (() => {
    const digitos = (s?: string) => (s || '').replace(/\D/g, '');
    const cnpj = digitos(pas.estabelecimento.cnpj);
    const nome = normalizeId(pas.estabelecimento.fantasia);
    const doCaso = [pas.autoInfracaoId, termoVinculadoIntimacao?.id, pas.tipAutuacaoId].filter(Boolean).map(String);
    return intimacoes
      .filter(i => i.status === 'finalizado' && !i.deleted && !doCaso.includes(String(i.id)))
      .filter(i => (cnpj.length >= 11 && digitos(i.cnpj) === cnpj) || (!!nome && normalizeId(i.autor || '') === nome))
      .map(i => `${i.tipoTermo || 'Documento'} nº ${i.numeroProcesso} — ${format(new Date(i.dataIntimacao), "dd/MM/yyyy")}`);
  })();

  const relatorioTemTexto = PARTES_RELATORIO.some(({ id }) => temConteudo(relatorio[id]));

  const handleAbrirRelatorio = async () => {
    if (!relatorioTemTexto) {
      let naoConformidades: Awaited<ReturnType<typeof buscarNaoConformidades>> = [];
      try {
        naoConformidades = await buscarNaoConformidades(inspecaoOrigem?.checklistData);
      } catch (e) {
        console.error('Itens da inspeção não carregados para o relatório do PAS:', e);
      }
      const inicial = relatorioInicial({
        numeroAI,
        autuado: pas.estabelecimento.fantasia,
        dataAuto: autoInfracao?.dataIntimacao ? format(new Date(autoInfracao.dataIntimacao), "dd/MM/yyyy") : undefined,
        teor: autoInfracao?.teor,
        legislacao: baseLegalComDispositivos(autoInfracao?.legislacaoBase, autoInfracao?.dispositivosTranscritos),
        termo: termoVinculado,
        naoConformidades,
        documentos: pecasDe('documento_origem').map(p => ({ numero: p.numero, titulo: p.titulo })),
      });
      setRelatorio(inicial);
      relatorioSalvoRef.current = JSON.stringify(inicial);
    }
    setIsRelatorioOpen(true);
  };

  // Fechar não perde nada: o que mudou vai para o rascunho.
  const handleFecharRelatorio = () => {
    setIsRelatorioOpen(false);
    const provasSalvas = pas.rascunhosPecas?.relatorio_instrucao?.provas?.length || 0;
    if (JSON.stringify(relatorio) !== relatorioSalvoRef.current || provasSelecionadas.length > 0 || provasRascunho.length !== provasSalvas) void handleSalvarRascunhoRelatorio();
  };

  /** 'sistema': escrito na janela de redação. 'anexo': o relatório já está
   *  pronto fora do sistema, e vale o arquivo escolhido na revisão. */
  const handleSalvarRelatorio = async (modoRelatorio: 'sistema' | 'anexo') => {
    setIsSalvandoRelatorio(true);
    try {
      // Provas entregues JUNTO com o relatório não geram Termo de Juntada
      // próprio (numeração separada) — entram como anexosAdicionais na
      // MESMA peça do relatório, que passa a citar cada uma no próprio
      // texto (textoAnexosDoRelatorio, abaixo): é a mesma entrega, mesma
      // fase processual, não autos novos por arquivo. As já salvas num
      // rascunho (provasRascunho) entram direto — foram enviadas ao Storage
      // quando o rascunho foi salvo, reenviar de novo duplicaria o arquivo.
      // Só no modo "sistema": no modo "já pronto" o campo de provas nem
      // aparece (ver painel acima), mas se sobrou algo no estado de uma
      // troca de modo anterior, não deve entrar — o único anexo desse
      // modo é o arquivo escolhido na revisão a seguir (anexoUrl).
      const anexosAdicionais: { url: string; nome: string }[] = modoRelatorio === 'sistema'
        ? provasRascunho.map((p) => ({ url: p.url, nome: p.nome }))
        : [];
      if (modoRelatorio === 'sistema') {
        for (const prova of provasSelecionadas) {
          const url = await uploadArquivoPas(pas, prova.file);
          anexosAdicionais.push({ url, nome: prova.nome });
        }
      }
      // Modo "sistema": as partes escritas na janela viram quadros (ver
      // comporRelatorio). Modo "anexo": uma frase de juntada curta e
      // automática — não pedida à autoridade — porque não HÁ outro
      // documento pra anunciar: aqui a própria peça É o termo de juntada,
      // não um relatório separado que o termo precederia.
      const tituloPeca = modoRelatorio === 'anexo'
        ? `${PAS_PECA_TITULOS.termo_juntada} — ${PAS_PECA_TITULOS.relatorio_instrucao}`
        : PAS_PECA_TITULOS.relatorio_instrucao;
      const relatorioHtml = modoRelatorio === 'anexo'
        ? 'Junto aos presentes autos o Relatório Técnico de Instrução, anexo a este termo, para os devidos fins.'
        : comporRelatorio(relatorio, identificacaoRelatorio);
      const chaveRascunho = 'relatorio_instrucao';

      setRevisao({
        titulo: tituloPeca,
        conteudoInicial: relatorioHtml,
        modoAnexo: modoRelatorio === 'anexo',
        // Rascunho só faz sentido no modo "sistema" — no modo "anexo" não
        // há redação em andamento pra guardar, o documento já está pronto.
        ...(modoRelatorio === 'sistema' ? {
          chaveRascunho,
          onSalvarRascunho: async (chave, titulo, html) => {
            // A janela de redação continua aberta por baixo: acompanha.
            const salvo = lerRelatorio(html);
            setRelatorio(salvo);
            if (await salvarRascunhoPeca(chave, titulo, html)) relatorioSalvoRef.current = JSON.stringify(salvo);
          },
        } : {}),
        onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
          try {
            const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
            // A frase que cita cada anexo entra DEPOIS da revisão — no texto
            // que a autoridade efetivamente aprovou, não no rascunho editável
            // (ela não é parte do que se redige, é o registro automático de
            // que os arquivos seguem junto).
            const conteudoComAnexos = conteudoFinal + textoAnexosDoRelatorio(anexosAdicionais.map((a) => a.nome));
            await adicionarPecas([
              // Modo "anexo": SÓ o termo de juntada — ele já é a peça
              // "relatorio_instrucao" (é o que destrava o passo seguinte
              // do processo), sem uma segunda folha de assinatura vazia
              // atrás dele. Modo "sistema": regra de ouro do manual, o
              // relatório (texto de verdade) precisa do próprio Termo de
              // Juntada imediatamente antes, mesmo sem prova em arquivo
              // (Título III, Cap.2, item 2.4, Figura 14).
              ...(modoRelatorio === 'sistema'
                ? [{ tipo: 'termo_juntada' as const, titulo: PAS_PECA_TITULOS.termo_juntada, conteudoHtml: textoTermoJuntadaInstrucao({ destinatario: destinatarioGestor, temDespacho: !!gestorResponsavel }), criadoEm: dataAto }]
                : []),
              { tipo: 'relatorio_instrucao', titulo: tituloPeca, conteudoHtml: conteudoComAnexos, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, anexosAdicionais, criadoEm: dataAto },
            ]);
            await limparRascunhoPeca(chaveRascunho);
            setRelatorio(relatorioVazio()); setProvasSelecionadas([]); setProvasRascunho([]);
            relatorioSalvoRef.current = JSON.stringify(relatorioVazio());
            setIsRelatorioOpen(false);
            toast({ title: "Relatório técnico registrado" });
            await limparEncaminhamento();
            setRevisao(null);
          } catch (e) {
            console.error('Erro ao salvar o relatório técnico do PAS:', e);
            toast({ variant: "destructive", title: "Erro ao salvar o relatório", description: descreverErro(e) });
          }
        },
      });
    } catch (e) {
      console.error('Erro ao preparar as provas do relatório técnico do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao anexar as provas" });
    } finally {
      setIsSalvandoRelatorio(false);
    }
  };

  const handleSalvarRascunhoRelatorio = async () => {
    setIsSalvandoRascunhoRelatorio(true);
    try {
      const novasProvas: { url: string; nome: string }[] = [];
      for (const prova of provasSelecionadas) {
        const url = await uploadArquivoPas(pas, prova.file);
        novasProvas.push({ url, nome: prova.nome });
      }
      const todasProvas = [...provasRascunho, ...novasProvas];
      if (await salvarRascunhoPeca('relatorio_instrucao', PAS_PECA_TITULOS.relatorio_instrucao, comporRelatorio(relatorio, identificacaoRelatorio), todasProvas)) {
        relatorioSalvoRef.current = JSON.stringify(relatorio);
      }
      setProvasRascunho(todasProvas);
      setProvasSelecionadas([]);
    } catch (e) {
      console.error('Erro ao salvar rascunho do relatório do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao salvar o rascunho" });
    } finally {
      setIsSalvandoRascunhoRelatorio(false);
    }
  };

  const handleRegistrarDefesa = async () => {
    if (!defesaArquivo) {
      toast({ variant: "destructive", title: "Anexe o arquivo da defesa" });
      return;
    }
    setIsRegistrandoDefesa(true);
    try {
      const url = await uploadArquivoPas(pas, defesaArquivo);
      // Meio-dia local (não meia-noite UTC) — "2026-09-06" interpretado como
      // UTC vira 05/09 à noite no horário do Brasil, o que podia classificar
      // errado uma defesa recebida bem na borda do prazo.
      const recebidaEm = new Date(`${defesaData}T12:00:00`);
      const tempestividade = tempestividadeDe(recebidaEm, prazoDefesaDate);
      const dataFormatada = format(recebidaEm, "dd/MM/yyyy");
      setIsDefesaDialogOpen(false);
      setDefesaArquivo(null);
      setDefesaProtocolo("");
      setRevisao({
        titulo: `${PAS_PECA_TITULOS.termo_juntada} — Defesa Administrativa`,
        conteudoInicial: textoTermoJuntadaDefesa({ tempestividade, dataRecebimento: dataFormatada, numeroProtocolo: defesaProtocolo.trim() || undefined, destinatario: destinatarioGestor }),
        onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
          try {
            // O anexo principal aqui já é a própria defesa (url, escolhida
            // antes de abrir esta revisão) — um "anexo externo" adicional só
            // reforça que o Termo em si foi tratado fora do sistema, sem
            // substituir o documento da defesa. dataAto aqui é a data do ATO
            // de juntada (quando o termo foi lavrado), diferente de
            // defesaData (quando a defesa em si foi recebida) — os dois
            // podem ser dias diferentes.
            await adicionarPeca({
              tipo: 'termo_juntada',
              titulo: `${PAS_PECA_TITULOS.termo_juntada} — Defesa Administrativa`,
              conteudoHtml: conteudoFinal,
              anexoUrl: url,
              assinaturaUrl,
              assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile,
              criadoEm: dataAto,
            });
            await atualizarPas(pas.id, { defesa: { recebidaEm: recebidaEm.toISOString(), tempestividade, anexoUrl: url } });
            await cancelarLembretePrazo(deleteInspecao, pas.agendaLembreteId);
            toast({ title: `Defesa registrada (${tempestividade})` });
            await limparEncaminhamento();
            setRevisao(null);
          } catch (e) {
            console.error('Erro ao registrar a defesa no PAS:', e);
            toast({ variant: "destructive", title: "Erro ao registrar a defesa" });
          }
        },
      });
    } catch (e) {
      console.error('Erro ao enviar o arquivo da defesa do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao anexar a defesa" });
    } finally {
      setIsRegistrandoDefesa(false);
    }
  };

  const handleGerarTermoInformacao = () => {
    const prazoFormatada = prazoDefesaDate ? format(prazoDefesaDate, "dd/MM/yyyy") : '';
    const chaveRascunho = 'termo_informacao';
    setRevisao({
      titulo: PAS_PECA_TITULOS.termo_informacao,
      conteudoInicial: pas.rascunhosPecas?.[chaveRascunho]?.conteudoHtml
        || textoTermoInformacaoSemDefesa({ numeroAI, prazoDefesaData: prazoFormatada, dataCiencia: dataCienciaTexto, municipioId: profile?.municipioId }),
      chaveRascunho,
      onSalvarRascunho: guardarRascunhoDaRevisao,
      onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          await adicionarPeca({ tipo: 'termo_informacao', titulo: PAS_PECA_TITULOS.termo_informacao, conteudoHtml: conteudoFinal, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, criadoEm: dataAto });
          await cancelarLembretePrazo(deleteInspecao, pas.agendaLembreteId);
          await limparRascunhoPeca(chaveRascunho);
          toast({ title: "Termo de Informação gerado" });
          await limparEncaminhamento();
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao gerar o Termo de Informação do PAS:', e);
          toast({ variant: "destructive", title: "Erro ao gerar o termo" });
        }
      },
    });
  };

  const handleEncaminharJulgamento = () => {
    const chaveRascunho = 'despacho_encerramento_instrucao';
    setRevisao({
      titulo: PAS_PECA_TITULOS.despacho_encerramento_instrucao,
      conteudoInicial: pas.rascunhosPecas?.[chaveRascunho]?.conteudoHtml
        || textoDespachoEncerramentoInstrucao({
          destinatario: destinatarioGestor,
          temDespacho: !!gestorResponsavel,
          relatorio: (() => { const r = pecas.find(p => p.tipo === 'relatorio_instrucao'); return r ? `Juntado aos autos (peça nº ${r.numero})` : undefined; })(),
          defesa: pas.defesa ? `Apresentada em ${format(new Date(pas.defesa.recebidaEm), "dd/MM/yyyy")} (${pas.defesa.tempestividade})` : 'Não apresentada no prazo',
        }),
      chaveRascunho,
      onSalvarRascunho: guardarRascunhoDaRevisao,
      onConfirmar: async (conteudoFinal, { assinaturaUrl, assinadoForaDoSistema, anexoExternoFile, dataAto }) => {
        try {
          const anexoUrl = await uploadAnexoExterno(pas, anexoExternoFile);
          await adicionarPeca({ tipo: 'despacho_encerramento_instrucao', titulo: PAS_PECA_TITULOS.despacho_encerramento_instrucao, conteudoHtml: conteudoFinal, assinaturaUrl, assinadoForaDoSistema: assinadoForaDoSistema || !!anexoExternoFile, anexoUrl, criadoEm: dataAto });
          await atualizarPas(pas.id, faseSeAvanca('aguardando_julgamento'));
          await limparRascunhoPeca(chaveRascunho);
          await limparEncaminhamento();
          // "Retornem-se os autos conclusos" — o próprio texto do despacho de
          // instrução já promete isso (ver textoDespachoInstrucao). Instrução
          // concluída avisa automaticamente quem emitiu aquele despacho de
          // que o processo voltou, pronto pra julgamento.
          // Chefe que assinou em papel não tem aviso para receber aqui.
          if (gestorResponsavel && !gestorResponsavel.autoridadeNome) {
            await notificarProximaAcao(
              { uid: gestorResponsavel.criadoPorUid, nome: gestorResponsavel.criadoPorNome },
              `Instrução concluída, despacho retorna para julgamento — ${pas.estabelecimento.fantasia} (nº ${pas.numeroProcesso})`
            );
          }
          toast({ title: "Encaminhado para julgamento" });
          setRevisao(null);
        } catch (e) {
          console.error('Erro ao encaminhar o PAS para julgamento:', e);
          toast({ variant: "destructive", title: "Erro ao encaminhar" });
        }
      },
    });
  };

  return (
    <div className="flex-1 bg-[#F5F2EA]">
      <DocfacilTopbar
        destaque
        title={`PAS nº ${pas.numeroProcesso}`}
        subtitle={pas.estabelecimento.fantasia}
        backHref="/pas"
        actions={
          <div className="flex items-center gap-2">
            {podeAgirNoPas && (
              <button
                type="button"
                onClick={() => setIsDadosOpen(true)}
                title="Corrigir número, autuado, endereço e datas"
                className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#0E4A44]/30 bg-white px-3 text-sm font-semibold text-[#0E4A44] transition-colors hover:border-[#0E4A44] hover:bg-[#0E4A44] hover:text-white"
              >
                <Pencil className="h-4 w-4" /> Corrigir <span className="hidden sm:inline">dados</span>
              </button>
            )}
            {(isGestor || isAutuante) && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    type="button"
                    title="Excluir processo"
                    aria-label="Excluir processo"
                    className="h-10 w-10 rounded-xl flex items-center justify-center border border-[#E4DFD1] bg-white text-[#A39D8C] hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-semibold text-xl">Excluir este PAS?</AlertDialogTitle>
                    <AlertDialogDescription>Isso apaga o processo e todas as suas peças permanentemente (não é uma lixeira). O Auto de Infração volta a ficar disponível pra abrir um PAS novo.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-xl font-semibold text-xs">Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleExcluirPas} disabled={isExcluindoPas} className="rounded-xl font-semibold text-xs bg-rose-600 hover:bg-rose-700">
                      {isExcluindoPas ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Excluir
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        }
      />

      <div className="max-w-3xl mx-auto w-full p-4 sm:p-8 space-y-6 pb-40">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <PasAbas
              ativa={abaAtiva}
              onTrocar={(aba) => setAbaEscolhida({ aba, fase: pas.fase })}
              totalPecas={pecas.length}
              // O aviso de documento de origem faltando mora nos Autos; sem este
              // sinal, ele ficaria escondido de quem só olha as Etapas.
              pendenciaNosAutos={pas.fase !== 'instauracao' && !temDocumentoOrigem}
            />
          </div>
          {podeAgirNoPas && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" aria-label="Opções do processo" className="h-[52px] shrink-0 gap-1.5 rounded-lg px-3"><MoreVertical className="h-4 w-4" /> <span className="hidden sm:inline">Opções</span></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                {pas.fase !== 'aguardando_julgamento' && (
                  <DropdownMenuItem onClick={() => setIsEncaminharOpen(true)} className="h-11 gap-2 text-sm"><Send className="h-4 w-4" /> Encaminhar para um colega</DropdownMenuItem>
                )}
                {etapasAnteriores.map((e) => (
                  <DropdownMenuItem key={e.fase} onClick={() => setFaseParaVoltar(e.fase)} className="h-11 gap-2 text-sm"><Undo2 className="h-4 w-4" /> Voltar para {e.rotulo}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {pas.responsavelAtualNome && (
          <p className="rounded-md bg-faixa px-4 py-2.5 text-sm text-tinta">O processo está com <strong>{pas.responsavelAtualNome}</strong>.</p>
        )}

        {/* As abas e as etapas ficam todas montadas, só escondidas: trocar
            não pode descartar um relatório ou uma decisão ainda sem salvar. */}
        <div role="tabpanel" id="pas-painel-andamento" aria-labelledby="pas-aba-andamento" hidden={abaAtiva !== 'andamento'}>
          <BarraEtapas etapas={resumoEtapas} vista={etapaVista} onVer={verEtapa} />

          {/* 1. INSTAURAÇÃO */}
          <ol className="mt-5 space-y-3" hidden={etapaVista !== 0}>
            <EtapaPas titulo="Inserir o Auto de Infração" descricao="É o documento que deu origem ao processo." quem="Fiscal" podeFazer={podeAgirNoPas} estado={estadoDoPasso(0)} pecas={pecasDe('documento_origem')} {...acoesDaPeca}>
              {autoInfracao ? (
                <Button onClick={handleAnexarDocumentosOrigem} disabled={isAnexandoOrigem} className="h-auto min-h-11 gap-2 whitespace-normal rounded-md bg-petroleo text-left hover:bg-petroleo-escuro">
                  {isAnexandoOrigem ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Paperclip className="h-4 w-4 shrink-0" />}
                  {termoVinculadoIntimacao ? 'Inserir auto e termo vinculado' : 'Inserir auto'}
                </Button>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-tinta">O auto não está no sistema. Anexe o arquivo escaneado.</p>
                  <Button onClick={() => setIsOrigemManualOpen(true)} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro"><Paperclip className="h-4 w-4" /> Anexar o auto</Button>
                </div>
              )}
            </EtapaPas>
            <EtapaPas titulo="Instaurar o processo" descricao="Despacho que comunica a abertura à coordenação." quem="Fiscal" podeFazer={podeAgirNoPas} estado={estadoDoPasso(1)} bloqueio={temDocumentoOrigem || instaurado ? undefined : 'Antes, insira o Auto de Infração.'} pecas={pecasDe('despacho_inicial')} {...acoesDaPeca}>
              <Button onClick={handleIniciarInstrucao} className="min-h-11 rounded-md bg-petroleo hover:bg-petroleo-escuro">Revisar e assinar</Button>
            </EtapaPas>
          </ol>

          {/* 2. INSTRUÇÃO */}
          <ol className="mt-5 space-y-3" hidden={etapaVista !== 1}>
            <EtapaPas titulo="Determinar a instrução" descricao="Despacho que pede o relatório e informa o prazo de defesa." quem="Chefe" podeFazer={podeAgirNoPas} espera={textoEspera('despacho_instrucao')} estado={estadoDoPasso(2)} bloqueio={instaurado ? undefined : 'Antes, instaure o processo.'} pecas={pecasDe('despacho_instrucao')} dica={<PasDica chave="despachoInstrucao" />} {...acoesDaPeca}>
              <AcoesDoChefe {...acoesDoChefe('despacho_instrucao')} assinar={isGestor && <Button onClick={handleEmitirDespachoInstrucao} className="min-h-11 rounded-md bg-petroleo hover:bg-petroleo-escuro">Revisar e assinar</Button>} />
            </EtapaPas>
            <EtapaPas titulo="Fazer o relatório técnico" descricao="Conte os fatos e junte as provas." quem="Fiscal" podeFazer={podeAgirNoPas} estado={estadoDoPasso(3)} bloqueio={instaurado ? undefined : 'Antes, instaure o processo.'} pecas={pecasDe('relatorio_instrucao')} dica={<PasDica chave="relatorioInstrucao" />} {...acoesDaPeca}>
              <div className="space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button onClick={handleAbrirRelatorio} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro"><Pencil className="h-4 w-4" /> {relatorioTemTexto ? 'Continuar o relatório' : 'Escrever o relatório'}</Button>
                  <Button onClick={() => handleSalvarRelatorio('anexo')} disabled={isSalvandoRelatorio} variant="outline" className="min-h-11 gap-2 rounded-md border-petroleo text-petroleo"><Paperclip className="h-4 w-4" /> Anexar pronto</Button>
                </div>
                <p className="text-sm text-grafite">{relatorioTemTexto ? 'Há um rascunho em andamento.' : 'Ele já abre preenchido com os dados do auto e da inspeção.'}</p>
              </div>
            </EtapaPas>
            <EtapaPas
              titulo="Registrar a defesa"
              descricao={prazoDefesaDate ? (prazoVencido ? `O prazo do autuado terminou em ${format(prazoDefesaDate, "dd/MM/yyyy")}.` : `O autuado pode se defender até ${format(prazoDefesaDate, "dd/MM/yyyy")}.`) : 'Junte a defesa do autuado ou registre que não houve.'}
              quem="Fiscal"
              podeFazer={podeAgirNoPas}
              estado={estadoDoPasso(4)}
              bloqueio={!instaurado ? 'Antes, instaure o processo.' : !prazoDefesaDate ? 'Falta a data de ciência do auto. Informe em "Corrigir dados", no alto da tela.' : undefined}
              pecas={pecas.filter(p => p.tipo === 'termo_informacao' || (!!p.anexoUrl && p.anexoUrl === pas.defesa?.anexoUrl))}
              dica={<PasDica chave="defesa" municipioId={profile?.municipioId} />}
              {...acoesDaPeca}
            >
              <div className="space-y-2.5">
                <p className="text-sm font-medium text-tinta">O autuado apresentou defesa?</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button onClick={() => setIsDefesaDialogOpen(true)} variant="outline" className="min-h-11 rounded-md border-petroleo text-petroleo">Sim, anexar a defesa</Button>
                  <Button onClick={handleGerarTermoInformacao} disabled={!prazoVencido} variant="outline" className="min-h-11 rounded-md border-petroleo text-petroleo">Não apresentou</Button>
                </div>
                {!prazoVencido && <p className="text-sm text-grafite">&quot;Não apresentou&quot; libera quando o prazo terminar.</p>}
              </div>
            </EtapaPas>
            <EtapaPas titulo="Enviar para julgamento" descricao="Despacho que encerra a instrução." quem="Fiscal" podeFazer={podeAgirNoPas} estado={estadoDoPasso(5)} bloqueio={!instaurado ? 'Antes, instaure o processo.' : faltaParaEncerrar ? `Antes, falta ${faltaParaEncerrar}.` : undefined} pecas={pecasDe('despacho_encerramento_instrucao')} dica={<PasDica chave="encerramentoInstrucao" />} {...acoesDaPeca}>
              <Button onClick={handleEncaminharJulgamento} className="min-h-11 rounded-md bg-petroleo hover:bg-petroleo-escuro">Revisar e assinar</Button>
            </EtapaPas>
          </ol>

          {/* 3. JULGAMENTO */}
          <ol className="mt-5 space-y-3" hidden={etapaVista !== 2}>
            <EtapaPas titulo="Julgar" descricao="Decisão em 1ª instância." quem="Chefe" podeFazer={podeAgirNoPas} espera={textoEspera('julgamento_primeira_instancia')} estado={estadoDoPasso(6)} pecas={pecasDe('julgamento_primeira_instancia')} dica={<PasDica chave="julgamento" />} {...acoesDaPeca}>
              <div className="space-y-4">
                {!podeEmitirJulgamento && (
                  <p className="text-sm text-tinta">Pode adiantar o texto. Para assinar, falta {faltaParaEncerrar}.</p>
                )}
                {rascunhoJulgamento && !julgamentoFundamentacao && !julgamentoDecisao ? (
                  <p className="text-sm text-grafite">O texto já está salvo. Para mudar, toque em &quot;{isGestor ? 'Revisar e assinar' : esperaDoAto('julgamento_primeira_instancia') ? 'Alterar ou imprimir' : 'Preparar para o chefe'}&quot;.</p>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Label htmlFor="jul-fund" className="text-sm text-tinta">Fundamentação</Label>
                        {!julgamentoFundamentacao.trim() && <Button type="button" variant="outline" size="sm" onClick={preencherFundamentacao} className="h-10 rounded-md">Começar com os dados do processo</Button>}
                      </div>
                      <Textarea id="jul-fund" value={julgamentoFundamentacao} onChange={(e) => setJulgamentoFundamentacao(e.target.value)} rows={7} placeholder="Análise dos fatos, das provas e da lei" className="rounded-md" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Label htmlFor="jul-dec" className="text-sm text-tinta">Decisão</Label>
                        <div className="flex gap-2">
                          {DECISOES_PRONTAS.map((d) => <Button key={d.rotulo} type="button" variant="outline" size="sm" onClick={() => setJulgamentoDecisao(d.texto(numeroAI))} className="h-10 rounded-md">{d.rotulo}</Button>)}
                        </div>
                      </div>
                      <Textarea id="jul-dec" value={julgamentoDecisao} onChange={(e) => setJulgamentoDecisao(e.target.value)} rows={3} placeholder="Procedente ou improcedente, e a penalidade" className="rounded-md" />
                      {!isGestor && <p className="text-sm text-grafite">O resultado e a penalidade são decisão do chefe. Você só adianta o texto.</p>}
                    </div>
                  </>
                )}
                <AcoesDoChefe
                  {...acoesDoChefe('julgamento_primeira_instancia')}
                  travado={!podeEmitirJulgamento}
                  assinar={isGestor && (
                    <Button onClick={handleEmitirJulgamento} disabled={!podeEmitirJulgamento || isEmitindoJulgamento} className="min-h-11 rounded-md bg-petroleo hover:bg-petroleo-escuro">
                      {isEmitindoJulgamento ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Revisar e assinar
                    </Button>
                  )}
                />
              </div>
            </EtapaPas>
            <EtapaPas
              titulo="Aplicar a penalidade (TIP)"
              descricao={encerrado && !temTip ? 'Não houve penalidade neste processo.' : 'Termo de Imposição de Penalidade.'}
              quem="Chefe"
              podeFazer={podeAgirNoPas}
              espera={tipAutuacao ? undefined : textoEspera('despacho_encaminhamento_tip')}
              estado={estadoDoPasso(7)}
              bloqueio={temJulgamento ? undefined : 'Antes, é preciso julgar.'}
              pecas={pecasDe('despacho_encaminhamento_tip', 'termo_imposicao_penalidade')}
              dica={<PasDica chave="tip" municipioId={profile?.municipioId} />}
              {...acoesDaPeca}
            >
              {tipAutuacao ? (
                <div className="space-y-3">
                  <p className="text-sm text-tinta">O TIP nº {tipAutuacao.numeroProcesso} foi criado em Autuações. Assine lá e depois junte aos autos.</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button variant="outline" onClick={() => router.push(`/intimacoes/${tipAutuacao.id}`)} className="min-h-11 gap-2 rounded-md border-petroleo text-petroleo">1. Abrir e assinar <ExternalLink className="h-4 w-4" /></Button>
                    <Button onClick={handleAnexarTip} disabled={isAnexandoTip} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
                      {isAnexandoTip && <Loader2 className="h-4 w-4 animate-spin" />} 2. Juntar aos autos
                    </Button>
                  </div>
                </div>
              ) : houvePenalidade || esperaDoAto('despacho_encaminhamento_tip') ? (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-tinta">Despacho do chefe que manda fazer o TIP:</p>
                  <AcoesDoChefe
                    {...acoesDoChefe('despacho_encaminhamento_tip')}
                    assinar={isGestor && (
                      <Button onClick={handleEncaminharTip} disabled={isEncaminhandoTip} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
                        {isEncaminhandoTip && <Loader2 className="h-4 w-4 animate-spin" />} Revisar e assinar
                      </Button>
                    )}
                  />
                  <div className="flex flex-wrap items-center gap-2 border-t border-cartao-borda pt-3">
                    <p className="text-sm text-grafite">O TIP já foi feito e assinado no papel?</p>
                    <Button type="button" variant="outline" onClick={() => setAtoAnexando('termo_imposicao_penalidade')} className="min-h-11 gap-2 rounded-md"><Paperclip className="h-4 w-4" /> Anexar o TIP</Button>
                  </div>
                  {!esperaDoAto('despacho_encaminhamento_tip') && (
                    <Button type="button" variant="ghost" onClick={() => setHouvePenalidade(false)} className="min-h-11 rounded-md px-2 text-petroleo">Voltar: não houve penalidade</Button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-sm font-medium text-tinta">A decisão aplicou penalidade?</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button type="button" variant="outline" onClick={() => setHouvePenalidade(true)} className="min-h-11 rounded-md border-petroleo text-petroleo">Sim, fazer o TIP</Button>
                    <Button type="button" variant="outline" onClick={() => verEtapa(3)} className="min-h-11 rounded-md border-petroleo text-petroleo">Não, ir para o arquivamento</Button>
                  </div>
                </div>
              )}
            </EtapaPas>
          </ol>

          {/* 4. ARQUIVAMENTO */}
          <ol className="mt-5 space-y-3" hidden={etapaVista !== 3}>
            <EtapaPas
              titulo={encerrado ? 'Processo arquivado' : 'Arquivar o processo'}
              descricao="Encerra o processo e guarda na lista de arquivados."
              quem="Chefe"
              podeFazer={podeAgirNoPas}
              espera={textoEspera('despacho_arquivamento')}
              // Aberta por aqui (sem penalidade), a ação já aparece pronta.
              estado={!encerrado && temJulgamento ? 'atual' : estadoDoPasso(8)}
              bloqueio={temJulgamento ? undefined : 'Antes, é preciso julgar.'}
              pecas={pecasDe('despacho_arquivamento')}
              {...acoesDaPeca}
            >
              <div className="space-y-3">
                {!temTip && <p className="text-sm text-tinta">Este processo está sem TIP. Arquive só se a decisão não aplicou penalidade.</p>}
                <AcoesDoChefe {...acoesDoChefe('despacho_arquivamento')} assinar={isGestor && (
                  <Button type="button" onClick={handleArquivarProcesso} disabled={isArquivando} className="min-h-11 gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro">
                    {isArquivando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />} Arquivar
                  </Button>
                )} />
                {!isGestor && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-cartao-borda pt-3">
                    <p className="text-sm text-grafite">A decisão já mandou arquivar?</p>
                    <Button type="button" variant="outline" onClick={handleArquivarPorDecisao} className="min-h-11 gap-2 rounded-md"><Archive className="h-4 w-4" /> Arquivar conforme a decisão</Button>
                  </div>
                )}
              </div>
            </EtapaPas>
          </ol>

          {etapaVista !== etapaAtual && !encerrado && (
            <Button type="button" variant="outline" onClick={() => setEtapaEscolhida(null)} className="mt-4 min-h-11 rounded-md">Ir para o passo de agora</Button>
          )}
        </div>

        {/* Autos: o que já foi lavrado — consulta, não ação. */}
        <div role="tabpanel" id="pas-painel-autos" aria-labelledby="pas-aba-autos" hidden={abaAtiva !== 'autos'} className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <FolderOpenTraco aria-hidden strokeWidth={1.5} className="h-4 w-4 text-dourado shrink-0" />
              <h2 className="text-xs font-semibold tracking-wide text-[#9C7A3C]">Autos do processo</h2>
            </div>
            {/* UMA ação à vista, o resto atrás de um menu.

                Eram até seis botões iguais em fileira — "Processo Completo"
                tinha o mesmo peso visual de "Etapa 2", e a linha virava uma
                parede de retângulos idênticos. Baixar o processo completo é o
                que se faz quase sempre; baixar uma etapa isolada é exceção.

                A "Etiqueta de Capa" saiu da linha de frente: é a folha para
                colar na pasta FÍSICA, e este módulo existe para a tramitação
                ser online. Segue no menu, para quem ainda monta a pasta. */}
            <div className="flex flex-wrap items-center gap-2">
              {isBaixandoPdf && progressoPdf && (
                <span className="text-[11px] text-[#6B6659] tabular-nums">folha {progressoPdf}</span>
              )}
              {/* Sempre disponível, em qualquer fase — não só na Instrução.
                  Um fato novo pode surgir a qualquer momento do processo
                  (uma liminar da Justiça, o levantamento de uma interdição,
                  um ofício recebido no Julgamento ou na fase Recursal) e os
                  autos precisam poder registrar isso sem esperar o processo
                  "voltar" pra Instrução. */}
              <Button type="button" variant="outline" size="sm" onClick={() => setIsJuntadaOpen(true)} className="h-10 rounded-md gap-1.5 text-sm">
                <Paperclip className="h-4 w-4" /> <span>Juntar<span className="hidden sm:inline"> documento</span></span>
              </Button>
              {pecas.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleBaixarProcessoCompleto}
                  disabled={isBaixandoPdf}
                  className="h-9 rounded-xl gap-2 text-xs font-bold bg-[#0E4A44] hover:bg-[#0B3A35]"
                >
                  {isBaixandoPdf && nomeArquivoBaixar === "Processo Completo" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                  Baixar processo
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline" size="sm" className="h-9 w-9 rounded-xl p-0 shrink-0" title="Outros downloads">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  {etapasParaDownload.map((etapa) => (
                    <DropdownMenuItem key={etapa.key} disabled={isBaixandoPdf} onClick={() => iniciarDownload(etapa.pecas, etapa.label)} className="gap-2 text-xs">
                      <FileDown className="h-4 w-4 shrink-0 text-[#A39D8C]" /> {etapa.label}
                    </DropdownMenuItem>
                  ))}
                  {etapasParaDownload.length > 0 && <DropdownMenuSeparator />}
                  <DropdownMenuItem disabled={isBaixandoCapa} onClick={handleBaixarEtiquetaCapa} className="gap-2 text-xs">
                    {isBaixandoCapa ? <Loader2 className="h-4 w-4 animate-spin" /> : <Landmark className="h-4 w-4 shrink-0 text-[#A39D8C]" />}
                    Etiqueta de capa (pasta física)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          {/* Só aparece fora da Instauração — dentro dela, o passo 1 da régua
              já é este mesmo botão (ver pas.fase === 'instauracao' acima).
              Aqui é só pra alcançar processos abertos antes deste passo
              existir, já em fases mais adiante. */}
          {pas.fase !== 'instauracao' && autoInfracao && !temDocumentoOrigem && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-xs text-amber-800">
                O Auto de Infração{termoVinculadoIntimacao ? ' e o termo vinculado' : ''} que deram origem a este PAS ainda não estão anexados nos autos.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAnexarDocumentosOrigem}
                disabled={isAnexandoOrigem}
                className="h-8 rounded-xl text-xs shrink-0 border-amber-300 bg-white text-amber-800 hover:bg-amber-100"
              >
                {isAnexandoOrigem ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <Paperclip className="h-3.5 w-3.5 mr-1.5" />}
                Anexar documento de origem
              </Button>
            </div>
          )}
          {/* Mesmo aviso do passo 1 da Instauração (ver acima), repetido
              aqui porque um processo pode chegar a fases mais adiante sem o
              documento de origem (ex.: aberto antes deste passo existir) —
              sem isso, faltando o Auto de Infração digital nesta fase, a
              tela não dizia nada e não dava nenhum jeito de destravar. */}
          {pas.fase !== 'instauracao' && !autoInfracao && !temDocumentoOrigem && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-xs text-amber-800">
                O Auto de Infração de origem não foi encontrado (excluído, ou processo sem vínculo digital). Se ele existe em papel, insira o arquivo escaneado manualmente.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsOrigemManualOpen(true)}
                className="h-8 rounded-xl text-xs shrink-0 border-amber-300 bg-white text-amber-800 hover:bg-amber-100"
              >
                <Paperclip className="h-3.5 w-3.5 mr-1.5" /> Inserir manualmente
              </Button>
            </div>
          )}
          {pecas.length === 0 ? (
            <p className="text-sm text-[#A39D8C] px-1">Nenhuma peça ainda.</p>
          ) : (
            /* AS PEÇAS AGRUPADAS PELA ETAPA EM QUE NASCERAM.

               Era uma lista corrida: vinte peças numeradas em sequência, sem
               dizer onde a Instauração termina e a Instrução começa. Num
               processo com defesa, juntadas e retificações, achar "a peça do
               julgamento" exigia ler os títulos um por um.

               O agrupamento é o mesmo do download por etapa (etapasParaDownload),
               e é posicional de propósito: as peças não guardam a fase em que
               foram lavradas, e agrupar por TIPO misturaria etapas — um Termo de
               Juntada existe tanto na Instrução quanto no Julgamento. */
            <div className="space-y-4">
              {etapasParaDownload.map((etapa) => {
                const cor = CORES_ETAPA[etapa.key] || CORES_ETAPA.posTip;
                return (
                <div key={etapa.key} className="rounded-xl border border-[#E4DFD1] bg-white overflow-hidden shadow-sm">
                  <div className={cn("flex items-center justify-between gap-2 px-4 py-2", cor.fundo)}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={cn("h-3 w-1 rounded-full shrink-0", cor.barra)} />
                      <h3 className={cn("text-[11px] font-semibold truncate", cor.texto)}>{cor.rotulo}</h3>
                      <span className="text-[10px] font-bold tabular-nums text-[#A39D8C] shrink-0">{etapa.pecas.length}</span>
                    </div>
                    <button
                      type="button"
                      disabled={isBaixandoPdf}
                      onClick={() => iniciarDownload(etapa.pecas, etapa.label)}
                      title={`Baixar as peças de ${cor.rotulo}`}
                      aria-label={`Baixar as peças de ${cor.rotulo}`}
                      className="shrink-0 h-10 w-10 rounded-xl flex items-center justify-center text-[#6B6659] hover:bg-white/70 transition-colors disabled:opacity-40"
                    >
                      <FileDown className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="divide-y divide-[#F1EEE4]">
              {etapa.pecas.map((peca) => {
                // A original nunca é alterada — só marcada visualmente com a
                // peça de retificação que a corrigiu (ver handleRetificarPeca).
                const retificadaPor = pecas.find(p => p.refPecaId === peca.id);
                return (
                <details key={peca.id} className="group">
                  <summary className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 px-4 py-3 cursor-pointer list-none sm:flex-nowrap">
                    <span className="h-6 w-6 rounded-full bg-[#F5F2EA] text-[#6B6659] text-[11px] font-semibold flex items-center justify-center shrink-0">{peca.numero}</span>
                    {/* No celular o título ocupa a linha toda, sem corte, e os botões descem. */}
                    <div className="min-w-0 flex-1 basis-[calc(100%-2.5rem)] sm:basis-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-[#262420] sm:truncate">{peca.titulo}</p>
                        {!!peca.correcoes && <Badge variant="outline" className="h-5 shrink-0 border-none bg-[#E4EEEC] px-1.5 text-[11px] font-medium text-[#0E4A44]">Corrigida</Badge>}
                        {retificadaPor && (
                          <Badge variant="outline" className="text-[9px] font-medium h-[18px] px-1.5 border-none bg-amber-50 text-amber-700 shrink-0">
                            Retificada pela peça nº {retificadaPor.numero}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#6B6659]">{peca.autoridadeNome ? `Assinada por ${peca.autoridadeNome}, juntada por ${peca.criadoPorNome}` : peca.criadoPorNome} — {format(new Date(peca.criadoEm), peca.autoridadeNome ? "dd/MM/yyyy" : "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</p>
                    </div>
                    {/* À vista, o que se faz sempre: ver e corrigir. O resto no menu. */}
                    <Button type="button" variant="outline" size="sm" onClick={(e) => { e.preventDefault(); verPeca(peca); }} aria-label={`Ver a peça nº ${peca.numero}`} title="Ver" className="h-10 w-10 shrink-0 rounded-md p-0 text-[#0E4A44]">
                      <Eye className="h-5 w-5" />
                    </Button>
                    {podeCorrigir(peca) && (
                      <Button type="button" variant="outline" size="sm" onClick={(e) => { e.preventDefault(); setPecaEmCorrecao(peca); }} aria-label={`Corrigir a peça nº ${peca.numero}`} title="Corrigir" className="h-10 shrink-0 gap-1.5 rounded-md px-2.5 text-[#0E4A44]">
                        <Pencil className="h-4 w-4" /> Corrigir
                      </Button>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button type="button" variant="ghost" size="sm" aria-label={`Mais opções da peça nº ${peca.numero}`} className="h-10 w-9 shrink-0 rounded-md p-0 text-[#6B6659]"><MoreVertical className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      {/* O menu vive dentro do <summary>: sem isto, cada clique
                          nele também abriria ou fecharia a peça. */}
                      <DropdownMenuContent align="end" className="w-60" onClick={(e) => e.stopPropagation()}>
                        {peca.anexoUrl ? (
                          <DropdownMenuItem className="h-10 gap-2 text-sm" onClick={() => window.open(peca.anexoUrl, '_blank', 'noopener')}><Paperclip className="h-4 w-4" /> Abrir o anexo</DropdownMenuItem>
                        ) : null}
                        <DropdownMenuItem className="h-10 gap-2 text-sm" disabled={isBaixandoPdf} onClick={() => handleBaixarPeca(peca)}><FileDown className="h-4 w-4" /> Baixar em PDF</DropdownMenuItem>
                        {!!peca.correcoes && (
                          <DropdownMenuItem className="h-10 gap-2 text-sm" onClick={() => setPecaComVersoes(peca)}><History className="h-4 w-4" /> Versões anteriores</DropdownMenuItem>
                        )}
                        {podeAgirNoPas && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="h-10 gap-2 text-sm" disabled={pecas[0]?.id === peca.id} onClick={() => handleMoverPeca(peca, -1)}><ArrowUp className="h-4 w-4" /> Mover para cima</DropdownMenuItem>
                            <DropdownMenuItem className="h-10 gap-2 text-sm" disabled={pecas[pecas.length - 1]?.id === peca.id} onClick={() => handleMoverPeca(peca, 1)}><ArrowDown className="h-4 w-4" /> Mover para baixo</DropdownMenuItem>
                            {peca.tipo !== 'documento_origem' && !ehPecaSoLegendaDeAnexo(peca) && !retificadaPor && (
                              <DropdownMenuItem className="h-10 gap-2 text-sm" onClick={() => handleRetificarPeca(peca)}><FilePen className="h-4 w-4" /> Lavrar termo de retificação</DropdownMenuItem>
                            )}
                            {podeExcluirPeca && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="h-10 gap-2 text-sm text-rose-600" onClick={() => setPecaParaExcluir(peca)}><Trash2 className="h-4 w-4" /> Excluir dos autos</DropdownMenuItem>
                              </>
                            )}
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <ChevronDown className="h-4 w-4 text-[#C4BEAC] shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-4 pb-4 space-y-2">
                    <div className="text-sm text-[#3F3B33] leading-relaxed pl-9" dangerouslySetInnerHTML={{ __html: sanitizeHtml(peca.conteudoHtml) }} />
                    {peca.refPecaNumero && (
                      <p className="text-xs text-[#A39D8C] pl-9">Retifica a peça nº {peca.refPecaNumero}.</p>
                    )}
                    <div className="flex items-center gap-3 pl-9 pt-1">
                      {peca.anexoUrl && (
                        <a href={peca.anexoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E4A44] hover:underline">
                          <Download className="h-3.5 w-3.5" /> Baixar anexo
                        </a>
                      )}
                      {peca.anexosAdicionais?.map((anexo, i) => (
                        <a key={i} href={anexo.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E4A44] hover:underline">
                          <Download className="h-3.5 w-3.5" /> {anexo.nome}
                        </a>
                      ))}
                    </div>
                  </div>
                </details>
                );
              })}
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Dialog open={isDefesaDialogOpen} onOpenChange={setIsDefesaDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Registrar defesa recebida</DialogTitle>
            <DialogDescription>Anexe o documento e informe a data em que a defesa foi recebida/protocolada — o sistema classifica sozinho tempestiva ou intempestiva.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-[#6B6659]">Data de recebimento</Label>
              <Input type="date" value={defesaData} onChange={(e) => setDefesaData(e.target.value)} className="h-10 rounded-xl border-[#E4DFD1]" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-[#6B6659]">Nº de protocolo (opcional)</Label>
              <Input value={defesaProtocolo} onChange={(e) => setDefesaProtocolo(e.target.value)} placeholder="Ex.: 123/2026" className="h-10 rounded-xl border-[#E4DFD1]" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-[#6B6659]">Arquivo da defesa</Label>
              <input ref={defesaArquivoRef} type="file" className="hidden" onChange={(e) => setDefesaArquivo(e.target.files?.[0] || null)} />
              <Button type="button" variant="outline" onClick={() => defesaArquivoRef.current?.click()} className="w-full h-10 rounded-xl justify-start gap-2 text-[#6B6659]">
                <Paperclip className="h-4 w-4" /> {defesaArquivo ? defesaArquivo.name : "Escolher arquivo"}
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDefesaDialogOpen(false)} className="rounded-xl">Cancelar</Button>
            <Button onClick={handleRegistrarDefesa} disabled={isRegistrandoDefesa} className="rounded-xl bg-[#0E4A44] hover:bg-[#0B3A35]">
              {isRegistrandoDefesa ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Registrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PasPecaVisualizarDialog
        peca={pecaEmLeitura}
        onFechar={() => setPecaEmLeitura(null)}
        onBaixar={(peca) => { setPecaEmLeitura(null); handleBaixarPeca(peca); }}
        onCorrigir={pecaEmLeitura && podeCorrigir(pecaEmLeitura) ? () => { setPecaEmCorrecao(pecaEmLeitura); setPecaEmLeitura(null); } : undefined}
        baixando={isBaixandoPdf}
        config={config}
        numeroProcesso={pas.numeroProcesso}
        autuado={pas.estabelecimento.fantasia}
        cnpj={pas.estabelecimento.cnpj}
        nomeMunicipioExibicao={nomeMunicipioExibicao}
      />

      <PasPecaReviewDialog
        revisao={revisao}
        onFechar={() => setRevisao(null)}
        numeroProcesso={pas.numeroProcesso}
        autuado={pas.estabelecimento.fantasia}
        cnpj={pas.estabelecimento.cnpj}
        nomeMunicipioExibicao={nomeMunicipioExibicao}
        nomeAssinante={profile?.displayName || 'Fiscal'}
        logoUrl={config.logoUrl}
        headerRichText={config.headerRichText}
        secretaria={config.secretaria}
        departamento={config.departamento}
      />

      <PasEncaminharDialog
        open={isEncaminharOpen}
        onOpenChange={setIsEncaminharOpen}
        onEscolher={handleEscolherEncaminhamento}
      />

      <PasPrepararDialog ato={atoPreparando} chefe={(atoPreparando && esperaDoAto(atoPreparando.ato)) || chefe} identificacao={identificacao} onSalvar={handleSalvarPreparado} onFechar={() => setAtoPreparando(null)} />

      <PasAnexarAssinadoDialog
        titulo={atoAnexando && PAS_PECA_TITULOS[atoAnexando]}
        pedeCiencia={atoAnexando === 'termo_imposicao_penalidade'}
        chefe={(atoAnexando && esperaDoAto(atoAnexando)) || chefe}
        onJuntar={handleJuntarAssinado}
        onFechar={() => setAtoAnexando(null)}
      />

      <PasDadosDialog pas={pas} aberto={isDadosOpen} numeroEhDoAuto={numeroEhDoAuto} onFechar={() => setIsDadosOpen(false)} onSalvar={handleSalvarDados} />

      <PasCorrigirPecaDialog
        peca={pecaEmCorrecao}
        soAnexo={!!pecaEmCorrecao && (pecaEmCorrecao.tipo === 'documento_origem' || ehPecaSoLegendaDeAnexo(pecaEmCorrecao))}
        identificacao={identificacao}
        enviarArquivo={(file) => uploadArquivoPas(pas, file)}
        onSalvar={handleSalvarCorrecao}
        onFechar={() => setPecaEmCorrecao(null)}
      />

      <PasVersoesDialog peca={pecaComVersoes} buscar={buscarVersoes} identificacao={identificacao} onFechar={() => setPecaComVersoes(null)} />

      <PasJuntadaDialog
        aberto={isJuntadaOpen}
        podeJuntarDefesa={podeAgirNoPas && instaurado && !temDefesaOuInformacao && !!prazoDefesaDate}
        onFechar={() => setIsJuntadaOpen(false)}
        onDefesa={() => setIsDefesaDialogOpen(true)}
        onContinuar={handleContinuarJuntada}
      />

      <AlertDialog open={!!faseParaVoltar} onOpenChange={(v) => { if (!v && !isVoltandoEtapa) setFaseParaVoltar(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Voltar para {etapasAnteriores.find(e => e.fase === faseParaVoltar)?.rotulo}?</AlertDialogTitle>
            <AlertDialogDescription>Só a etapa do processo muda. Nenhuma peça é apagada.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isVoltandoEtapa}>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={isVoltandoEtapa} onClick={(e) => { e.preventDefault(); if (faseParaVoltar) handleVoltarEtapa(faseParaVoltar); }}>
              {isVoltandoEtapa ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Voltar etapa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={isOrigemManualOpen}
        onOpenChange={(open) => {
          setIsOrigemManualOpen(open);
          if (!open) { setOrigemManualNumero(""); setOrigemManualArquivo(null); }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Inserir Auto de Infração manualmente</DialogTitle>
            <DialogDescription>Use quando o Auto de Infração que deu origem a este PAS não existe no sistema (foi excluído) ou foi lavrado em papel. Anexe o arquivo escaneado — ele entra nos autos como o documento de origem, no lugar da busca automática.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-[#6B6659]">Número do Auto de Infração (opcional)</Label>
              <Input value={origemManualNumero} onChange={(e) => setOrigemManualNumero(e.target.value)} placeholder="Ex.: 0012/2026" className="rounded-xl border-[#E4DFD1]" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase text-[#6B6659]">Arquivo (foto ou PDF do documento)</Label>
              <input ref={origemManualArquivoRef} type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => setOrigemManualArquivo(e.target.files?.[0] || null)} />
              {origemManualArquivo ? (
                <div className="flex items-center gap-2 h-10 px-3 rounded-xl border border-[#E4DFD1] bg-white">
                  <Paperclip className="h-4 w-4 text-[#6B6659] shrink-0" />
                  <span className="flex-1 text-sm text-[#262420] truncate">{origemManualArquivo.name}</span>
                  <span className="text-[11px] text-[#A39D8C] shrink-0 tabular-nums">{Math.round(origemManualArquivo.size / 1024)} KB</span>
                  <button type="button" onClick={() => setOrigemManualArquivo(null)} title="Remover arquivo" aria-label="Remover arquivo" className="shrink-0 h-9 w-9 -mr-1.5 flex items-center justify-center rounded-xl hover:bg-[#F5F2EA]">
                    <X className="h-4 w-4 text-[#A39D8C] hover:text-rose-500" />
                  </button>
                </div>
              ) : (
                <Button type="button" variant="outline" onClick={() => origemManualArquivoRef.current?.click()} className="w-full h-10 rounded-xl justify-start gap-2 text-[#6B6659]">
                  <Paperclip className="h-4 w-4" /> Escolher arquivo
                </Button>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOrigemManualOpen(false)} className="rounded-xl">Cancelar</Button>
            <Button onClick={handleSalvarOrigemManual} disabled={isSalvandoOrigemManual} className="rounded-xl bg-[#0E4A44] hover:bg-[#0B3A35]">
              {isSalvandoOrigemManual ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Inserir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PasRelatorioDialog
        aberto={isRelatorioOpen}
        numeroProcesso={pas.numeroProcesso}
        identificacao={[
          { rotulo: 'Auto de Infração nº:', valor: numeroAI },
          { rotulo: 'Ciência em:', valor: dataCienciaTexto },
          { rotulo: 'Autuado:', valor: pas.estabelecimento.fantasia },
          { rotulo: 'CNPJ/CPF:', valor: pas.estabelecimento.cnpj },
          { rotulo: 'Endereço:', valor: pas.estabelecimento.endereco },
        ]}
        texto={relatorio}
        onMudar={(parte, html) => setRelatorio((r) => ({ ...r, [parte]: html }))}
        provas={[...provasRascunho, ...provasSelecionadas].map((p) => p.nome)}
        onAnexarProva={(file) => { setProvaParaNomear(file); setNomeProvaParaNomear(sugerirNomeDocumento(file.name)); }}
        onRemoverProva={(i) => {
          if (i < provasRascunho.length) setProvasRascunho((l) => l.filter((_, j) => j !== i));
          else setProvasSelecionadas((l) => l.filter((_, j) => j !== i - provasRascunho.length));
        }}
        enviarFoto={(file) => uploadArquivoPas(pas, file)}
        urlDoAuto={pecasDe('documento_origem')[0]?.anexoUrl}
        antecedentes={antecedentesNoSistema}
        salvando={isSalvandoRascunhoRelatorio}
        onSalvarRascunho={handleSalvarRascunhoRelatorio}
        revisando={isSalvandoRelatorio}
        onRevisar={() => handleSalvarRelatorio('sistema')}
        onFechar={handleFecharRelatorio}
      />

      <Dialog open={!!provaParaNomear} onOpenChange={(open) => { if (!open) { setProvaParaNomear(null); setNomeProvaParaNomear(""); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Como identificar este documento?</DialogTitle>
            <DialogDescription>
              O nome do arquivo ("{provaParaNomear?.name}") não vira o nome do documento nos autos — digite como ele deve ser identificado no texto do relatório.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Label className="text-xs font-semibold uppercase text-[#6B6659]">Nome do documento</Label>
            <Input
              autoFocus
              value={nomeProvaParaNomear}
              onChange={(e) => setNomeProvaParaNomear(e.target.value)}
              placeholder="Ex.: Nota fiscal do produto apreendido"
              className="rounded-xl border-[#E4DFD1] mt-1.5"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setProvaParaNomear(null); setNomeProvaParaNomear(""); }} className="rounded-xl">Cancelar</Button>
            <Button
              disabled={!nomeProvaParaNomear.trim()}
              onClick={() => {
                if (!provaParaNomear) return;
                setProvasSelecionadas(prev => [...prev, { file: provaParaNomear, nome: nomeProvaParaNomear.trim() }]);
                setProvaParaNomear(null);
                setNomeProvaParaNomear("");
              }}
              className="rounded-xl bg-[#0E4A44] hover:bg-[#0B3A35]"
            >
              Anexar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!pecaParaExcluir} onOpenChange={(aberto) => { if (!aberto && !isExcluindoPeca) setPecaParaExcluir(null); }}>
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-semibold text-xl">Excluir a peça nº {pecaParaExcluir?.numero}?</AlertDialogTitle>
            <AlertDialogDescription>
              {pecaParaExcluir?.titulo} — juntada por {pecaParaExcluir?.criadoPorNome}.
              {' '}Use isso só para documento errado ou duplicado: a peça é apagada de vez (não é lixeira) e as seguintes são renumeradas.
              {pecaParaExcluir?.anexoUrl ? ' O arquivo anexado deixa de aparecer nos autos e no PDF.' : ''}
              {' '}{pecaParaExcluir && PAS_FASE_APOS_PECA[pecaParaExcluir.tipo]
                ? 'Se esta era a peça que abriu a etapa atual, a etapa volta sozinha para a anterior, liberando os botões pra redigir de novo.'
                : 'Se esta peça era a que abriu a fase atual, use "Voltar etapa" (no card de ações) pra destravar as ações da fase anterior.'}
              {' '}Para consertar um erro, prefira "Corrigir": a peça continua nos autos e a versão anterior fica guardada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isExcluindoPeca} className="rounded-xl font-semibold text-xs">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleExcluirPeca(); }}
              disabled={isExcluindoPeca}
              className="rounded-xl font-semibold text-xs bg-rose-600 hover:bg-rose-700"
            >
              {isExcluindoPeca ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modelo de impressão — sempre montado, fora da tela, reaproveitando o
          cabeçalho/rodapé institucional (Identidade Municipal). Aceita 1 peça
          (download avulso) ou várias (processo completo/etapa). Cada
          `data-pdf-doc` é um documento dos autos e sempre começa numa folha
          nova: capa, depois o 1º despacho, e assim por diante — o
          renderPasIntoPdf quebra o conteúdo de cada documento em folhas A4 e
          numera tudo de forma contínua a partir da capa. */}
      <div style={{ position: 'fixed', left: -99999, top: 0 }} aria-hidden="true">
        <div ref={printRef} className="document-paper h-auto bg-white">
          {/* Identificação do processo (nº/autuado) entrou aqui dentro do
              timbre — que é capturado uma vez só e estampado em TODA folha do
              PDF (ver renderPasIntoPdf) — em vez de ser um `data-pdf-block`
              repetido no início de cada peça. Era subdivisão redundante: só
              aparecia na 1ª folha de cada peça (nunca nas de continuação),
              consumia espaço do orçamento de paginação de toda peça curta, e
              já é a mesma autuação/estabelecimento do início ao fim do
              processo. Mesmo tratamento já usado na autuação e no roteiro. */}
          <div data-pdf-header className="mb-1 pb-2 border-none" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
            <div className="flex flex-row items-center justify-between gap-6">
              <PasTimbreOficial
                logoUrl={config.logoUrl}
                headerRichText={config.headerRichText}
                secretaria={config.secretaria}
                departamento={config.departamento}
                nomeMunicipioExibicao={nomeMunicipioExibicao}
                tamanho="pdf"
              />
            </div>
            <div className="text-[9pt] mt-2 pt-2 border-t border-stone-200">
              <p><strong>Processo Administrativo Sanitário nº:</strong> {pas.numeroProcesso}</p>
              <p><strong>Autuado:</strong> {pas.estabelecimento.fantasia}{pas.estabelecimento.cnpj ? ` — CNPJ: ${pas.estabelecimento.cnpj}` : ''}</p>
            </div>
          </div>

          {/* Capa — só entra no PDF de etapa/processo completo (download
              avulso de uma peça não precisa dela). Mesmo conteúdo da
              Etiqueta de Capa avulsa, mas já dentro do próprio arquivo,
              pronta pra imprimir junto — era exatamente o que faltava:
              baixar a etapa já vinha com todos os documentos em ordem, só
              não vinha com a capa junto. */}
          {incluirCapaNoDownload && pecasParaBaixar && pecasParaBaixar.length > 0 && (
            <div data-pdf-doc>
              <div data-pdf-block className="text-center" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
                <p className="text-[19pt] font-black uppercase tracking-tight mt-6">Processo Administrativo Sanitário</p>
                <p className="text-[14pt] font-bold mt-1.5 text-stone-700">Nº {pas.numeroProcesso}</p>
                <p className="text-[9.5pt] uppercase tracking-widest mt-1 text-stone-400">{nomeArquivoBaixar}</p>
                <div className="w-16 h-px bg-stone-300 mx-auto mt-8" />
                {/* Rótulo à direita, discreto; valor à esquerda, é o que se lê —
                    antes os dois eram negrito+maiúsculo, competindo pela
                    atenção; e o espaçamento (py-2 largo, sem linha entre as
                    linhas) deixava a tabela parecendo maior/mais solta do
                    que o conteúdo justificava. */}
                <table className="w-full max-w-[360px] mx-auto border-collapse mt-8 text-[10pt]">
                  <tbody>
                    <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Autuado</td><td className="py-1.5 text-left font-medium">{pas.estabelecimento.fantasia}</td></tr>
                    {pas.estabelecimento.cnpj && (<tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">CNPJ</td><td className="py-1.5 text-left">{pas.estabelecimento.cnpj}</td></tr>)}
                    {pas.estabelecimento.endereco && (<tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Endereço</td><td className="py-1.5 text-left">{pas.estabelecimento.endereco}</td></tr>)}
                    <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Auto de Infração</td><td className="py-1.5 text-left">nº {autoInfracao?.numeroProcesso || pas.numeroProcesso}</td></tr>
                    <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Autuante</td><td className="py-1.5 text-left">{pas.autuanteNome}</td></tr>
                    <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Instauração</td><td className="py-1.5 text-left">{format(new Date(pas.dataCienciaAI), "dd/MM/yyyy")}</td></tr>
                    <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Fase atual</td><td className="py-1.5 text-left">{PAS_FASE_LABEL[pas.fase]}</td></tr>
                    <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Peças neste volume</td><td className="py-1.5 text-left">{pecasParaBaixar[0].numero} a {pecasParaBaixar[pecasParaBaixar.length - 1].numero}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Uma peça = um documento = uma folha nova. `data-pdf-anexos` (lista
              em JSON) faz cada arquivo juntado — o anexo principal e, quando
              houver, os anexosAdicionais entregues na mesma peça (ver
              handleSalvarRelatorio) — entrar logo depois dela, em sequência,
              no tamanho real. `data-pdf-anexo-anuncia-paginas` pede ao
              gerador (renderPasIntoPdf) pra citar "constante das páginas X a
              Y destes autos" no fim do texto — só faz sentido pra um
              documento de fato JUNTADO (Termo de Juntada, ou o relatório com
              anexos), não pra peça assinada fora do sistema cujo anexo é o
              escaneado dela mesma. */}
          {pecasParaBaixar?.map((peca) => {
            const anexos = [
              ...(peca.anexoUrl ? [{ url: peca.anexoUrl, nome: `${peca.numero}. ${peca.titulo}` }] : []),
              ...(peca.anexosAdicionais || []),
            ];
            const anunciaPaginas = peca.tipo === 'termo_juntada' || !!peca.anexosAdicionais?.length;
            // Documento de origem, e o modo "já pronto (anexar PDF)" do
            // Relatório/Julgamento (peça cujo "texto" é só uma legenda
            // genérica de uma linha, sem conteúdo próprio de verdade — ver
            // handleSalvarRelatorio/handleEmitirJulgamento) não têm "capa
            // própria": nenhum título, texto ou assinatura antes — só o
            // documento original (o anexo) mesmo, começando direto na
            // folha seguinte. Um <div data-pdf-doc> sem filhos gera zero
            // folhas de texto (ver renderPasIntoPdf) e deixa só as páginas
            // do anexo. NÃO se aplica a um Termo de Juntada de verdade
            // (tipo 'termo_juntada'): esse é o próprio ato, assinado, que
            // precede um documento SEPARADO — ali o texto é o que importa.
            if (peca.tipo === 'documento_origem' || ehPecaSoLegendaDeAnexo(peca)) {
              return <div key={peca.id} data-pdf-doc data-pdf-anexos={anexos.length > 0 ? JSON.stringify(anexos) : undefined} />;
            }
            return (
            <div
              key={peca.id}
              data-pdf-doc
              data-pdf-anexos={anexos.length > 0 ? JSON.stringify(anexos) : undefined}
              data-pdf-anexo-anuncia-paginas={anunciaPaginas ? "true" : undefined}
            >
              <div data-pdf-block className="mb-4">
                <div className="sub-header-row text-center">{!peca.paraAssinar && `${peca.numero}. `}{peca.titulo.toUpperCase()}</div>
              </div>

              <div
                data-pdf-block
                style={{ fontSize: '10.5pt', lineHeight: 1.45, textAlign: 'justify', color: '#18181b', fontFamily: "'Times New Roman', Times, serif" }}
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(peca.conteudoHtml) }}
              />

              {/* Um bloco só: data, linha e nome nunca se separam entre folhas. */}
              <div data-pdf-block className="mt-2.5" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
                <FechoPas municipio={nomeMunicipioExibicao} data={peca.paraAssinar ? undefined : new Date(peca.criadoEm)} nome={peca.autoridadeNome || peca.criadoPorNome} cargo={peca.autoridadeCargo} assinaturaUrl={peca.assinaturaUrl} />
              </div>
            </div>
            );
          })}

          <div
            data-pdf-footer
            className="pt-2 mt-4 border-t border-black/20 text-center text-[8pt] text-black"
            style={{ fontFamily: "'Times New Roman', Times, serif" }}
          >
            {config.footerRichText && <div className="rodape-municipal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(config.footerRichText) }} />}
            {!pecasParaBaixar?.[0]?.paraAssinar && <p className="text-[6.5pt] italic opacity-60">{AVISO_ASSINATURA}</p>}
            <p data-pdf-pagenum className="mt-1">Página 1 de 1</p>
          </div>
        </div>
      </div>

      {/* Etiqueta de capa — folha de identificação avulsa (não é uma peça
          dos autos), pensada pra colar na pasta física do processo. Sempre
          cabe numa página só, sem precisar da lógica de paginação. */}
      <div style={{ position: 'fixed', left: -99999, top: 0 }} aria-hidden="true">
        <div ref={capaRef} className="document-paper h-auto bg-white">
          <div data-pdf-header className="flex flex-row items-center justify-between gap-6 mb-1 pb-2 border-none">
            <PasTimbreOficial
              logoUrl={config.logoUrl}
              headerRichText={config.headerRichText}
              secretaria={config.secretaria}
              departamento={config.departamento}
              nomeMunicipioExibicao={nomeMunicipioExibicao}
              tamanho="pdf"
              comTituloProcesso={false}
            />
          </div>

          <div data-pdf-block className="mt-8 text-center" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
            <p className="text-[19pt] font-black uppercase tracking-tight">Processo Administrativo Sanitário</p>
            <p className="text-[14pt] font-bold mt-1.5 text-stone-700">Nº {pas?.numeroProcesso}</p>
            <div className="w-16 h-px bg-stone-300 mx-auto mt-6" />
          </div>

          {pas && (
            <div data-pdf-block className="mt-8 mx-auto max-w-[360px] text-[10pt]" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
              <table className="w-full border-collapse">
                <tbody>
                  <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Autuado</td><td className="py-1.5 text-left font-medium">{pas.estabelecimento.fantasia}</td></tr>
                  {pas.estabelecimento.cnpj && (<tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">CNPJ</td><td className="py-1.5 text-left">{pas.estabelecimento.cnpj}</td></tr>)}
                  {pas.estabelecimento.endereco && (<tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Endereço</td><td className="py-1.5 text-left">{pas.estabelecimento.endereco}</td></tr>)}
                  <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Auto de Infração</td><td className="py-1.5 text-left">nº {autoInfracao?.numeroProcesso || pas.numeroProcesso}</td></tr>
                  <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Autuante</td><td className="py-1.5 text-left">{pas.autuanteNome}</td></tr>
                  <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Instauração</td><td className="py-1.5 text-left">{format(new Date(pas.dataCienciaAI), "dd/MM/yyyy")}</td></tr>
                  <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Fase atual</td><td className="py-1.5 text-left">{PAS_FASE_LABEL[pas.fase]}</td></tr>
                  <tr><td className="py-1.5 pr-4 text-right align-top whitespace-nowrap text-stone-500">Volume</td><td className="py-1.5 text-left">1</td></tr>
                </tbody>
              </table>
            </div>
          )}

          <div
            data-pdf-footer
            className="pt-2 mt-4 border-t border-black/20 text-center text-[8pt] text-black"
            style={{ fontFamily: "'Times New Roman', Times, serif" }}
          >
            {config.footerRichText && <div className="rodape-municipal" dangerouslySetInnerHTML={{ __html: sanitizeHtml(config.footerRichText) }} />}
            <p className="text-[6.5pt] italic opacity-60">{AVISO_ASSINATURA}</p>
            <p data-pdf-pagenum className="mt-1">Página 1 de 1</p>
          </div>
        </div>
      </div>
    </div>
  );
}
