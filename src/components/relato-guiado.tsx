"use client"

import { Plus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  IRREGULARIDADES,
  RISCOS_SANITARIOS,
  VERBOS_CONDUTA,
  itemVazio,
  riscosSugeridos,
  type OcorrenciaRelato,
} from "@/lib/relato-guiado"
import { cn } from "@/lib/utils"

/** As etapas do preenchimento guiado que dizem respeito a cada infração. */
export type EtapaOcorrencia = 'conduta' | 'irregularidade' | 'local' | 'termo' | 'risco';

export const TITULO_ETAPA: Record<EtapaOcorrencia, { titulo: string; dica: string }> = {
  conduta: { titulo: 'O que o estabelecimento fazia?', dica: 'Marque só o que você viu.' },
  irregularidade: { titulo: 'O quê, e qual a irregularidade?', dica: 'Primeiro o produto, serviço ou local; depois marque a irregularidade.' },
  local: { titulo: 'Onde, e quais itens?', dica: 'Opcional. Um produto por linha; se forem muitos, cite 1 ou 2 e informe o termo na próxima etapa.' },
  termo: { titulo: 'Houve apreensão ou interdição?', dica: 'Opcional. Informe o número do termo.' },
  risco: { titulo: 'Qual o risco sanitário?', dica: 'Escolha uma frase e ajuste se precisar.' },
};

const Chip = ({ marcado, destaque, onClick, children }: { marcado: boolean; destaque?: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    aria-pressed={marcado}
    onClick={onClick}
    className={cn(
      "min-h-10 rounded-full border px-3 text-sm",
      marcado ? "border-petroleo bg-petroleo text-white" : destaque ? "border-dourado bg-dourado/10 text-tinta" : "border-cartao-borda bg-white text-tinta hover:bg-faixa",
    )}
  >
    {children}
  </button>
);

const Rotulo = ({ children }: { children: React.ReactNode }) => <p className="text-sm font-medium text-tinta">{children}</p>;

/**
 * Os campos de UMA etapa de UMA infração, no roteiro do Manual 012/2023 da
 * SESA-PR. O texto é montado em lib/relato-guiado.ts.
 */
export function CamposOcorrencia({ o, onChange, etapa }: {
  o: OcorrenciaRelato;
  onChange: (parte: Partial<OcorrenciaRelato>) => void;
  etapa: EtapaOcorrencia;
}) {
  if (etapa === 'conduta') {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {VERBOS_CONDUTA.map((v) => {
            const marcado = o.verbos.includes(v);
            return <Chip key={v} marcado={marcado} onClick={() => onChange({ verbos: marcado ? o.verbos.filter((x) => x !== v) : [...o.verbos, v] })}>{v}</Chip>;
          })}
        </div>
        <Input value={o.outroVerbo} onChange={(e) => onChange({ outroVerbo: e.target.value })} placeholder="Outra conduta (opcional)" className="h-11 text-base sm:text-sm" />
      </div>
    );
  }

  if (etapa === 'irregularidade') {
    return (
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Rotulo>O quê?</Rotulo>
          <Input value={o.oQue} onChange={(e) => onChange({ oQue: e.target.value })} placeholder="Ex.: cigarro eletrônico; produto cosmético; consultório odontológico" className="h-11 text-base sm:text-sm" />
        </div>
        <div className="space-y-1.5">
          <Rotulo>Qual a irregularidade?</Rotulo>
          <div className="flex flex-wrap gap-2">
            {IRREGULARIDADES.map((x) => {
              const marcado = o.irregularidades.includes(x.id);
              return <Chip key={x.id} marcado={marcado} onClick={() => onChange({ irregularidades: marcado ? o.irregularidades.filter((y) => y !== x.id) : [...o.irregularidades, x.id] })}>{x.rotulo}</Chip>;
            })}
          </div>
          <Input value={o.outraIrregularidade} onChange={(e) => onChange({ outraIrregularidade: e.target.value })} placeholder="Outra irregularidade (opcional)" className="mt-2 h-11 text-base sm:text-sm" />
        </div>
      </div>
    );
  }

  if (etapa === 'local') {
    const base = o.itens.length > 0 ? o.itens : [itemVazio()];
    return (
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Rotulo>Onde?</Rotulo>
          <Input value={o.local} onChange={(e) => onChange({ local: e.target.value })} placeholder="Ex.: na prateleira de venda ao público" className="h-11 text-base sm:text-sm" />
        </div>
        <div className="space-y-2">
          <Rotulo>Quais itens?</Rotulo>
          {base.map((it, k) => {
            const mudarItem = (p: Partial<typeof it>) => onChange({ itens: base.map((x, m) => (m === k ? { ...x, ...p } : x)) });
            return (
              <div key={k} className="grid grid-cols-2 gap-2 rounded-md border border-cartao-borda bg-white p-2 sm:grid-cols-[8rem_1fr_7rem_7rem_auto]">
                <Input value={it.quantidade} onChange={(e) => mudarItem({ quantidade: e.target.value })} placeholder="Ex.: 3 unidades" aria-label="Quantidade" className="h-10" />
                <Input value={it.produto} onChange={(e) => mudarItem({ produto: e.target.value })} placeholder="Produto e marca (ex.: Vape Side)" aria-label="Produto e marca" className="h-10" />
                <Input value={it.lote} onChange={(e) => mudarItem({ lote: e.target.value })} placeholder="Lote" aria-label="Lote" className="h-10" />
                <Input value={it.validade} onChange={(e) => mudarItem({ validade: e.target.value })} placeholder="Validade" aria-label="Validade" className="h-10" />
                <Button type="button" variant="ghost" size="icon" onClick={() => onChange({ itens: o.itens.filter((_, m) => m !== k) })} aria-label="Retirar item" className="h-10 w-10 justify-self-end">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
          <Button type="button" variant="outline" size="sm" onClick={() => onChange({ itens: [...base, itemVazio()] })} className="h-10 gap-1.5 rounded-md">
            <Plus className="h-4 w-4" /> Adicionar outro item
          </Button>
        </div>
        <div className="space-y-1.5">
          <Rotulo>O que mais foi visto?</Rotulo>
          <Input value={o.detalhes} onChange={(e) => onChange({ detalhes: e.target.value })} placeholder="Opcional. Ex.: consultório em atividade, com atendimento a pacientes" className="h-11 text-base sm:text-sm" />
        </div>
      </div>
    );
  }

  if (etapa === 'termo') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {(['Apreensão', 'Interdição'] as const).map((t) => (
          <Chip key={t} marcado={o.termoTipo === t} onClick={() => onChange({ termoTipo: t })}>Termo de {t}</Chip>
        ))}
        <Input value={o.termoNumero} onChange={(e) => onChange({ termoNumero: e.target.value })} placeholder="nº (ex.: 12/2026)" aria-label="Número do termo" className="h-10 w-40 text-base sm:text-sm" />
      </div>
    );
  }

  // risco
  const sugeridos = riscosSugeridos(o);
  const riscos = [...RISCOS_SANITARIOS].sort((a, b) => Number(sugeridos.includes(b.id)) - Number(sugeridos.includes(a.id)));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {riscos.map((r) => (
          <Chip key={r.id} marcado={o.risco === r.frase} destaque={sugeridos.includes(r.id)} onClick={() => onChange({ risco: o.risco === r.frase ? '' : r.frase })}>{r.rotulo}</Chip>
        ))}
      </div>
      <Textarea value={o.risco} onChange={(e) => onChange({ risco: e.target.value })} placeholder="A irregularidade expõe a risco a saúde pública, pois…" className="min-h-20 text-base sm:text-sm" />
    </div>
  );
}
