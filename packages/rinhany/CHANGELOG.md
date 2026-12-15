# rinhany

## 0.2.0

### Minor Changes

- c3daf99: Partição treino e competição. Todo `BaseDataset` declara `particao` (`"treino"` ou `"competicao"`), e o executor a copia para o resultado. Só a competição decide o vencedor: o juiz recebe apenas os resultados dela, e a rodada só com treino não tem vencedor (`comparacao.motivo_sem_vencedor: "so_treino"`).
  
  O executor só aceita `ParticoesDisjuntas`, que sai de `separarParticoes(datasets, { impressoes? })`: ela recusa, com `ParticoesSobrepostas`, o mesmo dado no treino e na competição. `soDaParticao` separa uma partição para uma rodada de validação.
  
  **Mudança que quebra:** `particao` é obrigatório no dataset, `datasets` precisa passar por `separarParticoes` e o runner devolve `SaidaDoRunner<TResultado>`, o resultado sem a partição.

### Patch Changes

- Updated dependencies [c3daf99]
  - @rinhany/core@0.2.0
  - @rinhany/cli@0.1.1
  - @rinhany/testing@0.1.1
