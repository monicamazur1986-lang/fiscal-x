'use client';

import { useCallback, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Star, Pencil, Check } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { DashboardMenuItem } from "@/lib/dashboard-menu-items";
import { AbrindoIndicador } from "@/components/abrindo-indicador";


function MenuTile({
  item,
  editing,
  isFavorito,
  onToggleFavorito,
}: {
  item: DashboardMenuItem;
  editing: boolean;
  isFavorito: boolean;
  onToggleFavorito: (href: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.href,
    disabled: !editing,
  });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Cartão de traço (ver components/ui/cartao-icone.tsx): branco, borda fina,
  // ícone de linha em petróleo ao lado do nome; ao passar o mouse só a borda
  // muda de cor.
  const Icone = item.icon;
  const baseClass = "group relative flex min-h-[64px] items-center gap-3 rounded-md border border-cartao-borda bg-white px-3 py-3 text-left transition-colors sm:gap-3.5 sm:px-4 lg:min-h-[76px] xl:min-h-[104px] xl:gap-4 xl:px-5 2xl:min-h-[128px] 2xl:gap-5 2xl:px-6";

  const inner = (
    <>
      {editing && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorito(item.href);
          }}
          aria-label={isFavorito ? "Remover dos favoritos" : "Marcar como favorito"}
          className="absolute -top-2 -right-2 h-7 w-7 rounded-full bg-white shadow-md border border-[#E4DFD1] flex items-center justify-center z-10"
        >
          <Star className={cn("h-3.5 w-3.5", isFavorito ? "fill-amber-400 text-amber-400" : "text-[#C9C2AC]")} />
        </button>
      )}
      <Icone aria-hidden strokeWidth={1.5} className="h-7 w-7 shrink-0 text-petroleo sm:h-9 sm:w-9 xl:h-11 xl:w-11 2xl:h-14 2xl:w-14" />
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-tinta leading-tight sm:text-[15px] xl:text-[17px] 2xl:text-[19px]">{item.label}</p>
        {item.emDesenvolvimento && (
          <span className="mt-1 inline-block rounded-sm bg-faixa px-1.5 py-[3px] text-[10px] font-medium leading-none text-grafite">
            Em desenvolvimento
          </span>
        )}
        <p className="hidden lg:block text-[12px] text-grafite mt-0.5 leading-snug line-clamp-1 xl:line-clamp-2 xl:mt-1 xl:text-[13px] 2xl:text-[15px]">{item.description}</p>
      </div>
    </>
  );

  if (editing) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={cn(baseClass, "cursor-grab active:cursor-grabbing border-dashed border-petroleo/50 select-none touch-none")}
      >
        {inner}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      style={style}
      className={cn(baseClass, "hover:border-petroleo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petroleo/40")}
    >
      {inner}
      <AbrindoIndicador tom="claro" />
    </Link>
  );
}

/**
 * Menu inicial: todos os menus numa grade única (3/4/5 colunas conforme a
 * tela), favoritos primeiro, reordenação por arrastar no modo "Organizar".
 * A ordem/favoritos ficam salvos no perfil do usuário (Firestore), então
 * valem em qualquer aparelho — ver menuPreferences em src/hooks/use-auth.tsx.
 */
export function DashboardMenuGrid({ items }: { items: DashboardMenuItem[] }) {
  const { profile, updateProfileData } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);

  const savedOrder = profile?.menuPreferences?.order || [];
  const favoritosSet = useMemo(
    () => new Set(profile?.menuPreferences?.favoritos || []),
    [profile?.menuPreferences?.favoritos]
  );

  // Sequência visual: favoritos primeiro (na ordem salva entre eles), resto
  // depois — sempre reaplicada a partir do que está salvo, então nunca fica
  // inconsistente mesmo que a ordem salva não esteja mais agrupada assim.
  // Itens que ainda não constam na ordem salva (ex.: um menu recém-lançado)
  // entram no fim do seu grupo, na ordem em que aparecem no catálogo.
  const orderedItems = useMemo(() => {
    const byHref = new Map(items.map((i) => [i.href, i] as const));
    const known = new Set(savedOrder);
    const savedValid = savedOrder.filter((h) => byHref.has(h));
    const novos = items.map((i) => i.href).filter((h) => !known.has(h));
    const sequenciaCompleta = [...savedValid, ...novos];
    const favs = sequenciaCompleta.filter((h) => favoritosSet.has(h));
    const resto = sequenciaCompleta.filter((h) => !favoritosSet.has(h));
    return [...favs, ...resto].map((h) => byHref.get(h)!);
  }, [items, savedOrder, favoritosSet]);

  const persist = useCallback(
    (order: string[], favoritos: string[]) => {
      updateProfileData({ menuPreferences: { order, favoritos } }).catch(() => {
        toast({ variant: "destructive", title: "Não foi possível salvar a organização do menu" });
      });
    },
    [updateProfileData, toast]
  );

  const toggleFavorito = useCallback(
    (href: string) => {
      const next = new Set(favoritosSet);
      if (next.has(href)) next.delete(href);
      else next.add(href);
      persist(orderedItems.map((i) => i.href), Array.from(next));
    },
    [favoritosSet, orderedItems, persist]
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  );

  // Reordenação na grade inteira (antes era só dentro de cada "página").
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const hrefs = orderedItems.map((i) => i.href);
      const oldIdx = hrefs.indexOf(String(active.id));
      const newIdx = hrefs.indexOf(String(over.id));
      if (oldIdx === -1 || newIdx === -1) return;
      persist(arrayMove(hrefs, oldIdx, newIdx), Array.from(favoritosSet));
    },
    [orderedItems, favoritosSet, persist]
  );

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-[13px] font-medium text-grafite">Menu</h2>
        <button
          type="button"
          onClick={() => setEditing((e) => !e)}
          className="flex items-center gap-1.5 text-xs font-medium text-[#0E4A44] hover:text-[#0B3A35] transition-colors"
        >
          {editing ? (
            <>
              <Check className="h-3.5 w-3.5" /> Concluir
            </>
          ) : (
            <>
              <Pencil className="h-3.5 w-3.5" /> Organizar
            </>
          )}
        </button>
      </div>

      {editing && (
        <p className="px-1 text-[11px] text-[#A39D8C]">
          Arraste para reordenar. Toque na estrela para fixar um menu entre os primeiros.
        </p>
      )}

      {/* Grade única, todos os menus à vista, sobre a faixa clara dos
          cartões de traço: 2 colunas no celular, 3 no computador, 4 em tela larga. */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={orderedItems.map((i) => i.href)} strategy={rectSortingStrategy}>
          <nav className="grid grid-cols-2 gap-2 rounded-lg bg-faixa p-2.5 sm:gap-3 sm:p-3.5 lg:grid-cols-3 xl:grid-cols-4 xl:auto-rows-fr xl:gap-4 xl:p-5 2xl:gap-5">
            {orderedItems.map((item) => (
              <MenuTile
                key={item.href}
                item={item}
                editing={editing}
                isFavorito={favoritosSet.has(item.href)}
                onToggleFavorito={toggleFavorito}
              />
            ))}
          </nav>
        </SortableContext>
      </DndContext>
    </section>
  );
}
