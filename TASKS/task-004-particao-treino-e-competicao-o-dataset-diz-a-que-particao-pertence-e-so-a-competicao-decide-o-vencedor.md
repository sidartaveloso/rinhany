# 🧩 Task 004 — Partição treino e competição: o dataset diz a que partição pertence, e só a competição decide o vencedor

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Toda rinha séria separa dois tipos de dataset:

- **treino**, com o gabarito aberto, para quem desenvolve um competidor ajustar a estratégia;
- **competição**, com o gabarito oculto, que é a prova de verdade.

A regra que decorre: **o vencedor sai só da competição.** Uma nota alta no treino não conta, porque ali o competidor pode ter se ajustado ao gabarito que viu. Sem nenhum dataset de competição, o treino decide, para o desenvolvimento de um competidor ter placar.

Hoje o `@rinhany/core` não conhece a partição. `BaseDataset` não tem o campo, e cada rinha reimplementa a separação: põe a partição no próprio tipo de resultado e filtra dentro do `Juiz.julgar`. Duas rinhas já fazem isso, cada uma do seu jeito, e um juiz novo que esqueça o filtro deixa o treino decidir em silêncio.

Esta task leva a partição para o core: o dataset diz a que partição pertence, o resultado a carrega, e o motor aplica a regra antes de chamar o juiz, para que nenhum juiz precise lembrar dela.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Tipo `Particao = 'treino' | 'competicao'` no core, e `particao` no `BaseDataset` (decidir: obrigatório, ou opcional com `competicao` como padrão para não quebrar quem já usa a 0.1.0)
- [ ] `BaseResultado` carrega a `particao` do dataset em que foi produzido, preenchida pelo executor e não pelo algoritmo
- [ ] O executor entrega ao juiz só os resultados da competição quando há algum; sem nenhum, entrega os do treino
- [ ] O relatório diz de que partição saiu o placar
- [ ] Testes: o competidor que só jogou o treino não aparece no placar quando há competição; a nota do treino não muda a ordem; só treino continua tendo placar
- [ ] Prova de tipo: o algoritmo não consegue preencher a `particao` do resultado
- [ ] README e changeset (mudança de minor no `@rinhany/core`)

## Notes
- A partição não esconde o gabarito sozinha: quem impede o competidor de ver o gabarito é o tipo da tarefa que a rinha entrega (objeto, sem o gabarito). Esta task só decide quem conta no placar.
- Referências de arena com teste oculto: NIJ Real-Time Crime Forecasting Challenge, NIST FRTE, RoboCup Rescue.
