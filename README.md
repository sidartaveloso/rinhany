<p align="center">
  <img src="./assets/rinhany-banner.png" alt="rinhany — motor genérico de rinha de algoritmos" />
</p>

---

# rinhany

> Toda rinha reinventa sua própria infraestrutura. **rinhany** é o motor genérico que falta.

Motor extensível para criar rinhas de algoritmos em TypeScript. Você traz o problema, os algoritmos e as métricas — rinhany cuida do ciclo de execução, dos rankings e da apresentação.

## Monorepo

Este repositório contém os seguintes pacotes:

| Pacote | npm | Descrição |
|---|---|---|
| `packages/rinhany` | `rinhany` | Meta-pacote que re-exporta tudo |
| `packages/core` | `@rinhany/core` | Engine: executor, ringue, types, juiz, logger |
| `packages/cli` | `@rinhany/cli` | UI de terminal: apresentador, narrador, publico, tema |
| `packages/testing` | `@rinhany/testing` | Utilities de teste: contract tests para `BaseAlgoritmo` |
| `examples/ordenacao` | — | Demo: rinha de algoritmos de ordenação |

## Instalação

```bash
pnpm add rinhany
```

**Requisitos:** Node.js ≥ 22, TypeScript ≥ 5.4.

## Uso básico

```typescript
import { criarExecutorRinha, separarParticoes } from "rinhany";

const relatorio = await criarExecutorRinha({
  nome: "Rinha de Busca",
  datasets: separarParticoes([
    { id: "medio" as DatasetId, nome: "mil elementos", particao: "treino", dados: gerarDados(1_000) },
    { id: "grande" as DatasetId, nome: "1 milhão de elementos", particao: "competicao", dados: gerarDados(1_000_000) },
  ]),
  algoritmos: [
    { id: "linear"  as AlgoritmoId, nome: "Busca Linear",  impl: buscaLinear },
    { id: "binaria" as AlgoritmoId, nome: "Busca Binária", impl: buscaBinaria },
  ],
  runner: async (algoritmo, dataset) => {
    const inicio = performance.now();
    const resultado = algoritmo.impl(dataset.dados, alvo);
    return {
      algoritmo_id: algoritmo.id,
      dataset_id:   dataset.id,
      saida:        resultado,
      metricas:     { encontrado: resultado !== -1 },
      tempo_execucao_ms: performance.now() - inicio,
      timestamp:    new Date(),
    };
  },
  agregador: (resultados) => ({
    taxa_acerto: resultados.filter((r) => r.metricas.encontrado).length / resultados.length,
  }),
}).executar();
```

O runner devolve o resultado sem a `particao`: quem a preenche é o executor, a partir do dataset.

## Treino e competição

Todo dataset diz a que partição pertence:

- **`treino`**: o gabarito é aberto, e serve para quem desenvolve um competidor ajustar a estratégia;
- **`competicao`**: o gabarito é oculto, e é a prova de verdade.

**Só a competição decide o vencedor.** O executor entrega ao juiz só os resultados da competição, então
nenhum juiz precisa lembrar dessa regra, e uma nota alta no treino não muda a ordem. A rodada só com
treino **não tem vencedor**: os rankings vêm vazios e o relatório traz
`comparacao.motivo_sem_vencedor: "so_treino"`.

**Nenhum dado do treino pode estar na competição.** O executor só aceita `ParticoesDisjuntas`, e esse
tipo só sai de `separarParticoes`, que confere a lista antes de a rinha rodar:

```typescript
// Por padrão, compara o conteúdo inteiro de cada dataset (sem depender da ordem das chaves).
const particoes = separarParticoes(datasets);

// Para comparar caso a caso, dê uma impressão digital por caso.
const porCaso = separarParticoes(datasets, {
  impressoes: (dataset) => dataset.dados.map((caso) => caso.pergunta),
});
```

Se o mesmo dado aparece no treino e na competição, `separarParticoes` lança `ParticoesSobrepostas`, com
os datasets de cada lado. Dado repetido dentro de uma partição só não é sobreposição.

O TypeScript sozinho não compara o conteúdo dos datasets, que chegam quando a rinha roda. O que o tipo
garante é que a conferência acontece: sem `separarParticoes`, a rinha não compila.

Para uma rodada de validação só no treino, `soDaParticao(particoes, "treino")`.

## Demo

```bash
pnpm demo:ordenacao
```

## Licença

MIT
