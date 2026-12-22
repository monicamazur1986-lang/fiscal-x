"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { FileText, Plus, Search, Loader2, Send, Pencil, Folder, FolderPlus, MoreVertical, Inbox, Trash2, RotateCcw, Copy, ShieldCheck } from "lucide-react"
import { DocfacilTopbar } from "@/components/docfacil/docfacil-topbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useDocfacil, DOCFACIL_MODELO_GLOBAL } from "@/hooks/use-docfacil"
import { useFolders } from "@/hooks/use-folders"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import type { DocfacilTipo } from "@/lib/types"
import { format } from "date-fns"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

const TIPO_LABEL: Record<DocfacilTipo, string> = {
  oficio: "Ofício",
  memorando: "Memorando",
  circular: "Circular",
};

// Os 3 modelos padrão (Ofício, Memorando, Circular) não são mais "importados"
// por município — vivem uma única vez no Firestore, com
// municipioId = DOCFACIL_MODELO_GLOBAL, e o hook useDocfacil já traz esse rol
// junto com os modelos próprios de cada município (ver use-docfacil.ts).
// Só o root edita o conteúdo deles diretamente pela tela de edição de
// modelo; qualquer outro município pode "Duplicar" um deles pra ter uma
// cópia própria e customizável, sem afetar o padrão de ninguém mais.

export type SecaoDocfacil = 'modelos' | 'rascunhos' | 'finalizados';

const TITULO_SECAO: Record<SecaoDocfacil, { titulo: string; subtitulo: string }> = {
  modelos: { titulo: "Novo Documento", subtitulo: "Escolha o modelo para começar" },
  rascunhos: { titulo: "Rascunhos", subtitulo: "Documentos começados que ainda não foram finalizados" },
  finalizados: { titulo: "Documentos Finalizados", subtitulo: "Documentos emitidos, numerados e arquivados" },
};

/**
 * Telas do Doc Fácil abertas a partir do menu de cartões (app/docfacil/page.tsx),
 * no mesmo conceito de Roteiros, Autuações e PAS: escolher o modelo, rascunhos
 * e finalizados, cada lista com suas pastas e lixeira.
 */
export function PainelDocfacil({ secao }: { secao: SecaoDocfacil }) {
  const { modelos, documentos, loading, moverDocumento, salvarModelo, excluirModelo, excluirDocumento, moverParaLixeira } = useDocfacil();
  const { folders, createFolder, loading: loadingFolders } = useFolders('docfacil');
  const { toast } = useToast();
  const { profile } = useAuth();
  const isRoot = profile?.role === 'root';

  const [search, setSearch] = useState("");
  const [tipoFilter, setTipoFilter] = useState<DocfacilTipo | "todos">("todos");
  const [activeFolderId, setActiveFolderId] = useState<string>("all");
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [movingDocId, setMovingDocId] = useState<string | null>(null);
  const [duplicandoModeloId, setDuplicandoModeloId] = useState<string | null>(null);

  // Só os documentos desta seção (rascunhos ou finalizados).
  const docsDaSecao = useMemo(
    () => documentos.filter((d) => (secao === 'rascunhos' ? d.status === 'rascunho' : d.status !== 'rascunho')),
    [documentos, secao],
  );

  const normalize = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const handleDuplicarModelo = async (m: (typeof modelos)[number]) => {
    setDuplicandoModeloId(m.id);
    try {
      await salvarModelo({ tipo: m.tipo, descricao: `${m.descricao} (c\u00f3pia)`, tags: m.tags, conteudo: m.conteudo });
      toast({ title: "Modelo duplicado", description: "Uma c\u00f3pia edit\u00e1vel foi criada pro seu munic\u00edpio." });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao duplicar modelo" });
    } finally {
      setDuplicandoModeloId(null);
    }
  };

  const filteredModelos = useMemo(() => {
    const term = normalize(search);
    return modelos.filter((m) => {
      const matchesSearch = !term ||
        normalize(m.descricao).includes(term) ||
        m.tags.some((t) => normalize(t).includes(term));
      const matchesTipo = tipoFilter === "todos" || m.tipo === tipoFilter;
      return matchesSearch && matchesTipo;
    });
  }, [modelos, search, tipoFilter]);

  const filteredDocumentos = useMemo(() => {
    const list = activeFolderId === "trash"
      ? docsDaSecao.filter((d) => d.deleted)
      : activeFolderId === "all"
        ? docsDaSecao.filter((d) => !d.deleted)
        : docsDaSecao.filter((d) => (d.folderId || "") === activeFolderId && !d.deleted);
    return list.slice(0, 50);
  }, [docsDaSecao, activeFolderId]);

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    try {
      await createFolder(newFolderName);
      setNewFolderName("");
      setIsFolderDialogOpen(false);
      toast({ title: "Pasta criada" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao criar pasta" });
    }
  };

  const handleMoveDocumento = async (folderId: string | null) => {
    if (!movingDocId) return;
    try {
      await moverDocumento(movingDocId, folderId);
      toast({ title: "Documento movido" });
      setMovingDocId(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao mover" });
    }
  };

  const handleExcluirModelo = async (id: string, descricao: string) => {
    if (!window.confirm(`Excluir o modelo "${descricao}"? Essa ação não pode ser desfeita — documentos já emitidos a partir dele não são afetados.`)) return;
    try {
      await excluirModelo(id);
      toast({ title: "Modelo excluído" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao excluir modelo" });
    }
  };

  const handleMoverParaLixeira = async (id: string) => {
    try {
      await moverParaLixeira(id, true);
      toast({ title: "Movido para a lixeira" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao mover para a lixeira" });
    }
  };

  const handleRestaurarDocumento = async (id: string) => {
    try {
      await moverParaLixeira(id, false);
      toast({ title: "Documento restaurado" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao restaurar" });
    }
  };

  const handleExcluirPermanente = async (id: string) => {
    if (!window.confirm("Excluir definitivamente este documento? Essa ação não pode ser desfeita.")) return;
    try {
      await excluirDocumento(id);
      toast({ title: "Documento excluído permanentemente" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao excluir" });
    }
  };

  const gerarHref = (modeloId: string) =>
    activeFolderId !== "all" ? `/docfacil/gerar/${modeloId}?folderId=${activeFolderId}` : `/docfacil/gerar/${modeloId}`;

  return (
    <div className="flex-1 bg-[#F5F2EA]">
      <DocfacilTopbar
        title={TITULO_SECAO[secao].titulo}
        subtitle={TITULO_SECAO[secao].subtitulo}
        backHref="/docfacil"
        actions={secao !== 'modelos' ? undefined : (
          <Button asChild size="sm" className="h-9 rounded-md gap-1.5 text-xs font-medium bg-[#0E4A44] hover:bg-[#0B3A35]">
            <Link href="/docfacil/modelo/novo"><Plus className="h-4 w-4" /> Novo Modelo</Link>
          </Button>
        )}
      />

      <div className="max-w-7xl mx-auto w-full p-4 sm:p-8 space-y-10 pb-40">
        {secao === 'modelos' && (
        <div className="space-y-3">
          {/* Com poucos modelos, buscar e filtrar custa mais atenção do que
              economiza: são três linhas na tela para escolher entre três
              itens que já estão todos visíveis. A partir de sete, a busca
              volta a valer. */}
          {modelos.length > 6 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A39D8C]" />
              <Input
                placeholder="Buscar modelo por descrição ou tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 rounded-md border-[#E4DFD1] bg-white text-sm"
              />
            </div>
            <div className="flex gap-1 p-1 bg-[#EDE9DB] rounded-md w-fit">
              <button onClick={() => setTipoFilter("todos")} className={cn("px-3 py-1.5 rounded text-xs font-medium transition-colors", tipoFilter === "todos" ? "bg-white text-[#0E4A44] shadow-sm" : "text-[#6B6659]")}>Todos</button>
              {(Object.keys(TIPO_LABEL) as DocfacilTipo[]).map((t) => (
                <button key={t} onClick={() => setTipoFilter(t)} className={cn("px-3 py-1.5 rounded text-xs font-medium transition-colors", tipoFilter === t ? "bg-white text-[#0E4A44] shadow-sm" : "text-[#6B6659]")}>{TIPO_LABEL[t]}</button>
              ))}
            </div>
          </div>
          )}

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-[#0E4A44]" />
              <p className="text-sm text-[#A39D8C]">Carregando modelos...</p>
            </div>
          ) : (
            <>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#9C7A3C]">Modelos</h2>
              <div className="bg-white border border-[#E4DFD1] rounded-lg divide-y divide-[#F1EEE4] overflow-hidden shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)]">
                {filteredModelos.map((m) => {
                  const isGlobal = m.municipioId === DOCFACIL_MODELO_GLOBAL;
                  const podeEditar = !isGlobal || isRoot;
                  return (
                  <div key={m.id} className="group relative flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[#FAF8F3]">
                    {/* A linha inteira abre a redação, não só o botão do canto:
                        este link cobre a linha toda por baixo dos botões de
                        ação (que sobem com z-10). Link de verdade, e não um
                        onClick, pra continuar funcionando com teclado, com o
                        botão do meio e em "abrir em nova aba". */}
                    <Link
                      href={gerarHref(m.id)}
                      aria-label={`Iniciar redação: ${m.descricao}`}
                      className="absolute inset-0 z-0"
                    />
                    <div className="min-w-0 flex-1 flex items-center gap-3">

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-serif text-[15px] text-[#262420] truncate">{m.descricao}</p>
                          {isGlobal && (
                            <Badge variant="outline" className="text-[9px] font-medium h-4 px-1.5 border-none bg-[#E4EEEC] text-[#0E4A44] shrink-0 gap-1">
                              <ShieldCheck className="h-2.5 w-2.5" /> Padrão do sistema
                            </Badge>
                          )}
                        </div>
                        {/* Só as tags que acrescentam: "#oficio" repete o
                            tipo ao lado e "#padrao" repete o selo acima. */}
                        {(() => {
                          const tipoNormalizado = TIPO_LABEL[m.tipo].toLowerCase();
                          const tagsUteis = m.tags.filter((t) => {
                            const tag = t.toLowerCase();
                            return tag !== tipoNormalizado && tag !== 'padrao' && tag !== 'padrão';
                          });
                          return (
                            <p className="text-xs text-[#A39D8C] mt-0.5">
                              {TIPO_LABEL[m.tipo]}{tagsUteis.length > 0 ? ` · ${tagsUteis.map((t) => `#${t}`).join(' ')}` : ''}
                            </p>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="relative z-10 flex items-center gap-1 shrink-0">
                      <Button asChild size="sm" className="h-8 text-xs font-medium gap-1.5 bg-[#0E4A44] hover:bg-[#0B3A35]">
                        <Link href={gerarHref(m.id)}><Send className="h-3.5 w-3.5" /> Iniciar Redação</Link>
                      </Button>
                      {isGlobal && !isRoot && (
                        <Button onClick={() => handleDuplicarModelo(m)} disabled={duplicandoModeloId === m.id} variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-md text-[#A39D8C] hover:bg-[#F5F2EA]" title="Duplicar pro meu município (pra poder editar)">
                          {duplicandoModeloId === m.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Copy className="h-3.5 w-3.5" />}
                        </Button>
                      )}
                      {podeEditar && (
                        <>
                          <Button asChild variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-md text-[#A39D8C] hover:bg-[#F5F2EA]" title="Editar modelo">
                            <Link href={`/docfacil/modelo/${m.id}`}><Pencil className="h-3.5 w-3.5" /></Link>
                          </Button>
                          <Button onClick={() => handleExcluirModelo(m.id, m.descricao)} variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-md text-[#A39D8C] hover:bg-rose-50 hover:text-rose-600" title="Excluir modelo">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  );
                })}

                {filteredModelos.length === 0 && (
                  <div className="py-16 flex flex-col items-center justify-center gap-2">
                    <FileText className="h-8 w-8 text-[#D8D2C0]" />
                    <p className="text-xs text-[#A39D8C]">Nenhum modelo encontrado</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        )}

        {secao !== 'modelos' && (
        <div className="space-y-3">
          {docsDaSecao.length === 0 && folders.length === 0 ? (
            <div className="bg-white border border-[#E4DFD1] rounded-lg py-14 flex flex-col items-center justify-center gap-2 text-center px-6">
              <Inbox className="h-8 w-8 text-[#D8D2C0]" />
              <p className="text-sm text-[#6B6659]">{secao === 'rascunhos' ? "Nenhum rascunho" : "Nenhum documento finalizado ainda"}</p>
              <p className="text-xs text-[#A39D8C] max-w-xs">
                Em "Novo Documento", escolha um modelo e toque em "Iniciar Redação". {secao === 'rascunhos' ? "O que ficar por terminar aparece aqui." : "O que você finalizar aparece aqui,"}
                {secao === 'rascunhos' ? "" : " e as pastas ficam disponíveis assim que houver o que organizar."}
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <aside className="lg:col-span-3 space-y-1">

              <button
                onClick={() => setActiveFolderId("all")}
                className={cn(
                  "flex items-center justify-between w-full px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  activeFolderId === "all" ? "bg-[#E4EEEC] text-[#0E4A44]" : "text-[#6B6659] hover:bg-white"
                )}
              >
                Todos os Documentos
                <span className="text-xs text-[#A39D8C] tabular-nums">{docsDaSecao.filter((d) => !d.deleted).length}</span>
              </button>

              <div className="flex items-center justify-between px-3 mb-1 mt-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#9C7A3C]">Pastas</span>
                <button onClick={() => setIsFolderDialogOpen(true)} className="text-[#A39D8C] hover:text-[#0E4A44] transition-colors"><FolderPlus className="h-4 w-4" /></button>
              </div>

              {folders.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveFolderId(f.id)}
                  className={cn(
                    "flex items-center justify-between w-full px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    activeFolderId === f.id ? "bg-[#E4EEEC] text-[#0E4A44]" : "text-[#6B6659] hover:bg-white"
                  )}
                >
                  <span className="flex items-center gap-2.5 truncate"><Folder className="h-4 w-4 text-[#9C7A3C] shrink-0" /> {f.name}</span>
                  <span className="text-xs text-[#A39D8C] tabular-nums shrink-0">{docsDaSecao.filter((d) => d.folderId === f.id && !d.deleted).length}</span>
                </button>
              ))}

              {!loadingFolders && folders.length === 0 && (
                <p className="text-xs text-[#C9C2AC] px-3 py-2">Nenhuma pasta criada ainda</p>
              )}

              <button
                onClick={() => setActiveFolderId("trash")}
                className={cn(
                  "flex items-center justify-between w-full px-3 py-2 rounded-md text-sm font-medium transition-colors mt-2",
                  activeFolderId === "trash" ? "bg-rose-50 text-rose-700" : "text-[#6B6659] hover:bg-white"
                )}
              >
                <span className="flex items-center gap-2.5"><Trash2 className="h-4 w-4 shrink-0" /> Lixeira</span>
                <span className="text-xs tabular-nums shrink-0">{docsDaSecao.filter((d) => d.deleted).length}</span>
              </button>
            </aside>

            <main className="lg:col-span-9">
              <div className="bg-white border border-[#E4DFD1] rounded-lg divide-y divide-[#F1EEE4] overflow-hidden shadow-[0_1px_2px_rgba(38,36,32,0.04),0_8px_24px_-12px_rgba(38,36,32,0.12)]">
                {filteredDocumentos.map((d) => {
                  const isDraft = d.status === 'rascunho';
                  return (
                  <div key={d.id} className="relative flex items-center justify-between gap-4 pl-5 pr-4 py-3 hover:bg-[#FAF8F3] transition-colors">
                    <span className={cn("absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-sm", isDraft ? "bg-amber-500" : "bg-[#1F7A5C]")} />
                    {/* `after:inset-0` estica a área clicável do link pela linha
                        inteira — sem isso, só o texto abria; o vão até o menu
                        de ações ficava morto. O menu sobe com z-10. */}
                    <Link
                      href={isDraft ? `/docfacil/gerar/${d.modeloId}` : `/docfacil/documento/${d.id}`}
                      className="min-w-0 flex-1 flex items-center gap-3 after:absolute after:inset-0 after:z-0"
                    >
                      <span className={cn(
                        "h-7 w-7 rounded-full border flex items-center justify-center font-serif text-[13px] shrink-0",
                        isDraft ? "border-[#E4DFD1] text-[#A39D8C]" : "border-[#1F7A5C] text-[#1F7A5C]"
                      )}>
                        {isDraft ? "✎" : "✓"}
                      </span>
                      <span className="text-xs text-[#A39D8C] tabular-nums shrink-0">{d.numero}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-serif text-[15px] text-[#262420] truncate">{d.assunto || "(sem assunto)"}</p>
                          <Badge variant="outline" className={cn("text-[9px] font-medium h-4 px-1.5 border-none shrink-0", isDraft ? "bg-amber-50 text-amber-700" : "bg-[#E3F1EA] text-[#1F7A5C]")}>
                            {isDraft ? "Rascunho" : "Final"}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#A39D8C] mt-0.5">{TIPO_LABEL[d.tipo]} · {d.destinatario || "sem destinatário"} · {format(new Date(d.createdAt), "dd/MM/yyyy")}</p>
                      </div>
                    </Link>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="relative z-10 h-8 w-8 p-0 rounded-md text-[#A39D8C] shrink-0 hover:bg-[#F5F2EA]"><MoreVertical className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-md w-48 p-1 shadow-lg">
                        {activeFolderId === "trash" ? (
                          <>
                            <DropdownMenuItem onClick={() => handleRestaurarDocumento(d.id)} className="rounded text-xs font-medium h-9 px-3 cursor-pointer gap-2">
                              <RotateCcw className="h-3.5 w-3.5" /> Restaurar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleExcluirPermanente(d.id)} className="rounded text-rose-600 text-xs font-medium h-9 px-3 cursor-pointer gap-2">
                              <Trash2 className="h-3.5 w-3.5" /> Excluir permanentemente
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <>
                            <DropdownMenuItem onClick={() => setMovingDocId(d.id)} className="rounded text-xs font-medium h-9 px-3 cursor-pointer gap-2">
                              <Folder className="h-3.5 w-3.5" /> Mover para pasta
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleMoverParaLixeira(d.id)} className="rounded text-rose-600 text-xs font-medium h-9 px-3 cursor-pointer gap-2">
                              <Trash2 className="h-3.5 w-3.5" /> Mover para lixeira
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  );
                })}

                {filteredDocumentos.length === 0 && (
                  <div className="py-16 flex flex-col items-center justify-center gap-2">
                    <Inbox className="h-8 w-8 text-[#D8D2C0]" />
                    <p className="text-xs text-[#A39D8C]">{activeFolderId === "trash" ? "A lixeira está vazia" : secao === 'rascunhos' ? "Nenhum rascunho aqui" : "Nenhum documento aqui"}</p>
                  </div>
                )}
              </div>
            </main>
          </div>
          )}
        </div>
        )}
      </div>

      <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
        <DialogContent className="rounded-lg sm:max-w-md bg-[#FCFAF5]">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg text-[#262420]">Nova Pasta</DialogTitle>
            <DialogDescription className="text-xs text-[#A39D8C]">Organize os documentos emitidos do Docfacil</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#6B6659]">Nome da Pasta</Label>
              <Input value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="Ex: Ofícios 2026" className="h-10 rounded-md border-[#E4DFD1] bg-white text-sm" />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleCreateFolder} size="sm" className="w-full h-9 rounded-md text-xs font-medium bg-[#0E4A44] hover:bg-[#0B3A35]">Criar Pasta</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!movingDocId} onOpenChange={(o) => !o && setMovingDocId(null)}>
        <DialogContent className="rounded-lg sm:max-w-md bg-[#FCFAF5]">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg text-[#262420]">Mover Documento</DialogTitle>
            <DialogDescription className="text-xs text-[#A39D8C]">Selecione o destino</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-1">
            <button onClick={() => handleMoveDocumento(null)} className="w-full text-left px-3 py-2.5 rounded-md hover:bg-[#E4EEEC] text-sm font-medium text-[#6B6659] border border-[#E4DFD1] bg-white transition-colors">Todos os Documentos (raiz)</button>
            {folders.map((f) => (
              <button key={f.id} onClick={() => handleMoveDocumento(f.id)} className="w-full text-left px-3 py-2.5 rounded-md hover:bg-[#F1E9D6] text-sm font-medium text-[#9C7A3C] border border-[#E4DFD1] bg-white transition-colors flex items-center gap-2.5">
                <Folder className="h-4 w-4" /> {f.name}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
