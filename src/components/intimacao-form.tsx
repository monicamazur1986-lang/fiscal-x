"use client"

import React, { useEffect, useState, useRef, Suspense } from "react"
import { useForm, useFieldArray, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Loader2,
  Trash2,
  Save,
  FileCheck2,
  FileText,
  Download,
  Share2,
  Lock,
  PackageX,
  Eye,
  Pencil,
  Users,
  MoreVertical,
  FileEdit,
  Copy,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { cn, ehMinhaAssinatura } from "@/lib/utils"
import { useIntimacoes } from "@/hooks/use-intimacoes"
import { CompartilharEdicaoDialog, type ColegaCompartilhado } from "@/components/compartilhar-edicao-dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useInspecoes } from "@/hooks/use-inspecoes"
import { useAppConfig } from "@/hooks/use-app-config"
import { useAuth } from "@/hooks/use-auth"
import { addPrazo } from "@/lib/prazo"
import { baseLegalDoMunicipio } from "@/lib/base-legal-municipal"
import { FolhaEscalada } from "@/components/folha-escalada"
import { estruturaDoTipo } from "@/lib/autuacao-estrutura"
import { montarEnderecoCnpj } from "@/lib/endereco-cnpj"
import { criarLembretePrazo } from "@/lib/prazo-lembrete"
import { auth as firebaseAuth } from "@/lib/firebase"
import { intimacaoSchema, prazoTextoDoTipo, atoTextoDoTipo } from "@/lib/schema"
import { Intimacao, Autoridade } from "@/lib/types"
import { Label } from "@/components/ui/label"
import { SignaturePad } from "./signature-pad"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog"
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from "./ui/alert-dialog"
import { DocumentoOficialBody, type IntimacaoFormValues, type SignatureTargetType } from "./documento-oficial-body"
import { renderDocumentIntoPdf, paginarPreenchendo, alturaUtilDaFolha } from "@/lib/generate-intimacao-pdf"

const TIPOS_QUE_GERAM_AUTO_INFRACAO = ["TERMO DE APREENSÃO", "TERMO DE INTERDIÇÃO"];
// Muitos fiscais começam a autuação direto pelo Auto de Infração (em vez de
// partir de uma Interdição/Apreensão) — por isso ele também precisa oferecer
// o mesmo sistema de documento vinculado, só que na direção oposta: gera um
// Termo de Interdição OU de Apreensão, não outro Auto de Infração.
const TIPO_QUE_GERA_INTERDICAO_OU_APREENSAO = "AUTO DE INFRAÇÃO";

type SignatureTarget = { doc: 'main' | 'anexo', type: SignatureTargetType, index?: number };
type EditingFiscal = { doc: 'main' | 'anexo', index: number, data: Autoridade };

type LivePageBreak = { beforeIndex: number; pageNumber: number; totalPages: number };

// Altura estimada do LivePageHeader (documento-oficial-body.tsx) — contador
// de página + o mesmo brasão/identificação institucional compacta do topo +
// a linha de identificação do documento. Não dá pra medir de verdade porque
// ele só existe DEPOIS de decidirmos onde entra (ovo e galinha); documentado
// como aproximação — a paginação real do PDF (renderDocumentIntoPdf) mede o
// cabeçalho oculto de verdade, não depende desta constante.
const LIVE_HEADER_HEIGHT_PT = 135;
const PT_TO_MM = 25.4 / 72;

// Recalcula, para um documento específico, onde cairiam as quebras de página
// A4 (297mm) e devolve os pontos exatos (índice do bloco original em
// documento-oficial-body.tsx) onde um LivePageHeader deve entrar — usando a
// MESMA lógica de agrupamento por seção do PDF real (computePageGroups,
// generate-intimacao-pdf.tsx) em vez de uma estimativa cega por pixel.
function useLivePagination(containerRef: React.RefObject<HTMLDivElement>, headerRef: React.RefObject<HTMLElement>, fitToScreen: boolean, extraDeps: any[] = []) {
  const [livePageBreaks, setLivePageBreaks] = useState<LivePageBreak[]>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;


    const recalculate = () => {
      const sourceForm = el.querySelector('form') as HTMLElement | null;
      const bodyContainer = sourceForm?.querySelector('tbody > tr > td') as HTMLElement | null;
      const footer = sourceForm?.querySelector('footer') as HTMLElement | null;
      if (!bodyContainer) { setLivePageBreaks(prev => prev.length ? [] : prev); return; }

      // Mesma medida da geração do PDF (desconta as margens do papel e a
      // linha de numeração) — se divergir, a prévia mostra a quebra num
      // lugar e o PDF sai com ela em outro.
      const { pxPerMm, alturaUtilPx } = alturaUtilDaFolha(el);
      const headerHeightPx = headerRef.current?.offsetHeight || 0;
      const footerHeightPx = footer?.offsetHeight || 0;
      const liveHeaderHeightPx = LIVE_HEADER_HEIGHT_PT * PT_TO_MM * pxPerMm;

      const firstPageWindowPx = Math.max(alturaUtilPx - headerHeightPx - footerHeightPx, 1);
      const continuationWindowPx = Math.max(alturaUtilPx - liveHeaderHeightPx - footerHeightPx, 1);

      // Exclui os LivePageHeader já inseridos numa rodada anterior — sem
      // isso, a medição contaria a própria decoração como conteúdo e
      // entraria em loop, deslocando a quebra a cada nova renderização.
      const bodyChildren = Array.from(bodyContainer.children).filter(
        (child) => !child.hasAttribute('data-live-page-header')
      ) as HTMLElement[];
      const groups = paginarPreenchendo(bodyChildren, firstPageWindowPx, continuationWindowPx, bodyContainer.offsetWidth, pxPerMm * PT_TO_MM);

      const next: LivePageBreak[] = [];
      groups.forEach((group, idx) => {
        if (idx === 0) return;
        // Folha que começa no MEIO de um texto dividido (fundamentação,
        // prazo): o divisor da prévia só entra entre blocos, então essa
        // quebra não aparece desenhada — mas a contagem de páginas das
        // seguintes continua igual à do PDF.
        if (group[0]?.continuacao) return;
        const sectionIndexAttr = group[0]?.el.getAttribute('data-section-index');
        const beforeIndex = sectionIndexAttr != null ? parseInt(sectionIndexAttr, 10) : NaN;
        if (!Number.isNaN(beforeIndex)) {
          next.push({ beforeIndex, pageNumber: idx + 1, totalPages: groups.length });
        }
      });

      setLivePageBreaks(prev => {
        const same = prev.length === next.length && prev.every((b, i) =>
          b.beforeIndex === next[i].beforeIndex && b.pageNumber === next[i].pageNumber && b.totalPages === next[i].totalPages
        );
        return same ? prev : next;
      });
    };

    recalculate();
    const observer = new ResizeObserver(recalculate);
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitToScreen, ...extraDeps]);

  return livePageBreaks;
}

function FormContent({ defaultValues, intimacaoId }: { defaultValues?: Partial<Intimacao>, intimacaoId?: string }) {
    const { generateNewNumeroProcesso, saveIntimacao, updateIntimacaoMeta, compartilharIntimacao, assinarAutoridadeCompartilhada, compartilharComAutoridades, criarRetificacao, criarCopia, permanentDelete, intimacoes, loading: loadingIntimacoes } = useIntimacoes();
    const [isCriandoRetificacaoOuCopia, setIsCriandoRetificacaoOuCopia] = useState(false);
    const [compartilharAberto, setCompartilharAberto] = useState(false);
    const [abrindoCompartilhar, setAbrindoCompartilhar] = useState(false);
    // Alteração de um colega chegada pelo snapshot enquanto esta tela está
    // aberta. Enquanto houver uma, o salvamento automático fica parado: ele
    // dispara 4 segundos depois da última tecla e mandaria o texto antigo por
    // cima do que o colega acabou de gravar, sem ninguém perceber.
    const [alteracaoDoColega, setAlteracaoDoColega] = useState<{ nome: string; quando: string } | null>(null);
    const bloqueiaAutosaveRef = useRef(false);
    const { saveInspecao } = useInspecoes();
    const { config } = useAppConfig();
    const { profile } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const mainDocumentRef = useRef<HTMLDivElement>(null);
    const mainHeaderRef = useRef<HTMLElement>(null);
    const mainFormRef = useRef<HTMLFormElement>(null);
    const anexoDocumentRef = useRef<HTMLDivElement>(null);
    const anexoHeaderRef = useRef<HTMLElement>(null);
    const anexoFormRef = useRef<HTMLFormElement>(null);
    const anexoIdRef = useRef<string | undefined>(undefined);
    const isPersistingRef = useRef(false);
    // Guarda o id real do documento principal assim que o 1º salvamento (manual
    // ou automático) cria o registro na nuvem — sem isso, cada novo salvamento
    // em "Nova Autuação" criava um documento duplicado, já que a prop
    // `intimacaoId` nunca muda dentro da mesma sessão de edição.
    const mainIdRef = useRef<string | undefined>(intimacaoId);
    // Evita repetir a gravação de vínculo (documentoOrigemId) a cada autosave
    // depois que o Auto de Infração já foi ligado ao documento principal uma vez.
    // Se já estamos editando um documento existente, o id verdadeiro já é
    // conhecido desde o 1º salvamento do anexo — não precisa de um 2º patch.
    const anexoOrigemLinkedRef = useRef(!!intimacaoId);
    // Marca true assim que o fiscal editar o campo de prazo manualmente, para
    // parar de sobrescrevê-lo ao trocar o tipoTermo. Comparar o HTML atual contra
    // os textos-padrão é frágil (o contentEditable pode reformatar a marcação sem
    // o usuário ter mudado nada), então usamos um sinal explícito em vez disso.
    const prazoEditadoManualmenteRef = useRef(false);
    const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isDirtyRef = useRef(false);
    const cloudWarningShownRef = useRef(false);

    const [isSaving, setIsSaving] = useState(false);
    const [isSavingDraft, setIsSavingDraft] = useState(false);
    const [lastAutoSavedAt, setLastAutoSavedAt] = useState<Date | null>(null);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [isSharingPdf, setIsSharingPdf] = useState(false);
    // "Visualizar" — mostra o documento limpo, sem os controles de edição por
    // cima (mesmo truque já usado durante a geração do PDF: os campos viram
    // texto estático em vez de <input>/<Select>), sem precisar finalizar
    // (travar a edição de vez) só pra conferir como o termo vai ficar.
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [signatureTarget, setSignatureTarget] = useState<SignatureTarget | null>(null);
    const [editingFiscal, setEditingFiscal] = useState<EditingFiscal | null>(null);
    const [isSearchingCnpj, setIsSearchingCnpj] = useState(false);
    const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
    const [hasAnexo, setHasAnexo] = useState(false);
    const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false);
    const [showClearDraftConfirm, setShowClearDraftConfirm] = useState(false);
    const [isApagandoRascunho, setIsApagandoRascunho] = useState(false);

    const methods = useForm<IntimacaoFormValues>({
        resolver: zodResolver(intimacaoSchema),
        defaultValues: {
            ...defaultValues,
            status: defaultValues?.status || 'rascunho',
            tipoTermo: defaultValues?.tipoTermo || "TERMO DE INTIMAÇÃO",
            comarca: defaultValues?.comarca || config.municipioNome || "PRUDENTÓPOLIS",
            autoridades: Array.isArray(defaultValues?.autoridades) ? defaultValues.autoridades : [],
            // Termos sem prazo (interdição, apreensão…) já abrem com o texto do
            // ato no campo de objeto — quem entra pelo card do tipo nunca passa
            // por handleTipoTermoChange, e o documento abriria em branco.
            teor: defaultValues?.teor || atoTextoDoTipo(defaultValues?.tipoTermo || "TERMO DE INTIMAÇÃO", config.autuacaoTextos, profile?.municipioId),
            legislacaoBase: defaultValues?.legislacaoBase || "",
            recusouAssinar: defaultValues?.recusouAssinar || false,
            // O texto tem que nascer conforme o tipo: quem chega pelo card de
            // "Termo de Intimação" já entra com o tipo definido e nunca dispara
            // handleTipoTermoChange, então antes o documento abria com o texto
            // de defesa prévia do auto de infração.
            prazo: defaultValues?.prazo || prazoTextoDoTipo(defaultValues?.tipoTermo || "TERMO DE INTIMAÇÃO", config.autuacaoTextos, profile?.municipioId),
            dataIntimacao: defaultValues?.dataIntimacao || new Date(),
            dataRecebimento: defaultValues?.dataRecebimento ? new Date(defaultValues.dataRecebimento) : undefined,
            dataDocumento: defaultValues?.dataDocumento || format(new Date(), "dd/MM/yyyy"),
            horaDocumento: defaultValues?.horaDocumento || format(new Date(), "HH:mm"),
            reuCargo: defaultValues?.reuCargo || "",
            responsavelTecnico: defaultValues?.responsavelTecnico || "",
            responsavelTecnicoConselho: defaultValues?.responsavelTecnicoConselho || "",
            responsavelTecnicoIdentidade: defaultValues?.responsavelTecnicoIdentidade || "",
            dataRecebimentoTecnico: defaultValues?.dataRecebimentoTecnico ? new Date(defaultValues.dataRecebimentoTecnico) : undefined,
            testemunha1Nome: defaultValues?.testemunha1Nome || "",
            testemunha2Nome: defaultValues?.testemunha2Nome || "",
        },
    });

    const anexoMethods = useForm<IntimacaoFormValues>({
        resolver: zodResolver(intimacaoSchema),
        defaultValues: intimacaoSchema.parse({}),
    });

    const { control, handleSubmit, watch, setValue, getValues } = methods;
    const { fields, append, remove, update } = useFieldArray({ control, name: "autoridades" });
    const { fields: anexoFields, append: anexoAppend, remove: anexoRemove, update: anexoUpdate, replace: anexoReplaceAutoridades } = useFieldArray({ control: anexoMethods.control, name: "autoridades" });

    const isFinalized = watch("status") === 'finalizado';
    const anexoIsFinalized = anexoMethods.watch("status") === 'finalizado';
    const tipoTermoAtual = watch("tipoTermo");
    const recusouAssinar = watch("recusouAssinar");
    const signatureResponsavel = watch("signatureResponsavel");
    const dataRecebimento = watch("dataRecebimento");

    // O documento como está gravado, não o que o formulário tem em mãos: o
    // compartilhamento não passa pelo formulário (ver saveIntimacao), então é
    // da lista que vem a resposta de "com quem isto está compartilhado".
    // Precisa estar ANTES do efeito de autosave (mais abaixo), que já lê
    // travaEdicaoCompleta na primeira execução.
    const gravada = intimacoes.find(i => String(i.id) === String(mainIdRef.current));
    const compartilhadoCom: ColegaCompartilhado[] = gravada?.compartilhadoComNomes
      ?? (gravada?.compartilhadoCom || []).map(uid => ({ uid, nome: 'Fiscal' }));
    const souOAutor = !gravada?.createdBy || gravada.createdBy === profile?.uid;
    // Compartilhado em modo "somente assinar" (ver CompartilharEdicaoDialog):
    // trava a edição pra quem não é o autor, como se já estivesse finalizado
    // — mas a própria linha de assinatura continua ativa (ver
    // DocumentoOficialBody, prop permitirApenasMinhaAssinatura) e grava por
    // uma transação isolada (assinarAutoridadeCompartilhada), nunca pelo
    // autosave normal. Documento já finalizado não precisa disso: a trava
    // de "finalizado" já cobre todo mundo igual.
    const souAssinanteApenas = !souOAutor && gravada?.modoCompartilhamento === 'assinar' && !isFinalized;
    // Usado em todo lugar que hoje só verifica "está finalizado" para travar
    // edição/autosave — o assinante-apenas precisa da mesma trava, sem virar
    // de fato `isFinalized` (que também controla o rótulo "Documento
    // Finalizado" e outros textos que não se aplicam aqui).
    const travaEdicaoCompleta = isFinalized || souAssinanteApenas;

    // Vigia de edição simultânea. O snapshot do Firestore chega sozinho; se o
    // último salvamento foi de outra pessoa, quem está aqui precisa saber
    // ANTES de continuar digitando — do contrário os dois textos se alternam
    // a cada salvamento e ninguém entende o que aconteceu.
    const carimboDoColega = gravada?.updatedBy && gravada.updatedBy !== profile?.uid ? String(gravada.updatedAt || '') : '';
    // O carimbo que já estava gravado quando a tela abriu NÃO é alteração
    // "enquanto você estava aqui": o formulário foi carregado justamente
    // dessa versão. Sem essa linha de base, o colega que abria só para
    // assinar já dava de cara com o aviso de conflito (o último a salvar
    // tinha sido o autor).
    const carimboInicialRef = useRef<string | null>(null);
    if (gravada && carimboInicialRef.current === null) carimboInicialRef.current = carimboDoColega;
    useEffect(() => {
        if (!carimboDoColega || travaEdicaoCompleta) return;
        if (carimboDoColega === carimboInicialRef.current) return;
        const nome = gravada?.updatedByName || 'Um colega';

        // Assinatura nunca se perde: o que o colega assinou entra no
        // formulário daqui, decida a pessoa o que decidir sobre o resto.
        const atuais = methods.getValues('autoridades') || [];
        const doServidor: any[] = (gravada as any)?.autoridades || [];
        let entrouAssinatura = false;
        const mescladas = atuais.map((a: any) => {
            if (a?.signature) return a;
            const par = doServidor.find(s => s?.signature && ehMinhaAssinatura(s?.nome, a?.nome));
            if (!par) return a;
            entrouAssinatura = true;
            return { ...a, signature: par.signature };
        });
        if (entrouAssinatura) methods.setValue('autoridades', mescladas);

        // Compartilhado em "somente assinar": o colega não tem como mexer em
        // mais nada, então a assinatura é a alteração inteira — já mesclada
        // acima. Um aviso curto basta, sem travar nada.
        if (gravada?.modoCompartilhamento === 'assinar') {
            if (entrouAssinatura) toast({ title: `✍️ ${nome} assinou` });
            return;
        }

        const quando = (() => {
            const d = new Date(carimboDoColega);
            return isNaN(d.getTime()) ? 'agora há pouco' : `às ${format(d, "HH:mm")}`;
        })();
        bloqueiaAutosaveRef.current = true;
        setAlteracaoDoColega({ nome, quando });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [carimboDoColega, travaEdicaoCompleta]);

    // Lembrete discreto para quem recebeu a autuação de um colega e ainda
    // não assinou a própria linha — no lugar de qualquer quadro na frente.
    const autoridadesNaTela = watch('autoridades') || [];
    const faltaMinhaAssinatura = !souOAutor && !isFinalized
        && autoridadesNaTela.some((a: any) => !a?.signature && ehMinhaAssinatura(a?.nome, profile?.displayName));
    const irParaAssinatura = () => {
        const alvo = mainDocumentRef.current?.querySelector('[data-ciencia-digital]') as HTMLElement | null;
        if (!alvo) return;
        alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
        alvo.classList.add('destaque-assinatura');
        setTimeout(() => alvo.classList.remove('destaque-assinatura'), 1800);
    };

    useEffect(() => {
        const handleResize = () => setWindowWidth(window.innerWidth);
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // A folha A4 (794px) não cabe em tela estreita. Quem resolve o encaixe é
    // o <FolhaEscalada>, que mede o espaço, reduz a folha E encolhe a caixa
    // que ela ocupa — antes daqui saía só um `transform: scale()`, que deixa
    // largura fantasma de 794px e obrigava o fiscal a arrastar a tela de lado.
    //
    // Este booleano continua existindo só para a paginação: com a folha
    // reduzida, os pontos de quebra precisam ser recalculados.
    const fitToScreen = windowWidth - 32 < 794;

    const livePageBreaksMain = useLivePagination(mainDocumentRef, mainHeaderRef, fitToScreen);
    const livePageBreaksAnexo = useLivePagination(anexoDocumentRef, anexoHeaderRef, fitToScreen, [hasAnexo]);

    useEffect(() => {
        if (profile && !getValues('numeroProcesso') && !loadingIntimacoes) {
            generateNewNumeroProcesso().then(num => {
                setValue('numeroProcesso', num);
            });
        }
    }, [profile, loadingIntimacoes, getValues, setValue, generateNewNumeroProcesso]);

    // Cada tipo escreve num campo diferente: quem abre prazo (auto de infração,
    // intimação, penalidade) recebe o texto no campo de prazo; os demais
    // (interdição, desinterdição, apreensão, inutilização) não têm bloco de
    // prazo, e o conteúdo do ato vai no campo de objeto — ver
    // src/lib/autuacao-estrutura.ts. Só preenche o objeto se ainda estiver
    // vazio, pra nunca apagar o que o fiscal escreveu.
    const handleTipoTermoChange = (value: string) => {
        if (!prazoEditadoManualmenteRef.current) {
            setValue('prazo', prazoTextoDoTipo(value, config.autuacaoTextos, profile?.municipioId));
            // O número de dias também depende do tipo e do município — sem
            // isso, prazoDias ficava sempre no default genérico do schema
            // (15), mesmo pra um Termo de Imposição de Penalidade num
            // município cujo recurso é de 10 dias (estadual, Art. 73). O
            // fiscal ainda pode corrigir pra diasMulta (multa) depois, pelo
            // ajuste manual de prazo em Documentos.
            const baseLegal = baseLegalDoMunicipio(profile?.municipioId);
            if (value === 'AUTO DE INFRAÇÃO') setValue('prazoDias', baseLegal.defesa.dias);
            else if (value === 'TERMO DE IMPOSIÇÃO DE PENALIDADE') setValue('prazoDias', baseLegal.recurso.dias);
        }
        const textoDoAto = atoTextoDoTipo(value, config.autuacaoTextos, profile?.municipioId);
        const objetoAtual = (getValues('teor') || '').replace(/<br\s*\/?>/gi, '').trim();
        if (textoDoAto && !objetoAtual) setValue('teor', textoDoAto);
    };

    // Gera o documento vinculado (anexo) com os dados do estabelecimento,
    // autoridades e fundamentação já preenchidos no principal. O tipo do
    // anexo depende de quem está chamando: Interdição/Apreensão sempre geram
    // um Auto de Infração; o próprio Auto de Infração gera Interdição ou
    // Apreensão (o fiscal escolhe qual, ver botões no card abaixo).
    const handleGerarAnexo = async (tipoAnexo: string) => {
        const novoNumero = await generateNewNumeroProcesso();
        const main = getValues();
        const base = intimacaoSchema.parse({});
        const prazoAnexo = prazoTextoDoTipo(tipoAnexo, config.autuacaoTextos, profile?.municipioId);
        // O anexo nasce com o texto do ato já preenchido quando é um termo sem
        // prazo (interdição/apreensão gerados a partir do Auto de Infração).
        const objetoAnexo = atoTextoDoTipo(tipoAnexo, config.autuacaoTextos, profile?.municipioId);
        anexoMethods.reset({
            ...base,
            tipoTermo: tipoAnexo,
            numeroProcesso: novoNumero,
            prazo: prazoAnexo,
            comarca: main.comarca,
            autor: main.autor,
            cnpj: main.cnpj,
            endereco: main.endereco,
            bairro: main.bairro,
            reu: main.reu,
            reuCargo: main.reuCargo,
            responsavelLegalIdentidade: main.responsavelLegalIdentidade,
            responsavelTecnico: main.responsavelTecnico,
            responsavelTecnicoConselho: main.responsavelTecnicoConselho,
            responsavelTecnicoIdentidade: main.responsavelTecnicoIdentidade,
            telefone: main.telefone,
            cnae: main.cnae,
            municipioId: main.municipioId,
            dataDocumento: main.dataDocumento,
            horaDocumento: main.horaDocumento,
            // A vistoria de origem acompanha o anexo. O PAS nasce do Auto de
            // Infração, e é por este campo que ele alcança o relatório de
            // inspeção do estabelecimento — sem herdar aqui, a trilha se
            // rompia exatamente no documento que abre o processo.
            inspecaoId: main.inspecaoId,
            // Auto de Infração herda o relato dos fatos do documento de origem;
            // um termo sem prazo (interdição/apreensão) não — nele esse campo é
            // o texto do próprio ato, não a descrição da infração.
            teor: objetoAnexo || main.teor,
            legislacaoBase: main.legislacaoBase,
        });
        // Usa o replace() do próprio useFieldArray (em vez de incluir "autoridades"
        // no reset()) para o RHF gerar corretamente os ids internos de cada linha —
        // passar o array direto pelo reset() deixa esses ids fora de sincronia e
        // quebra o "key" de cada item na lista.
        anexoReplaceAutoridades(main.autoridades.map(a => ({ ...a, signature: '' })));
        anexoIdRef.current = undefined;
        setHasAnexo(true);
    };

    // REABRIR UMA AUTUAÇÃO QUE TEM TERMO VINCULADO
    //
    // O termo de apreensão/interdição é um documento PRÓPRIO, ligado ao auto
    // por autoInfracaoVinculadaId. A tela carregava só o documento principal e
    // nascia com hasAnexo=false, então o vinculado simplesmente sumia da tela
    // ao dar F5 — parecia preenchimento perdido.
    //
    // E não era só sumir: no salvamento seguinte, persistWithAnexo grava
    // `autoInfracaoVinculadaId: hasAnexo ? ... : ''`. Com hasAnexo falso, o
    // próprio autosave APAGAVA o vínculo, deixando o termo órfão no banco —
    // existindo, mas inalcançável a partir do auto que o gerou.
    const anexoRestauradoRef = useRef(false);
    useEffect(() => {
        if (anexoRestauradoRef.current || hasAnexo) return;
        const idVinculado = defaultValues?.autoInfracaoVinculadaId;
        if (!idVinculado || intimacoes.length === 0) return;

        const vinculado = intimacoes.find(i => String(i.id) === String(idVinculado));
        if (!vinculado) return; // ainda carregando a lista, ou foi excluído

        anexoRestauradoRef.current = true;
        const { autoridades: autoridadesDoAnexo, ...camposDoAnexo } = vinculado as any;
        anexoMethods.reset({
            ...intimacaoSchema.parse({}),
            ...camposDoAnexo,
            dataIntimacao: vinculado.dataIntimacao ? new Date(vinculado.dataIntimacao) : new Date(),
            dataRecebimento: vinculado.dataRecebimento ? new Date(vinculado.dataRecebimento) : undefined,
        });
        // Mesmo motivo de handleGerarAnexo: as autoridades entram por replace()
        // do useFieldArray, não pelo reset(), senão o RHF perde os ids internos
        // de cada linha.
        anexoReplaceAutoridades((autoridadesDoAnexo || []).map((a: any) => ({
            ...a,
            municipioId: a.municipioId || '',
            signature: a.signature || '',
        })));
        anexoIdRef.current = String(vinculado.id);
        // Já existe o vínculo dos dois lados no banco; não refazer no save.
        anexoOrigemLinkedRef.current = true;
        setHasAnexo(true);
    }, [defaultValues?.autoInfracaoVinculadaId, intimacoes, hasAnexo]);

    // Impede o mesmo fiscal de entrar duas vezes nas autoridades de um
    // documento. O seletor pode ser reaberto quantas vezes se quiser, e nada
    // barrava a repetição — o documento saía com o nome duplicado e duas
    // linhas de assinatura para a mesma pessoa.
    const jaNaLista = (lista: any[] | undefined, a: any) =>
        (lista || []).some((x: any) =>
            (x.id && a.id && x.id === a.id) ||
            (!!(x.nome || '').trim() && (x.nome || '').trim().toUpperCase() === (a.nome || '').trim().toUpperCase())
        );

    const handleRemoverAnexo = () => {
        setHasAnexo(false);
        anexoIdRef.current = undefined;
    };

    const handleSignatureSave = async (base64: string) => {
        if (!signatureTarget) return;
        const m = signatureTarget.doc === 'main' ? methods : anexoMethods;
        if (signatureTarget.type === 'fiscal' && signatureTarget.index !== undefined) {
            const current = m.getValues('autoridades');
            // Compartilhado em modo "somente assinar": não editamos o
            // formulário local e regravamos tudo (o autosave normal, que
            // aqui está desarmado de propósito — ver travaEdicaoCompleta) —
            // a assinatura vai direto pro servidor por uma transação isolada,
            // que nunca pode apagar nada que outra pessoa tenha salvo nesse
            // meio-tempo. Só depois disso espelha na tela, pra quem assinou
            // ver a própria assinatura sem precisar recarregar.
            if (signatureTarget.doc === 'main' && souAssinanteApenas && mainIdRef.current) {
                const nomeAutoridade = current[signatureTarget.index]?.nome;
                try {
                    await assinarAutoridadeCompartilhada(mainIdRef.current, nomeAutoridade, base64);
                    current[signatureTarget.index].signature = base64;
                    m.setValue('autoridades', [...current]);
                    toast({ title: "Assinatura registrada" });
                } catch (e: any) {
                    toast({ variant: "destructive", title: "Erro ao assinar", description: e?.message });
                }
                setSignatureTarget(null);
                return;
            }
            current[signatureTarget.index].signature = base64;
            m.setValue('autoridades', [...current]);
        } else if (signatureTarget.type === 'responsavel') {
            m.setValue('signatureResponsavel', base64);
            m.setValue('dataRecebimento', new Date());
        } else if (signatureTarget.type === 'responsavelTecnico') {
            m.setValue('signatureResponsavelTecnico', base64);
            m.setValue('dataRecebimentoTecnico', new Date());
        } else if (signatureTarget.type === 'testemunha1') {
            m.setValue('signatureTestemunha1', base64);
        } else if (signatureTarget.type === 'testemunha2') {
            m.setValue('signatureTestemunha2', base64);
        }
        setSignatureTarget(null);
    };

    // Persiste o documento principal e, se houver, o Auto de Infração vinculado,
    // cruzando os ids dos dois (documentoOrigemId / autoInfracaoVinculadaId).
    // Usa mainIdRef (não a prop intimacaoId, fixa durante toda a sessão) para
    // que o 2º, 3º... salvamento sempre atualize o MESMO documento em vez de
    // criar duplicatas — essencial tanto para os cliques manuais quanto para
    // o autosave silencioso.
    const persistWithAnexo = async (status: 'rascunho' | 'finalizado') => {
        let anexoId = anexoIdRef.current;

        if (hasAnexo) {
            const anexoData = anexoMethods.getValues();
            const savedAnexo = await saveIntimacao({ ...anexoData, status, documentoOrigemId: mainIdRef.current || '' }, anexoId);
            anexoId = savedAnexo.id;
            anexoIdRef.current = anexoId;
        }

        const mainData = getValues();
        const savedMain = await saveIntimacao({ ...mainData, status, autoInfracaoVinculadaId: hasAnexo ? (anexoId || '') : '' }, mainIdRef.current);
        mainIdRef.current = savedMain.id;

        if (hasAnexo && anexoId && !anexoOrigemLinkedRef.current) {
            await saveIntimacao({ ...anexoMethods.getValues(), status, documentoOrigemId: savedMain.id }, anexoId);
            anexoOrigemLinkedRef.current = true;
        }

        return { mainId: savedMain.id, anexoId, mainCloudSaved: savedMain.cloudSaved as boolean };
    };

    // Autosave: alguns segundos depois que o fiscal para de digitar, salva
    // sozinho e em silêncio (sem toast de sucesso a cada letra) — para não
    // perder o relato em caso de imprevisto (queda de energia, aba fechada
    // sem querer, etc.) e para o rascunho já existir na nuvem antes mesmo de
    // um clique manual em "Salvar", garantindo o resgate por login.
    useEffect(() => {
        if (travaEdicaoCompleta) return;

        const subscription = methods.watch(() => {
            isDirtyRef.current = true;
            if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
            autosaveTimerRef.current = setTimeout(async () => {
                if (isPersistingRef.current) return;
                // Um colega gravou algo enquanto esta tela estava aberta: salvar
                // agora publicaria o estado anterior por cima do dele. Fica
                // parado até a pessoa decidir (recarregar ou manter o que digitou).
                if (bloqueiaAutosaveRef.current) return;
                const hasContent = !!(getValues('autor')?.trim() || getValues('teor')?.trim() || getValues('reu')?.trim());
                if (!hasContent) return;

                isPersistingRef.current = true;
                try {
                    const result = await persistWithAnexo('rascunho');
                    isDirtyRef.current = false;
                    setLastAutoSavedAt(new Date());
                    if (!result.mainCloudSaved && !cloudWarningShownRef.current) {
                        cloudWarningShownRef.current = true;
                        toast({ variant: "destructive", title: "Sem conexão com a nuvem", description: "O rascunho está sendo salvo só neste aparelho. Conecte à internet assim que possível para não correr o risco de perder o que já foi digitado." });
                    }
                } catch (e) {
                    // Silencioso de propósito: um erro de autosave não deve interromper a digitação.
                } finally {
                    isPersistingRef.current = false;
                }
            }, 4000);
        });

        return () => {
            subscription.unsubscribe();
            if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [travaEdicaoCompleta]);

    // Avisa o navegador para confirmar antes de fechar/recarregar a aba se
    // houver alteração ainda não salva (rede da autosave nem sempre alcança
    // os últimos segundos de digitação antes de um fechamento repentino).
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirtyRef.current && !travaEdicaoCompleta) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [travaEdicaoCompleta]);

    const handleSaveDraft = async () => {
        if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        if (isPersistingRef.current) return;
        isPersistingRef.current = true;
        setIsSavingDraft(true);
        try {
            const result = await persistWithAnexo('rascunho');
            isDirtyRef.current = false;
            setLastAutoSavedAt(new Date());
            if (result.mainCloudSaved) {
                toast({ title: "Rascunho Salvo" });
            } else {
                toast({ variant: "destructive", title: "Salvo só neste aparelho", description: "Sem conexão com a nuvem no momento — vai sincronizar assim que a internet voltar. Não feche este aparelho sem confirmar a sincronização." });
            }
        } catch (e) {
            toast({ variant: "destructive", title: "Erro ao Salvar" });
        } finally {
            setIsSavingDraft(false);
            isPersistingRef.current = false;
        }
    };

    /**
     * BLOQUEIO: documento que abre prazo não se finaliza sem prazo escrito.
     *
     * O Termo de Intimação existe para conceder prazo — o Art. 25, §1º, III da
     * Lei 2.276/2017 e o Art. 66, §1º da Lei 13.331/2001 exigem que ele traga
     * "o prazo para serem executadas" as determinações. Sem esse campo o termo
     * é defeituoso: não dá para cobrar descumprimento de prazo que nunca foi
     * fixado, e o auto de infração lavrado depois fica sem base.
     *
     * Vale para todo tipo que tem bloco de prazo (ver estruturaDoTipo): a
     * intimação e o auto de infração, cujo prazo de defesa é requisito do
     * Art. 555, VI do Decreto 5.711/2002.
     */
    /**
     * Quem ainda não assinou.
     *
     * Assinatura em falta não impede finalizar: há caso legítimo de recusa do
     * autuado (a lei prevê a consignação por duas testemunhas) e de documento
     * impresso para assinar à mão. Mas finalizar trava a edição, e descobrir
     * a falta depois obriga a refazer o documento inteiro — por isso o aviso
     * é nominal, dizendo exatamente quem ficou de fora.
     */
    const assinaturasFaltando = (): string[] => {
        const faltam: string[] = [];
        const autoridades = watch('autoridades') || [];
        const semAssinatura = autoridades.filter((a: any) => !a?.signature);
        if (autoridades.length === 0) {
            faltam.push('nenhuma autoridade sanitária foi incluída');
        } else if (semAssinatura.length > 0) {
            faltam.push(
                semAssinatura.length === autoridades.length
                    ? 'a assinatura do fiscal'
                    : `a assinatura de ${semAssinatura.map((a: any) => a.nome).filter(Boolean).join(', ')}`
            );
        }
        if (!watch('signatureResponsavel')) faltam.push('a ciência do autuado');
        return faltam;
    };

    /**
     * Este tipo costuma andar acompanhado e ainda não tem o par.
     *
     * O card que gera o documento vinculado fica depois da folha, e a barra
     * de finalizar é fixa na tela: dá para finalizar sem nunca ter rolado até
     * lá. Só que finalizar trava a edição — quem descobre depois precisa
     * refazer. O aviso aparece no único momento em que ainda dá tempo.
     */
    const vinculoFaltando = (): string | null => {
        if (hasAnexo) return null;
        if (TIPOS_QUE_GERAM_AUTO_INFRACAO.includes(tipoTermoAtual)) {
            return 'o Auto de Infração que costuma acompanhar este termo';
        }
        if (tipoTermoAtual === TIPO_QUE_GERA_INTERDICAO_OU_APREENSAO) {
            return 'um Termo de Interdição ou de Apreensão vinculado';
        }
        return null;
    };

    const prazoObrigatorioFaltando = () => {
        if (!estruturaDoTipo(tipoTermoAtual).prazo) return false;
        const texto = (watch('prazo') || '').replace(/<[^>]*>/g, '').trim();
        return texto.length === 0;
    };

    const handleFinalize = async () => {
        if (prazoObrigatorioFaltando()) {
            toast({
                variant: 'destructive',
                title: 'Falta o prazo',
                description: 'Este documento concede prazo e a lei exige que ele conste do termo. Preencha o bloco de prazo antes de finalizar.',
            });
            setShowFinalizeConfirm(false);
            return;
        }
        if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        if (isPersistingRef.current) return;
        isPersistingRef.current = true;
        setIsSaving(true);
        try {
            const result = await persistWithAnexo('finalizado');
            isDirtyRef.current = false;
            setValue('status', 'finalizado');
            if (hasAnexo) anexoMethods.setValue('status', 'finalizado');
            if (result.mainCloudSaved) {
                toast({ title: "Documento Finalizado", description: "Use \"Baixar PDF\" ou \"Compartilhar\" para exportar o documento." });
            } else {
                toast({ variant: "destructive", title: "Finalizado só neste aparelho", description: "Sem conexão com a nuvem — assim que a internet voltar, abra este documento de novo para confirmar a sincronização." });
            }

            // Cria o lembrete de prazo na Agenda (2 dias antes do vencimento) —
            // handleFinalize só roda uma vez por documento (o formulário trava
            // e o botão vira "Baixar PDF" depois disso), então não precisa
            // proteger contra lembrete duplicado aqui.
            //
            // Não depende de mainCloudSaved: mesmo offline, a autuação já foi
            // gravada na fila do próprio Firestore (attemptFirestoreWrite em
            // use-intimacoes.ts) e vai sincronizar sozinha — o lembrete usa a
            // mesma proteção (saveInspecao já lida com offline por conta
            // própria, ver use-inspecoes.ts). Antes disso, finalizar offline
            // fazia o lembrete de prazo nunca ser criado, silenciosamente,
            // mesmo depois de a autuação sincronizar de verdade.
            const mainValues = getValues();

            // QUEM ESTAVA NA INSPEÇÃO JÁ VÊ O DOCUMENTO, SEM PRECISAR QUE
            // ALGUÉM COMPARTILHE À MÃO. Casa cada nome do bloco de
            // autoridades sanitárias (deste auto e do termo vinculado, se
            // houver) com uma conta de usuário do município — reaproveita
            // compartilharComAutoridades (use-intimacoes.ts), que também
            // preserva quem já tivesse sido compartilhado manualmente.
            try {
                const nomesAutoridades = [
                    ...(mainValues.autoridades || []).map((a) => a.nome),
                    ...(hasAnexo ? (anexoMethods.getValues('autoridades') || []).map((a) => a.nome) : []),
                ];
                await compartilharComAutoridades(result.mainId, nomesAutoridades);
            } catch (e) {
                // Não pode travar a finalização por conta disso — o documento
                // já está salvo; compartilhar automaticamente é conveniência.
                console.warn('Falha ao compartilhar automaticamente com as autoridades:', e);
            }

            if (mainValues.prazoDias && profile?.municipioId) {
                try {
                    const prazoData = addPrazo(mainValues.dataIntimacao, mainValues.prazoDias, baseLegalDoMunicipio(profile.municipioId).contagemPrazo);
                    const lembreteId = await criarLembretePrazo(saveInspecao, {
                        titulo: `Prazo vence em breve — ${mainValues.autor || 'Autuação'} (${mainValues.tipoTermo || ''} nº ${mainValues.numeroProcesso})`,
                        prazoISO: prazoData.toISOString(),
                        fiscalId: profile.uid,
                        fiscalNome: profile.displayName || 'Fiscal',
                        municipioId: profile.municipioId,
                        origemHref: `/intimacoes/${result.mainId}`,
                    });
                    await updateIntimacaoMeta(result.mainId, { agendaLembreteId: lembreteId });
                } catch (e) {
                    // Falha ao criar o lembrete não deve impedir a finalização do documento.
                    console.warn('Falha ao criar lembrete de prazo na Agenda:', e);
                }
            }
        } catch (e) {
            toast({ variant: "destructive", title: "Falha na Finalização" });
        } finally {
            setIsSaving(false);
            isPersistingRef.current = false;
        }
    };

    // "Apagar" num rascunho que AINDA NÃO foi salvo na nuvem (ex.: acabou de
    // trocar o tipo do card, autosave não disparou ainda) não tem nada pra
    // excluir de verdade — só reinicia o formulário em branco, mesma tela.
    //
    // Mas um rascunho que JÁ existe no Firestore (autosave já rodou, ou veio
    // de uma Cópia/Retificação que a pessoa decidiu não usar) precisa ser
    // EXCLUÍDO de fato — resetar os campos e continuar na mesma tela deixava
    // o documento vazio ocupando lugar em "Em andamento" para sempre, porque
    // nada aqui limpava mainIdRef/anexoIdRef. Mesmo padrão do roteiro
    // (handleDeleteDraft em roteiros/[id]/page.tsx): existe → apaga e sai;
    // não existe → só limpa e continua.
    const handleClearDraft = async () => {
        setShowClearDraftConfirm(false);
        setIsApagandoRascunho(true);
        try {
            const idsParaExcluir = [mainIdRef.current, anexoIdRef.current].filter(Boolean) as string[];
            if (idsParaExcluir.length > 0) {
                await permanentDelete(idsParaExcluir);
                isDirtyRef.current = false;
                toast({ title: "Rascunho Excluído" });
                router.push('/intimacoes/nova');
                return;
            }

            const now = new Date();
            const novoNumero = await generateNewNumeroProcesso();
            const base = intimacaoSchema.parse({});
            const autoridadesAtuais = methods.getValues('autoridades') || [];

            methods.reset({
                ...base,
                numeroProcesso: novoNumero,
                status: 'rascunho',
                tipoTermo: 'TERMO DE INTIMAÇÃO',
                comarca: config.municipioNome || 'PRUDENTÓPOLIS',
                dataIntimacao: now,
                dataDocumento: format(now, 'dd/MM/yyyy'),
                horaDocumento: format(now, 'HH:mm'),
                prazo: prazoTextoDoTipo('TERMO DE INTIMAÇÃO', config.autuacaoTextos, profile?.municipioId),
                teor: atoTextoDoTipo('TERMO DE INTIMAÇÃO', config.autuacaoTextos, profile?.municipioId),
                autoridades: autoridadesAtuais,
            });

            setHasAnexo(false);
            isDirtyRef.current = false;
            setLastAutoSavedAt(null);
            toast({ title: "Rascunho Limpo", description: "O formulário foi reiniciado em branco." });
        } catch (e: any) {
            console.error("Erro ao excluir rascunho:", e);
            toast({ variant: "destructive", title: "Erro ao excluir", description: e?.message || "Verifique sua conexão e tente novamente." });
        } finally {
            setIsApagandoRascunho(false);
        }
    };

    // Gera o PDF página a página, repetindo o cabeçalho em cada uma (em vez de
    // cortar um único screenshot longo em pedaços de altura fixa). Quando há um
    // Auto de Infração vinculado, suas páginas são anexadas ao MESMO PDF, sem
    // chamar pdf.save() entre os dois documentos. Usado tanto por "Baixar PDF"
    // quanto por "Compartilhar" — cada um decide o que fazer com o PDF pronto.
    const buildPdf = async (): Promise<{ pdf: any; filename: string } | null> => {
      if (!mainDocumentRef.current) return null;
      setIsGeneratingPdf(true);
      // Dá tempo do React remover os controles de edição (botões, linhas de quebra)
      // antes de clonarmos o DOM para captura.
      await new Promise(resolve => setTimeout(resolve, 50));

      let stagingEl: HTMLDivElement | null = null;

      try {
        const { jsPDF } = await import("jspdf");

        stagingEl = document.createElement('div');
        stagingEl.style.position = 'fixed';
        stagingEl.style.left = '-99999px';
        stagingEl.style.top = '0';
        document.body.appendChild(stagingEl);

        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfState = { isFirstPage: true };

        await renderDocumentIntoPdf(pdf, mainDocumentRef.current, stagingEl, pdfState);
        if (hasAnexo && anexoDocumentRef.current) {
          await renderDocumentIntoPdf(pdf, anexoDocumentRef.current, stagingEl, pdfState);
        }

        const tipo = getValues('tipoTermo');
        const numero = getValues('numeroProcesso');
        const filename = hasAnexo
          ? `${tipo} + ${anexoMethods.getValues('tipoTermo')} - ${numero}.pdf`
          : `${tipo} - ${numero}.pdf`;
        return { pdf, filename };
      } catch (e) {
          toast({ variant: "destructive", title: "Erro na geração do PDF." });
          return null;
      } finally {
          if (stagingEl) document.body.removeChild(stagingEl);
          setIsGeneratingPdf(false);
      }
    };

    const handleDownloadPdf = async () => {
      const result = await buildPdf();
      if (!result) return;
      result.pdf.save(result.filename);
    };

    // Compartilhamento direto (WhatsApp, e-mail, etc.) só é possível de verdade
    // com o arquivo anexado via Web Share API — links tipo wa.me/mailto: só
    // pré-preenchem texto, nunca conseguem anexar um PDF. Onde o navegador não
    // suportar (comum em desktop), cai pro download normal com um aviso.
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
            if (e?.name === 'AbortError') return; // Usuário cancelou a folha de compartilhamento.
          }
        }

        result.pdf.save(result.filename);
        toast({ title: "PDF baixado", description: "Seu navegador não suporta compartilhamento direto de arquivo — anexe o PDF baixado manualmente." });
      } finally {
        setIsSharingPdf(false);
      }
    };

    const handleCnpjLookup = async () => {
        const cnpj = getValues("cnpj")?.replace(/\D/g, "");
        if (cnpj?.length !== 14) return;
        setIsSearchingCnpj(true);
        try {
            const idToken = await firebaseAuth?.currentUser?.getIdToken();
            const res = await fetch(`/api/cnpj/${cnpj}`, {
                headers: idToken ? { Authorization: `Bearer ${idToken}` } : undefined,
            });
            if (res.ok) {
                const data = await res.json();
                setValue("autor", data.razao_social);
                setValue("endereco", montarEnderecoCnpj(data));
                setValue("bairro", data.bairro);
                setValue("reu", data.responsavel_legal);
                setValue("telefone", data.telefone || "");
                setValue("cnae", data.cnae || "");
            } else {
                const errData = await res.json().catch(() => null);
                toast({ variant: "destructive", title: "CNPJ não localizado", description: errData?.message });
            }
        } catch (err) {
            toast({ variant: "destructive", title: "Erro ao consultar CNPJ", description: "Verifique sua conexão e tente novamente." });
        } finally { setIsSearchingCnpj(false); }
    };


    // Preview e geração de PDF usam o mesmo truque de renderização (campos
    // viram texto estático, controles de edição somem) — ver isReadOnlyRender.
    const isReadOnlyRender = isGeneratingPdf || isPreviewMode;
    const mostraCardAutoInfracao = !isReadOnlyRender && (hasAnexo || TIPOS_QUE_GERAM_AUTO_INFRACAO.includes(tipoTermoAtual) || tipoTermoAtual === TIPO_QUE_GERA_INTERDICAO_OU_APREENSAO);
    const tipoAnexoAtual = anexoMethods.watch('tipoTermo');

    // Compartilhar exige um documento gravado — é o id que vai no acesso do
    // colega. Num rascunho que nunca foi salvo, salva antes de abrir a caixa
    // em vez de mandar o fiscal fazer isso sozinho.
    // Nunca edita o documento finalizado — cria um novo, pré-preenchido, e já
    // abre pra revisar e assinar (ver criarRetificacao/criarCopia em
    // use-intimacoes.ts).
    const handleRetificar = async () => {
        const atual = intimacoes.find(i => String(i.id) === String(mainIdRef.current));
        if (!atual) return;
        setIsCriandoRetificacaoOuCopia(true);
        try {
            const { id: novoId } = await criarRetificacao(atual);
            toast({ title: "Retificação criada", description: "Revise e assine — o original continua nos autos, intacto." });
            router.push(`/intimacoes/${novoId}`);
        } catch (e: any) {
            toast({ variant: "destructive", title: "Erro ao criar retificação", description: e?.message });
        } finally {
            setIsCriandoRetificacaoOuCopia(false);
        }
    };

    const handleCriarCopia = async () => {
        const atual = intimacoes.find(i => String(i.id) === String(mainIdRef.current));
        if (!atual) return;
        setIsCriandoRetificacaoOuCopia(true);
        try {
            const { id: novoId } = await criarCopia(atual);
            toast({ title: "Cópia criada", description: "Preencha só os dados do novo estabelecimento." });
            router.push(`/intimacoes/${novoId}`);
        } catch (e: any) {
            toast({ variant: "destructive", title: "Erro ao criar cópia", description: e?.message });
        } finally {
            setIsCriandoRetificacaoOuCopia(false);
        }
    };

    const abrirCompartilhar = async () => {
        if (mainIdRef.current) { setCompartilharAberto(true); return; }
        setAbrindoCompartilhar(true);
        try {
            await handleSaveDraft();
            if (mainIdRef.current) setCompartilharAberto(true);
            else toast({ variant: "destructive", title: "Salve o rascunho antes de compartilhar" });
        } finally {
            setAbrindoCompartilhar(false);
        }
    };

    return (
        <FormProvider {...methods}>
            <div className="document-container font-serif pb-60">
                <div className="document-paper-wrapper custom-scrollbar">
                    <FolhaEscalada
                      ref={mainDocumentRef}
                      ativo={!isGeneratingPdf}
                      deps={[tipoTermoAtual, hasAnexo, livePageBreaksMain]}
                    >
                        <DocumentoOficialBody
                            control={control}
                            watch={watch}
                            setValue={setValue}
                            getValues={getValues}
                            fields={fields}
                            onAppendAutoridade={(a) => {
                                if (jaNaLista(getValues('autoridades'), a)) {
                                    toast({ title: "Fiscal já está na lista", description: `${a.nome} já consta nas autoridades deste documento.` });
                                    return;
                                }
                                append({ ...a, municipioId: a.municipioId || '', signature: a.signature || '' });
                            }}
                            onRemoveAutoridade={(i) => remove(i)}
                            onEditAutoridade={(i, data) => setEditingFiscal({ doc: 'main', index: i, data })}
                            isFinalized={travaEdicaoCompleta}
                            permitirApenasMinhaAssinatura={souAssinanteApenas}
                            isGeneratingPdf={isReadOnlyRender}
                            config={config}
                            formRef={mainFormRef}
                            headerRef={mainHeaderRef}
                            onRequestSignature={(target) => setSignatureTarget({ doc: 'main', ...target })}
                            onTipoTermoChange={handleTipoTermoChange}
                            onPrazoChange={() => { prazoEditadoManualmenteRef.current = true; }}
                            onCnpjLookup={handleCnpjLookup}
                            isSearchingCnpj={isSearchingCnpj}
                            livePageBreaks={livePageBreaksMain}
                            currentUser={profile}
                        />
                    </FolhaEscalada>

                    {/* Discreto de propósito: uma pílula no rodapé da tela, em vez
                        do quadro que ocupava a largura da folha. O autosave
                        continua parado até a pessoa escolher. */}
                    {alteracaoDoColega && (
                        <div role="status" className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)] flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-full border border-amber-200 bg-white/95 backdrop-blur shadow-md text-[11px] text-[#6B6659]">
                            <span className="truncate">✎ {alteracaoDoColega.nome} alterou {alteracaoDoColega.quando}</span>
                            <button type="button" onClick={() => window.location.reload()} className="shrink-0 px-2 py-0.5 rounded-full font-bold text-amber-800 hover:bg-amber-50" title="Ver a versão do colega (o que você digitou e não salvou é descartado)">Atualizar</button>
                            <button type="button" onClick={() => { bloqueiaAutosaveRef.current = false; setAlteracaoDoColega(null); }} className="shrink-0 px-2 py-0.5 rounded-full text-[#A39D8C] hover:bg-stone-100" title="Manter o que está na sua tela e voltar a salvar">Manter a minha</button>
                        </div>
                    )}

                    {/* Lembrete de assinatura para quem recebeu a autuação de um
                        colega: pequeno, no canto, e leva direto à linha. */}
                    {faltaMinhaAssinatura && !isReadOnlyRender && !alteracaoDoColega && (
                        <button type="button" onClick={irParaAssinatura} className="no-print fixed bottom-4 right-4 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#7A4F9C]/30 bg-white/95 backdrop-blur shadow-md text-[11px] font-semibold text-[#7A4F9C] hover:bg-[#F6F1FB]">
                            <span aria-hidden="true">✍️</span> Falta sua assinatura
                        </button>
                    )}

                    {/* Edição a quatro mãos: o fiscal que começa o auto em campo
                        e o colega que termina no escritório. Fica logo abaixo do
                        documento, não escondido num menu — a vinculação do auto
                        já tinha esse problema e foi trazida para cá pelo mesmo
                        motivo. */}
                    {!isReadOnlyRender && (
                        <div className={cn(
                            "no-print max-w-[210mm] mx-auto my-8 px-5 py-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors",
                            // Roxo, e não o verde do sistema: o cartão de
                            // vinculação logo abaixo já usa o verde em destaque, e
                            // dois blocos gritando na mesma cor deixam de ser
                            // destaque. O roxo é o mesmo da pasta "Compartilhadas
                            // Comigo", então a cor já quer dizer "colega".
                            compartilhadoCom.length > 0
                                ? "border-2 border-[#7A4F9C]/50 bg-[#F6F1FB] ring-2 ring-[#7A4F9C]/10"
                                : "border-2 border-[#7A4F9C]/35 bg-white ring-2 ring-[#7A4F9C]/5"
                        )}>
                            <div className="min-w-0 flex items-start gap-3">
                                <div className="h-11 w-11 shrink-0 rounded-full bg-[#F0E9F7] flex items-center justify-center">
                                    <span className="text-[22px] leading-none" role="img" aria-hidden="true">🤝</span>
                                </div>
                                <div className="min-w-0">
                                    <p className="font-serif text-base text-[#262420]">Edição compartilhada</p>
                                    <p className="text-xs text-[#6B6659] mt-1">
                                        {compartilhadoCom.length === 0
                                            ? 'Só você edita esta autuação. Compartilhe para um colega fiscal preencher e finalizar junto, ou só assinar.'
                                            : gravada?.modoCompartilhamento === 'assinar'
                                                ? `Travada para leitura, só a assinatura liberada para ${compartilhadoCom.map(c => c.nome).join(', ')}.`
                                                : `Editando com ${compartilhadoCom.map(c => c.nome).join(', ')}.`}
                                    </p>
                                    {!souOAutor && souAssinanteApenas && (
                                        <p className="text-[11px] text-[#9C7A3C] mt-1 font-medium">
                                            Compartilhada com você por {gravada?.createdByName || 'um colega'} só para você assinar — os demais campos estão travados.
                                        </p>
                                    )}
                                    {!souOAutor && !souAssinanteApenas && (
                                        <p className="text-[11px] text-[#9C7A3C] mt-1 font-medium">
                                            Compartilhada com você por {gravada?.createdByName || 'um colega'} — você edita e finaliza, mas quem apaga é o autor.
                                        </p>
                                    )}
                                </div>
                            </div>
                            {souOAutor && (
                                <Button
                                    type="button"
                                    onClick={abrirCompartilhar}
                                    disabled={abrindoCompartilhar || isFinalized}
                                    className="rounded-xl font-semibold text-sm gap-2 h-12 px-6 shrink-0 bg-[#7A4F9C] text-white shadow-md hover:bg-[#693F8A]"
                                >
                                    {abrindoCompartilhar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
                                    {compartilhadoCom.length === 0 ? 'Compartilhar' : 'Gerenciar'}
                                </Button>
                            )}
                        </div>
                    )}

                    {mostraCardAutoInfracao && (
                        <div className="no-print max-w-[210mm] mx-auto my-8 p-6 rounded-xl border-2 border-primary/50 bg-white shadow-[0_10px_28px_-16px_rgba(38,36,32,0.45)] ring-2 ring-primary/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                            {!hasAnexo ? (
                                tipoTermoAtual === TIPO_QUE_GERA_INTERDICAO_OU_APREENSAO ? (
                                    <>
                                        <div className="w-full min-w-0 flex items-start gap-3">
                                            <div className="h-11 w-11 shrink-0 rounded-full bg-[#E4EEEC] flex items-center justify-center">
                                                <span className="text-[22px] leading-none" role="img" aria-hidden="true">🔗</span>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-serif text-base text-[#262420]">Termo Vinculado</p>
                                                <p className="text-xs text-[#6B6659] mt-1">Gera uma Interdição ou Apreensão com os mesmos dados do estabelecimento, autoridades e fundamentação, para assinatura própria e exportação em um único PDF.</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            <Button type="button" onClick={() => handleGerarAnexo('TERMO DE INTERDIÇÃO')} disabled={travaEdicaoCompleta} className="rounded-xl font-semibold text-sm gap-2 h-12 px-5 bg-primary text-white">
                                                <Lock className="h-4 w-4" /> Gerar Interdição
                                            </Button>
                                            <Button type="button" onClick={() => handleGerarAnexo('TERMO DE APREENSÃO')} disabled={travaEdicaoCompleta} className="rounded-xl font-semibold text-sm gap-2 h-12 px-5 bg-primary text-white">
                                                <PackageX className="h-4 w-4" /> Gerar Apreensão
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-full min-w-0 flex items-start gap-3">
                                            <div className="h-11 w-11 shrink-0 rounded-full bg-[#E4EEEC] flex items-center justify-center">
                                                <span className="text-[22px] leading-none" role="img" aria-hidden="true">🔗</span>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-serif text-base text-[#262420]">Auto de Infração Vinculado</p>
                                                <p className="text-xs text-[#6B6659] mt-1">Gera um Auto de Infração com os mesmos dados do estabelecimento, autoridades e fundamentação, para assinatura própria e exportação em um único PDF.</p>
                                            </div>
                                        </div>
                                        <Button type="button" onClick={() => handleGerarAnexo('AUTO DE INFRAÇÃO')} disabled={travaEdicaoCompleta} className="rounded-xl font-semibold text-sm gap-2 h-12 px-6 bg-primary text-white shrink-0">
                                            <FileText className="h-4 w-4" /> Gerar Auto de Infração Vinculado
                                        </Button>
                                    </>
                                )
                            ) : (
                                <>
                                    <div className="w-full min-w-0 flex items-start gap-3">
                                        <div className="h-11 w-11 shrink-0 rounded-full bg-[#E4EEEC] flex items-center justify-center">
                                            <span className="text-[22px] leading-none" role="img" aria-hidden="true">🔗</span>
                                        </div>
                                        <p className="font-serif text-base text-[#262420] pt-2.5">{tipoAnexoAtual} Vinculado <span className="whitespace-nowrap">Nº {anexoMethods.watch('numeroProcesso')}</span></p>
                                    </div>
                                    {!anexoIsFinalized && !travaEdicaoCompleta && (
                                        <Button type="button" variant="outline" onClick={handleRemoverAnexo} className="rounded-xl font-semibold text-sm gap-2 h-10 px-4 text-rose-600 border-rose-300 shrink-0">
                                            <Trash2 className="h-4 w-4" /> Remover
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {hasAnexo && (
                        <FormProvider {...anexoMethods}>
                            <FolhaEscalada
                              ref={anexoDocumentRef}
                              ativo={!isGeneratingPdf}
                              deps={[tipoAnexoAtual, livePageBreaksAnexo]}
                            >
                                <DocumentoOficialBody
                                    control={anexoMethods.control}
                                    watch={anexoMethods.watch}
                                    setValue={anexoMethods.setValue}
                                    getValues={anexoMethods.getValues}
                                    fields={anexoFields}
                                    onAppendAutoridade={(a) => {
                                        if (jaNaLista(anexoMethods.getValues('autoridades'), a)) {
                                            toast({ title: "Fiscal já está na lista", description: `${a.nome} já consta nas autoridades deste termo.` });
                                            return;
                                        }
                                        anexoAppend({ ...a, municipioId: a.municipioId || '', signature: a.signature || '' });
                                    }}
                                    onRemoveAutoridade={(i) => anexoRemove(i)}
                                    onEditAutoridade={(i, data) => setEditingFiscal({ doc: 'anexo', index: i, data })}
                                    isFinalized={anexoIsFinalized || souAssinanteApenas}
                                    isGeneratingPdf={isReadOnlyRender}
                                    config={config}
                                    formRef={anexoFormRef}
                                    headerRef={anexoHeaderRef}
                                    onRequestSignature={(target) => setSignatureTarget({ doc: 'anexo', ...target })}
                                    showCnpjLookup={false}
                                    livePageBreaks={livePageBreaksAnexo}
                                    currentUser={profile}
                                />
                            </FolhaEscalada>
                        </FormProvider>
                    )}
                </div>

                {!travaEdicaoCompleta ? (
                    /* QUATRO AÇÕES, MESMA LARGURA — mesmo desenho da barra do
                       roteiro. Antes era uma pílula flutuante no canto, com
                       "Apagar Rascunho" e "Salvar Rascunho" por extenso e a
                       visualização escondida num botão só de ícone: em tela de
                       celular os rótulos longos espremiam tudo e a lupa não
                       dizia o que fazia. Ícone em cima do rótulo cabe sem
                       abreviar. */
                    <div className="fixed bottom-0 left-0 right-0 z-[100] no-print border-t border-[#E4DFD1] bg-white/95 px-3 py-3 backdrop-blur-xl sm:px-6">
                        {!isPreviewMode && lastAutoSavedAt && (
                            <p className="mx-auto mb-2 max-w-4xl text-center text-[11px] font-bold text-[#A39D8C]">
                                Salvo automaticamente às {format(lastAutoSavedAt, "HH:mm")}
                            </p>
                        )}

                        {isPreviewMode ? (
                            <div className="mx-auto max-w-4xl">
                                <Button type="button" onClick={() => setIsPreviewMode(false)} className="h-14 w-full gap-2 rounded-xl bg-primary text-sm font-semibold text-white shadow-lg hover:bg-primary/90">
                                    <Pencil className="h-5 w-5" /> Voltar a Editar
                                </Button>
                            </div>
                        ) : (
                            <div className="mx-auto grid max-w-4xl grid-cols-4 items-stretch gap-2 sm:gap-3">
                                <Button
                                    type="button"
                                    onClick={() => setIsPreviewMode(true)}
                                    variant="outline"
                                    className="h-16 flex-col gap-1 rounded-xl border-[#E4DFD1] text-[#6B6659] font-semibold text-sm sm:text-[11px] shadow-md"
                                >
                                    <Eye className="h-5 w-5" />
                                    Visualizar
                                </Button>

                                <Button
                                    type="button"
                                    onClick={() => setShowClearDraftConfirm(true)}
                                    disabled={isApagandoRascunho}
                                    variant="outline"
                                    className="h-16 flex-col gap-1 rounded-xl border-rose-200 text-rose-600 font-semibold text-sm sm:text-[11px] shadow-md hover:bg-rose-50 hover:text-rose-700"
                                >
                                    {isApagandoRascunho ? <Loader2 className="h-5 w-5 animate-spin" /> : <Trash2 className="h-5 w-5" />}
                                    Apagar
                                </Button>

                                <Button
                                    type="button"
                                    onClick={() => handleSaveDraft()}
                                    disabled={isSavingDraft || isSaving}
                                    variant="outline"
                                    className="h-16 flex-col gap-1 rounded-xl border-[#E4DFD1] text-[#6B6659] font-semibold text-sm sm:text-[11px] shadow-md"
                                >
                                    {isSavingDraft ? <Loader2 className="animate-spin h-5 w-5" /> : <Save className="h-5 w-5" />}
                                    Salvar
                                </Button>

                                <Button
                                    type="button"
                                    onClick={() => setShowFinalizeConfirm(true)}
                                    disabled={isSaving || isSavingDraft}
                                    className="h-16 flex-col gap-1 rounded-xl bg-primary text-white font-semibold text-sm sm:text-[11px] shadow-flutuante transition-all hover:bg-primary/90"
                                >
                                    {isSaving ? <Loader2 className="animate-spin h-5 w-5" /> : <FileCheck2 className="h-5 w-5" />}
                                    Finalizar
                                </Button>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Documento travado: só resta exportar. Mesma barra larga
                       do modo de edição, para a tela não trocar de desenho ao
                       finalizar. */
                    <div className="fixed bottom-0 left-0 right-0 z-[100] no-print border-t border-[#E4DFD1] bg-white/95 px-3 py-3 backdrop-blur-xl sm:px-6">
                        <div className="mx-auto grid max-w-4xl grid-cols-[1fr_1fr_auto] items-stretch gap-2 sm:gap-3">
                            <Button
                                type="button"
                                onClick={handleDownloadPdf}
                                disabled={isGeneratingPdf || isSharingPdf}
                                variant="outline"
                                className="h-16 flex-col gap-1 rounded-xl border-[#E4DFD1] text-[#6B6659] font-semibold text-sm sm:text-[11px] shadow-md"
                            >
                                {isGeneratingPdf && !isSharingPdf ? <Loader2 className="animate-spin h-5 w-5" /> : <Download className="h-5 w-5" />}
                                Baixar PDF
                            </Button>

                            <Button
                                type="button"
                                onClick={handleSharePdf}
                                disabled={isGeneratingPdf || isSharingPdf}
                                className="h-16 flex-col gap-1 rounded-xl bg-primary text-white font-semibold text-sm sm:text-[11px] shadow-flutuante transition-all hover:bg-primary/90"
                            >
                                {isSharingPdf ? <Loader2 className="animate-spin h-5 w-5" /> : <Share2 className="h-5 w-5" />}
                                Compartilhar
                            </Button>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={isCriandoRetificacaoOuCopia}
                                        aria-label="Mais opções"
                                        className="h-16 w-16 rounded-xl border-[#E4DFD1] text-[#6B6659] shadow-md"
                                    >
                                        {isCriandoRetificacaoOuCopia ? <Loader2 className="h-5 w-5 animate-spin" /> : <MoreVertical className="h-5 w-5" />}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-md w-56 p-1 shadow-lg">
                                    <DropdownMenuItem onClick={handleRetificar} className="rounded text-xs font-medium h-9 px-3 cursor-pointer gap-2"><FileEdit className="h-3.5 w-3.5" /> Retificar</DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleCriarCopia} className="rounded text-xs font-medium h-9 px-3 cursor-pointer gap-2"><Copy className="h-3.5 w-3.5" /> Criar cópia</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                )}
            </div>

            <CompartilharEdicaoDialog
                open={compartilharAberto}
                onOpenChange={setCompartilharAberto}
                compartilhadoCom={compartilhadoCom}
                modo={gravada?.modoCompartilhamento || 'editar'}
                onConfirmar={async (colegas, modo) => {
                    if (!mainIdRef.current) return;
                    const { synced } = await compartilharIntimacao(mainIdRef.current, colegas, modo);
                    // Offline o acesso fica na fila do Firestore e só vale quando
                    // a conexão voltar — dizer "compartilhado" agora faria o fiscal
                    // contar com um colega que ainda não recebeu nada.
                    toast(
                        !synced
                            ? { title: "Compartilhamento na fila", description: "Sem conexão agora — o colega recebe o acesso assim que o aparelho sincronizar." }
                            : colegas.length === 0
                                ? { title: "Acesso removido", description: "Esta autuação voltou a ser só sua." }
                                : modo === 'assinar'
                                    ? { title: "Compartilhado só para assinatura", description: `${colegas.map(c => c.nome).join(', ')} vê o documento travado, com a própria assinatura liberada.` }
                                    : { title: "Autuação compartilhada", description: `${colegas.map(c => c.nome).join(', ')} já pode editar e finalizar com você.` }
                    );
                }}
            />

            <AlertDialog open={showFinalizeConfirm} onOpenChange={setShowFinalizeConfirm}>
                <AlertDialogContent className="rounded-lg">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-serif text-xl text-[#262420]">Finalizar Documento?</AlertDialogTitle>
                        <AlertDialogDescription asChild>
                          <div className="space-y-3">
                            <p>
                            {hasAnexo
                                ? `Isso trava a edição do Termo e do ${tipoAnexoAtual} vinculado e sincroniza os dois na nuvem. Depois de finalizar, use "Baixar PDF" ou "Compartilhar" para exportar. Não será possível editar depois.`
                                : "Isso trava a edição do documento e sincroniza na nuvem. Depois de finalizar, use \"Baixar PDF\" ou \"Compartilhar\" para exportar. Não será possível editar depois."}
                            </p>
                            {vinculoFaltando() && (
                              <div className="rounded-xl border border-[#9C7A3C]/30 bg-[#FBF7EE] p-3.5 text-left">
                                <p className="text-[13px] font-bold text-[#7A5D2A]">
                                  Este documento ainda não tem {vinculoFaltando()}.
                                </p>
                                <p className="mt-1 text-[12px] leading-snug text-[#4A463D]">
                                  O botão para gerar fica logo abaixo do documento. Depois de finalizar não é mais possível vincular —
                                  seria preciso lavrar os dois separadamente.
                                </p>
                              </div>
                            )}
                            {assinaturasFaltando().length > 0 && (
                              <div className="rounded-xl border border-[#A15437]/25 bg-[#A15437]/[0.06] p-3.5 text-left">
                                <p className="text-[13px] font-bold text-[#8A4429]">
                                  Tem certeza que deseja finalizar sem {assinaturasFaltando().join(" e ")}?
                                </p>
                                <p className="mt-1 text-[12px] leading-snug text-[#4A463D]">
                                  Depois de finalizar não dá para assinar dentro do sistema — seria preciso refazer o documento.
                                  Se o autuado se recusou a assinar, registre a recusa no corpo do documento com duas testemunhas.
                                </p>
                              </div>
                            )}
                          </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-xl font-semibold text-xs">Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => { setShowFinalizeConfirm(false); handleSubmit(handleFinalize)(); }} className="rounded-xl font-semibold text-xs bg-primary hover:bg-primary/90">Finalizar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={showClearDraftConfirm} onOpenChange={setShowClearDraftConfirm}>
                <AlertDialogContent className="rounded-lg">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-serif text-xl text-[#262420]">
                            {mainIdRef.current ? "Excluir este rascunho?" : "Apagar rascunho?"}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {mainIdRef.current
                                ? "Este documento já foi salvo na nuvem. Excluir remove ele por completo — inclusive o Auto de Infração vinculado, se houver — e volta para a escolha de tipo de documento. Não é possível desfazer."
                                : "Isso reinicia o formulário em branco. O conteúdo atual será perdido e o documento precisará ser preenchido novamente."}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-xl font-semibold text-xs">Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleClearDraft} className="rounded-xl font-semibold text-xs bg-rose-600 hover:bg-rose-700">
                            {mainIdRef.current ? "Excluir" : "Apagar"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <SignaturePad isOpen={!!signatureTarget} onOpenChange={(o) => !o && setSignatureTarget(null)} onSave={handleSignatureSave} title="Assinatura Digital Oficial" />

            <Dialog open={!!editingFiscal} onOpenChange={(o) => !o && setEditingFiscal(null)}>
                <DialogContent className="rounded-lg sm:max-w-md"><DialogHeader><DialogTitle className="font-serif text-xl text-[#262420]">Editar Autoridade</DialogTitle></DialogHeader>{editingFiscal && (<div className="space-y-5 py-4"><div className="space-y-1.5"><Label className="text-[11px] font-semibold text-[#A39D8C] ml-1">Nome Completo</Label><Input value={editingFiscal.data.nome} onChange={(e) => setEditingFiscal({...editingFiscal, data: {...editingFiscal.data, nome: e.target.value}})} className="h-12 rounded-lg bg-[#FAF8F3] border-none font-bold text-xs" /></div><div className="space-y-1.5"><Label className="text-[11px] font-semibold text-[#A39D8C] ml-1">Cargo</Label><Input value={editingFiscal.data.cargo} onChange={(e) => setEditingFiscal({...editingFiscal, data: {...editingFiscal.data, cargo: e.target.value}})} className="h-12 rounded-lg bg-[#FAF8F3] border-none font-bold text-xs" /></div><div className="space-y-1.5"><Label className="text-[11px] font-semibold text-[#A39D8C] ml-1">Identidade</Label><Input value={editingFiscal.data.rg} onChange={(e) => setEditingFiscal({...editingFiscal, data: {...editingFiscal.data, rg: e.target.value.toUpperCase()}})} className="h-12 rounded-lg bg-[#FAF8F3] border-none font-bold text-xs" /></div></div>)}<DialogFooter><Button onClick={() => { if (editingFiscal) { const upd = editingFiscal.doc === 'main' ? update : anexoUpdate; upd(editingFiscal.index, { ...editingFiscal.data, municipioId: editingFiscal.data.municipioId || '', signature: editingFiscal.data.signature || '' }); setEditingFiscal(null); toast({ title: "Dados Atualizados" }); } }} className="w-full h-12 rounded-xl bg-primary text-white font-semibold text-sm shadow-lg">Salvar Alterações</Button></DialogFooter></DialogContent>
            </Dialog>
        </FormProvider>
    );
}

export function IntimacaoForm(props: { defaultValues?: Partial<Intimacao>, intimacaoId?: string }) {
    return (<Suspense fallback={<div className="flex flex-1 min-h-[60vh] items-center justify-center bg-[#F5F2EA]"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>}><FormContent {...props} /></Suspense>)
}
