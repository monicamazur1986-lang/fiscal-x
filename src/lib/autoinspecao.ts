/**
 * AUTOINSPEÇÃO PELO ESTABELECIMENTO.
 *
 * O fiscal gera, de dentro do roteiro, um link que manda ao estabelecimento
 * (WhatsApp/e-mail). Quem abre o link, sem conta no sistema, responde a parte
 * documental/técnica do roteiro e anexa os comprovantes (POPs, registros de
 * esterilização, PGRSS, laudos...). As respostas NÃO viram resposta do
 * roteiro: aparecem para o fiscal em cada item como "declaração do
 * estabelecimento", que ele confere e confirma — ou marca diferente.
 *
 * Tudo passa pelas rotas /api/autoinspecao (Admin SDK): o estabelecimento
 * nunca fala com o Firestore/Storage direto, então não há regra nova para
 * publicar. O token do link é o id do documento em `autoinspecoes`.
 */

export type RespostaDeclarada = 'SIM' | 'NAO' | 'ND'

export interface AnexoAutoinspecao {
  id: string
  nome: string
  tipo: string
  tamanho: number
  url: string
  path: string
  enviadoEm: string
}

export interface AutoinspecaoDoc {
  inspecaoId: string
  roteiroId: string
  municipioId: string
  municipioNome?: string
  fiscalId: string
  fiscalNome?: string
  estabelecimento: { nome?: string; cnpj?: string }
  secoes: string[]
  status: 'aberto' | 'enviado' | 'revogado'
  criadoEm: string
  expiraEm: string
  atualizadoEm?: string
  enviadoEm?: string
  respostas: Record<string, { valor?: RespostaDeclarada; obs?: string }>
  anexos: Record<string, AnexoAutoinspecao[]>
}

/**
 * Seções que vão ao estabelecimento, por roteiro. Só a parte que se comprova
 * com documento ou registro — estrutura física e ambientes continuam sendo
 * vistos pelo fiscal na vistoria. Roteiro fora deste mapa não oferece link.
 */
export const SECOES_AUTOINSPECAO: Record<string, string[]> = {
  'rdc-1002-2025-odontologia': [
    'rdc1002-s01', // Documentação, licenciamento e RT
    'rdc1002-s13', 'rdc1002-s14', 'rdc1002-s15', 'rdc1002-s16', 'rdc1002-s17', 'rdc1002-s18', 'rdc1002-s19', // Processamento de DM
    'rdc1002-s20', // SDBPF
    'rdc1002-s21', // Segurança do paciente
    'rdc1002-s22', // Resíduos
    'rdc1002-s23', // Tecnologias
    'rdc1002-s24', // Radiação ionizante
  ],
}

export const roteiroTemAutoinspecao = (roteiroId: string) => !!SECOES_AUTOINSPECAO[roteiroId]

export const DIAS_VALIDADE_LINK = 30
export const ANEXO_TAMANHO_MAX = 10 * 1024 * 1024
export const ANEXOS_POR_ITEM_MAX = 8
export const ANEXOS_TOTAL_MAX = 120
export const OBS_TAMANHO_MAX = 2000
export const TIPOS_ANEXO = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']

export const ROTULO_DECLARADO: Record<RespostaDeclarada, string> = {
  SIM: 'Cumpre',
  NAO: 'Não cumpre',
  ND: 'Não se aplica',
}

/** Separa "requisito. Base legal: X" em duas partes (mesma regra do roteiro). */
export function partirBaseLegal(texto: string): { requisito: string; baseLegal?: string } {
  const m = (texto || '').match(/^([\s\S]*?)\s*base\s+legal\s*:\s*(.+)$/i)
  if (!m) return { requisito: texto }
  return { requisito: m[1].trim().replace(/[.;]\s*$/, '.'), baseLegal: m[2].trim() }
}
