# 🧩 Task 005 — Dependências na versão mais recente, com o taskin, e o format:check sempre verde

- Status: in-progress
- Type: chore
- Assignee: sidartaveloso

## Description
As dependências do monorepo estão atrás das versões mais recentes, algumas por várias versões maiores (TypeScript 5 → 7, vitest 3 → 5, vite 6 → 8, taskin 4 → 5). E o `pnpm format:check` falha numa develop limpa, por dois motivos antigos:

- o `.taskin.json` está sem quebra de linha no fim, e o biome reprova;
- depois de um `pnpm test`, o biome também cobra o formato dos relatórios de cobertura (`packages/*/coverage/`), que estão no `.gitignore` mas não são ignorados por ele.

O `format:check` não pode quebrar: um gate que falha sempre deixa de ser lido. Esta task atualiza tudo para a versão mais recente e deixa o `format:check` verde de vez, inclusive depois de rodar os testes e depois de o taskin regravar o `.taskin.json`.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] taskin na versão mais recente (5.x)
- [ ] Demais dependências na versão mais recente, maiores inclusive; o que não der, com o motivo escrito
- [ ] Corrigir o que as versões novas quebrarem (build, testes, typecheck, lint)
- [ ] O biome respeita o `.gitignore`: relatórios de cobertura e outros artefatos ficam fora do `format:check`
- [ ] `.taskin.json` formatado, e o `format:check` continua verde depois de o taskin regravá-lo
- [ ] `pnpm build`, `pnpm test`, `pnpm typecheck`, `pnpm lint` e `pnpm format:check` verdes, com o `format:check` também depois do `pnpm test`

## Notes
- Achado da task-004: o `format:check` já falhava antes dela.
