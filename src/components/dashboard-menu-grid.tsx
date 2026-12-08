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
import { darkenHex, type DashboardMenuItem } from "@/lib/dashboard-menu-items";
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
    // Cor chapada da própria seção, sem brilho de vidro nem sombra colorida:
    // a cor identifica o menu, não decora. Um filete escuro na base (inset)
    // dá o peso de um cartão impresso, e a sombra é a mesma tinta do resto.
    background: item.color,
    boxShadow: `inset 0 -2px 0 0 ${darkenHex(item.color, 18)}, 0 1px 2px rgba(38,36,32,0.08)`,
  };

  const baseClass = "group relative flex min-h-[92px] flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-center transition-[filter] duration-150 sm:min-h-[108px] sm:gap-2 sm:p-4 lg:min-h-[120px]";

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
      <span className="flex h-8 w-8 items-center justify-center text-[24px] leading-none sm:h-10 sm:w-10 sm:text-[28px]" role="img" aria-hidden="true">{item.emoji}</span>
      <div className="min-w-0">
        <p className="font-serif text-[13.5px] font-semibold text-white leading-tight sm:text-[15px] lg:text-[16px]">{item.label}</p>
        {item.emDesenvolvimento && (
          <span className="mt-1.5 inline-block rounded-full bg-black/20 px-2 py-[3px] text-[10px] font-medium leading-none text-white/90">
            Em desenvolvimento
          </span>
        )}
        <p
          className={cn(
            "hidden lg:block text-[11px] text-white/80 mt-1 leading-snug transition-opacity duration-200",
            // Só aparece ao tocar/passar o mouse: fixa, poluía a tela inicial.
            !editing && "opacity-0 group-hover:opacity-100 group-active:opacity-100 group-focus-visible:opacity-100"
          )}
        >
          {item.description}
        </p>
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
        className={cn(baseClass, "cursor-grab active:cursor-grabbing ring-2 ring-white/50 select-none touch-none")}
      >
        {inner}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      style={style}
      className={cn(baseClass, "hover:brightness-[1.08] active:brightness-95")}
    >
      {inner}
      <AbrindoIndicador />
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

      {/* Grade única, todos os menus à vista — sem a rolagem lateral em
          "páginas" de antes, que escondia parte deles. 3 colunas no celular,
          4 no tablet e 5 no computador (duas fileiras). */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={orderedItems.map((i) => i.href)} strategy={rectSortingStrategy}>
          <nav className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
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
