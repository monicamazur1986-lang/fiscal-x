"use client"

import { useMemo } from "react"
import { opcaoDoFundo, urlPaisagem, type FundoDashboard } from "@/lib/fundos-dashboard"

/**
 * Fundo da tela inicial, preso à janela (não rola com o conteúdo). As cenas
 * animadas são só CSS — sem vídeo nem biblioteca — e param sozinhas para
 * quem pediu ao sistema menos movimento (regra prefers-reduced-motion em
 * globals.css).
 */
export function FundoDashboardCamada({ fundo, contido = false }: { fundo: FundoDashboard; contido?: boolean }) {
  const opcao = opcaoDoFundo(fundo)

  let conteudo: React.ReactNode = null
  let estilo: React.CSSProperties = {}

  if (fundo.tipo === "foto" && fundo.url) {
    estilo = { backgroundImage: `url("${fundo.url}")`, backgroundSize: "cover", backgroundPosition: "center" }
    conteudo = <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/10 to-black/35" />
  } else if (opcao?.tipo === "paisagem" && opcao.picsum) {
    estilo = { backgroundImage: `url("${urlPaisagem(opcao.picsum)}")`, backgroundSize: "cover", backgroundPosition: "center" }
    conteudo = <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/10 to-black/35" />
  } else if (opcao?.tipo === "animado") {
    estilo = { background: opcao.css }
    conteudo = opcao.id === "aquario" ? <Aquario /> : opcao.id === "ceu" ? <Ceu /> : <Aurora />
  } else if (opcao) {
    estilo = { background: opcao.css }
  } else {
    estilo = { background: "#F5F2EA" }
  }

  return (
    // contido: dentro de um elemento (capa da Agenda) em vez de preso à janela.
    <div aria-hidden className={`pointer-events-none ${contido ? "absolute" : "fixed z-0"} inset-0 overflow-hidden`} style={estilo}>
      {conteudo}
    </div>
  )
}

// Valores "aleatórios" fixos por posição: a cena é a mesma a cada abertura.
const pseudo = (i: number, s: number) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453
  return x - Math.floor(x)
}

function Peixe({ cor, olho = "rgba(0,0,0,0.35)" }: { cor: string; olho?: string }) {
  return (
    <svg viewBox="0 0 64 32" className="h-full w-full">
      <path d="M4 16 C 14 3, 40 3, 50 16 C 40 29, 14 29, 4 16 Z" fill={cor} />
      <path d="M48 16 L 62 5 L 57 16 L 62 27 Z" fill={cor} />
      <path d="M24 8 Q 30 2 36 9" fill="none" stroke={cor} strokeWidth="3" strokeLinecap="round" />
      <circle cx="13" cy="14" r="2" fill={olho} />
    </svg>
  )
}

function Aquario() {
  const bolhas = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    left: `${4 + pseudo(i, 1) * 92}%`,
    tam: 4 + pseudo(i, 2) * 10,
    dur: 9 + pseudo(i, 3) * 10,
    atraso: -pseudo(i, 4) * 18,
  })), [])
  const peixes = [
    { top: "22%", tam: 70, dur: 38, atraso: -6, cor: "#F2A65A", direita: false },
    { top: "38%", tam: 44, dur: 30, atraso: -20, cor: "rgba(255,255,255,0.55)", direita: true },
    { top: "55%", tam: 90, dur: 52, atraso: -32, cor: "#E9C46A", direita: false },
    { top: "66%", tam: 36, dur: 26, atraso: -9, cor: "rgba(173,232,244,0.7)", direita: true },
    { top: "30%", tam: 30, dur: 24, atraso: -15, cor: "rgba(255,255,255,0.45)", direita: false },
  ]
  const algas = [6, 14, 21, 78, 86, 93]
  return (
    <>
      <div className="aquario-luz absolute inset-0" />
      <div className="aquario-raios absolute inset-x-0 top-0 h-[70%]" />
      {peixes.map((p, i) => (
        <div
          key={i}
          className={p.direita ? "aquario-nada-dir absolute" : "aquario-nada-esq absolute"}
          style={{ top: p.top, width: p.tam, height: p.tam / 2, animationDuration: `${p.dur}s`, animationDelay: `${p.atraso}s` }}
        >
          <div className="aquario-boia h-full w-full" style={{ animationDelay: `${p.atraso / 3}s` }}>
            <div className="h-full w-full" style={{ transform: p.direita ? "scaleX(-1)" : undefined }}>
              <Peixe cor={p.cor} />
            </div>
          </div>
        </div>
      ))}
      {bolhas.map((b, i) => (
        <span
          key={i}
          className="aquario-bolha absolute bottom-[-20px] rounded-full border border-white/50 bg-white/10"
          style={{ left: b.left, width: b.tam, height: b.tam, animationDuration: `${b.dur}s`, animationDelay: `${b.atraso}s` }}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#C9B48A]/70 via-[#8C7B5A]/30 to-transparent" />
      {algas.map((x, i) => (
        <svg
          key={i}
          viewBox="0 0 20 120"
          className="aquario-alga absolute bottom-0"
          style={{ left: `${x}%`, height: 90 + pseudo(i, 5) * 80, animationDelay: `${-pseudo(i, 6) * 6}s` }}
        >
          <path d="M10 120 C 2 95, 18 75, 10 55 C 2 35, 16 18, 10 0" fill="none" stroke="#2F7D5B" strokeWidth="5" strokeLinecap="round" opacity="0.75" />
        </svg>
      ))}
    </>
  )
}

function Ceu() {
  const nuvens = [
    { top: "8%", w: 340, dur: 140, atraso: -20, op: 0.9 },
    { top: "22%", w: 220, dur: 110, atraso: -70, op: 0.75 },
    { top: "40%", w: 420, dur: 180, atraso: -110, op: 0.6 },
    { top: "58%", w: 260, dur: 130, atraso: -40, op: 0.55 },
    { top: "14%", w: 180, dur: 95, atraso: -55, op: 0.7 },
  ]
  return (
    <>
      <div className="absolute -top-24 right-[12%] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,244,214,0.95),rgba(255,244,214,0)_70%)]" />
      {nuvens.map((n, i) => (
        <div
          key={i}
          className="ceu-nuvem absolute"
          style={{ top: n.top, width: n.w, height: n.w * 0.38, opacity: n.op, animationDuration: `${n.dur}s`, animationDelay: `${n.atraso}s` }}
        />
      ))}
    </>
  )
}

function Aurora() {
  return (
    <>
      <div className="aurora-faixa absolute left-[-10%] top-[5%] h-[55%] w-[70%] rounded-full bg-[#2EAA8C]/45" />
      <div className="aurora-faixa absolute right-[-15%] top-[25%] h-[50%] w-[65%] rounded-full bg-[#7A4F9C]/40" style={{ animationDelay: "-9s", animationDuration: "26s" }} />
      <div className="aurora-faixa absolute left-[20%] bottom-[-10%] h-[45%] w-[60%] rounded-full bg-[#1F7A93]/40" style={{ animationDelay: "-4s", animationDuration: "32s" }} />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1.3px)] bg-[length:46px_46px] opacity-40" />
    </>
  )
}
