export type { ConfiguracaoExecutorRinha, ExecutorRinha } from "./executor/ExecutorRinha.js";
export { criarExecutorRinha } from "./executor/ExecutorRinha.js";
export { juizPadrao, juizSilencioso } from "./juiz/index.js";
export { defaultLogger } from "./logger/DefaultLogger.js";
export type { OpcoesDeParticoes, ParticoesDisjuntas, Sobreposicao } from "./particoes/particoes.js";
export { ParticoesSobrepostas, separarParticoes, soDaParticao } from "./particoes/particoes.js";
export { criarRingue } from "./ringue/criarRingue.js";
export * from "./types/index.js";
