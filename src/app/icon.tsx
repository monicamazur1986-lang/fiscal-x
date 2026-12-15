import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const size = { width: 512, height: 512 }
export const contentType = 'image/png'

// Ícone do app (aba do navegador, PWA, atalho instalado) — a marca do
// sistema, gerada de public/marca.png em app-icon-512.png por
// scripts/gerar-icones-marca.mjs.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        <img
          src="/app-icon-512.png"
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  )
}
