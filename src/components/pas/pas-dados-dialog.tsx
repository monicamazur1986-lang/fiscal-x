"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Pas } from "@/lib/types"

export type DadosPas = {
  numeroProcesso: string;
  fantasia: string;
  cnpj: string;
  endereco: string;
  autuanteNome: string;
  /** yyyy-MM-dd */
  ciencia: string;
  /** yyyy-MM-dd; vazio quando o processo não tem defesa registrada. */
  defesaRecebida: string;
  corrigirPecas: boolean;
};

const dia = (iso?: string) => (iso ? format(new Date(iso), "yyyy-MM-dd") : "");

/** Corrigir os dados do processo — os que aparecem na capa, no alto de cada
 *  folha e no cálculo do prazo. */
export function PasDadosDialog({ pas, aberto, numeroEhDoAuto, onFechar, onSalvar }: {
  pas: Pas;
  aberto: boolean;
  /** O PAS nasce com o número do Auto de Infração. Enquanto os dois são
   *  iguais, o número citado nas peças é o do auto, e esse não muda. */
  numeroEhDoAuto: boolean;
  onFechar: () => void;
  /** Devolve true quando gravou. */
  onSalvar: (dados: DadosPas) => Promise<boolean>;
}) {
  const [f, setF] = useState<DadosPas | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setF({
      numeroProcesso: pas.numeroProcesso,
      fantasia: pas.estabelecimento.fantasia,
      cnpj: pas.estabelecimento.cnpj || "",
      endereco: pas.estabelecimento.endereco || "",
      autuanteNome: pas.autuanteNome,
      ciencia: dia(pas.dataCienciaAI),
      defesaRecebida: dia(pas.defesa?.recebidaEm),
      corrigirPecas: true,
    });
    // Só ao abrir: atualização do banco não pode apagar o que está digitado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  if (!aberto || !f) return null;
  const mudar = (campo: keyof DadosPas) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [campo]: e.target.value });
  const mudouData = f.ciencia !== dia(pas.dataCienciaAI) || f.defesaRecebida !== dia(pas.defesa?.recebidaEm);
  const valido = f.numeroProcesso.trim() && f.fantasia.trim() && f.autuanteNome.trim() && f.ciencia && (!pas.defesa || f.defesaRecebida);

  const campo = (id: keyof DadosPas, rotulo: string, extra?: { type?: string; className?: string }) => (
    <div className={extra?.className}>
      <Label htmlFor={`pas-${id}`} className="text-sm text-grafite">{rotulo}</Label>
      <Input id={`pas-${id}`} type={extra?.type} value={f[id] as string} onChange={mudar(id)} className="mt-1.5 h-11 rounded-md bg-white" />
    </div>
  );

  return (
    <Dialog open onOpenChange={(v) => { if (!v && !salvando) onFechar(); }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-serif">Corrigir dados do processo</DialogTitle>
          <DialogDescription>Valem para a capa, para o alto de cada folha e para o cálculo do prazo.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          {campo('numeroProcesso', 'Nº do processo')}
          {campo('cnpj', 'CNPJ/CPF')}
          {campo('fantasia', 'Autuado', { className: 'sm:col-span-2' })}
          {campo('endereco', 'Endereço', { className: 'sm:col-span-2' })}
          {campo('autuanteNome', 'Autoridade autuante', { className: 'sm:col-span-2' })}
          {campo('ciencia', 'Ciência do Auto de Infração', { type: 'date' })}
          {pas.defesa && campo('defesaRecebida', 'Defesa recebida em', { type: 'date' })}
        </div>
        <label className="flex cursor-pointer items-start gap-2 text-sm text-tinta">
          <Checkbox checked={f.corrigirPecas} onCheckedChange={(v) => setF({ ...f, corrigirPecas: !!v })} className="mt-0.5" />
          Trocar também no texto das peças já lavradas
        </label>
        {f.corrigirPecas && numeroEhDoAuto && f.numeroProcesso.trim() !== pas.numeroProcesso && (
          <p className="rounded-md bg-faixa px-3 py-2 text-sm text-grafite">O nº {pas.numeroProcesso} também é o do Auto de Infração. Nas peças ele continua como está, porque o auto não muda de número.</p>
        )}
        {mudouData && (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">O prazo será recalculado. Datas já escritas no texto das peças não mudam sozinhas: confira e corrija cada peça.</p>
        )}
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onFechar} disabled={salvando} className="rounded-md">Cancelar</Button>
          <Button
            type="button"
            disabled={salvando || !valido}
            onClick={async () => { setSalvando(true); try { if (await onSalvar(f)) onFechar(); } finally { setSalvando(false); } }}
            className="gap-2 rounded-md bg-petroleo hover:bg-petroleo-escuro"
          >
            {salvando && <Loader2 className="h-4 w-4 animate-spin" />} Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
