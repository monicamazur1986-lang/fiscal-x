"use client"

/**
 * TRILHA DE NAVEGAÇÃO DO "VOLTAR".
 *
 * O voltar do cabeçalho seguia o histórico do navegador, e várias telas
 * "voltavam" com router.push (o roteiro ao sair, os links "Voltar" de
 * algumas páginas). Cada push desses empilhava a tela anterior de novo —
 * A → B → A — e o voltar seguinte devolvia a pessoa para B, num vaivém sem
 * fim, pior justamente no roteiro, que é o mais usado.
 *
 * Aqui o app guarda a própria trilha (na sessão da aba) e corta os ciclos:
 * ao chegar numa tela que já está na trilha, tudo o que veio depois dela é
 * descartado. Assim o voltar sempre desce uma tela por vez, sem repetir
 * nenhuma, até o Início. Sem trilha (link aberto direto, recarga), cai no
 * "pai" natural da rota (/roteiros/abc → /roteiros → Início).
 */

type Passo = {
  /** Identidade da tela: rota + parâmetros que mudam de nível. */
  chave: string;
  /** Endereço completo para onde voltar (com todos os parâmetros). */
  url: string;
  /** A entrada anterior do histórico do navegador é a anterior da trilha —
   *  aí o voltar usa o próprio histórico (e o botão voltar do celular fica
   *  coerente com o do app). */
  alinhado: boolean;
};

const CHAVE_SESSAO = "fiscalx:trilha";
const INICIO = "/dashboard";

/** Parâmetros que representam um nível de tela (não um simples estado):
 *  pasta da Biblioteca e tipo escolhido na Nova Autuação. */
const PARAMS_DE_NIVEL = ["pasta", "tipo"];

/** Telas fora da área logada: não entram na trilha. */
const FORA_DA_TRILHA = ["/login", "/solicitar-acesso"];

/** Rotas que existem, para achar o "pai" de uma rota sem trilha. */
const ROTAS = [
  "/admin/configuracoes", "/admin/configuracoes/sistema", "/admin/suporte", "/admin/usuarios",
  "/agenda", "/agenda/calendario", "/agenda/prazos", "/agenda/programacao", "/ajuda", "/biblioteca", "/consulta-anvisa", "/dashboard", "/docfacil",
  "/intimacoes", "/intimacoes/compartilhadas", "/intimacoes/em-andamento",
  "/intimacoes/finalizadas", "/intimacoes/nova", "/legislacao", "/pas", "/pas/arquivados", "/pas/em-andamento",
  "/pas/encaminhados", "/pas/julgamento", "/pas/novo", "/rascunho", "/recados",
  "/risco-sanitario", "/roteiros", "/roteiros/compartilhados", "/roteiros/em-andamento",
  "/roteiros/nova-inspecao", "/roteiros/relatorios", "/suporte",
];

function chaveDe(pathname: string, search: string): string {
  const params = new URLSearchParams(search);
  const nivel = PARAMS_DE_NIVEL.filter((p) => params.get(p)).map((p) => `${p}=${params.get(p)}`);
  return nivel.length ? `${pathname}?${nivel.join("&")}` : pathname;
}

function ler(): Passo[] {
  try {
    const bruto = sessionStorage.getItem(CHAVE_SESSAO);
    const t = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(t) ? t : [];
  } catch {
    return [];
  }
}

function gravar(t: Passo[]) {
  try {
    // Teto de segurança: a trilha não tem ciclos, mas uma sessão muito longa
    // por telas diferentes não precisa guardar tudo.
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(t.slice(-40)));
  } catch {
    /* sessão indisponível (modo privado antigo): vale o pai da rota */
  }
}

// Chegada pela seta do navegador/celular (popstate): o histórico do
// navegador continua alinhado com a trilha.
let chegouPeloHistorico = false;
// A próxima troca de rota substitui a entrada atual do navegador (não empilha).
let proximaSubstitui = false;
let ouvindoHistorico = false;
export function ouvirHistoricoDoNavegador() {
  if (ouvindoHistorico || typeof window === "undefined") return;
  ouvindoHistorico = true;
  window.addEventListener("popstate", () => {
    chegouPeloHistorico = true;
  });
}

/** Registra a tela atual na trilha. Chamado a cada troca de rota. */
export function registrarPasso(pathname: string, search: string) {
  if (FORA_DA_TRILHA.includes(pathname)) return;
  const chave = chaveDe(pathname, search);
  const url = pathname + (search && search !== "?" ? (search.startsWith("?") ? search : `?${search}`) : "");
  const peloHistorico = chegouPeloHistorico;
  const substituiu = proximaSubstitui;
  chegouPeloHistorico = false;
  proximaSubstitui = false;

  if (pathname === INICIO) {
    gravar([{ chave, url, alinhado: true }]);
    return;
  }

  const t = ler();
  const idx = t.findIndex((p) => p.chave === chave);
  if (idx >= 0) {
    // Tela já percorrida: corta o ciclo. Se a chegada não foi pela seta do
    // navegador (foi um push para trás), o histórico deixou de bater.
    const cortada = t.slice(0, idx + 1);
    cortada[idx] = { ...cortada[idx], url, alinhado: peloHistorico ? cortada[idx].alinhado : false };
    gravar(cortada);
    return;
  }
  gravar([...t, { chave, url, alinhado: t.length > 0 && !substituiu }]);
}

/** Pai natural da rota, para quando não há trilha. */
export function paiDaRota(pathname: string, search = ""): string {
  const params = new URLSearchParams(search);
  const comNivel = PARAMS_DE_NIVEL.filter((p) => params.get(p));
  if (comNivel.length) return pathname;
  const partes = pathname.split("/").filter(Boolean);
  while (partes.length > 1) {
    partes.pop();
    const candidato = "/" + partes.join("/");
    if (ROTAS.includes(candidato)) return candidato;
  }
  return INICIO;
}

/** Para onde o "Voltar" leva a partir da tela atual. */
export function destinoDoVoltar(pathname: string, search: string): string {
  const t = ler();
  const chave = chaveDe(pathname, search);
  const idx = t.findIndex((p) => p.chave === chave);
  if (idx > 0) return t[idx - 1].url;
  return paiDaRota(pathname, search);
}

/**
 * Leva para `href` (normalmente o destino do voltar). Se for exatamente a
 * tela anterior e o histórico do navegador estiver alinhado, usa o próprio
 * histórico; senão SUBSTITUI a entrada atual — nunca empilha a tela anterior
 * de novo (é isso que criava o vaivém).
 */
export function navegarVoltando(router: { back: () => void; replace: (h: string) => void }, href: string) {
  const t = ler();
  const atual = t[t.length - 1];
  const anterior = t[t.length - 2];
  if (anterior && atual?.alinhado && anterior.url === href) {
    router.back();
    return;
  }
  // Destino fora da trilha (o "pai" de uma tela aberta direto por link): a
  // tela atual sai da trilha, senão o voltar seguinte voltaria para ela.
  const [hPath, hBusca = ""] = href.split("?");
  const hChave = chaveDe(hPath, hBusca ? `?${hBusca}` : "");
  if (!t.some((p) => p.chave === hChave) && t.length) gravar(t.slice(0, -1));
  proximaSubstitui = true;
  router.replace(href);
}

// ---------------------------------------------------------------------------
// Subtelas sem URL própria (documento aberto na Biblioteca, relatório dentro
// do roteiro, conversa aberta no Mural): o voltar fecha a subtela primeiro.
// ---------------------------------------------------------------------------
type VoltarLocal = () => boolean;
const voltaresLocais: VoltarLocal[] = [];

/** A tela registra quem fecha a sua subtela; devolve a função de cancelar. */
export function registrarVoltarLocal(fn: VoltarLocal): () => void {
  voltaresLocais.push(fn);
  return () => {
    const i = voltaresLocais.lastIndexOf(fn);
    if (i >= 0) voltaresLocais.splice(i, 1);
  };
}

/** true quando alguma subtela foi fechada (e o voltar para por aí). */
export function tentarVoltarLocal(): boolean {
  for (let i = voltaresLocais.length - 1; i >= 0; i--) {
    if (voltaresLocais[i]()) return true;
  }
  return false;
}

export const ROTA_INICIO = INICIO;
