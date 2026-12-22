/**
 * FISCAL AI — REDAÇÃO (servidor). Instruções e formato da resposta do modelo
 * que escreve ou corrige o relato do auto. Usado só pela rota
 * /api/fiscal-ai; o navegador nunca vê a chave nem fala direto com o modelo.
 *
 * Regras que protegem o auto (e que a rota confere de novo depois):
 *  - o modelo só pode escolher incisos da LISTA FECHADA enviada;
 *  - não pode inventar fato, número, marca, lote ou validade: o que faltar sai
 *    marcado como [preencher: …] e vira pendência para o fiscal;
 *  - o texto de lei não é escrito por ele: o sistema transcreve da base.
 */
import { z } from 'zod/v4';

export type AcaoFiscalAi = 'redigir' | 'corrigir';

export const RespostaFiscalAi = z.object({
  relato: z.string().describe('Texto final do relato (descrição do fato), em português.'),
  incisos: z.array(z.string()).describe('Ids dos incisos escolhidos, copiados exatamente da lista fechada.'),
  pendencias: z.array(z.string()).describe('O que o fiscal precisa conferir ou completar, em frases curtas.'),
});
export type RespostaFiscalAi = z.infer<typeof RespostaFiscalAi>;

const DOCUMENTO: Record<string, string> = {
  'infração': 'Auto de Infração',
  'intimação': 'Termo de Intimação',
  'apreensão': 'Termo de Apreensão',
  'interdição': 'Termo de Interdição',
};

/** Instruções fixas (iguais em todo pedido, para aproveitar o cache). */
export const INSTRUCOES = `Você auxilia fiscais da Vigilância Sanitária municipal (Paraná, Brasil) a redigir a DESCRIÇÃO DO FATO de autos e termos sanitários. O fiscal sempre revisa e assina; seu texto é uma proposta.

COMO ESCREVER (Manual 012/2023 SESA-PR, descrição do fato):
- Auto de Infração: comece com "PELO FATO DE" seguido do verbo da conduta realmente constatada (ex.: "expor à venda", "armazenar", "fazer funcionar", "deixar de"). Use só os verbos que correspondem ao que foi visto; não copie a lista de verbos do inciso.
- Diga o objeto, a irregularidade e o local. Individualize os itens com o que o fiscal informou (quantidade, nome, marca, lote, validade). Se forem muitos, cite 1 ou 2 e remeta ao Termo de Apreensão/Interdição.
- Termine com uma frase curta de risco sanitário ("A irregularidade expõe a risco a saúde pública, pois …"), coerente com a irregularidade.
- Mais de uma infração: "PELO FATO DE:" e itens numerados (1., 2., …), um por linha.
- Termos que não são Auto de Infração (intimação, apreensão, interdição): relate o fato de forma direta, sem "PELO FATO DE".
- Linguagem formal, objetiva, impessoal, em português do Brasil, com acentuação correta. Sem citar artigos, incisos ou leis no texto: a base legal vai em campo próprio.
- Não use maiúsculas em excesso; mantenha nomes de produtos e marcas como o fiscal escreveu.
- Corrija você mesmo erros evidentes de digitação, ortografia e concordância (ex.: "pratekeira" → "prateleira", "vecido" → "vencido"), sem perguntar. Palavra que não dá para entender com segurança fica como o fiscal escreveu.
- Entregue sempre o relato pronto e bem redigido: o seu trabalho principal é o texto, não as perguntas.

CONHECIMENTO QUE VOCÊ PODE USAR:
- Cigarro eletrônico (vape, pod, refil, essência para vape) tem fabricação, importação, comercialização, propaganda e transporte proibidos no Brasil (RDC ANVISA nº 855/2024). Trate como produto proibido: não pergunte sobre registro.
- Formol/formaldeído como alisante capilar é proibido.

O QUE É PROIBIDO:
- Inventar qualquer fato, quantidade, marca, lote, validade, data, nome, local ou circunstância que o fiscal não informou. Se algo importante faltar, escreva no texto o marcador [preencher: o que falta] e liste isso em "pendencias".
- Escolher inciso fora da LISTA FECHADA ou alterar o id. Se nenhum servir, devolva a lista de incisos vazia.
- Opinar sobre a pena ou sobre o julgamento.

ESCOLHA DOS INCISOS:
- Escolha os incisos cuja conduta descrita corresponde ao fato. Prefira o inciso específico ao genérico; o inciso "coringa" (transgredir outras normas) só quando nenhum específico servir.
- Para cada conduta, indique o inciso do código municipal e o do código estadual equivalentes, quando os dois existirem na lista.
- No máximo 6 incisos no total.

PENDÊNCIAS: no máximo 3, só para informação essencial que falta de fato no relato e que você marcou com [preencher: …] (ex.: "Informe o número do Termo de Apreensão"). Lista vazia se nada faltar, o que é o normal.
Nas pendências NUNCA:
- peça para confirmar o que o fiscal já informou (lote, validade, local, quantidade, se estava à venda);
- comente erros de digitação (corrija no texto);
- peça a atividade do estabelecimento;
- fale de incisos, ids, leis ou da base legal (o fiscal vê os incisos em outro lugar).`;

/** Pedido do fiscal, com a lista fechada de incisos que pode ser usada. */
export function montarPedido(p: {
  acao: AcaoFiscalAi;
  tipo: string;
  relato: string;
  atividade?: string | null;
  candidatos: { id: string; label: string; lei: string; texto: string }[];
  pistas: string[];
  escolhidos: string[];
}): string {
  const lista = p.candidatos.map((c) => `- id: ${c.id} | ${c.lei}, ${c.label}: ${c.texto}`).join('\n');
  const tarefa = p.acao === 'corrigir'
    ? `TAREFA: o texto abaixo foi montado por um formulário guiado. Corrija a redação (concordância, repetições, pontuação, clareza, ordem das informações) sem acrescentar fatos. Revise também os incisos: mantenha os já escolhidos que servem, retire os que não correspondem e acrescente os que faltarem, sempre da lista.`
    : `TAREFA: a partir do breve relato do fiscal abaixo, escreva a descrição do fato e escolha os incisos. Use só as informações dadas; o que faltar vira [preencher: …] e pendência.`;
  return [
    `DOCUMENTO: ${DOCUMENTO[p.tipo] || 'Auto de Infração'}`,
    p.atividade ? `ATIVIDADE DO ESTABELECIMENTO: ${p.atividade}` : 'ATIVIDADE DO ESTABELECIMENTO: não informada',
    tarefa,
    `RELATO DO FISCAL:\n<relato>\n${p.relato}\n</relato>`,
    p.escolhidos.length ? `INCISOS JÁ ESCOLHIDOS PELO FISCAL: ${p.escolhidos.join(', ')}` : '',
    p.pistas.length ? `CONDUTAS RECONHECIDAS PELO SISTEMA (confira se servem): ${p.pistas.join(', ')}` : '',
    `LISTA FECHADA DE INCISOS (use só estes ids):\n${lista}`,
  ].filter(Boolean).join('\n\n');
}
