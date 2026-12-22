"use client"

import { useMemo } from "react"
import { FilePlus2, FolderClock, FolderCheck } from "lucide-react"

import { MenuHub, type CartaoHub } from "@/components/menu-hub"
import { useDocfacil } from "@/hooks/use-docfacil"

/**
 * Tela-menu do Doc Fácil, no mesmo conceito de Roteiros, Autuações e PAS:
 * a ação principal (Novo Documento) em destaque e, abaixo, o que está guardado.
 * As listas ficam em components/docfacil/painel-docfacil.tsx.
 */
export default function DocfacilHubPage() {
  const { documentos } = useDocfacil();

  const contagens = useMemo(() => {
    const vivos = documentos.filter((d) => !d.deleted);
    return {
      rascunhos: vivos.filter((d) => d.status === 'rascunho').length,
      finalizados: vivos.filter((d) => d.status !== 'rascunho').length,
    };
  }, [documentos]);

  const cartoes: CartaoHub[] = [
    {
      href: "/docfacil/novo",
      label: "Novo Documento",
      descricao: "Escolha o modelo (ofício, memorando, circular) e comece a redação.",
      icon: FilePlus2,
      destaque: true,
    },
    {
      href: "/docfacil/rascunhos",
      label: "Rascunhos",
      descricao: "Documentos começados que ainda não foram finalizados.",
      icon: FolderClock,
      contagem: contagens.rascunhos,
    },
    {
      href: "/docfacil/finalizados",
      label: "Documentos Finalizados",
      descricao: "Documentos emitidos e numerados, organizados em pastas.",
      icon: FolderCheck,
      contagem: contagens.finalizados,
    },
  ];

  return <MenuHub titulo="Doc Fácil" cartoes={cartoes} />;
}
