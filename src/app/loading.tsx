/**
 * Aparece NA HORA em que um menu é tocado, enquanto o Next baixa o código da
 * tela de destino. Sem ele, nada mudava na tela durante esse tempo (no
 * roteiro, alguns segundos no celular) e a pessoa tocava de novo achando que
 * o toque não tinha pegado.
 */
export default function Carregando() {
  return (
    <div className="flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <div className="fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden bg-petroleo/10">
        <div className="barra-carregando h-full w-1/3 bg-petroleo" />
      </div>
      <div className="h-7 w-7 rounded-full border-2 border-linha border-t-petroleo animate-spin" />
      <p className="text-sm text-grafite">Abrindo…</p>
    </div>
  );
}
