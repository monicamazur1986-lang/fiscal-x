"use client"

import { IntimacaoForm } from "@/components/intimacao-form";
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Intimacao } from "@/lib/types";
import { ScrollText, Gavel, Lock, Unlock, PackageX, Trash2, Ban, Scale, ChevronRight, Loader2 } from "lucide-react";
import { CartaoIcone, FaixaCartoes } from "@/components/ui/cartao-icone";
import { dispositivosPorIds } from "@/lib/transcricao-dispositivos"

// Mesmas opções de "termoOptions" (documento-oficial-body.tsx), agora como um
// rol simples: o Auto de Infração primeiro (é o ponto de partida mais comum) e
// os Termos depois, em ordem alfabética.
//
// Antes vinham agrupados por fase do processo, com título de grupo e a
// explicação de cada tipo sempre visível — oito itens, quatro cabeçalhos e oito
// parágrafos numa tela só, informação demais pra uma escolha que é basicamente
// "qual documento eu vou lavrar". Agora em cartões de traço (ícone de linha
// em petróleo, ver components/ui/cartao-icone.tsx), com a explicação curta
// sempre visível embaixo do nome.
const TIPOS_AUTUACAO = [
  {
    value: "AUTO DE INFRAÇÃO",
    label: "Auto de Infração",
    description: "Registra a irregularidade e abre prazo de defesa. Ponto de partida mais comum.",
    icon: Gavel,
    accent: "#0E4A44",
  },
  {
    value: "TERMO DE APREENSÃO",
    label: "Termo de Apreensão",
    description: "Recolhe produtos irregulares. Defesa corre no Auto vinculado.",
    icon: PackageX,
    accent: "#A15437",
  },
  {
    value: "TERMO DE APREENSÃO E INUTILIZAÇÃO",
    label: "Termo de Apreensão e Inutilização",
    description: "Recolhe e já inutiliza produtos impróprios, num só documento.",
    icon: Trash2,
    accent: "#A15437",
  },
  {
    value: "TERMO DE DESINTERDIÇÃO",
    label: "Termo de Desinterdição",
    description: "Encerra a interdição e libera o reinício das atividades.",
    icon: Unlock,
    accent: "#9C7A3C",
  },
  {
    value: "TERMO DE IMPOSIÇÃO DE PENALIDADE",
    label: "Termo de Imposição de Penalidade",
    description: "Aplica a penalidade ao final do processo. Abre prazo de recurso.",
    icon: Scale,
    accent: "#3D5A73",
  },
  {
    value: "TERMO DE INTERDIÇÃO",
    label: "Termo de Interdição",
    description: "Suspende o funcionamento até a regularização.",
    icon: Lock,
    accent: "#9C7A3C",
  },
  {
    value: "TERMO DE INTIMAÇÃO",
    label: "Termo de Intimação",
    description: "Notifica formalmente uma exigência, sem caracterizar infração ainda.",
    icon: ScrollText,
    accent: "#0E4A44",
  },
  {
    value: "TERMO DE INUTILIZAÇÃO",
    label: "Termo de Inutilização",
    description: "Formaliza a inutilização de produtos impróprios.",
    icon: Ban,
    accent: "#A15437",
  },
] as const;


function EscolherTipoAutuacao() {
  const router = useRouter();

  return (
    <div className="flex-1 bg-[#F5F2EA] p-4 sm:p-8">
      <div className="max-w-xl mx-auto w-full space-y-6 py-8">
        <div className="space-y-1.5 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pedra">Nova Autuação</p>
          <h1 className="font-serif text-2xl sm:text-3xl text-[#262420]">Qual documento você vai lavrar?</h1>
        </div>

        <FaixaCartoes className="space-y-2">
          {TIPOS_AUTUACAO.map((tipo) => (
            <CartaoIcone
              key={tipo.value}
              icone={tipo.icon}
              titulo={tipo.label}
              descricao={tipo.description}
              onClick={() => router.push(`/intimacoes/nova?tipo=${encodeURIComponent(tipo.value)}`)}
              seta
            />
          ))}
        </FaixaCartoes>
      </div>
    </div>
  );
}

function PreFilledForm() {
  const searchParams = useSearchParams();

  // Dados vindos da Extração Visual (Scanner)
  const extractedData = searchParams.get('data');

  // Dados vindos da Redação de autos
  const draftText = searchParams.get('draftText');
  const legalBase = searchParams.get('legalBase');
  const dispositivos = searchParams.get('dispositivos');
  const reportType = searchParams.get('type');

  // Tipo escolhido na tela de seleção (nenhum conteúdo pré-preenchido, só o
  // tipo do documento) — última prioridade, cai pra tela de escolha se nem
  // isso vier na URL.
  const tipoEscolhido = searchParams.get('tipo');

  let defaultValues: Partial<Intimacao> | undefined = undefined;

  // Prioridade 1: Dados da Redação de autos
  if (draftText || legalBase || dispositivos) {
    defaultValues = {
      teor: draftText || '',
      legislacaoBase: legalBase || '',
      dispositivosTranscritos: dispositivosPorIds((dispositivos || '').split(',').filter(Boolean)),
      tipoTermo: reportType || 'TERMO DE INTIMAÇÃO',
      status: 'rascunho'
    };
  }
  // Prioridade 2: Dados extraídos via Scanner/OCR
  else if (extractedData) {
    try {
      const parsedData = JSON.parse(extractedData);
      defaultValues = {
        autor: parsedData.autor || '',
        teor: parsedData.teor || parsedData.descricao || '',
        cnpj: parsedData.cnpj || '',
        endereco: parsedData.endereco || parsedData.logradouro || '',
        bairro: parsedData.bairro || '',
        cnae: parsedData.cnae || '',
        telefone: parsedData.telefone || '',
        reu: parsedData.responsavel_legal || '',
        status: 'rascunho'
      };
    } catch (e) {
      console.error("Failed to parse extracted data from URL", e);
    }
  }
  // Prioridade 3: só o tipo, escolhido na tela de seleção
  else if (tipoEscolhido) {
    defaultValues = {
      tipoTermo: tipoEscolhido,
      status: 'rascunho'
    };
  }
  // Nenhuma das três: ainda não se sabe que documento o fiscal quer lavrar.
  else {
    return <EscolherTipoAutuacao />;
  }

  return <IntimacaoForm defaultValues={defaultValues} />;
}


export default function NovaIntimacaoPage() {
  return (
    <Suspense fallback={<div className="flex flex-1 min-h-[60vh] items-center justify-center bg-[#F5F2EA]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <PreFilledForm />
    </Suspense>
  )
}
