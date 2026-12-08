"use client"

import { useCallback, useEffect, useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { FUNDO_PADRAO, type FundoDashboard } from "@/lib/fundos-dashboard"

const CHAVE_LOCAL = "fiscalx:fundo-inicio"

function lerLocal(): FundoDashboard | null {
  try {
    const bruto = localStorage.getItem(CHAVE_LOCAL)
    return bruto ? (JSON.parse(bruto) as FundoDashboard) : null
  } catch {
    return null
  }
}

/**
 * Fundo escolhido para a tela inicial. Vale o do perfil (acompanha o fiscal
 * em qualquer aparelho); a cópia no aparelho cobre o instante antes do
 * perfil carregar e o caso de a gravação na nuvem falhar.
 */
export function useFundoDashboard() {
  const { profile, updateProfileData } = useAuth()
  const [local, setLocal] = useState<FundoDashboard | null>(null)

  useEffect(() => { setLocal(lerLocal()) }, [])

  const fundo: FundoDashboard = local ?? profile?.dashboardFundo ?? FUNDO_PADRAO

  // O perfil mudou em outro aparelho: passa a valer o da nuvem.
  useEffect(() => {
    const daNuvem = profile?.dashboardFundo
    if (!daNuvem) return
    setLocal(daNuvem)
    try { localStorage.setItem(CHAVE_LOCAL, JSON.stringify(daNuvem)) } catch { /* sem armazenamento */ }
  }, [profile?.dashboardFundo?.tipo, profile?.dashboardFundo?.id, profile?.dashboardFundo?.url]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Aplica na hora e grava. Devolve false se ficou só neste aparelho. */
  const salvar = useCallback(async (novo: FundoDashboard): Promise<boolean> => {
    setLocal(novo)
    try { localStorage.setItem(CHAVE_LOCAL, JSON.stringify(novo)) } catch { /* sem armazenamento */ }
    try {
      await updateProfileData({ dashboardFundo: novo })
      return true
    } catch {
      return false
    }
  }, [updateProfileData])

  return { fundo, salvar }
}
