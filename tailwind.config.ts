import type { Config } from 'tailwindcss';

const config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      colors: {
        // Hex direto (os mesmos de :root em globals.css), e não var(--x):
        // com var() o Tailwind não consegue aplicar transparência e descarta
        // em silêncio classes como bg-papel-claro/90 ou ring-petroleo/40 —
        // foi isso que deixou o cabeçalho transparente sobre o papel de parede.
        // Ao mudar uma cor, mude nos dois lugares.
        petroleo: { DEFAULT: "#0E4A44", escuro: "#0B3A35", claro: "#E8F0EE" },
        dourado: { DEFAULT: "#9C7A3C", claro: "#F6EFE1" },
        tinta: "#262420",
        grafite: "#6B6659",
        pedra: "#A39D8C",
        linha: { DEFAULT: "#E4DFD1", suave: "#F1EEE4" },
        papel: { DEFAULT: "#F5F2EA", claro: "#FAF8F3" },
        colega: "#7A4F9C",
        "cartao-borda": "#D3DDD8",
        faixa: "#EEF3F1",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        // Sombras em tom de tinta (nunca preto puro nem colorido): uma linha
        // de contato e um esfumado curto — o suficiente para separar do papel.
        folha: "0 1px 2px rgba(38,36,32,0.05), 0 4px 12px -6px rgba(38,36,32,0.10)",
        flutuante: "0 2px 4px rgba(38,36,32,0.06), 0 12px 28px -10px rgba(38,36,32,0.22)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
