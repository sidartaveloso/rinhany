import type { BaseDataset, Brand, Particao } from "../types/Rinha.types.js";

declare const conferidas: unique symbol;

type DatasetId = Brand<string, "DatasetId">;

/**
 * Datasets em que nenhum dado do treino aparece na competição. Só `separarParticoes` produz este
 * tipo, e o executor só aceita este tipo: uma rinha não roda com as partições sobrepostas.
 */
export type ParticoesDisjuntas<TDataset extends BaseDataset<unknown, unknown>> =
  ReadonlyArray<TDataset> & { readonly [conferidas]: true };

export type OpcoesDeParticoes<TDataset extends BaseDataset<unknown, unknown>> = {
  /**
   * As impressões digitais dos dados de um dataset. O padrão é uma só, o conteúdo inteiro de
   * `dados`. Para comparar caso a caso (a mesma pergunta em dois datasets diferentes), devolva uma
   * impressão por caso.
   */
  readonly impressoes?: (dataset: TDataset) => Iterable<string>;
};

/** Uma impressão que aparece nos dois lados, e em que datasets de cada lado. */
export type Sobreposicao = {
  readonly treino: ReadonlyArray<DatasetId>;
  readonly competicao: ReadonlyArray<DatasetId>;
};

export class ParticoesSobrepostas extends Error {
  readonly sobreposicoes: ReadonlyArray<Sobreposicao>;

  constructor(sobreposicoes: ReadonlyArray<Sobreposicao>) {
    const lista = sobreposicoes
      .map((s) => `treino ${s.treino.join(", ")} × competição ${s.competicao.join(", ")}`)
      .join("; ");
    super(`o treino e a competição têm dado em comum: ${lista}`);
    this.name = "ParticoesSobrepostas";
    this.sobreposicoes = sobreposicoes;
  }
}

/** JSON com as chaves em ordem, para o mesmo conteúdo dar a mesma impressão. */
const canonico = (valor: unknown): string =>
  JSON.stringify(valor, (_chave, v: unknown) =>
    v !== null && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : v,
  ) ?? "undefined";

/**
 * Confere que nenhum dado do treino aparece na competição e devolve os datasets como
 * `ParticoesDisjuntas`. Lança `ParticoesSobrepostas` se houver dado em comum, e `Error` se dois
 * datasets tiverem o mesmo id. Dado repetido dentro de uma partição só não é sobreposição.
 */
export const separarParticoes = <TDataset extends BaseDataset<unknown, unknown>>(
  datasets: ReadonlyArray<TDataset>,
  opcoes: OpcoesDeParticoes<TDataset> = {},
): ParticoesDisjuntas<TDataset> => {
  const ids = new Set<DatasetId>();
  for (const dataset of datasets) {
    if (ids.has(dataset.id)) throw new Error(`id repetido: ${dataset.id}`);
    ids.add(dataset.id);
  }

  const impressoes = opcoes.impressoes ?? ((dataset: TDataset) => [canonico(dataset.dados)]);
  const onde = new Map<string, Record<Particao, Set<DatasetId>>>();
  for (const dataset of datasets) {
    for (const impressao of impressoes(dataset)) {
      const lados = onde.get(impressao) ?? { competicao: new Set(), treino: new Set() };
      lados[dataset.particao].add(dataset.id);
      onde.set(impressao, lados);
    }
  }

  const sobreposicoes: Sobreposicao[] = [];
  const vistas = new Set<string>();
  for (const lados of onde.values()) {
    if (lados.treino.size === 0 || lados.competicao.size === 0) continue;
    const sobreposicao = { treino: [...lados.treino], competicao: [...lados.competicao] };
    const chave = canonico(sobreposicao);
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    sobreposicoes.push(sobreposicao);
  }
  if (sobreposicoes.length > 0) throw new ParticoesSobrepostas(sobreposicoes);

  return [...datasets] as unknown as ParticoesDisjuntas<TDataset>;
};

/** Os datasets de uma partição só, por exemplo para uma rodada de validação no treino. */
export const soDaParticao = <TDataset extends BaseDataset<unknown, unknown>>(
  particoes: ParticoesDisjuntas<TDataset>,
  particao: Particao,
): ParticoesDisjuntas<TDataset> =>
  particoes.filter(
    (dataset) => dataset.particao === particao,
  ) as unknown as ParticoesDisjuntas<TDataset>;
