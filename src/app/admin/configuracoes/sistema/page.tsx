
"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useAppConfig } from "@/hooks/use-app-config"
import { MarcaComNome, MarcaSistema } from "@/components/brand-logo"
import { storage } from "@/lib/firebase"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import {
  Sparkles,
  Upload,
  Loader2,
  Trash2,
  Layout,
  CheckCircle2,
  Image as ImageIcon,
  AlertCircle,
  CloudOff,
  CalendarClock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

export default function ConfigSistemaGlobalPage() {
  const { profile, loading: authLoading } = useAuth()
  const { systemLogo, updateSystemLogo, betaAccessDurationDays, updateBetaAccessDurationDays } = useAppConfig()
  const { toast } = useToast()
  const router = useRouter()

  const [uploading, setUploading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [prazoInput, setPrazoInput] = useState("")
  const [savingPrazo, setSavingPrazo] = useState(false)

  useEffect(() => {
    setPrazoInput(betaAccessDurationDays != null ? String(betaAccessDurationDays) : "")
  }, [betaAccessDurationDays])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !authLoading) {
      if (!profile || profile.role !== 'root') {
        router.replace("/dashboard");
      }
    }
  }, [profile, authLoading, router, mounted]);

  if (!mounted || authLoading) {
    return (
      <div className="flex flex-1 min-h-[60vh] items-center justify-center bg-[#F5F2EA]">
        <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
      </div>
    )
  }

  if (!profile || profile.role !== 'root') return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return;

    setUploading(true);
    try {
      if (storage) {
        // Upload oficial para o Storage
        const storageRef = ref(storage, `system/brand/logo_global_${Date.now()}`);
        // O SDK do Storage tem retry interno que pode levar bem mais de um
        // minuto pra desistir sozinho quando o bucket não responde — sem um
        // prazo nosso, isso parece um travamento eterno em vez de um erro.
        const uploadWithTimeout = (async () => {
          const uploadResult = await uploadBytes(storageRef, file);
          return getDownloadURL(uploadResult.ref);
        })();
        const timeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Tempo esgotado ao enviar para o Storage.')), 20000)
        );
        const url = await Promise.race([uploadWithTimeout, timeout]);
        await updateSystemLogo(url);
        toast({ title: "Marca Global Atualizada", description: "Logo persistido no Google Cloud." });
      } else {
        // Fallback para Data URL (Modo Emergência ou Storage offline)
        const reader = new FileReader();
        reader.onload = async (event) => {
          const base64 = event.target?.result as string;
          await updateSystemLogo(base64);
          toast({ 
            title: "Marca Salva Localmente", 
            description: "Cloud Storage não configurado. A imagem será mantida via Base64." 
          });
        };
        reader.readAsDataURL(file);
      }
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Erro no Salvamento", 
        description: error.message 
      });
    } finally { setUploading(false); }
  }

  const handleRemoveLogo = async () => {
    try {
      await updateSystemLogo("");
      toast({ title: "Marca Redefinida" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erro ao redefinir" });
    }
  }

  const handleSavePrazo = async () => {
    const trimmed = prazoInput.trim();
    const days = trimmed === "" ? null : parseInt(trimmed, 10);
    if (days !== null && (Number.isNaN(days) || days <= 0)) {
      toast({ variant: "destructive", title: "Informe um número de dias válido (ou deixe em branco para não limitar)" });
      return;
    }
    setSavingPrazo(true);
    try {
      await updateBetaAccessDurationDays(days);
      toast({ title: days ? "Prazo de teste atualizado" : "Limite de prazo removido" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Erro ao salvar", description: e?.message });
    } finally {
      setSavingPrazo(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto w-full p-4 sm:p-8 space-y-10 font-sans pb-32">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0E4A44] text-white shadow-sm">
                <Sparkles className="h-6 w-6" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#262420]">Marca do Sistema</h1>
          </div>
          <p className="text-xs text-[#A39D8C] font-bold ml-1">Configurações Master (ROOT)</p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8">
            {/* A marca do sistema é uma só e vem de public/marca.png — ver
                components/brand-logo.tsx. O envio de logo por aqui foi
                retirado: ele trocava a imagem dentro do app mas não o ícone
                do atalho nem o da aba, e as artes ficavam misturadas. */}
            <Card className="bg-white border-2 border-[#E4DFD1] rounded-lg overflow-hidden shadow-sm">
                <CardHeader className="p-10 text-center space-y-2">
                    <CardTitle className="font-serif text-2xl text-[#262420] flex items-center justify-center gap-3">
                        <Layout className="h-6 w-6 text-primary" /> Logotipo do Sistema
                    </CardTitle>
                    <CardDescription className="text-[#A39D8C] font-bold text-[11px]">A mesma marca no login, no cabeçalho, no ícone do app e na aba do navegador</CardDescription>
                </CardHeader>
                <CardContent className="p-10 pt-0 flex flex-col items-center gap-6">
                    <div className="flex flex-wrap items-center justify-center gap-8">
                        <MarcaComNome largura={260} />
                        <MarcaSistema size={96} />
                    </div>
                    <p className="max-w-md text-center text-sm text-[#6B6659]">
                        Para trocar a marca, a imagem nova vai para a pasta <code className="text-[#262420]">assets/marca</code> e o símbolo, a marca com o nome e os ícones são gerados de novo a partir dela — assim nenhuma tela fica com a arte antiga.
                    </p>
                </CardContent>
            </Card>

            <Card className="bg-white border-2 border-[#E4DFD1] rounded-lg overflow-hidden shadow-sm">
                <CardHeader className="p-10 text-center space-y-2">
                    <CardTitle className="font-serif text-2xl text-[#262420] flex items-center justify-center gap-3">
                        <CalendarClock className="h-6 w-6 text-primary" /> Prazo de Acesso de Teste
                    </CardTitle>
                    <CardDescription className="text-[#A39D8C] font-bold text-[11px]">
                        Contado a partir do cadastro de cada usuário — sua conta (root) nunca é bloqueada
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-10 space-y-6">
                    <div className="flex flex-col sm:flex-row items-center gap-4 max-w-sm mx-auto">
                        <Input
                            type="number"
                            min={1}
                            placeholder="Ex.: 90"
                            value={prazoInput}
                            onChange={(e) => setPrazoInput(e.target.value)}
                            className="h-14 rounded-xl border-[#E4DFD1] text-center text-lg font-bold"
                        />
                        <Button onClick={handleSavePrazo} disabled={savingPrazo} className="h-14 w-full sm:w-auto px-8 rounded-xl font-semibold text-sm">
                            {savingPrazo ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
                        </Button>
                    </div>
                    <p className="text-center text-xs font-bold text-[#A39D8C]">
                        {betaAccessDurationDays
                            ? `Ativo: ${betaAccessDurationDays} dias após o cadastro de cada usuário`
                            : "Sem limite definido — nenhuma conta é bloqueada por prazo"}
                        <br />Deixe o campo em branco e salve para remover o limite.
                    </p>
                </CardContent>
            </Card>
      </div>

      <footer className="p-8 rounded-lg bg-white border border-[#E4DFD1] flex items-center gap-6">
          <div className="p-4 bg-[#FAF8F3] rounded-xl shadow-sm">
            {storage ? <CheckCircle2 className="h-8 w-8 text-emerald-500" /> : <CloudOff className="h-8 w-8 text-amber-500" />}
          </div>
          <div>
              <h4 className="font-serif text-sm text-[#262420] leading-none">Status de Armazenamento</h4>
              <p className="text-[11px] font-bold text-[#6B6659] mt-1.5 leading-relaxed">
                  {storage
                    ? "As imagens são persistidas no Google Cloud Storage e replicadas globalmente."
                    : "O logo está sendo salvo localmente para o ambiente atual do sistema."}
              </p>
          </div>
      </footer>
    </div>
  )
}
