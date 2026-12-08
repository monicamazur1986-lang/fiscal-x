/**
 * Fundos da tela inicial — escolhidos pelo fiscal em "Personalizar início"
 * (ver src/components/personalizar-inicio-dialog.tsx) e salvos no perfil
 * (`dashboardFundo`), com cópia no aparelho.
 */

export type TipoFundo = "cor" | "textura" | "animado" | "paisagem" | "foto";

export type FundoDashboard = {
  tipo: TipoFundo;
  /** id do catálogo abaixo; para "foto", sempre "foto". */
  id: string;
  /** Só para "foto": endereço da imagem enviada pelo fiscal. */
  url?: string;
};

export type OpcaoFundo = {
  id: string;
  nome: string;
  tipo: Exclude<TipoFundo, "foto">;
  /** CSS do fundo (cores e texturas) ou da miniatura (animados). */
  css: string;
  /** Fundo escuro: textos soltos sobre ele ficam claros. */
  escuro?: boolean;
  /** Paisagens: id da foto no Lorem Picsum (Unsplash, uso livre). */
  picsum?: number;
};

export const FUNDO_PADRAO: FundoDashboard = { tipo: "cor", id: "papel" };

export const FUNDOS: OpcaoFundo[] = [
  // Cores sólidas — derivadas da paleta oficial.
  { id: "papel", nome: "Papel", tipo: "cor", css: "#F5F2EA" },
  { id: "areia", nome: "Areia", tipo: "cor", css: "#E9E1CF" },
  { id: "salvia", nome: "Sálvia", tipo: "cor", css: "#DCE5DD" },
  { id: "nevoa", nome: "Névoa", tipo: "cor", css: "#E1E7EB" },
  { id: "petroleo", nome: "Petróleo", tipo: "cor", css: "#0E4A44", escuro: true },
  { id: "ardosia", nome: "Ardósia", tipo: "cor", css: "#2E3B44", escuro: true },
  { id: "vinho", nome: "Vinho", tipo: "cor", css: "#4A2630", escuro: true },
  { id: "grafite", nome: "Grafite", tipo: "cor", css: "#2A2724", escuro: true },

  // Texturas leves, só CSS (nenhuma imagem para baixar).
  {
    id: "linho", nome: "Linho", tipo: "textura",
    css: "repeating-linear-gradient(0deg, rgba(38,36,32,0.035) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(38,36,32,0.03) 0 1px, transparent 1px 4px), #F3EFE5",
  },
  {
    id: "pontilhado", nome: "Pontilhado", tipo: "textura",
    css: "radial-gradient(rgba(14,74,68,0.16) 1px, transparent 1.2px) 0 0 / 18px 18px, #F5F2EA",
  },
  {
    id: "quadriculado", nome: "Quadriculado", tipo: "textura",
    css: "linear-gradient(rgba(14,74,68,0.06) 1px, transparent 1px) 0 0 / 28px 28px, linear-gradient(90deg, rgba(14,74,68,0.06) 1px, transparent 1px) 0 0 / 28px 28px, #F7F5EF",
  },
  {
    id: "noturno", nome: "Noturno", tipo: "textura", escuro: true,
    css: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1.2px) 0 0 / 22px 22px, linear-gradient(160deg, #1D2A2F, #111A1E)",
  },

  // Animados (ver src/components/fundo-dashboard.tsx). `css` é a miniatura.
  { id: "aquario", nome: "Aquário", tipo: "animado", escuro: true, css: "linear-gradient(180deg, #1B7A93 0%, #0B4A63 55%, #062636 100%)" },
  { id: "ceu", nome: "Céu", tipo: "animado", css: "linear-gradient(180deg, #7FB7DD 0%, #BFDDF0 60%, #EAF4FA 100%)" },
  { id: "aurora", nome: "Aurora", tipo: "animado", escuro: true, css: "radial-gradient(60% 50% at 30% 40%, rgba(46,170,140,0.7), transparent), radial-gradient(50% 40% at 70% 60%, rgba(122,79,156,0.6), transparent), #0C1820" },

  // Paisagens — Lorem Picsum (fotos do Unsplash, licença livre).
  { id: "vale", nome: "Vale", tipo: "paisagem", picsum: 1015, css: "", escuro: true },
  { id: "canion", nome: "Cânion", tipo: "paisagem", picsum: 1016, css: "", escuro: true },
  { id: "montanhas", nome: "Montanhas", tipo: "paisagem", picsum: 1018, css: "", escuro: true },
  { id: "inverno", nome: "Inverno", tipo: "paisagem", picsum: 1036, css: "", escuro: true },
  { id: "cachoeira", nome: "Cachoeira", tipo: "paisagem", picsum: 1039, css: "", escuro: true },
  { id: "floresta", nome: "Floresta", tipo: "paisagem", picsum: 1043, css: "", escuro: true },
  { id: "rio", nome: "Rio", tipo: "paisagem", picsum: 15, css: "", escuro: true },
  { id: "mata", nome: "Mata", tipo: "paisagem", picsum: 28, css: "", escuro: true },
];

export const urlPaisagem = (picsum: number, largura = 1920, altura = 1200) =>
  `https://picsum.photos/id/${picsum}/${largura}/${altura}`;

export function opcaoDoFundo(f: FundoDashboard): OpcaoFundo | undefined {
  return FUNDOS.find((o) => o.id === f.id);
}

/** O fundo é escuro (ou foto) — textos soltos sobre ele precisam ser claros. */
export function fundoEscuro(f: FundoDashboard): boolean {
  if (f.tipo === "foto") return true;
  return !!opcaoDoFundo(f)?.escuro;
}

/** Qualquer coisa diferente do papel padrão pede painéis translúcidos. */
export function fundoPersonalizado(f: FundoDashboard): boolean {
  return !(f.tipo === "cor" && f.id === "papel");
}
