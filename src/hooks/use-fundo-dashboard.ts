"use client"

import { useCallback, useEffect, useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { FUNDO_PADRAO, type FundoDashboard } from "@/lib/fundos-dashboard"

type CampoFundo = "dashboardFundo" | "agendaCapa" | "agendaFundo"

const CHAVES_LOCAIS: Record<CampoFundo, string> = {
  dashboardFundo: "fiscalx:fundo-inicio",
  agendaCapa: "fiscalx:capa-agenda",
  agendaFundo: "fiscalx:fundo-agenda",
}

function lerLocal(chave: string): FundoDashboard | null {
  try {
    const bruto = localStorage.getItem(chave)
    return bruto ? (JSON.parse(bruto) as FundoDashboard) : null
  } catch {
    return null
  }
}

/**
 * Fundo escolhido pelo fiscal — o da tela inicial ou a capa da Agenda. Vale
 * o do perfil (acompanha o fiscal em qualquer aparelho); a cópia no aparelho
 * cobre o instante antes do perfil carregar e o caso de a gravação na nuvem
 * falhar.
 */
export function useFundoPersonalizado(campo: CampoFundo, padrao: FundoDashboard = FUNDO_PADRAO) {
  const { profile, updateProfileData } = useAuth()
  const chave = CHAVES_LOCAIS[campo]
  const [local, setLocal] = useState<FundoDashboard | null>(null)

  useEffect(() => { setLocal(lerLocal(chave)) }, [chave])

  const daNuvem = profile?.[campo]
  const fundo: FundoDashboard = local ?? daNuvem ?? padrao

  // O perfil mudou em outro aparelho: passa a valer o da nuvem.
  useEffect(() => {
    if (!daNuvem) return
    setLocal(daNuvem)
    try { localStorage.setItem(chave, JSON.stringify(daNuvem)) } catch { /* sem armazenamento */ }
  }, [daNuvem?.tipo, daNuvem?.id, daNuvem?.url]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Aplica na hora e grava. Devolve false se ficou só neste aparelho. */
  const salvar = useCallback(async (novo: FundoDashboard): Promise<boolean> => {
    setLocal(novo)
    try { localStorage.setItem(chave, JSON.stringify(novo)) } catch { /* sem armazenamento */ }
    try {
      await updateProfileData({ [campo]: novo })
      return true
    } catch {
      return false
    }
  }, [updateProfileData, campo, chave])

  return { fundo, salvar }
}

/** Fundo da tela inicial. */
export function useFundoDashboard() {
  return useFundoPersonalizado("dashboardFundo")
}
