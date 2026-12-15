'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Pas, PasPeca, PasPecaTipo, PasVersaoPeca } from '@/lib/types';
import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  getDocs,
  writeBatch,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { useAuth } from './use-auth';
import { normalizeId } from '@/lib/utils';
import { attemptFirestoreWrite } from '@/lib/firestore-offline';
import { textoDocumentoOrigem } from '@/lib/pas-textos-padrao';
import { aplicarTrocas, type TrocaTexto } from '@/lib/pas-trocas';

const LOCAL_STORAGE_KEY = 'fiscal_x_pas_v1';

/** Lista de processos do município — mesmo recorte de use-intimacoes.ts:
 * gestor (admin/root) vê todos do município, fiscal comum só os próprios.
 * Root não tem município próprio (perfil nasce com municipioId: 'geral'),
 * então precisa escolher qual município visualizar — sem isso, a consulta
 * filtrava por "geral" e a lista ficava sempre vazia pro root, mesmo com o
 * PAS liberado nas regras do Firestore. */
export function usePas(options?: { municipioIdOverride?: string }) {
  const { user, profile, configError } = useAuth();
  const [processos, setProcessos] = useState<Pas[]>([]);
  const [loading, setLoading] = useState(true);
  const [needsMunicipioSelection, setNeedsMunicipioSelection] = useState(false);

  useEffect(() => {
    if (!user || !profile?.municipioId) { setLoading(false); return; }

    // Root navega entre municípios clientes; sem seleção, não há o que carregar.
    if (profile.role === 'root' && !options?.municipioIdOverride) {
      setProcessos([]);
      setNeedsMunicipioSelection(true);
      setLoading(false);
      return;
    }
    setNeedsMunicipioSelection(false);

    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try { setProcessos(JSON.parse(saved)); } catch (e) { /* cache corrompido, ignora */ }
    }

    if (!db || configError) { setLoading(false); return; }

    const mid = profile.role === 'root' ? normalizeId(options!.municipioIdOverride!) : normalizeId(profile.municipioId);
    const isGestor = profile.role === 'admin' || profile.role === 'root';
    // Fiscal comum vê os próprios processos, os que foram encaminhados pra
    // ele explicitamente (ver PasEncaminharDialog) E os que um colega
    // compartilhou (ver compartilhadoCom em lib/types.ts). Sem essa terceira
    // consulta, a regra do Firestore já deixava um fiscal comum LER um PAS
    // compartilhado (compartilhadoComigo() em firestore.rules), mas esta
    // lista nunca ia buscá-lo — o processo nunca aparecia nem na lista, nem
    // abrindo o link direto (a tela de detalhe também depende deste mesmo
    // `processos` pra achar o PAS pelo id). Firestore não tem OR entre
    // campos diferentes (createdBy/responsavelAtualUid/compartilhadoCom),
    // por isso são consultas separadas, unidas aqui no cliente — mesmo
    // raciocínio de use-intimacoes.ts/use-inspecoes.ts.
    const base = [collection(db, 'pas'), where('municipioId', '==', mid)] as const;
    const consultas = isGestor
      ? [query(base[0], base[1], orderBy('createdAt', 'desc'))]
      : [
          query(base[0], base[1], where('createdBy', '==', user.uid), orderBy('createdAt', 'desc')),
          query(base[0], base[1], where('responsavelAtualUid', '==', user.uid), orderBy('createdAt', 'desc')),
          query(base[0], base[1], where('compartilhadoCom', 'array-contains', user.uid), orderBy('createdAt', 'desc')),
        ];

    const porConsulta: Pas[][] = consultas.map(() => []);
    // `loading` só pode cair depois que TODAS as consultas responderam ao
    // menos uma vez, não só a primeira que chegar — mesmo bug de
    // use-intimacoes.ts/use-inspecoes.ts: a consulta dos próprios processos
    // costuma responder antes da de compartilhados, e a tela de detalhe
    // (que também depende deste `processos` pra achar o PAS pelo id, ver
    // comentário acima) mostrava "Processo não encontrado" pra um PAS que
    // só existia na consulta de compartilhados, ainda sem resposta.
    const respondidas = new Set<number>();
    const publicar = (indice: number) => {
      respondidas.add(indice);
      const porId = new Map<string, Pas>();
      porConsulta.flat().forEach((item) => porId.set(String(item.id), item));
      const items = Array.from(porId.values()).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      setProcessos(items);
      try { localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items)); } catch (e) { /* cota do localStorage */ }
      if (respondidas.size === consultas.length) setLoading(false);
    };

    const unsubscribes = consultas.map((q, indice) => onSnapshot(q, (snapshot) => {
      porConsulta[indice] = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as Pas);
      publicar(indice);
    }, (err) => {
      console.error('Falha ao sincronizar processos (PAS) com o Firestore:', err);
      porConsulta[indice] = [];
      publicar(indice);
    }));
    return () => unsubscribes.forEach((u) => u());
  }, [user, profile, configError, options?.municipioIdOverride]);

  /** Cria o PAS já na fase de instauração — a peça de despacho inicial é
   * gravada à parte, por quem chamar, via usePasPecas(id).adicionarPeca; os
   * documentos que deram origem ao processo (Auto de Infração e termo
   * vinculado) entram depois, via anexarDocumentosOrigemAoPas abaixo, que
   * precisa do id devolvido aqui pra montar o caminho no Storage. */
  const criarPas = useCallback(async (
    data: Omit<Pas, 'id' | 'municipioId' | 'createdBy' | 'createdByName' | 'createdAt' | 'fase'>
  ) => {
    if (!user || !profile?.municipioId) throw new Error('Não autenticado.');
    if (!db || configError) throw new Error('Sem conexão com o banco de dados.');
    const mid = normalizeId(profile.municipioId);
    const docData: Omit<Pas, 'id'> = {
      ...data,
      municipioId: mid,
      fase: 'instauracao',
      createdBy: user.uid,
      createdByName: profile.displayName || 'Fiscal',
      createdAt: new Date().toISOString(),
    };
    // doc(collection(...)) gera o id na hora, sem precisar de rede — offline,
    // attemptFirestoreWrite evita que o await trave esperando o servidor
    // confirmar (a gravação já fica na fila do próprio Firestore, ver
    // src/lib/firestore-offline.ts), mas o id retornado é o mesmo de sempre.
    const ref = doc(collection(db, 'pas'));
    await attemptFirestoreWrite(setDoc(ref, docData));
    return ref.id;
  }, [user, profile, configError]);

  /** Referencia, como peças dos autos, o Auto de Infração e, se houver, o
   * Termo de Apreensão/Interdição vinculado — os documentos que deram
   * origem ao PAS. NÃO duplica o documento nem gera/guarda um PDF próprio:
   * "Anexado" de verdade (não uma juntada): o PDF oficial completo do
   * documento sobe pro Storage e vira o `anexoUrl` da peça, exatamente como
   * qualquer outro anexo — aparece no "Baixar anexo" e entra nas páginas do
   * PDF consolidado do PAS. `origemIntimacaoId` continua guardado, pra
   * rastrear de onde veio, mas não é mais o único jeito de ver o documento
   * (antes disto, um bug nas regras do Storage impedia qualquer upload
   * aqui — já corrigido, ver storage.rules e /api/sync-claims). NÃO é
   * `termo_juntada`: o Auto/Termo dão origem ao PAS, não são trazidos de
   * fora pra um processo que já existe.
   *
   * SEMPRE entram logo após a capa (números 1, 2...), NUNCA no fim — são os
   * documentos que deram origem ao processo, isso não muda pelo fato de
   * serem anexados depois (processo já em fases mais adiante, ver o botão
   * na tela do PAS). Por isso `pecasExistentes` é obrigatório: toda peça já
   * gravada sobe seu próprio número pela quantidade de documentos novos, e
   * o `refPecaNumero` de uma retificação sobe junto (mesmo deslocamento,
   * senão a retificação passaria a apontar pra peça errada). */
  const anexarDocumentosOrigemAoPas = useCallback(async (
    pasId: string,
    municipioId: string,
    documentos: { id: string; titulo: string; blob: Blob; dataIntimacao?: Date }[],
    pecasExistentes: { id: string; numero: number; refPecaNumero?: number }[]
  ) => {
    if (!user || !profile) throw new Error('Não autenticado.');
    if (!db || !storage || configError) throw new Error('Sem conexão com o banco de dados.');
    const deslocamento = documentos.length;

    for (const peca of pecasExistentes) {
      // eslint-disable-next-line no-await-in-loop -- mesmo raciocínio sequencial de excluirPeca
      await attemptFirestoreWrite(updateDoc(doc(db, 'pas', pasId, 'pecas', peca.id), {
        numero: peca.numero + deslocamento,
        ...(peca.refPecaNumero !== undefined ? { refPecaNumero: peca.refPecaNumero + deslocamento } : {}),
      }));
    }

    let numero = 0;
    for (const documento of documentos) {
      numero += 1;
      // Município ANTES do id do processo no caminho — as regras do Storage
      // checam "é deste município" pelo caminho, não lendo o documento do
      // PAS (ver storage.rules).
      const arquivoRef = storageRef(storage, `pas/${municipioId}/${pasId}/origem_${documento.id}.pdf`);
      // eslint-disable-next-line no-await-in-loop -- numeração sequencial precisa ser em ordem
      await uploadBytes(arquivoRef, documento.blob);
      // eslint-disable-next-line no-await-in-loop
      const anexoUrl = await getDownloadURL(arquivoRef);
      // eslint-disable-next-line no-await-in-loop
      await attemptFirestoreWrite(setDoc(doc(collection(db, 'pas', pasId, 'pecas')), {
        numero,
        tipo: 'documento_origem' as PasPecaTipo,
        titulo: documento.titulo,
        conteudoHtml: textoDocumentoOrigem(),
        anexoUrl,
        origemIntimacaoId: documento.id,
        assinadoForaDoSistema: true,
        criadoPorUid: user.uid,
        // Fiel à data original do documento (autuação/termo), não à data em
        // que ele foi anexado ao PAS — sem isso, um Auto de Infração lavrado
        // há semanas entrava nos autos "datado" do dia do clique em "Abrir
        // PAS", divergindo do próprio documento anexado.
        criadoEm: documento.dataIntimacao ? new Date(documento.dataIntimacao).toISOString() : new Date().toISOString(),
        criadoPorNome: profile.displayName || 'Fiscal',
      }));
    }
  }, [user, profile, configError]);

  const atualizarPas = useCallback(async (id: string, data: Partial<Pas>) => {
    if (!db) return;
    await attemptFirestoreWrite(setDoc(doc(db, 'pas', id), { ...data, updatedAt: new Date().toISOString() }, { merge: true }));
  }, []);

  // A gravação do processo mescla os campos, e mesclar não tira nada de
  // dentro de `rascunhosPecas`: o rascunho só some se for apagado pelo nome.
  const apagarRascunhoPeca = useCallback(async (id: string, chave: string) => {
    if (!db) return;
    await attemptFirestoreWrite(setDoc(doc(db, 'pas', id), { rascunhosPecas: { [chave]: deleteField() }, updatedAt: new Date().toISOString() }, { merge: true }));
  }, []);

  // Exclusão de verdade (não é lixeira) — pensada pra corrigir um PAS aberto
  // por engano/teste. Apaga as peças primeiro (Firestore não apaga
  // subcoleção sozinho ao apagar o doc pai) e só depois o processo em si.
  const excluirPas = useCallback(async (id: string) => {
    if (!db) return;
    const pecasSnap = await getDocs(collection(db, 'pas', id, 'pecas'));
    await Promise.all(pecasSnap.docs.map((d) => attemptFirestoreWrite(deleteDoc(d.ref))));
    try {
      const versoesSnap = await getDocs(collection(db, 'pas', id, 'versoesPecas'));
      await Promise.all(versoesSnap.docs.map((d) => attemptFirestoreWrite(deleteDoc(d.ref))));
    } catch (e) {
      console.warn('PAS: versões anteriores das peças não foram apagadas:', e);
    }
    await attemptFirestoreWrite(deleteDoc(doc(db, 'pas', id)));
  }, []);

  return { processos, loading, criarPas, anexarDocumentosOrigemAoPas, atualizarPas, apagarRascunhoPeca, excluirPas, needsMunicipioSelection };
}

/** Peças (autos) de um processo específico — subcoleção `pas/{pasId}/pecas`,
 * sempre em ordem numérica. Corrigir uma peça guarda antes a versão anterior
 * em `pas/{pasId}/versoesPecas` (ver corrigirPeca). */
export function usePasPecas(pasId: string | null) {
  const { profile } = useAuth();
  const [pecas, setPecas] = useState<PasPeca[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pasId || !db) { setPecas([]); setLoading(false); return; }
    const q = query(collection(db, 'pas', pasId, 'pecas'), orderBy('numero', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPecas(snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as PasPeca));
      setLoading(false);
    }, (err) => {
      console.error('Falha ao sincronizar peças do PAS:', err);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [pasId]);

  type NovaPeca = {
    tipo: PasPecaTipo; titulo: string; conteudoHtml: string; anexoUrl?: string; assinaturaUrl?: string;
    soAnexo?: boolean; autoridadeNome?: string; autoridadeCargo?: string;
    assinadoForaDoSistema?: boolean; refPecaId?: string; refPecaNumero?: number;
    anexosAdicionais?: { url: string; nome: string }[];
    /** Liga a peça à autuação (Intimacao) real que a originou — ex.: o TIP
     *  gerado como autuação própria (ver handleEncaminharTip em pas/[id]). */
    origemIntimacaoId?: string;
    /** Data do ato (ISO) escolhida na revisão da peça (ver PasPecaReviewDialog)
     * — sem isso, um processo montado com atraso saía com toda peça datada do
     * dia em que alguém sentou pra digitar os autos, em vez do dia real de
     * cada ato. Ausente (peças programáticas, sem revisão própria: juntada de
     * prova avulsa, etc.) cai no comportamento de sempre, "agora". */
    criadoEm?: string;
  };

  // Aceita uma ou várias peças de uma vez, numerando sequencialmente a partir
  // de `pecas.length` — necessário pra respeitar a "regra de ouro" do manual
  // (Termo de Juntada sempre ANTES do documento a que se refere) sem correr
  // risco de duas peças nascerem com o mesmo número: se cada peça fosse
  // gravada com uma chamada separada, a segunda leria `pecas.length` ainda
  // desatualizado (o onSnapshot só reflete a primeira depois de um round-trip
  // com o Firestore), duplicando a numeração.
  const adicionarPecas = useCallback(async (itens: NovaPeca[]) => {
    if (!pasId || !db || !profile) throw new Error('Processo não carregado.');
    let numero = pecas.length;
    const ids: string[] = [];
    for (const item of itens) {
      numero += 1;
      // O Firestore rejeita a gravação inteira se qualquer campo vier como
      // `undefined` (addDoc lança "Unsupported field value: undefined") — por
      // isso anexoUrl só entra no objeto quando de fato existe, em vez de
      // sempre presente e às vezes undefined (a maioria das peças, como o
      // despacho inicial, não tem anexo nenhum).
      const peca: Omit<PasPeca, 'id'> = {
        numero,
        tipo: item.tipo,
        titulo: item.titulo,
        conteudoHtml: item.conteudoHtml,
        ...(item.anexoUrl ? { anexoUrl: item.anexoUrl } : {}),
        ...(item.anexosAdicionais?.length ? { anexosAdicionais: item.anexosAdicionais } : {}),
        ...(item.assinaturaUrl ? { assinaturaUrl: item.assinaturaUrl } : {}),
        ...(item.assinadoForaDoSistema ? { assinadoForaDoSistema: true } : {}),
        ...(item.soAnexo ? { soAnexo: true } : {}),
        ...(item.autoridadeNome ? { autoridadeNome: item.autoridadeNome } : {}),
        ...(item.autoridadeCargo ? { autoridadeCargo: item.autoridadeCargo } : {}),
        ...(item.refPecaId ? { refPecaId: item.refPecaId } : {}),
        ...(item.refPecaNumero !== undefined ? { refPecaNumero: item.refPecaNumero } : {}),
        ...(item.origemIntimacaoId ? { origemIntimacaoId: item.origemIntimacaoId } : {}),
        criadoPorUid: profile.uid,
        criadoPorNome: profile.displayName || 'Fiscal',
        criadoEm: item.criadoEm || new Date().toISOString(),
      };
      // doc(collection(...)) gera o id sem precisar de rede — mesmo raciocínio
      // de criarPas acima, necessário aqui pra numeração sequencial não travar
      // esperando confirmação do servidor offline.
      const ref = doc(collection(db, 'pas', pasId, 'pecas'));
      // eslint-disable-next-line no-await-in-loop -- numeração sequencial precisa ser em ordem
      await attemptFirestoreWrite(setDoc(ref, peca));
      ids.push(ref.id);
    }
    return ids;
  }, [pasId, profile, pecas.length]);

  const adicionarPeca = useCallback(async (data: NovaPeca) => {
    const [id] = await adicionarPecas([data]);
    return id;
  }, [adicionarPecas]);

  /** Remove uma peça juntada por engano (documento errado, duplicado, teste).
   * Não é lixeira: some de vez. As peças seguintes são renumeradas pra
   * numeração dos autos continuar sem buraco — o processo em papel é foliado
   * em sequência e a capa do PDF anuncia "peças X a Y", então um vão ali
   * significaria folha faltando. A referência de um Termo de Retificação que
   * aponte pra uma peça renumerada é corrigida junto. */
  const excluirPeca = useCallback(async (pecaId: string): Promise<{ renumerado: boolean }> => {
    if (!pasId || !db) throw new Error('Processo não carregado.');
    const alvo = pecas.find((p) => p.id === pecaId);
    if (!alvo) return { renumerado: true };

    await attemptFirestoreWrite(deleteDoc(doc(db, 'pas', pasId, 'pecas', pecaId)));

    const restantes = pecas.filter((p) => p.id !== pecaId);
    const novoNumeroPorId = new Map<string, number>();
    restantes.forEach((p, i) => novoNumeroPorId.set(p.id, i + 1));

    // A exclusão já aconteceu: uma falha daqui pra frente (tipicamente as
    // regras do Firestore ainda sem o `allow update` da renumeração) não pode
    // virar erro de "não excluiu". Quem chama avisa que a numeração ficou com
    // buraco, e o resto do app continua funcionando.
    try {
      for (const p of restantes) {
        const numero = novoNumeroPorId.get(p.id)!;
        const novoRef = p.refPecaId ? novoNumeroPorId.get(p.refPecaId) : undefined;
        const mudouNumero = numero !== p.numero;
        const mudouRef = novoRef !== undefined && novoRef !== p.refPecaNumero;
        if (!mudouNumero && !mudouRef) continue;
        // eslint-disable-next-line no-await-in-loop -- mesma ordem sequencial de adicionarPecas
        await attemptFirestoreWrite(
          updateDoc(doc(db, 'pas', pasId, 'pecas', p.id), {
            numero,
            ...(mudouRef ? { refPecaNumero: novoRef } : {}),
          })
        );
      }
      return { renumerado: true };
    } catch (e) {
      console.error('Peça excluída, mas a renumeração das seguintes falhou:', e);
      return { renumerado: false };
    }
  }, [pasId, pecas]);

  /** Copia a peça como está para o histórico, no mesmo lote da alteração:
   *  ou grava os dois, ou nenhum — nunca uma correção sem o teor anterior. */
  const guardarVersao = useCallback((lote: ReturnType<typeof writeBatch>, peca: PasPeca, motivo?: string) => {
    const { id, ...dados } = peca;
    const versao: Omit<PasVersaoPeca, 'id'> = {
      pecaId: id,
      peca: dados,
      ...(motivo?.trim() ? { motivo: motivo.trim() } : {}),
      salvaEm: new Date().toISOString(),
      salvaPorUid: profile!.uid,
      salvaPorNome: profile!.displayName || 'Fiscal',
    };
    lote.set(doc(collection(db!, 'pas', pasId!, 'versoesPecas')), versao);
  }, [pasId, profile]);

  /** Corrige uma peça já lavrada. Campo `undefined` em `dados` é APAGADO da
   *  peça (ex.: assinatura que caiu com a correção); campo ausente fica como
   *  está. */
  const corrigirPeca = useCallback(async (
    pecaId: string,
    dados: Partial<Pick<PasPeca, 'titulo' | 'conteudoHtml' | 'criadoEm' | 'anexoUrl' | 'anexosAdicionais' | 'assinaturaUrl' | 'assinadoForaDoSistema' | 'soAnexo' | 'criadoPorUid' | 'criadoPorNome'>>,
    motivo?: string
  ) => {
    if (!pasId || !db || !profile) throw new Error('Processo não carregado.');
    const atual = pecas.find((p) => p.id === pecaId);
    if (!atual) throw new Error('Peça não encontrada.');
    const lote = writeBatch(db);
    guardarVersao(lote, atual, motivo);
    lote.update(doc(db, 'pas', pasId, 'pecas', pecaId), {
      ...Object.fromEntries(Object.entries(dados).map(([k, v]) => [k, v === undefined ? deleteField() : v])),
      corrigidaEm: new Date().toISOString(),
      corrigidaPorNome: profile.displayName || 'Fiscal',
      correcoes: (atual.correcoes || 0) + 1,
    });
    await attemptFirestoreWrite(lote.commit());
  }, [pasId, pecas, profile, guardarVersao]);

  /** Versões anteriores de uma peça, da mais recente para a mais antiga. */
  const buscarVersoes = useCallback(async (pecaId: string): Promise<PasVersaoPeca[]> => {
    if (!pasId || !db) return [];
    const snap = await getDocs(query(collection(db, 'pas', pasId, 'versoesPecas'), where('pecaId', '==', pecaId)));
    return snap.docs
      .map((d) => ({ ...d.data(), id: d.id }) as PasVersaoPeca)
      .sort((a, b) => b.salvaEm.localeCompare(a.salvaEm));
  }, [pasId]);

  /** Troca a peça de lugar com a vizinha, acertando as retificações que
   *  citam uma das duas pelo número. */
  const moverPeca = useCallback(async (pecaId: string, passo: -1 | 1) => {
    if (!pasId || !db) throw new Error('Processo não carregado.');
    const i = pecas.findIndex((p) => p.id === pecaId);
    const a = pecas[i];
    const b = pecas[i + passo];
    if (!a || !b) return;
    const novo = new Map([[a.id, b.numero], [b.id, a.numero]]);
    const lote = writeBatch(db);
    pecas.forEach((p) => {
      const numero = novo.get(p.id);
      const ref = p.refPecaId ? novo.get(p.refPecaId) : undefined;
      if (numero === undefined && ref === undefined) return;
      lote.update(doc(db!, 'pas', pasId, 'pecas', p.id), {
        ...(numero !== undefined ? { numero } : {}),
        ...(ref !== undefined ? { refPecaNumero: ref } : {}),
      });
    });
    await attemptFirestoreWrite(lote.commit());
  }, [pasId, pecas]);

  /**
   * Corrige um dado de IDENTIFICAÇÃO (número, nome, CNPJ, endereço) no texto
   * de toda peça onde ele aparece: cada despacho/termo guarda o dado como foi
   * digitado na hora, e não muda sozinho quando o processo é corrigido.
   *
   * Troca só a ocorrência exata, e nunca no meio de outro número ou palavra
   * ("1/2026" não pode casar dentro de "11/2026"). Todas as trocas entram de
   * uma vez porque chamadas separadas partiriam do mesmo texto antigo e a
   * última desfaria as anteriores.
   */
  const corrigirTextoNasPecas = useCallback(async (trocas: TrocaTexto[]): Promise<{ pecasCorrigidas: number }> => {
    if (!pasId || !db || !profile) throw new Error('Processo não carregado.');
    const lote = writeBatch(db);
    let pecasCorrigidas = 0;
    for (const p of pecas) {
      const novo = aplicarTrocas(p.conteudoHtml, trocas);
      if (novo === p.conteudoHtml) continue;
      guardarVersao(lote, p, 'Correção dos dados do processo');
      lote.update(doc(db, 'pas', pasId, 'pecas', p.id), { conteudoHtml: novo, correcoes: (p.correcoes || 0) + 1 });
      pecasCorrigidas += 1;
    }
    if (pecasCorrigidas > 0) await attemptFirestoreWrite(lote.commit());
    return { pecasCorrigidas };
  }, [pasId, pecas, profile, guardarVersao]);

  return { pecas, loading, adicionarPeca, adicionarPecas, excluirPeca, corrigirPeca, moverPeca, buscarVersoes, corrigirTextoNasPecas };
}
