"use client"

import { useEffect, useState } from "react"
import { usePas } from "@/hooks/use-pas"
import { useFolders } from "@/hooks/use-folders"
import { useIntimacoes } from "@/hooks/use-intimacoes"
import { useInspecoes } from "@/hooks/use-inspecoes"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { cancelarLembretePrazo } from "@/lib/prazo-lembrete"
import type { Pas } from "@/lib/types"

const CHAVE_MUNICIPIO = "fiscalx:pas-municipio";

/** Dados e ações comuns ao menu PAS e às suas listas (Em andamento,
 *  Julgamento, Encaminhados, Arquivados). */
export function usePasMenu() {
  const { toast } = useToast();
  const { profile } = useAuth();
  const isRoot = profile?.role === 'root';
  // Root não pertence a um município (perfil nasce com municipioId:
  // 'geral') — precisa escolher qual visualizar, senão a consulta do PAS
  // voltava sempre vazia. Guardado na sessão porque o menu e cada lista são
  // telas separadas: sem isso, a escolha se perdia a cada clique.
  const [municipio, setMunicipioEstado] = useState("");
  useEffect(() => {
    try { setMunicipioEstado(sessionStorage.getItem(CHAVE_MUNICIPIO) || ""); } catch { /* sessão indisponível */ }
  }, []);
  const setMunicipio = (m: string) => {
    setMunicipioEstado(m);
    try { sessionStorage.setItem(CHAVE_MUNICIPIO, m); } catch { /* sessão indisponível */ }
  };

  const override = isRoot ? { municipioIdOverride: municipio || undefined } : undefined;
  const { processos, loading, atualizarPas, excluirPas, needsMunicipioSelection } = usePas(override);
  const { updateIntimacaoMeta } = useIntimacoes(override);
  const { deleteInspecao } = useInspecoes();
  const { folders: pastas, createFolder } = useFolders('pas');

  const criarPasta = async (nome: string): Promise<boolean> => {
    if (!nome.trim()) return false;
    try {
      await createFolder(nome);
      return true;
    } catch (e) {
      console.error('Erro ao criar pasta do PAS:', e);
      toast({ variant: "destructive", title: "Erro ao criar pasta" });
      return false;
    }
  };

  const arquivar = async (id: string, arquivado: boolean) => {
    try {
      await atualizarPas(id, { arquivado, arquivadoEm: arquivado ? new Date().toISOString() : "" });
      toast({ title: arquivado ? "Processo arquivado" : "Processo desarquivado" });
    } catch (e) {
      console.error('Erro ao arquivar PAS:', e);
      toast({ variant: "destructive", title: "Erro ao arquivar" });
    }
  };

  const moverPasta = async (id: string, folderId: string | null) => {
    try {
      await atualizarPas(id, { folderId: folderId || "" });
    } catch (e) {
      console.error('Erro ao mover PAS de pasta:', e);
      toast({ variant: "destructive", title: "Erro ao mover para a pasta" });
    }
  };

  // Mesma limpeza de pas/[id]/page.tsx (handleExcluirPas) — excluir só o
  // documento deixava o lembrete de prazo órfão na Agenda e o Auto de
  // Infração de origem travado (pasId apontando pra um PAS que não existe
  // mais, impedindo reabrir um processo novo a partir dele).
  const excluir = async (p: Pas) => {
    try {
      await cancelarLembretePrazo(deleteInspecao, p.agendaLembreteId);
      await cancelarLembretePrazo(deleteInspecao, p.encaminhamentoLembreteId);
      await excluirPas(p.id);
      // Limpeza de referência, não pode impedir a exclusão do PAS em si
      // (já aconteceu na linha acima) — ver o mesmo cuidado, com o motivo
      // completo, em handleExcluirPas de pas/[id]/page.tsx.
      try {
        await updateIntimacaoMeta(p.autoInfracaoId, { pasId: null });
      } catch (e) {
        console.warn('PAS excluído, mas não foi possível liberar o Auto de Infração de origem:', e);
      }
      toast({ title: "Processo excluído" });
    } catch (e) {
      console.error('Erro ao excluir PAS:', e);
      toast({ variant: "destructive", title: "Erro ao excluir processo" });
    }
  };

  return {
    profile, isRoot, municipio, setMunicipio, faltaMunicipio: isRoot && needsMunicipioSelection,
    processos, loading, pastas, criarPasta, arquivar, moverPasta, excluir,
  };
}
