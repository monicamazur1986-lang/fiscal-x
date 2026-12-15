"use client"

import { useCallback, useEffect, useState } from "react"
import { RefreshCw, X } from "lucide-react"

/** De quanto em quanto tempo perguntar ao servidor, com o app aberto. */
const INTERVALO_MS = 15 * 60 * 1000;

/**
 * AVISO DE VERSÃO NOVA
 *
 * Atualizar o sistema nunca exigiu reinstalar o app — o código vem do servidor
 * a cada carregamento. O problema é que aplicativo instalado quase nunca
 * *carrega*: o celular o retoma de onde parou, então uma tela aberta na
 * segunda-feira podia continuar rodando o código de segunda pelo resto da
 * semana. Era daí que vinha a sensação de que "a alteração não chega".
 *
 * Aqui o app compara a versão que ele está rodando (NEXT_PUBLIC_BUILD_ID,
 * embutida no bundle durante o build) com a publicada (/versao.json, lida sem
 * cache). Divergiu, aparece uma faixa discreta com o botão de atualizar, que
 * só recarrega a página.
 *
 * A conferência acontece ao abrir, sempre que o app volta pro primeiro plano
 * (o momento típico do fiscal retomando o celular) e a cada 15 minutos.
 *
 * Nunca interrompe o trabalho: é aviso, não recarregamento automático —
 * recarregar sozinho no meio de uma vistoria perderia o que não foi salvo.
 *
 * Para não virar aviso insistente:
 *  - só avisa versão MAIS NOVA que a rodando. Durante uma publicação o
 *    servidor alterna por alguns minutos entre a versão velha e a nova; antes,
 *    qualquer diferença (inclusive para trás) acendia o aviso;
 *  - quem clicou em Atualizar e voltou ainda na versão antiga (a página
 *    ficou um tempo no cache do servidor) não é cobrado de novo pela mesma
 *    versão nesta sessão;
 *  - o "X" vale para aquela versão: só volta a aparecer quando sair outra.
 */
const CHAVE_DISPENSADA = 'fiscalx:versao-dispensada';
const CHAVE_TENTADA = 'fiscalx:versao-tentada';
/** Carimbo de data ISO (o que scripts/gravar-versao.mjs grava localmente e no App Hosting). */
const ehData = (v: string) => /^d{4}-d{2}-d{2}T/.test(v);
const ler = (area: Storage, k: string) => { try { return area.getItem(k) } catch { return null } };
const gravar = (area: Storage, k: string, v: string) => { try { area.setItem(k, v) } catch { /* modo privado */ } };
export function AvisoAtualizacao() {
  const [publicada, setPublicada] = useState<string | null>(null);

  const conferir = useCallback(async () => {
    const rodando = process.env.NEXT_PUBLIC_BUILD_ID;
    // 'dev' = build local sem carimbo; não faz sentido avisar nesse caso.
    if (!rodando || rodando === 'dev') return;
    try {
      const res = await fetch('/versao.json', { cache: 'no-store' });
      if (!res.ok) return;
      const { build } = await res.json();
      if (!build || build === rodando) { setPublicada(null); return; }
      // Com carimbo de data dos dois lados, só conta se for mais nova.
      if (ehData(build) && ehData(rodando) && build < rodando) return;
      if (ler(localStorage, CHAVE_DISPENSADA) === build) return;
      if (ler(sessionStorage, CHAVE_TENTADA) === build) return;
      setPublicada(build);
    } catch {
      // Sem rede: não é erro que valha mostrar — tenta de novo na próxima.
    }
  }, []);

  useEffect(() => {
    conferir();
    const aoVoltar = () => { if (document.visibilityState === 'visible') conferir(); };
    document.addEventListener('visibilitychange', aoVoltar);
    const timer = setInterval(conferir, INTERVALO_MS);
    return () => {
      document.removeEventListener('visibilitychange', aoVoltar);
      clearInterval(timer);
    };
  }, [conferir]);

  if (!publicada) return null;

  const atualizar = () => {
    gravar(sessionStorage, CHAVE_TENTADA, publicada);
    window.location.reload();
  };
  const dispensar = () => {
    gravar(localStorage, CHAVE_DISPENSADA, publicada);
    setPublicada(null);
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[200] no-print w-[calc(100%-2rem)] max-w-sm">
      <div className="flex items-center gap-3 rounded-xl border border-[#1F7A5C]/30 bg-white px-4 py-3 shadow-[0_10px_30px_-10px_rgba(38,36,32,0.45)]">
        <div className="h-9 w-9 rounded-lg bg-[#E4EEEC] text-[#0E4A44] flex items-center justify-center shrink-0">
          <RefreshCw className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-bold text-[#262420] leading-tight">Nova versão disponível</p>
          <p className="text-[12px] text-[#6B6659] leading-snug">Atualize para receber as melhorias.</p>
        </div>
        <button
          type="button"
          onClick={atualizar}
          className="shrink-0 h-9 px-3 rounded-lg bg-[#0E4A44] hover:bg-[#0B3A35] text-white text-sm font-semibold transition-colors"
        >
          Atualizar
        </button>
        <button
          type="button"
          onClick={dispensar}
          aria-label="Agora não"
          className="shrink-0 h-9 w-9 rounded-lg flex items-center justify-center text-[#A39D8C] hover:text-[#262420] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
