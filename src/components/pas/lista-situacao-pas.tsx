"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Folder, FolderPlus, Loader2, Users } from "lucide-react"

import { DocfacilTopbar } from "@/components/docfacil/docfacil-topbar"
import { Button } from "@/components/ui/button"
import { ChipIcone } from "@/components/ui/cartao-icone"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { agruparProcessos, CartaoPas, SecaoPas, VazioPas } from "@/components/pas/lista-pas"
import { AvisoEscolhaMunicipio, SeletorMunicipioPas } from "@/components/pas/seletor-municipio-pas"
import { usePasMenu } from "@/hooks/use-pas-menu"
import { pasNaSituacao, type SituacaoPas } from "@/lib/pas-situacao"
import type { Pas } from "@/lib/types"

/** Uma gaveta do menu PAS: os processos de uma situação, com as pastas e o
 *  recorte de compartilhados como filtros. */
export function ListaSituacaoPas({ situacao, titulo, subtitulo }: { situacao: SituacaoPas; titulo: string; subtitulo: string }) {
  const router = useRouter();
  const { profile, isRoot, municipio, setMunicipio, faltaMunicipio, processos, loading, pastas, criarPasta, arquivar, moverPasta, excluir } = usePasMenu();
  const meuUid = profile?.uid;

  const [filtro, setFiltro] = useState<string>('todos');
  const [pastaDialogAberto, setPastaDialogAberto] = useState(false);
  const [novaPasta, setNovaPasta] = useState("");

  const daSituacao = useMemo(
    () => processos.filter((p) => pasNaSituacao(p, situacao, meuUid)),
    [processos, situacao, meuUid]
  );
  const compartilhado = (p: Pas) => !!meuUid && !!p.compartilhadoCom?.includes(meuUid);
  const totalCompartilhados = daSituacao.filter(compartilhado).length;
  const visiveis = daSituacao.filter((p) =>
    filtro === 'todos' ? true : filtro === 'compartilhados' ? compartilhado(p) : p.folderId === filtro
  );

  const handleCriarPasta = async () => {
    if (await criarPasta(novaPasta)) {
      setNovaPasta("");
      setPastaDialogAberto(false);
    }
  };

  const cartao = (p: Pas, ocultarResponsavel = false) => (
    <CartaoPas
      key={p.id}
      pas={p}
      pastas={pastas}
      onAbrir={() => router.push(`/pas/${p.id}`)}
      onMoverPasta={(folderId) => moverPasta(p.id, folderId)}
      onArquivar={(arquivado) => arquivar(p.id, arquivado)}
      onExcluir={() => excluir(p)}
      // Dentro de uma pasta todo cartão já é dela — o crachá só repetiria o filtro.
      mostrarBadgePasta={filtro === 'todos' || filtro === 'compartilhados'}
      ocultarResponsavel={ocultarResponsavel}
    />
  );

  // Arquivados não entram na triagem por urgência: já saíram do fluxo.
  const grupos = situacao === 'arquivados' ? [] : agruparProcessos(visiveis, meuUid);

  return (
    <div className="flex-1 bg-[#F5F2EA]">
      <DocfacilTopbar
        title={titulo}
        subtitle={subtitulo}
        actions={isRoot ? <SeletorMunicipioPas valor={municipio} onChange={setMunicipio} /> : undefined}
      />
      <div className="mx-auto w-full max-w-4xl space-y-5 p-4 pb-40 sm:p-8 sm:pb-40">
        {faltaMunicipio ? (
          <AvisoEscolhaMunicipio />
        ) : loading ? (
          <div className="flex justify-center py-20 text-pedra"><Loader2 className="h-5 w-5 animate-spin" /></div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <ChipIcone ativo={filtro === 'todos'} onClick={() => setFiltro('todos')} className="min-h-9">
                Todos <span className="tabular-nums opacity-70">{daSituacao.length}</span>
              </ChipIcone>
              {pastas.map((f) => (
                <ChipIcone key={f.id} icone={Folder} ativo={filtro === f.id} onClick={() => setFiltro(f.id)} className="min-h-9">
                  {f.name} <span className="tabular-nums opacity-70">{daSituacao.filter((p) => p.folderId === f.id).length}</span>
                </ChipIcone>
              ))}
              {totalCompartilhados > 0 && (
                <ChipIcone icone={Users} ativo={filtro === 'compartilhados'} onClick={() => setFiltro('compartilhados')} className="min-h-9">
                  Compartilhados comigo <span className="tabular-nums opacity-70">{totalCompartilhados}</span>
                </ChipIcone>
              )}
              {!isRoot && (
                <ChipIcone icone={FolderPlus} onClick={() => setPastaDialogAberto(true)} className="min-h-9 border-dashed">Nova pasta</ChipIcone>
              )}
            </div>

            {visiveis.length === 0 ? (
              <VazioPas situacao={situacao} filtrado={filtro !== 'todos'} />
            ) : situacao === 'arquivados' ? (
              <div className="space-y-2">{visiveis.map((p) => cartao(p))}</div>
            ) : (
              <div className="space-y-8">
                {grupos.map((grupo) => (
                  <SecaoPas key={grupo.chave} grupo={grupo}>
                    {grupo.processos.map((p) => cartao(p, situacao === 'encaminhados' || grupo.chave === 'comigo'))}
                  </SecaoPas>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Dialog open={pastaDialogAberto} onOpenChange={setPastaDialogAberto}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Nova pasta</DialogTitle>
            <DialogDescription>Organize os processos como preferir — não muda a fase nem o andamento de nenhum PAS.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label htmlFor="nova-pasta-pas" className="text-xs font-medium text-grafite">Nome da pasta</Label>
            <Input id="nova-pasta-pas" value={novaPasta} onChange={(e) => setNovaPasta(e.target.value)} placeholder="Ex: Fiscalização Norte" className="h-10 rounded-md bg-white text-sm" />
          </div>
          <DialogFooter>
            <Button onClick={handleCriarPasta} disabled={!novaPasta.trim()} className="rounded-md bg-petroleo hover:bg-petroleo-escuro">Criar pasta</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
