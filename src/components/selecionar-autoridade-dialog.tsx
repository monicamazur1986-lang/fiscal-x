"use client"
import { useState, useMemo } from "react";
import { UserPlus, Plus, Check, Loader2, Search } from "lucide-react";
import { useAutoridades } from "@/hooks/use-autoridades";
import { Autoridade } from "@/lib/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Command, CommandInput, CommandList } from "@/components/ui/command";
import { GerenciarAutoridadesDialog } from "./gerenciar-autoridades-dialog";
import { cn } from "@/lib/utils";

export function SelecionarAutoridadeParaFormulario({ onSelect }: { onSelect: (autoridade: Autoridade) => void }) {
    const { autoridades, addAutoridade, deleteAutoridade, loading } = useAutoridades();
    const [isOpen, setIsOpen] = useState(false);
    const [isManageOpen, setIsManageOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    // Vários fiscais marcados antes de confirmar de uma vez — antes, cada
    // toque já chamava onSelect e fechava o diálogo, obrigando a reabrir pra
    // cada pessoa da equipe.
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const filteredAutoridades = useMemo(() => {
        if (!searchTerm.trim()) return autoridades;
        const term = searchTerm.toLowerCase();
        return autoridades.filter(a =>
            (a.nome || "").toLowerCase().includes(term) ||
            (a.cargo || "").toLowerCase().includes(term) ||
            (a.rg || "").toLowerCase().includes(term)
        );
    }, [autoridades, searchTerm]);

    const toggleSelected = (id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id); else next.add(id);
            return next;
        });
    };

    const resetAndClose = () => {
        setIsOpen(false);
        setSelectedIds(new Set());
        setSearchTerm("");
    };

    const handleConfirmar = () => {
        autoridades
            .filter(a => selectedIds.has(a.id))
            .forEach(a => onSelect({
                id: a.id || Math.random().toString(),
                nome: a.nome || "",
                cargo: a.cargo || "",
                rg: a.rg || "",
                signature: a.signature || ""
            }));
        resetAndClose();
    };

    return (
        <>
        <Dialog open={isOpen} onOpenChange={(open) => { if (!open) resetAndClose(); else setIsOpen(true); }}>
            <DialogTrigger asChild>
                 {/* h-11 = 44px, o mínimo recomendado pra alvo de toque. Antes
                     eram 36px com texto de 9px — difícil de acertar e de ler
                     num celular, que é onde a vistoria é preenchida. */}
                 <Button variant="ghost" size="sm" className="no-print h-11 gap-2 px-5 rounded-lg font-medium text-sm bg-petroleo text-white hover:bg-petroleo-escuro hover:text-white transition-colors shrink-0">
                    <UserPlus className="h-4 w-4" />
                    Adicionar Fiscal
                </Button>
            </DialogTrigger>
            <DialogContent
                className="sm:max-w-xl rounded-xl p-0 overflow-hidden border-none shadow-flutuante bg-white"
            >
                <DialogHeader className="bg-stone-900 text-white p-6 sm:p-8">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-primary/20 text-primary">
                            <UserPlus className="h-6 w-6" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-semibold">Fiscais Disponíveis</DialogTitle>
                            <DialogDescription className="text-stone-400 text-xs font-bold mt-1">
                                Marque um ou mais e confirme no final
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-4 sm:p-6 bg-white flex flex-col gap-4">
                    <Command className="border-stone-200 rounded-xl shadow-inner bg-white overflow-hidden" shouldFilter={false}>
                        <div className="flex items-center border-b border-stone-100 px-4 bg-stone-50/50">
                            <Search className="h-4 w-4 text-stone-400 mr-2" />
                            <CommandInput 
                                placeholder="Pesquisar por nome ou cargo..." 
                                value={searchTerm}
                                onValueChange={setSearchTerm}
                                className="h-14 font-medium text-stone-900 placeholder:text-stone-400 border-none focus:ring-0" 
                            />
                        </div>
                        <CommandList className="max-h-[40vh] p-2">
                            {loading ? (
                                <div className="py-12 flex flex-col items-center justify-center gap-3">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    <p className="text-xs font-semibold text-stone-400">Carregando lista...</p>
                                </div>
                            ) : filteredAutoridades.length > 0 ? (
                                <div className="space-y-2">
                                    {filteredAutoridades.map(autoridade => {
                                        const selected = selectedIds.has(autoridade.id);
                                        return (
                                        <div
                                            key={autoridade.id}
                                            onClick={() => toggleSelected(autoridade.id)}
                                            className={cn(
                                                "cursor-pointer flex items-center justify-between p-4 rounded-xl transition-all border border-transparent group",
                                                selected
                                                    ? "bg-primary/10 border-primary/20"
                                                    : "bg-stone-50 hover:bg-stone-100 border-stone-100"
                                            )}
                                        >
                                            <div className="flex items-center gap-4 flex-grow">
                                                <div className={cn(
                                                    "h-10 w-10 rounded-xl flex items-center justify-center font-semibold text-sm transition-colors",
                                                    selected ? "bg-primary text-white" : "bg-stone-200 text-stone-500"
                                                )}>
                                                    {(autoridade.nome || "F")[0].toUpperCase()}
                                                </div>
                                                <div className="flex flex-col gap-0.5">
                                                    <span className={cn(
                                                        "font-semibold text-sm tracking-tight transition-colors",
                                                        selected ? "text-primary" : "text-stone-900"
                                                    )}>{autoridade.nome}</span>
                                                    <span className="text-[11px] text-stone-500 font-bold">
                                                        {autoridade.cargo} — RG/CPF: {autoridade.rg}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className={cn(
                                                "shrink-0 h-10 w-10 rounded-xl flex items-center justify-center transition-all",
                                                selected
                                                    ? "bg-primary text-white scale-110 shadow-lg"
                                                    : "bg-white text-stone-300 group-hover:text-primary group-hover:bg-primary/10"
                                            )}>
                                                {selected ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                                            </div>
                                        </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="py-24 text-center">
                                    <p className="text-xs font-semibold text-stone-400">Nenhum fiscal encontrado.</p>
                                </div>
                            )}
                        </CommandList>
                    </Command>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 px-2">
                        <p className="text-[11px] text-stone-400 font-semibold">
                            {autoridades.length} fiscais cadastrados
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsManageOpen(true)}
                            className="h-10 px-4 rounded-xl text-sm font-semibold text-stone-500 hover:bg-stone-50 border-stone-200"
                        >
                            Cadastrar Fiscal
                        </Button>
                    </div>

                    <Button
                        onClick={handleConfirmar}
                        disabled={selectedIds.size === 0}
                        className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm gap-2 shadow-lg disabled:opacity-40"
                    >
                        <Check className="h-4 w-4" />
                        {selectedIds.size > 0 ? `Adicionar ${selectedIds.size} selecionado${selectedIds.size > 1 ? 's' : ''}` : 'Selecione ao menos um fiscal'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>

        <GerenciarAutoridadesDialog 
            isOpen={isManageOpen}
            onOpenChange={setIsManageOpen}
            addAutoridade={addAutoridade} 
            deleteAutoridade={deleteAutoridade} 
            autoridades={autoridades}
        />
        </>
    )
}
