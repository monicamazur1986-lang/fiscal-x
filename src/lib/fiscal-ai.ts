/**
 * FISCAL AI (sugestão de enquadramento). Não escreve nada: só ORDENA uma lista
 * fechada de incisos que já existem na base. O texto que vai para o auto vem
 * sempre da base, e nada entra sem o fiscal escolher.
 *
 * A ordem junta três sinais:
 *   1. a conduta reconhecida por regra (redacao-autos.ts, CONDUTAS), que vem
 *      sempre primeiro;
 *   2. a semelhança de SENTIDO, calculada por um modelo pequeno que roda no
 *      próprio aparelho (fiscal-ai-modelo.ts), sem enviar o relato para fora;
 *   3. a semelhança de PALAVRAS, para "formol" achar formol mesmo quando o
 *      modelo se confunde.
 * Os candidatos já chegam recortados pela atividade do estabelecimento
 * (atividades-infracoes.ts) — é o recorte que mais evita sugestão absurda.
 */
import { normalizeText } from '@/lib/text-normalize';

/** Modelo de sentido usado no aparelho (multilíngue, 384 dimensões). */
export const MODELO_FISCAL_AI = 'Xenova/multilingual-e5-small';

/** Assinatura curta de um texto: muda quando o texto do inciso muda, e então
 *  o vetor pronto deixa de valer e é recalculado no aparelho. */
export function assinaturaTexto(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** O modelo e5 pede um prefixo diferente para a pergunta e para o documento. */
export const textoParaVetor = (texto: string) => `passage: ${texto}`;
export const consultaParaVetor = (relato: string) => `query: ${relato}`;

const PALAVRAS_VAZIAS = new Set([
  'para', 'pelo', 'pela', 'pelos', 'pelas', 'como', 'com', 'sem', 'sobre', 'entre', 'qualquer', 'quaisquer',
  'outro', 'outros', 'outra', 'outras', 'esta', 'este', 'estes', 'estas', 'esse', 'essa', 'isso', 'cujo', 'cuja',
  'fato', 'produto', 'produtos', 'estabelecimento', 'local', 'saude', 'publica', 'sanitaria', 'sanitario',
  'verificou', 'constatou', 'acima', 'descrito', 'irregularidade', 'risco', 'expoe', 'unidades', 'unidade',
]);

/** Raízes de 5 letras das palavras que importam ("vencidos" e "vencido" casam). */
export function raizes(texto: string): Set<string> {
  return new Set(
    normalizeText(texto)
      .split(/[^a-z0-9]+/)
      .filter((p) => p.length >= 4 && !PALAVRAS_VAZIAS.has(p))
      .map((p) => p.slice(0, 5)),
  );
}

const cosseno = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};

/**
 * Ordena os candidatos pelo relato. Devolve os ids, do mais para o menos
 * provável. Sem vetores (modelo desligado), fica só com as palavras.
 */
export function ordenarPorRelato(
  relato: string,
  candidatos: { id: string; texto: string }[],
  vetores?: { consulta: ArrayLike<number>; incisos: Map<string, ArrayLike<number>> } | null,
): string[] {
  const doRelato = raizes(relato);
  const porPalavras = candidatos
    .map((c) => {
      const r = raizes(c.texto);
      let n = 0;
      doRelato.forEach((p) => { if (r.has(p)) n++; });
      return { id: c.id, nota: n / Math.sqrt(r.size + 4) };
    })
    .filter((x) => x.nota > 0)
    .sort((a, b) => b.nota - a.nota)
    .map((x) => x.id);

  const porSentido = !vetores ? [] : candidatos
    .filter((c) => vetores.incisos.has(c.id))
    .map((c) => ({ id: c.id, nota: cosseno(vetores.consulta, vetores.incisos.get(c.id)!) }))
    .sort((a, b) => b.nota - a.nota)
    .map((x) => x.id);

  // Fusão por posição (reciprocal rank fusion): quem aparece bem nas duas
  // listas sobe; o sentido pesa um pouco mais que as palavras.
  const nota = new Map<string, number>();
  porSentido.forEach((id, i) => nota.set(id, (nota.get(id) || 0) + 1.2 / (20 + i)));
  porPalavras.forEach((id, i) => nota.set(id, (nota.get(id) || 0) + 1 / (20 + i)));
  return Array.from(nota.entries()).sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

/** Lista final: primeiro os da regra de conduta, depois os ordenados, sem repetir. */
export function combinarSugestoes(diretos: string[], ordenados: string[], limite = 6): { id: string; motivo: 'conduta' | 'fiscal-ai' }[] {
  const vistos = new Set<string>();
  const saida: { id: string; motivo: 'conduta' | 'fiscal-ai' }[] = [];
  for (const id of diretos) if (!vistos.has(id)) { vistos.add(id); saida.push({ id, motivo: 'conduta' }); }
  for (const id of ordenados) {
    if (saida.length >= Math.max(limite, diretos.length)) break;
    if (!vistos.has(id)) { vistos.add(id); saida.push({ id, motivo: 'fiscal-ai' }); }
  }
  return saida;
}
