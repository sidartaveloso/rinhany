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
- [x] taskin na versão mais recente (4.4.2 → 5.3.2)
- [x] Demais dependências na versão mais recente, maiores inclusive: TypeScript 7.0.2, vitest e coverage-v8 5.1.2, vite 8.4.4, @vitejs/plugin-vue 6.1.1, vue-tsc 3.4.1, @changesets/cli 3.2.0, biome 2.6.11, turbo 2.11.14, tsx, tailwind e vue. Exceção: o `@rinhany/site` fica no TypeScript 6.0.3, porque o vue-tsc (pelo `@volar/typescript`) ainda exige `typescript <7` e quebra no build com o 7
- [x] Corrigir o que as versões novas quebrarem: só o site, acima; o typecheck do vitest continua acusando erro com o TypeScript 7 (provado com um arquivo de sonda)
- [x] O biome respeita o `.gitignore` (`vcs.useIgnoreFile`), e a config foi migrada para a 2.6: relatórios de cobertura e outros artefatos ficam fora do `format:check`
- [x] `.taskin.json` formatado, e fora do biome como o `pnpm-lock.yaml`: o taskin o regrava sem quebra de linha no fim (`saveConfig` e `init`, `JSON.stringify` sem `\n`), e o arquivo é dele
- [x] `pnpm build`, `pnpm test`, `pnpm typecheck`, `pnpm lint` e `pnpm format:check` verdes, com o `format:check` também depois do `pnpm test`

## Notes
- Achado da task-004: o `format:check` já falhava antes dela.
- O `format:check` foi provado nos dois sentidos: verde depois de `pnpm test` e com o `.taskin.json` sem quebra de linha, e vermelho com um arquivo desformatado em `packages/core/src`.
- De passagem: o core passou a exportar `ContextoExecucao` e `ContextoExecucaoFinalizada`, que o teste do narrador do cli importava sem existirem no índice.
- Fica para o repositório do taskin: gravar o `.taskin.json` com quebra de linha no fim.
- O `packageManager` continua `pnpm@10.33.0`: é a ferramenta, não dependência; trocar de versão maior do pnpm muda o lockfile e merece task própria.
