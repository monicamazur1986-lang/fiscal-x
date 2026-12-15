"use client"

import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import type { CSSProperties, ReactNode } from "react"

import { FolhaEscalada } from "@/components/folha-escalada"
import { PasTimbreOficial } from "@/components/pas/pas-timbre-oficial"

/** Dados que se repetem em toda folha de um mesmo processo. */
export interface IdentificacaoFolha {
  numeroProcesso: string;
  autuado: string;
  cnpj?: string;
  nomeMunicipioExibicao: string;
  logoUrl?: string;
  headerRichText?: string;
  secretaria?: string;
  departamento?: string;
}

export const AVISO_ASSINATURA =
  "Assinatura eletrônica simples, admitida para este ato nos termos dos arts. 4º, I, e 5º da Lei nº 14.063/2020 e do art. 10, § 2º, da Medida Provisória nº 2.200-2/2001.";

const CELULA: CSSProperties = { border: '1px solid #000', padding: '3px 6px', textAlign: 'left' };
const AZUL: CSSProperties = { color: '#002878' };

/** Último quadro de toda peça: local, data e assinatura. O mesmo na tela e no
 *  PDF, para o que se confere ser o que se imprime. */
export function FechoPas({ municipio, data, nome, cargo, assinaturaUrl }: {
  municipio: string;
  /** Ausente no documento que vai ser datado à caneta. */
  data?: Date;
  nome: string; cargo?: string; assinaturaUrl?: string;
}) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt' }}>
      <tbody>
        <tr><td style={{ ...CELULA, padding: '2px 6px', backgroundColor: '#d2d2d2' }}>Autoridade sanitária:</td></tr>
        <tr>
          <td style={CELULA}>
            Local e data:&nbsp; <span style={AZUL}>{municipio} – PR, {data ? format(data, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : '____ de __________________ de ______'}</span>
          </td>
        </tr>
        <tr>
          <td style={{ ...CELULA, textAlign: 'center', padding: '10px 6px 8px' }}>
            <div style={{ height: 64, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
              {assinaturaUrl && (
                // data-assinatura: renderPasIntoPdf fixa largura/altura em
                // pixel antes da captura — o html2canvas não respeita object-fit.
                <img data-assinatura src={assinaturaUrl} alt="Assinatura" style={{ maxHeight: 64, objectFit: 'contain' }} />
              )}
            </div>
            <div style={{ borderTop: '1px solid #000', width: 300, maxWidth: '100%', margin: '0 auto', paddingTop: 3 }}>
              <span style={{ ...AZUL, fontWeight: 600 }}>{nome}</span>
              {cargo && <><br />{cargo}</>}
              <br />Carimbo e assinatura
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

/** A folha de uma peça na tela, já com timbre, identificação e fecho. O corpo
 *  vem de quem chama: texto para ler, ou editor para corrigir. */
export function FolhaPas({ identificacao: id, titulo, data, nome, cargo, assinaturaUrl, assinadoNoPapel, deps, children }: {
  identificacao: IdentificacaoFolha;
  titulo: string;
  data?: Date;
  nome: string;
  cargo?: string;
  assinaturaUrl?: string;
  assinadoNoPapel?: boolean;
  deps?: unknown[];
  children: ReactNode;
}) {
  return (
    <div className="document-paper-wrapper custom-scrollbar">
      <FolhaEscalada deps={[titulo, assinaturaUrl, assinadoNoPapel, ...(deps || [])]}>
        <div className="mb-1 flex flex-row items-center justify-between gap-4 border-b border-stone-200 pb-2">
          <PasTimbreOficial
            logoUrl={id.logoUrl}
            headerRichText={id.headerRichText}
            secretaria={id.secretaria}
            departamento={id.departamento}
            nomeMunicipioExibicao={id.nomeMunicipioExibicao}
            tamanho="pdf"
          />
        </div>
        <div className="pt-3 text-[9pt]">
          <p><strong>Processo Administrativo Sanitário nº:</strong> {id.numeroProcesso}</p>
          <p><strong>Autuado:</strong> {id.autuado}</p>
          {id.cnpj && <p><strong>CNPJ/CPF:</strong> {id.cnpj}</p>}
        </div>
        <p className="pb-3 pt-4 text-[12pt] font-bold uppercase">{titulo}</p>
        {children}
        <div className="pb-2 pt-2">
          <FechoPas municipio={id.nomeMunicipioExibicao} data={data} nome={nome} cargo={cargo} assinaturaUrl={assinadoNoPapel ? undefined : assinaturaUrl} />
          {data && <p className="mt-2 text-center text-[7pt] italic opacity-60">{AVISO_ASSINATURA}</p>}
        </div>
      </FolhaEscalada>
    </div>
  );
}
