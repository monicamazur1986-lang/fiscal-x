/**
 * FISCAL AI — o modelo de sentido no próprio aparelho.
 *
 * Roda no navegador (transformers.js + ONNX em WebAssembly). Na primeira vez
 * baixa o modelo (~118 MB) e o guarda no aparelho; depois funciona sem
 * internet. O relato do fiscal nunca sai do aparelho.
 *
 * A biblioteca é carregada só quando o fiscal liga o Fiscal AI, direto da CDN
 * (fora do pacote do sistema), para não pesar em quem não usa.
 *
 * Os vetores dos incisos já vêm prontos em /fiscal-ai/vetores-incisos.json
 * (gerados com este mesmo modelo); só o inciso cujo texto mudou é recalculado
 * aqui, comparando a assinatura do texto.
 */
import { MODELO_FISCAL_AI, assinaturaTexto, consultaParaVetor, textoParaVetor } from '@/lib/fiscal-ai';

const BIBLIOTECA = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
const MARCA_BAIXADO = 'fiscalAi.modeloBaixado';

type Extrator = (textos: string[], o: { pooling: 'mean'; normalize: boolean }) => Promise<{ tolist: () => number[][] }>;
let extrator: Promise<Extrator> | null = null;

/** O modelo já foi baixado neste aparelho? (Então liga sozinho, sem perguntar.) */
export function modeloJaBaixado(): boolean {
  try { return localStorage.getItem(MARCA_BAIXADO) === MODELO_FISCAL_AI; } catch { return false; }
}

/** Carrega o modelo (baixando na primeira vez). progresso vai de 0 a 1. */
export function carregarModelo(progresso?: (p: number) => void): Promise<Extrator> {
  if (extrator) return extrator;
  extrator = (async () => {
    const tf = await import(/* webpackIgnore: true */ BIBLIOTECA);
    tf.env.allowLocalModels = false;
    const arquivos = new Map<string, { carregado: number; total: number }>();
    const ext = await tf.pipeline('feature-extraction', MODELO_FISCAL_AI, {
      dtype: 'q8',
      device: 'wasm',
      progress_callback: (e: { status: string; file?: string; loaded?: number; total?: number }) => {
        if (e.status !== 'progress' || !e.file || !e.total) return;
        arquivos.set(e.file, { carregado: e.loaded || 0, total: e.total });
        let c = 0, t = 0;
        arquivos.forEach((a) => { c += a.carregado; t += a.total; });
        progresso?.(t ? c / t : 0);
      },
    });
    try { localStorage.setItem(MARCA_BAIXADO, MODELO_FISCAL_AI); } catch { /* sem espaço: só não liga sozinho */ }
    return ext as Extrator;
  })();
  // Falhou (sem internet na primeira vez, por exemplo): deixa tentar de novo.
  extrator.catch(() => { extrator = null; });
  return extrator;
}

async function vetorizar(textos: string[]): Promise<number[][]> {
  const ext = await carregarModelo();
  const saida: number[][] = [];
  for (let i = 0; i < textos.length; i += 8) {
    const r = await ext(textos.slice(i, i + 8), { pooling: 'mean', normalize: true });
    saida.push(...r.tolist());
  }
  return saida;
}

/** Vetor da pergunta (o relato). */
export async function vetorDaConsulta(relato: string): Promise<number[]> {
  return (await vetorizar([consultaParaVetor(relato)]))[0];
}

type Pronto = { modelo: string; vetores: Record<string, { a: string; v: number[] }> };
let prontos: Promise<Pronto | null> | null = null;
const calculados = new Map<string, { a: string; v: number[] }>();

/** Vetores dos incisos: os prontos que ainda valem e, para o resto, calculados aqui. */
export async function vetoresDosIncisos(incisos: { id: string; texto: string }[]): Promise<Map<string, number[]>> {
  prontos ??= fetch('/fiscal-ai/vetores-incisos.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((j: Pronto | null) => (j && j.modelo === MODELO_FISCAL_AI ? j : null))
    .catch(() => null);
  const base = (await prontos)?.vetores || {};
  const mapa = new Map<string, number[]>();
  const faltam: { id: string; texto: string; a: string }[] = [];
  for (const i of incisos) {
    const a = assinaturaTexto(i.texto);
    const v = base[i.id]?.a === a ? base[i.id].v : calculados.get(i.id)?.a === a ? calculados.get(i.id)!.v : null;
    if (v) mapa.set(i.id, v);
    else faltam.push({ ...i, a });
  }
  if (faltam.length > 0) {
    const vs = await vetorizar(faltam.map((f) => textoParaVetor(f.texto)));
    faltam.forEach((f, k) => { calculados.set(f.id, { a: f.a, v: vs[k] }); mapa.set(f.id, vs[k]); });
  }
  return mapa;
}
