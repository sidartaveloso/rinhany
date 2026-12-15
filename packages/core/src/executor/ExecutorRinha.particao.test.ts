import { describe, expect, test } from "vitest";
import { separarParticoes } from "../particoes/particoes.js";
import type { Juiz } from "../types/Papeis.types.js";
import type {
  BaseAlgoritmo,
  BaseDataset,
  BaseResultado,
  Brand,
  Particao,
} from "../types/Rinha.types.js";
import { criarExecutorRinha } from "./ExecutorRinha.js";

type Algoritmo = BaseAlgoritmo<{ readonly nota: Record<string, number> }>;
type Dataset = BaseDataset<string>;
type Resultado = BaseResultado<null, { readonly nota: number }>;

const algoritmo = (id: string, nota: Record<string, number>): Algoritmo => ({
  id: id as Brand<string, "AlgoritmoId">,
  nome: id,
  configuracao: { nota },
});

const dataset = (id: string, particao: Particao): Dataset => ({
  id: id as Brand<string, "DatasetId">,
  nome: id,
  particao,
  dados: id,
});

/** A nota de cada algoritmo em cada dataset vem da configuração dele. */
const runner = async (alg: Algoritmo, ds: Dataset) => ({
  algoritmo_id: alg.id,
  dataset_id: ds.id,
  saida: null,
  metricas: { nota: alg.configuracao.nota[ds.id] ?? 0 },
  tempo_execucao_ms: 1,
  timestamp: new Date(0),
});

/** Ordena pela soma das notas que recebe. */
const juizDaNota: Juiz<Resultado> = {
  julgar(resultados) {
    const soma = new Map<Brand<string, "AlgoritmoId">, number>();
    for (const r of resultados)
      soma.set(r.algoritmo_id, (soma.get(r.algoritmo_id) ?? 0) + r.metricas.nota);
    return new Map([["Nota", [...soma].sort((a, b) => b[1] - a[1]).map(([id]) => id)]]);
  },
};

const rodar = (algoritmos: ReadonlyArray<Algoritmo>, datasets: ReadonlyArray<Dataset>) =>
  criarExecutorRinha({
    nome: "Rinha da nota",
    datasets: separarParticoes(datasets),
    algoritmos,
    runner,
    agregador: () => null,
    juiz: juizDaNota,
  }).executar();

describe("partição treino e competição no executor", () => {
  const treino = dataset("t", "treino");
  const competicao = dataset("c", "competicao");

  test("o resultado leva a partição do dataset em que foi produzido", async () => {
    const relatorio = await rodar([algoritmo("a", {})], [treino, competicao]);

    expect(relatorio.resultados.map((r) => [r.dataset_id, r.particao])).toEqual([
      ["t", "treino"],
      ["c", "competicao"],
    ]);
  });

  test("o resultado de uma execução que falhou também leva a partição", async () => {
    const relatorio = await criarExecutorRinha({
      nome: "Rinha que falha",
      datasets: separarParticoes([competicao]),
      algoritmos: [algoritmo("a", {})],
      runner: async () => {
        throw new Error("falhou");
      },
      agregador: () => null,
    }).executar();

    expect(relatorio.resultados[0]?.particao).toBe("competicao");
  });

  test("só a competição decide: a nota do treino não muda a ordem", async () => {
    const relatorio = await rodar(
      [algoritmo("a", { t: 100, c: 1 }), algoritmo("b", { t: 0, c: 2 })],
      [treino, competicao],
    );

    expect(relatorio.comparacao.rankings.get("Nota")).toEqual(["b", "a"]);
    expect(relatorio.comparacao.vencedor).toBe("b");
    expect(relatorio.comparacao.motivo_sem_vencedor).toBeUndefined();
  });

  test("quem só jogou o treino não aparece no placar quando há competição", async () => {
    const soNoTreino = algoritmo("so-treino", { t: 1000 });
    const relatorio = await criarExecutorRinha({
      nome: "Rinha da nota",
      datasets: separarParticoes([treino, competicao]),
      algoritmos: [algoritmo("a", { c: 1 }), algoritmo("b", { c: 2 })],
      runner,
      agregador: () => null,
      juiz: juizDaNota,
    }).comparar([
      { ...(await runner(soNoTreino, treino)), particao: "treino" },
      { ...(await runner(algoritmo("a", { c: 1 }), competicao)), particao: "competicao" },
      { ...(await runner(algoritmo("b", { c: 2 }), competicao)), particao: "competicao" },
    ]);

    expect(relatorio.rankings.get("Nota")).toEqual(["b", "a"]);
  });

  test("a rodada só com treino não tem vencedor, e o relatório diz por quê", async () => {
    const relatorio = await rodar([algoritmo("a", { t: 1 }), algoritmo("b", { t: 2 })], [treino]);

    expect(relatorio.comparacao.rankings.size).toBe(0);
    expect(relatorio.comparacao.vencedor).toBeUndefined();
    expect(relatorio.comparacao.motivo_sem_vencedor).toBe("so_treino");
  });

  test("comparar também ignora o treino quando há competição", async () => {
    const executor = criarExecutorRinha({
      nome: "Rinha da nota",
      datasets: separarParticoes([treino, competicao]),
      algoritmos: [algoritmo("a", { t: 100, c: 1 }), algoritmo("b", { t: 0, c: 2 })],
      runner,
      agregador: () => null,
      juiz: juizDaNota,
    });
    const resultados = await Promise.all(
      executor.algoritmos.flatMap((alg) =>
        executor.datasets.map((ds) => executor.executarUm(alg, ds)),
      ),
    );

    expect(executor.comparar(resultados).vencedor).toBe("b");
  });
});
