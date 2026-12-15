"use client"

/**
 * "Compartilhar com" da Agenda — usado na Programação e nos compromissos do
 * calendário. O colega marcado passa a ver e editar o item (mesma regra
 * `compartilhadoCom` do Firestore dos roteiros) e recebe o alerta junto
 * (api/cron/verificar-alarmes avisa o dono e os colegas).
 *
 * Só o dono mexe em quem participa: a lista de colegas exclui o próprio
 * usuário, então um colega que salvasse a seleção se tiraria do item.
 */

import { useEffect, useState } from "react"
import { collection, onSnapshot, query, where } from "firebase/firestore"
import { Check, Users } from "lucide-react"

import { db } from "@/lib/firebase"
import { useAuth } from "@/hooks/use-auth"
import { cn, normalizeId } from "@/lib/utils"
import type { Inspecao } from "@/lib/types"

export type Colega = { uid: string; nome: string }

/** Colegas do município (mesma consulta de compartilhar-edicao-dialog). */
export function useColegas(ativo: boolean) {
  const { profile } = useAuth()
  const [colegas, setColegas] = useState<Colega[]>([])
  useEffect(() => {
    if (!ativo || !db || !profile?.municipioId) return
    const q = query(collection(db, "users"), where("municipioId", "==", normalizeId(profile.municipioId)))
    return onSnapshot(q, (snap) => {
      setColegas(
        snap.docs
          .map((d) => ({ uid: d.id, ...d.data() } as any))
          .filter((u) => u.isAuthorized && u.uid !== profile.uid && (u.role === "admin" || u.role === "fiscal"))
          .map((u) => ({ uid: u.uid, nome: u.displayName || u.email || "Sem nome" }))
          .sort((a, b) => a.nome.localeCompare(b.nome)),
      )
    }, (err) => console.warn("Não foi possível listar os colegas:", err?.code || err))
  }, [ativo, profile?.municipioId, profile?.uid])
  return colegas
}

/**
 * Quem fica compartilhado depois de salvar: os marcados da lista e quem já
 * estava mas não veio nela (ex.: colega que saiu do município) — tirar
 * alguém é só desmarcar quem aparece. `null` quando nada mudou.
 */
export function compartilhamentoNovo(item: Inspecao | null, colegas: Colega[], selecionados: string[]): Colega[] | null {
  const escolhidos = colegas.filter((c) => selecionados.includes(c.uid))
  const antigos = (item?.compartilhadoComNomes || []).filter(
    (c) => selecionados.includes(c.uid) && !escolhidos.some((e) => e.uid === c.uid),
  )
  const novos = [...escolhidos, ...antigos]
  const mudou = novos.map((c) => c.uid).sort().join() !== [...(item?.compartilhadoCom || [])].sort().join()
  return mudou ? novos : null
}

export function SeletorColegas({
  item, colegas, selecionados, onChange, souDono,
}: {
  item: Inspecao | null
  colegas: Colega[]
  selecionados: string[]
  onChange: (uids: string[]) => void
  souDono: boolean
}) {
  if (!souDono) {
    const nomes = [item?.fiscalNome, ...(item?.compartilhadoComNomes || []).map((c) => c.nome)].filter(Boolean)
    return nomes.length > 1 ? (
      <p className="text-xs text-grafite flex items-center gap-1.5">
        <Users className="h-3.5 w-3.5" /> Com {nomes.join(", ")}
      </p>
    ) : null
  }

  const alternar = (uid: string) =>
    onChange(selecionados.includes(uid) ? selecionados.filter((u) => u !== uid) : [...selecionados, uid])

  return (
    <fieldset>
      <legend className="text-xs font-medium text-grafite mb-1.5 flex items-center gap-1.5">
        <Users className="h-3.5 w-3.5" /> Compartilhar com
      </legend>
      {colegas.length === 0 ? (
        <p className="text-xs text-pedra">Nenhum colega encontrado no município.</p>
      ) : (
        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
          {colegas.map((c) => {
            const ativo = selecionados.includes(c.uid)
            return (
              <button
                key={c.uid}
                type="button"
                onClick={() => alternar(c.uid)}
                aria-pressed={ativo}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors",
                  ativo ? "border-colega bg-colega/10 text-colega font-semibold" : "border-linha text-grafite hover:border-pedra",
                )}
              >
                {ativo && <Check className="h-3 w-3" strokeWidth={3} />} {c.nome}
              </button>
            )
          })}
        </div>
      )}
      {selecionados.length > 0 && (
        <p className="mt-1.5 text-[11px] text-pedra">Quem você marcar vê, edita e recebe o alerta junto.</p>
      )}
    </fieldset>
  )
}
