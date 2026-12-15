"use client"

import React from "react"
import { Calendar, dateFnsLocalizer, Views, type SlotInfo, type ToolbarProps, type View } from "react-big-calendar"
import withDragAndDrop, { type EventInteractionArgs } from "react-big-calendar/lib/addons/dragAndDrop"
import { format, parse, startOfWeek, getDay } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Inspecao } from "@/lib/types"

import "react-big-calendar/lib/css/react-big-calendar.css"
import "react-big-calendar/lib/addons/dragAndDrop/styles.css"

const locales = { 'pt-BR': ptBR }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

export interface AgendaEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  resource: Inspecao;
}

/** Cor de cada tipo de compromisso — só tons da paleta, aplicados como
 *  fundo claro + texto, nunca como bloco de cor cheia. */
export function corDoCompromisso(i: Inspecao): string {
  if (i.tipoAgenda === 'programacao') return i.status === 'concluido' ? 'var(--pedra)' : 'var(--colega)';
  if (i.status === 'prazo') return 'var(--dourado)';
  if (i.status === 'concluido' || i.status === 'arquivado' || i.status === 'rascunho') return 'var(--pedra)';
  if (i.status === 'cancelada') return '#be123c';
  return 'var(--petroleo)';
}

const VIEW_LABELS: Record<string, string> = { month: 'Mês', week: 'Semana' };

function CustomToolbar({ label, view, views, onNavigate, onView }: ToolbarProps<AgendaEvent>) {
  const viewList = Array.isArray(views) ? views : Object.keys(views);
  return (
    <div className="flex items-center justify-between gap-3 mb-3 no-print">
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => onNavigate('PREV')} aria-label="Anterior" className="h-8 w-8 rounded-md flex items-center justify-center text-pedra hover:bg-papel hover:text-tinta transition-colors">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-serif text-lg text-tinta px-1 min-w-[9.5rem] text-center first-letter:uppercase">{label}</span>
        <button type="button" onClick={() => onNavigate('NEXT')} aria-label="Próximo" className="h-8 w-8 rounded-md flex items-center justify-center text-pedra hover:bg-papel hover:text-tinta transition-colors">
          <ChevronRight className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => onNavigate('TODAY')} className="ml-1 h-8 px-2.5 rounded-md text-[13px] text-grafite hover:bg-papel hover:text-tinta transition-colors">
          Hoje
        </button>
      </div>

      <div className="flex items-center text-[13px]">
        {viewList.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onView(v as View)}
            className={cn(
              "h-8 px-2.5 rounded-md transition-colors",
              view === v ? "text-tinta font-semibold" : "text-pedra hover:text-grafite"
            )}
          >
            {VIEW_LABELS[v] || v}
          </button>
        ))}
      </div>
    </div>
  );
}

const DnDCalendar = withDragAndDrop<AgendaEvent, object>(Calendar);

interface AgendaCalendarProps {
  events: AgendaEvent[];
  date: Date;
  onNavigateDate: (date: Date) => void;
  onSelectSlot: (slotInfo: SlotInfo) => void;
  onSelectEvent: (event: AgendaEvent) => void;
  onEventDrop: (args: EventInteractionArgs<AgendaEvent>) => void;
}

export function AgendaCalendar({ events, date, onNavigateDate, onSelectSlot, onSelectEvent, onEventDrop }: AgendaCalendarProps) {
  return (
    <div className="agenda-rbc-wrapper h-full">
      <DnDCalendar
        localizer={localizer}
        culture="pt-BR"
        events={events}
        date={date}
        onNavigate={onNavigateDate}
        defaultView={Views.MONTH}
        views={[Views.MONTH, Views.WEEK]}
        selectable
        popup
        onSelectSlot={onSelectSlot}
        onSelectEvent={onSelectEvent}
        onEventDrop={onEventDrop}
        // Só compromisso e programação se arrastam: a data de uma vistoria é
        // a da inspeção, e a de um lembrete de prazo vem do processo.
        draggableAccessor={(e) => !e.resource.checklistData && !e.resource.origemHref}
        style={{ height: '100%' }}
        components={{ toolbar: CustomToolbar }}
        eventPropGetter={(event) => {
          const cor = corDoCompromisso(event.resource);
          return {
            style: {
              backgroundColor: `color-mix(in srgb, ${cor} 13%, white)`,
              color: cor,
              border: 'none',
            },
          };
        }}
        messages={{
          noEventsInRange: 'Nada marcado neste período.',
          showMore: (total: number) => `+${total} mais`,
        }}
      />
    </div>
  );
}
