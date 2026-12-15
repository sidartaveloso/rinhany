# 🧩 Task 004 — Partição treino e competição: o dataset diz a que partição pertence, e só a competição decide o vencedor

- Status: in-progress
- Type: feat
- Assignee: sidartaveloso

## Description
Toda rinha séria separa dois tipos de dataset:

- **treino**, com o gabarito aberto, para quem desenvolve um competidor ajustar a estratégia;
- **competição**, com o gabarito oculto, que é a prova de verdade.

A regra que decorre: **o vencedor sai só da competição.** Uma nota alta no treino não conta, porque ali o competidor pode ter se ajustado ao gabarito que viu.

A separação já existe, mas **fora do core**. Uma rinha anterior a desenhou primeiro: o tipo `Particao` está num pacote vizinho dela, no mesmo projeto, cada dataset leva a `particao` nos próprios dados, o juiz filtra a competição dentro do `julgar`, e a linha de comando aceita `--particao treino` para uma rodada de validação. Uma segunda rinha copiou o desenho, com o mesmo tipo reescrito no pacote dela.

O `@rinhany/core` em si não conhece a partição: `BaseDataset` não tem o campo, nada no executor, no juiz padrão ou no exemplo fala dela. Por isso cada rinha reimplementa a regra, e as duas já **divergem** no caso sem competição: na primeira, a rodada só com treino não tem vencedor (`sem_vencedor`, motivo `so_treino`); na segunda, o treino decide, para o desenvolvimento de um competidor ter placar. E um juiz novo que esqueça o filtro deixa o treino decidir em silêncio.

Esta task leva para o core o desenho que já existe nas rinhas: o dataset diz a que partição pertence, o resultado a carrega, e o motor aplica a regra antes de chamar o juiz, para que nenhum juiz precise lembrar dela.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Tipo `Particao = 'treino' | 'competicao'` no core, e `particao` no `BaseDataset` (decidir: obrigatório, ou opcional com `competicao` como padrão para não quebrar quem já usa a 0.1.0)
- [ ] `BaseResultado` carrega a `particao` do dataset em que foi produzido, preenchida pelo executor e não pelo algoritmo
- [ ] O executor entrega ao juiz só os resultados da competição quando há algum
- [ ] Rodada só com treino **não tem vencedor** (decidido em 15/12/2026, como a primeira rinha já fazia; a segunda foi alinhada). O relatório diz que não houve vencedor e por quê
- [ ] **Treino e competição sem dado em comum.** O tipo sozinho não garante: os datasets chegam em tempo de execução, e o TypeScript não compara conteúdo. O desenho é o de tipo com marca (branded type) e construtor que valida ("parse, don't validate"): `separarParticoes(treino, competicao)` confere que nenhum caso aparece nos dois lados, pelo id e por uma impressão digital do conteúdo, e só então devolve `ParticoesDisjuntas`, um tipo com marca que nada mais produz. O executor aceita só esse tipo, então uma rinha não roda com as partições sobrepostas. Com dados literais no código (`as const`), dá para acusar a sobreposição dos ids também em tempo de compilação, mas isso não alcança dataset lido de arquivo
- [ ] Filtro por partição na CLI (`--particao treino`), como a primeira rinha já tem
- [ ] Migrar as duas rinhas para o tipo do core, apagando as cópias locais (cada uma na task do próprio repositório)
- [ ] O relatório diz de que partição saiu o placar
- [ ] Testes: o competidor que só jogou o treino não aparece no placar quando há competição; a nota do treino não muda a ordem; a rodada só com treino faz o que se decidiu
- [ ] Prova de tipo: o algoritmo não consegue preencher a `particao` do resultado
- [ ] README e changeset (mudança de minor no `@rinhany/core`)

## Notes
- A partição não esconde o gabarito sozinha: quem impede o competidor de ver o gabarito é o tipo da tarefa que a rinha entrega (objeto, sem o gabarito). Esta task só decide quem conta no placar.
- Referências de arena com teste oculto: NIJ Real-Time Crime Forecasting Challenge, NIST FRTE, RoboCup Rescue.
