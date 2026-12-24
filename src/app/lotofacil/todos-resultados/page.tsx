import type { Metadata } from "next";
import { getUltimosResultados, formatarDezenas, ResultadoLotofacil } from "@/lib/caixa";
import TodosResultadosTable from "@/components/TodosResultadosTable";
import DadosIndisponiveis from "@/components/DadosIndisponiveis";

export const dynamic = "force-dynamic";

// Quantidade de concursos recentes exibidos na listagem. A API da Caixa não
// tem endpoint de listagem em lote — cada concurso é uma requisição própria,
// então mantemos uma janela recente em vez de baixar o histórico completo
// (~3750 concursos) a cada revalidação. Pode crescer no futuro com um cache
// próprio (banco/arquivo) alimentado pelo cron.
const QUANTIDADE_EXIBIDA = 60;

export const metadata: Metadata = {
  title: "Todos os resultados da Lotofácil: últimos 10, 20 e 60 sorteios",
  description: `Veja as dezenas dos últimos 10, 20 ou ${QUANTIDADE_EXIBIDA} concursos da Lotofácil, os números que mais saíram e busque por concurso.`,
  alternates: { canonical: "/lotofacil/todos-resultados" },
};

function maisSorteadas(resultados: ResultadoLotofacil[], quantidade: number) {
  const contagem = new Map<number, number>();
  for (const r of resultados.slice(0, quantidade)) {
    for (const n of formatarDezenas(r.listaDezenas)) {
      contagem.set(n, (contagem.get(n) ?? 0) + 1);
    }
  }
  return [...contagem].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 5);
}

export default async function TodosResultadosPage() {
  let resultados;
  try {
    resultados = await getUltimosResultados(QUANTIDADE_EXIBIDA);
  } catch {
    return <DadosIndisponiveis />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-extrabold">Todos os resultados da Lotofácil</h1>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        Mostrando os {resultados.length} concursos mais recentes. Use o filtro para achar um
        concurso específico.
      </p>
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        {[10, 20].map((quantidade) => (
          <section key={quantidade} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
            <h2 className="mb-2 text-sm font-bold">
              Mais sorteadas nos últimos {quantidade} concursos
            </h2>
            <ul className="flex flex-wrap gap-2">
              {maisSorteadas(resultados, quantidade).map(([numero, vezes]) => (
                <li key={numero} className="rounded-lg bg-paper-dim px-3 py-1 text-center dark:bg-forest-deep/40">
                  <span className="font-mono font-bold">{String(numero).padStart(2, "0")}</span>
                  <span className="block text-xs text-gray-500 dark:text-gray-400">{vezes}x</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <TodosResultadosTable resultados={resultados} />
    </div>
  );
}
