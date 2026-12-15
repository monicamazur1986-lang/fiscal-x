"use client"

import { Building2 } from "lucide-react"
import municipiosPR from "@/lib/municipios-pr.json"

/** Só o root usa: ele não tem município próprio e escolhe qual acompanhar. */
export function SeletorMunicipioPas({ valor, onChange }: { valor: string; onChange: (m: string) => void }) {
  return (
    <label className="flex h-10 items-center gap-2 rounded-md border border-cartao-borda bg-white px-3">
      <Building2 aria-hidden strokeWidth={1.5} className="h-4 w-4 shrink-0 text-petroleo" />
      <span className="sr-only">Município</span>
      <select value={valor} onChange={(e) => onChange(e.target.value)} className="min-w-0 bg-transparent text-sm outline-none">
        <option value="">Selecionar município</option>
        {municipiosPR.map((m) => <option key={m} value={m}>{m}</option>)}
      </select>
    </label>
  );
}

export function AvisoEscolhaMunicipio() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-dashed border-cartao-borda bg-white px-6 py-16 text-center">
      <Building2 aria-hidden strokeWidth={1.5} className="h-8 w-8 text-pedra" />
      <p className="text-sm text-grafite">Selecione um município acima para ver os processos dele.</p>
    </div>
  );
}
