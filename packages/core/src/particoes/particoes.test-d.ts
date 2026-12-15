import { expectTypeOf, test } from "vitest";
import { criarExecutorRinha } from "../executor/ExecutorRinha.js";
import type { BaseAlgoritmo, BaseDataset, BaseResultado, Brand } from "../types/Rinha.types.js";
import type { ParticoesDisjuntas } from "./particoes.js";
import { separarParticoes } from "./particoes.js";

type Dataset = BaseDataset<string>;
type Resultado = BaseResultado<null, null>;

const dataset: Dataset = {
  id: "d" as Brand<string, "DatasetId">,
  nome: "d",
  particao: "competicao",
  dados: "d",
};
const algoritmo: BaseAlgoritmo = {
  id: "a" as Brand<string, "AlgoritmoId">,
  nome: "a",
  configuracao: undefined,
};

test("todo dataset declara a partição", () => {
  // @ts-expect-error falta a partição
  const semParticao: Dataset = { id: dataset.id, nome: "d", dados: "d" };
  // @ts-expect-error a partição é treino ou competição
  const outra: Dataset = { ...dataset, particao: "validacao" };
  void semParticao;
  void outra;
});

test("ParticoesDisjuntas só sai de separarParticoes", () => {
  expectTypeOf(separarParticoes([dataset])).toEqualTypeOf<ParticoesDisjuntas<Dataset>>();
  // @ts-expect-error uma lista qualquer não é ParticoesDisjuntas
  const lista: ParticoesDisjuntas<Dataset> = [dataset];
  void lista;
});

test("o executor só aceita partições conferidas", () => {
  criarExecutorRinha({
    nome: "r",
    // @ts-expect-error a lista crua não passou pela conferência
    datasets: [dataset],
    algoritmos: [algoritmo],
    runner: async (alg, ds) => ({
      algoritmo_id: alg.id,
      dataset_id: ds.id,
      saida: null,
      metricas: null,
      tempo_execucao_ms: 0,
      timestamp: new Date(0),
    }),
    agregador: () => null,
  });
});

test("quem preenche a partição do resultado é o executor, não o runner", () => {
  criarExecutorRinha<Dataset, BaseAlgoritmo, Resultado, null>({
    nome: "r",
    datasets: separarParticoes([dataset]),
    algoritmos: [algoritmo],
    // @ts-expect-error o runner não diz a partição: quem a preenche é o executor
    runner: async (alg, ds) => ({
      algoritmo_id: alg.id,
      dataset_id: ds.id,
      saida: null,
      metricas: null,
      tempo_execucao_ms: 0,
      timestamp: new Date(0),
      particao: "competicao",
    }),
    agregador: () => null,
  });
});
