
"use client"

import {
  ClipboardList,
  Search,
  ChevronRight,
  ShieldCheck,
  Building2,
  ChevronsUpDown,
  UtensilsCrossed,
  Pill,
  Syringe,
  MapPin,
  Radiation,
  ScanLine,
  Stethoscope,
  Building,
  Ambulance,
  Activity,
  Star,
  Pencil,
  Check,
  Droplets,
} from "lucide-react"
import { CartaoIcone, FaixaCartoes } from "@/components/ui/cartao-icone"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useCallback, useMemo, useState, type CSSProperties } from "react"
import { DocfacilTopbar } from "@/components/docfacil/docfacil-topbar"
import { useToast } from "@/hooks/use-toast"
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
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
import { cn } from "@/lib/utils"
import { AbrindoIndicador } from "@/components/abrindo-indicador"
import { useAuth } from "@/hooks/use-auth"
import { useMunicipiosAtivos } from "@/hooks/use-municipios-ativos"
import { normalizeId } from "@/lib/utils"
import municipiosPR from "@/lib/municipios-pr.json"
import { roteirosCatalog } from "@/lib/roteiros/catalog"
import { darkenHex } from "@/lib/dashboard-menu-items"

// ÍCONE CUSTOMIZADO: DENTE (ODONTOLOGIA)
const ToothIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M5 8c.5-4.5 2.5-5 7-5s6.5.5 7 5c.3 3.5-1 5-2 6 .5 3 0 5.5-1.5 7-1.5-1.5-2-4-1.5-7-.5-.5-1.5-.5-2 0 .5 3 0 5.5-1.5 7-1.5-1.5-2-4-1.5-7-1-1-2.3-2.5-2-6Z" />
  </svg>
)

const roteiros = roteirosCatalog.map((roteiro) => ({
  ...roteiro,
  icone: {
    tooth: ToothIcon,
    utensils: UtensilsCrossed,
    pill: Pill,
    syringe: Syringe,
    radiation: Radiation,
    scan: ScanLine,
    stethoscope: Stethoscope,
    building: Building,
    ambulance: Ambulance,
    activity: Activity,
  }[roteiro.iconName],
}));

type Roteiro = (typeof roteiros)[number];


function getPalette(roteiro: Roteiro) {
  const isMunicipal = 'municipioId' in roteiro;

  if (roteiro.tipo === 'roi') {
    const roiPaletteById: Record<string, { icon: string; badge: string; chip: string; glow: string }> = {
      'roi-radiografia-medica': {
        icon: 'bg-[#3D5A73] text-white',
        badge: 'bg-sky-100 text-sky-700 border border-sky-200',
        chip: 'bg-sky-50 text-sky-700 border border-sky-200',
        glow: 'from-sky-50 to-stone-50',
      },
      'roi-mamografia': {
        icon: 'bg-[#8A4B5C] text-white',
        badge: 'bg-rose-100 text-rose-700 border border-rose-200',
        chip: 'bg-rose-50 text-rose-700 border border-rose-200',
        glow: 'from-rose-50 to-stone-50',
      },
      'roi-radiologia-intervencionista': {
        icon: 'bg-[#2F6668] text-white',
        badge: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
        chip: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        glow: 'from-emerald-50 to-teal-50',
      },
      'roi-endoscopia': {
        icon: 'bg-[#A15437] text-white',
        badge: 'bg-orange-100 text-orange-700 border border-orange-200',
        chip: 'bg-orange-50 text-orange-700 border border-orange-200',
        glow: 'from-orange-50 to-amber-50',
      },
      'roi-urgencia-e-emergencia': {
        icon: 'bg-[#7A2E3B] text-white',
        badge: 'bg-red-100 text-red-700 border border-red-200',
        chip: 'bg-red-50 text-red-700 border border-red-200',
        glow: 'from-red-50 to-rose-50',
      },
    };

    return roiPaletteById[roteiro.id] || {
      icon: 'bg-[#A15437] text-white',
      badge: 'bg-amber-100 text-amber-700 border border-amber-200',
      chip: 'bg-amber-50 text-amber-700 border border-amber-200',
      glow: 'from-amber-50 to-orange-50',
    };
  }

  const paletteByIcon: Record<string, { icon: string; badge: string; chip: string; glow: string }> = {
    tooth: {
      icon: 'bg-[#8A4B5C] text-white',
      badge: 'bg-rose-100 text-rose-700 border border-rose-200',
      chip: 'bg-pink-50 text-pink-700 border border-pink-200',
      glow: 'from-rose-50 to-pink-50',
    },
    utensils: {
      icon: 'bg-[#1F6B5C] text-white',
      badge: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
      chip: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      glow: 'from-emerald-50 to-teal-50',
    },
    pill: {
      icon: 'bg-[#3D5A73] text-white',
      badge: 'bg-sky-100 text-sky-700 border border-sky-200',
      chip: 'bg-sky-50 text-sky-700 border border-sky-200',
      glow: 'from-sky-50 to-cyan-50',
    },
    syringe: {
      icon: 'bg-[#6B4C80] text-white',
      badge: 'bg-violet-100 text-violet-700 border border-violet-200',
      chip: 'bg-violet-50 text-violet-700 border border-violet-200',
      glow: 'from-violet-50 to-purple-50',
    },
    radiation: {
      icon: 'bg-[#A15437] text-white',
      badge: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
      chip: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
      glow: 'from-yellow-50 to-orange-50',
    },
  };

  const palette = paletteByIcon[roteiro.iconName] || {
    icon: 'bg-[#6B6659] text-white',
    badge: 'bg-stone-100 text-stone-700 border border-stone-200',
    chip: 'bg-stone-50 text-stone-700 border border-stone-200',
    glow: 'from-stone-50 to-stone-100',
  };

  if (isMunicipal) {
    return {
      ...palette,
      icon: 'bg-[#9C7A3C] text-white',
      badge: 'bg-[#f7edd9] text-[#7a5a1e] border border-[#e7cf93]',
      chip: 'bg-[#fff6e8] text-[#7a5a1e] border border-[#ecd8a7]',
      glow: 'from-[#fffaf2] to-[#f7f0df]',
    };
  }

  return palette;
}

function RoteiroCardInner({ roteiro, palette, isMunicipal, trailing }: {
  roteiro: Roteiro;
  palette: ReturnType<typeof getPalette>;
  isMunicipal: boolean;
  trailing: React.ReactNode;
}) {
  return (
    <div className="min-w-0 flex-1 flex items-center gap-4">
      {/* Cartões de traço: ícone de linha em petróleo, sem quadrado colorido. */}
      <roteiro.icone aria-hidden strokeWidth={1.5} className="h-8 w-8 shrink-0 text-petroleo" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-[15px] font-semibold text-tinta leading-snug line-clamp-2">{roteiro.titulo}</p>
          {isMunicipal && (
            <span className="rounded-sm border border-petroleo/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-petroleo">
              município
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-grafite">
          <span className="tabular-nums">{roteiro.itens} itens</span> · {roteiro.base}
        </p>
      </div>
      {trailing}
    </div>
  );
}

function RoteiroCard({ roteiro, editing, isFavorito, onToggleFavorito }: {
  roteiro: Roteiro;
  editing: boolean;
  isFavorito: boolean;
  onToggleFavorito: (id: string) => void;
}) {
  const isMunicipal = 'municipioId' in roteiro;
  const href = `/roteiros/${roteiro.id}`;
  const palette = getPalette(roteiro);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: roteiro.id,
    disabled: !editing,
  });
  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const starButton = (
    <button
      type="button"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggleFavorito(roteiro.id);
      }}
      aria-label={isFavorito ? "Remover dos favoritos" : "Marcar como favorito"}
      className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 hover:bg-white/60"
    >
      <Star className={cn("h-4 w-4", isFavorito ? "fill-amber-400 text-amber-400" : "text-[#C9C2AC]")} />
    </button>
  );

  if (editing) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={cn(
          "group flex items-center justify-between gap-4 rounded-md border border-dashed border-petroleo/50 bg-white px-4 py-3.5 cursor-grab active:cursor-grabbing select-none touch-none"
        )}
      >
        <RoteiroCardInner roteiro={roteiro} palette={palette} isMunicipal={isMunicipal} trailing={starButton} />
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "group relative flex items-center justify-between gap-4 rounded-md border border-cartao-borda bg-white px-4 py-3.5 transition-colors hover:border-petroleo"
      )}
    >
      <RoteiroCardInner
        roteiro={roteiro}
        palette={palette}
        isMunicipal={isMunicipal}
        trailing={<ChevronRight className="h-4 w-4 text-pedra shrink-0 transition-colors group-hover:text-petroleo" />}
      />
      <AbrindoIndicador tom="claro" />
    </Link>
  );
}

/** Lista de uma seção (municipais/gerais/roi), arrastável quando `editing`. */
function RoteiroSection({ items, editing, favoritosSet, onToggleFavorito, onDragEnd }: {
  items: Roteiro[];
  editing: boolean;
  favoritosSet: Set<string>;
  onToggleFavorito: (id: string) => void;
  onDragEnd: (event: DragEndEvent) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  );

  const list = (
    <div className="space-y-2 rounded-lg bg-faixa p-3">
      {items.map((r) => (
        <RoteiroCard key={r.id} roteiro={r} editing={editing} isFavorito={favoritosSet.has(r.id)} onToggleFavorito={onToggleFavorito} />
      ))}
    </div>
  );

  if (!editing) return list;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        {list}
      </SortableContext>
    </DndContext>
  );
}

export default function RoteirosPage() {
  const { profile, updateProfileData } = useAuth()
  const isRoot = profile?.role === 'root'
  const [search, setSearch] = useState("")
  const [editing, setEditing] = useState(false)
  const [municipioPickerOpen, setMunicipioPickerOpen] = useState(false)
  const [municipioSearchTerm, setMunicipioSearchTerm] = useState("")
  const [selectedMunicipioForRoot, setSelectedMunicipioForRoot] = useState("")

  // Pro root, o município efetivo vem do seletor (só municipais globais até
  // escolher um); pros demais papéis, vem sempre do próprio perfil — mesmo
  // padrão já usado em Documentos/Configurações/Gestão de Suporte.
  const effectiveMunicipioId = isRoot
    ? (selectedMunicipioForRoot ? normalizeId(selectedMunicipioForRoot) : undefined)
    : profile?.municipioId ? normalizeId(profile.municipioId) : undefined

  // Nome "bonito" do município (pro título do grupo) — pro root já vem certo
  // do seletor; pro fiscal/admin, prioriza o nome salvo no perfil e só cai
  // pro id normalizado se não houver nada melhor.
  const municipioLabel = isRoot
    ? selectedMunicipioForRoot
    : (profile?.municipioNome || profile?.municipioId || "");

  // Prioriza, no seletor do root, os municípios que já têm cadastro ativo —
  // sem isso, root tinha que procurar o cliente numa lista alfabética com
  // quase 400 municípios do Paraná toda vez que trocava de contexto.
  const municipiosAtivos = useMunicipiosAtivos();
  const { ativos: municipiosAtivosLista, inativos: municipiosInativosLista } = useMemo(() => {
    const ativos: string[] = [];
    const inativos: string[] = [];
    municipiosPR.forEach(m => (municipiosAtivos.has(normalizeId(m)) ? ativos : inativos).push(m));
    return { ativos, inativos };
  }, [municipiosAtivos]);

  const filteredMunicipiosPicker = useMemo(() => {
    const term = normalizeId(municipioSearchTerm);
    const aplicarFiltro = (lista: string[]) => term ? lista.filter(m => normalizeId(m).includes(term)) : lista;
    return { ativos: aplicarFiltro(municipiosAtivosLista), inativos: aplicarFiltro(municipiosInativosLista) };
  }, [municipioSearchTerm, municipiosAtivosLista, municipiosInativosLista]);

  const filteredRoteiros = roteiros
    .filter(r => !('municipioId' in r) || r.municipioId === effectiveMunicipioId)
    .filter(r =>
      r.titulo.toLowerCase().includes(search.toLowerCase()) ||
      r.categoria.toLowerCase().includes(search.toLowerCase()) ||
      r.base.toLowerCase().includes(search.toLowerCase())
    )

  // Favoritos/ordem por fiscal (ver roteirosPreferences em use-auth.tsx) —
  // mesma lógica do menu do Dashboard: favoritos sempre primeiro (na ordem
  // salva entre eles), resto depois; itens novos entram no fim do seu grupo.
  const savedOrder = profile?.roteirosPreferences?.order || [];
  const favoritosSet = useMemo(
    () => new Set(profile?.roteirosPreferences?.favoritos || []),
    [profile?.roteirosPreferences?.favoritos]
  );
  const orderedRoteiros = useMemo(() => {
    const byId = new Map(filteredRoteiros.map((r) => [r.id, r] as const));
    const known = new Set(savedOrder);
    const savedValid = savedOrder.filter((id) => byId.has(id));
    const novos = filteredRoteiros.map((r) => r.id).filter((id) => !known.has(id));
    const sequenciaCompleta = [...savedValid, ...novos];
    const favs = sequenciaCompleta.filter((id) => favoritosSet.has(id));
    const resto = sequenciaCompleta.filter((id) => !favoritosSet.has(id));
    return [...favs, ...resto].map((id) => byId.get(id)!);
  }, [filteredRoteiros, savedOrder, favoritosSet]);

  // Os 17 roteiros saíam todos de enfiada, em três blocos longos. Agora a tela
  // abre com um menu de grupos e o fiscal entra só no que interessa — mesma
  // ideia dos temas da Biblioteca.
  const [grupoAberto, setGrupoAberto] = useState<string | null>(null);

  const grupoDe = useCallback((r: Roteiro) => {
    if ('municipioId' in r) return 'municipal';
    if ('tipo' in r && r.tipo === 'roi') return 'roi';
    return ('grupo' in r && r.grupo) || 'outros';
  }, []);

  const gruposMenu = useMemo(() => {
    // Cores da mesma paleta dos cartões do Dashboard (ver dashboard-menu-items),
    // aplicadas aqui em tonalidade clara: o fundo é a cor com ~7% de opacidade,
    // o ícone com ~16%, e o texto na própria cor, escurecido. Assim cada gaveta
    // tem identidade visual sem a tela virar um mosaico saturado.
    const definicoes: { id: string; label: string; descricao: string; icone: any; emoji: string; cor: string }[] = [
      { id: 'favoritos', label: 'Favoritos', descricao: 'Os que você fixou com a estrela', icone: Star, emoji: '⭐', cor: '#9C7A3C' },
      { id: 'municipal', label: municipioLabel ? `Exclusivos de ${municipioLabel}` : 'Do meu município', descricao: 'Roteiros próprios da vigilância municipal', icone: MapPin, emoji: '📍', cor: '#A15437' },
      { id: 'alimentos', label: 'Alimentos', descricao: 'Restaurantes, lanchonetes, mercados e congêneres', icone: UtensilsCrossed, emoji: '🍽️', cor: '#1F7A5C' },
      { id: 'servicos-saude', label: 'Serviços de Saúde', descricao: 'Clínicas, consultórios e odontologia', icone: Stethoscope, emoji: '🩺', cor: '#2F6668' },
      { id: 'medicamentos', label: 'Medicamentos', descricao: 'Farmácias e drogarias', icone: Pill, emoji: '💊', cor: '#3D5A73' },
      { id: 'estetica', label: 'Estética e Beleza', descricao: 'Salão, barbearia, tatuagem e clínica de estética', icone: Syringe, emoji: '💉', cor: '#8A4B5C' },
      { id: 'agua', label: 'Água e Saneamento', descricao: 'Sistemas de abastecimento', icone: Droplets, emoji: '💧', cor: '#454680' },
      { id: 'roi', label: 'ROIs — ANVISA', descricao: 'Avaliados por nota de 0 a 5, não por SIM/NÃO', icone: Radiation, emoji: '☢️', cor: '#6B4C80' },
      { id: 'outros', label: 'Outros', descricao: 'Roteiros ainda sem grupo definido', icone: ClipboardList, emoji: '📋', cor: '#524E45' },
    ];

    return definicoes
      .map((def) => ({
        ...def,
        itens: def.id === 'favoritos'
          ? orderedRoteiros.filter((r) => favoritosSet.has(r.id))
          : orderedRoteiros.filter((r) => grupoDe(r) === def.id),
      }))
      .filter((g) => g.itens.length > 0);
  }, [orderedRoteiros, favoritosSet, grupoDe, municipioLabel]);

  const grupoSelecionado = gruposMenu.find((g) => g.id === grupoAberto) || null;

  // Atalho pra retomar rascunhos movido pra cá (janela inicial) — antes só
  // existia um ícone discreto dentro de cada roteiro. useInspecoes já traz
  // as inspeções do município certo (do próprio perfil, ou do selecionado
  // pelo root); aqui só filtramos pelas do próprio fiscal, ainda em rascunho.
  const { toast } = useToast()

  const persistRoteirosPreferences = useCallback(
    (order: string[], favoritos: string[]) => {
      updateProfileData({ roteirosPreferences: { order, favoritos } }).catch(() => {
        toast({ variant: "destructive", title: "Não foi possível salvar a organização dos roteiros" });
      });
    },
    [updateProfileData, toast]
  );

  const toggleFavoritoRoteiro = useCallback(
    (id: string) => {
      const next = new Set(favoritosSet);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      persistRoteirosPreferences(orderedRoteiros.map((r) => r.id), Array.from(next));
    },
    [favoritosSet, orderedRoteiros, persistRoteirosPreferences]
  );

  // Reordena só dentro do grupo arrastado (municipais/gerais/roi), mantendo
  // os demais ids exatamente na posição em que já estavam na ordem completa
  // — funciona mesmo com os 3 grupos "intercalados" na ordem salva.
  const reordenarGrupo = useCallback(
    (groupIds: string[], activeId: string, overId: string) => {
      if (activeId === overId) return;
      const oldIdx = groupIds.indexOf(activeId);
      const newIdx = groupIds.indexOf(overId);
      if (oldIdx === -1 || newIdx === -1) return;
      const reorderedGroup = arrayMove(groupIds, oldIdx, newIdx);
      const groupSet = new Set(groupIds);
      let gi = 0;
      const novaOrdem = orderedRoteiros.map((r) => r.id).map((id) => (groupSet.has(id) ? reorderedGroup[gi++] : id));
      persistRoteirosPreferences(novaOrdem, Array.from(favoritosSet));
    },
    [orderedRoteiros, favoritosSet, persistRoteirosPreferences]
  );

  return (
    <div className="flex-1 bg-[#F5F2EA]">
      <DocfacilTopbar
        backHref="/roteiros"
        title="Roteiros de Inspeção"
        subtitle={isRoot ? (selectedMunicipioForRoot || "Todos os municípios") : "Instrumentos oficiais para fiscalização sanitária"}
        actions={isRoot ? (
          <Popover open={municipioPickerOpen} onOpenChange={setMunicipioPickerOpen}>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-1.5 text-xs font-medium text-[#6B6659] hover:text-[#0E4A44] transition-colors">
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
                    <div
                      onClick={() => { setSelectedMunicipioForRoot(""); setMunicipioPickerOpen(false); setMunicipioSearchTerm(""); }}
                      className="hover:bg-[#E4EEEC] cursor-pointer py-2.5 px-4 transition-colors font-medium text-sm text-[#0E4A44] border-b border-[#F1EEE4]"
                    >
                      Nenhum (só roteiros globais)
                    </div>
                    {filteredMunicipiosPicker.ativos.length > 0 && (
                      <>
                        <p className="px-4 pt-2.5 pb-1 text-xs font-semibold text-primary/70">Com cadastro ativo</p>
                        {filteredMunicipiosPicker.ativos.map((m) => (
                          <div
                            key={m}
                            onClick={() => { setSelectedMunicipioForRoot(m); setMunicipioPickerOpen(false); setMunicipioSearchTerm(""); }}
                            className="hover:bg-[#E4EEEC] cursor-pointer py-2.5 px-4 transition-colors font-medium text-sm border-b border-[#F1EEE4] last:border-0"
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
                            onClick={() => { setSelectedMunicipioForRoot(m); setMunicipioPickerOpen(false); setMunicipioSearchTerm(""); }}
                            className="hover:bg-[#E4EEEC] cursor-pointer py-2.5 px-4 transition-colors font-medium text-sm border-b border-[#F1EEE4] last:border-0"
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
        ) : undefined}
      />

      <div className="max-w-6xl mx-auto w-full p-4 sm:p-8 space-y-8 pb-40">

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A39D8C]" />
            <Input
              placeholder="Buscar roteiro por atividade, categoria ou lei..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setEditing(false); }}
              className="pl-9 h-10 rounded-md border-[#E4DFD1] bg-white text-sm"
            />
          </div>
          {!search && (
            <button
              type="button"
              onClick={() => setEditing((e) => !e)}
              className="shrink-0 h-10 flex items-center gap-1.5 px-3 text-xs font-medium text-[#0E4A44] hover:text-[#0B3A35] transition-colors whitespace-nowrap"
            >
              {editing ? (<><Check className="h-3.5 w-3.5" /> Concluir</>) : (<><Pencil className="h-3.5 w-3.5" /> Organizar</>)}
            </button>
          )}
        </div>
        {editing && (
          <p className="px-1 text-[11px] text-[#A39D8C]">
            Arraste para reordenar dentro de cada grupo. Toque na estrela para fixar um favorito no topo.
          </p>
        )}

        {/* Busca ignora os grupos: quem digita quer o roteiro, não a gaveta. */}
        {search ? (
          <RoteiroSection
            items={orderedRoteiros}
            editing={false}
            favoritosSet={favoritosSet}
            onToggleFavorito={toggleFavoritoRoteiro}
            onDragEnd={() => {}}
          />
        ) : grupoSelecionado ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => { setGrupoAberto(null); setEditing(false); }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6659] hover:text-[#0E4A44] transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5 rotate-180" /> Todos os grupos
            </button>

            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-petroleo">
              <grupoSelecionado.icone className="h-4 w-4" strokeWidth={1.75} />
              {grupoSelecionado.label}
            </h2>

            {grupoSelecionado.id === 'roi' && (
              <p className="px-1 text-[11px] text-[#6B6659] leading-relaxed">
                Avaliação por nota de 0 a 5 em cada indicador, conforme o modelo da ANVISA — diferente do SIM/NÃO usado nos demais roteiros.
              </p>
            )}

            <RoteiroSection
              items={grupoSelecionado.itens}
              editing={editing}
              favoritosSet={favoritosSet}
              onToggleFavorito={toggleFavoritoRoteiro}
              onDragEnd={(event) => {
                const { active, over } = event;
                if (!over) return;
                reordenarGrupo(grupoSelecionado.itens.map((r) => r.id), String(active.id), String(over.id));
              }}
            />
          </div>
        ) : (
          <FaixaCartoes>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {gruposMenu.map((grupo) => (
                <CartaoIcone
                  key={grupo.id}
                  icone={grupo.icone}
                  titulo={grupo.label}
                  descricao={grupo.descricao}
                  extra={grupo.itens.length}
                  onClick={() => setGrupoAberto(grupo.id)}
                  seta
                  className="h-full"
                />
              ))}
            </div>
          </FaixaCartoes>
        )}
        {filteredRoteiros.length === 0 && (
          <div className="bg-white border border-[#E4DFD1] rounded-lg py-16 flex flex-col items-center justify-center gap-2">
            <ClipboardList className="h-8 w-8 text-[#D8D2C0]" />
            <p className="text-xs text-[#6B6659]">Nenhum roteiro técnico encontrado</p>
          </div>
        )}

        <div className="flex items-start gap-3 bg-white border border-[#E4DFD1] rounded-lg p-4">
          <ShieldCheck className="h-4 w-4 text-[#1F7A5C] shrink-0 mt-0.5" />
          <p className="text-xs text-[#6B6659] leading-relaxed">
            <strong className="text-[#262420]">Validade técnica:</strong> estes roteiros são ferramentas de apoio e não substituem o livre convencimento da autoridade sanitária. Sempre verifique as atualizações de resoluções da SESA e ANVISA.
          </p>
        </div>
      </div>
    </div>
  )
}
