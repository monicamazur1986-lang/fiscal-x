"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Archive, CheckCircle2, FolderClock, Gavel, Loader2, Scale, Search, UserCheck, X } from "lucide-react"

import { MenuHub, type CartaoHub } from "@/components/menu-hub"
import { agruparProcessos, CartaoPas, SecaoPas } from "@/components/pas/lista-pas"
import { AvisoEscolhaMunicipio, SeletorMunicipioPas } from "@/components/pas/seletor-municipio-pas"
import { Input } from "@/components/ui/input"
import { usePasMenu } from "@/hooks/use-pas-menu"
import { pasCombinaComBusca, pasEncerrado, pasNaSituacao, type SituacaoPas } from "@/lib/pas-situacao"
import type { Pas } from "@/lib/types"

/**
 * Tela-menu do módulo PAS — o mesmo papel que /roteiros e /intimacoes fazem.
 * Os cartões respondem "o que você quer fazer?"; logo abaixo vem só o que não
 * pode esperar (prazo vencido e encaminhados para você), para ninguém precisar
 * abrir gaveta por gaveta atrás do que está atrasado. A busca procura em
 * todos os processos, já que cada um mora em uma gaveta diferente.
 */
function PasHubInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, isRoot, municipio, setMunicipio, faltaMunicipio, processos, loading, pastas, arquivar, moverPasta, excluir } = usePasMenu();
  const meuUid = profile?.uid;
  const [busca, setBusca] = useState("");

  // Endereço antigo do "Abrir PAS" de um Auto (/pas?abrir=<id>).
  const abrirId = searchParams.get('abrir');
  useEffect(() => {
    if (abrirId) router.replace(`/pas/novo?ai=${encodeURIComponent(abrirId)}`);
  }, [abrirId, router]);

  const urgentes = useMemo(
    () => agruparProcessos(processos.filter((p) => !pasEncerrado(p)), meuUid).filter((g) => g.chave === 'vencidos' || g.chave === 'comigo'),
    [processos, meuUid]
  );
  const buscando = busca.trim().length > 0;
  const achados = useMemo(() => (buscando ? processos.filter((p) => pasCombinaComBusca(p, busca)) : []), [processos, busca, buscando]);

  const contar = (s: SituacaoPas) =>
    loading && processos.length === 0 ? undefined : processos.filter((p) => pasNaSituacao(p, s, meuUid)).length;

  const cartoes: CartaoHub[] = [
    // Root só acompanha: não abre processo nem recebe encaminhamento.
    ...(isRoot ? [] : [{
      href: "/pas/novo",
      label: "Abrir PAS",
      descricao: "Escolha o Auto de Infração e instaure o processo.",
      icon: Scale,
      destaque: true,
    }]),
    {
      href: "/pas/em-andamento",
      label: "Em Andamento",
      descricao: "Processos em instauração, instrução ou recurso.",
      icon: FolderClock,
      contagem: contar('andamento'),
    },
    {
      href: "/pas/julgamento",
      label: "Aguardando Julgamento",
      descricao: "Instrução encerrada, falta a decisão da autoridade.",
      icon: Gavel,
      contagem: contar('julgamento'),
    },
    ...(isRoot ? [] : [{
      href: "/pas/encaminhados",
      label: "Encaminhados para Mim",
      descricao: "Um colega marcou que o próximo passo é seu.",
      icon: UserCheck,
      contagem: contar('encaminhados'),
    }]),
    {
      href: "/pas/arquivados",
      label: "Arquivados",
      descricao: "Processos encerrados ou tirados da lista.",
      icon: Archive,
      contagem: contar('arquivados'),
    },
  ];

  const cartao = (p: Pas, ocultarResponsavel = false) => (
    <CartaoPas
      key={p.id}
      pas={p}
      pastas={pastas}
      onAbrir={() => router.push(`/pas/${p.id}`)}
      onMoverPasta={(folderId) => moverPasta(p.id, folderId)}
      onArquivar={(arquivado) => arquivar(p.id, arquivado)}
      onExcluir={() => excluir(p)}
      ocultarResponsavel={ocultarResponsavel}
    />
  );

  return (
    <div className="flex-1 pb-32">
      {isRoot && (
        <div className="mx-auto flex w-full max-w-4xl px-1 pt-4 sm:px-4">
          <SeletorMunicipioPas valor={municipio} onChange={setMunicipio} />
        </div>
      )}
      {faltaMunicipio ? (
        <div className="mx-auto w-full max-w-4xl px-1 py-4 sm:px-4"><AvisoEscolhaMunicipio /></div>
      ) : (
        <>
          <MenuHub titulo="Processo Administrativo Sanitário" cartoes={cartoes} />

          <div className="mx-auto w-full max-w-4xl space-y-6 px-1 sm:px-4">
            <div className="relative">
              <Search aria-hidden strokeWidth={1.75} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-petroleo" />
              <Input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                aria-label="Buscar processo"
                placeholder="Buscar empresa, CNPJ ou nº do PAS"
                className="h-12 rounded-md border-cartao-borda bg-white pl-10 pr-11 text-[15px]"
              />
              {buscando && (
                <button type="button" onClick={() => setBusca("")} aria-label="Limpar busca" className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-pedra hover:text-petroleo">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {buscando ? (
              <section className="space-y-2">
                <p aria-live="polite" className="px-1 text-xs text-grafite">
                  {achados.length === 0 ? "Nenhum processo encontrado." : `${achados.length} ${achados.length === 1 ? "processo encontrado" : "processos encontrados"}`}
                </p>
                {achados.map((p) => cartao(p))}
              </section>
            ) : loading ? (
              <div className="flex justify-center py-8 text-pedra"><Loader2 className="h-5 w-5 animate-spin" /></div>
            ) : processos.length > 0 && (
              <section className="space-y-4">
                <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.2em] text-pedra">Precisa de atenção</h2>
                {urgentes.length === 0 ? (
                  <p className="flex items-center gap-2 rounded-md border border-cartao-borda bg-white px-4 py-3.5 text-sm text-grafite">
                    <CheckCircle2 aria-hidden strokeWidth={1.5} className="h-5 w-5 shrink-0 text-petroleo" />
                    {isRoot ? "Nenhum prazo de defesa vencido." : "Nenhum prazo de defesa vencido e nada encaminhado para você."}
                  </p>
                ) : urgentes.map((grupo) => (
                  <SecaoPas key={grupo.chave} grupo={grupo}>
                    {grupo.processos.map((p) => cartao(p, grupo.chave === 'comigo'))}
                  </SecaoPas>
                ))}
              </section>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function PasPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] flex-1 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <PasHubInner />
    </Suspense>
  )
}
