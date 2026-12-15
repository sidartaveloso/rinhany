import { describe, expect, test } from "vitest";
import type { BaseDataset, Brand, Particao } from "../types/Rinha.types.js";
import { ParticoesSobrepostas, separarParticoes, soDaParticao } from "./particoes.js";

type Caso = { readonly pergunta: string; readonly resposta: string };
type DatasetDeCasos = BaseDataset<ReadonlyArray<Caso>>;

const dataset = (id: string, particao: Particao, dados: ReadonlyArray<Caso>): DatasetDeCasos => ({
  id: id as Brand<string, "DatasetId">,
  nome: id,
  particao,
  dados,
});

const caso = (pergunta: string, resposta = "r"): Caso => ({ pergunta, resposta });

describe("separarParticoes", () => {
  test("aceita treino e competição sem dado em comum e devolve os mesmos datasets", () => {
    const treino = dataset("t1", "treino", [caso("a")]);
    const competicao = dataset("c1", "competicao", [caso("b")]);

    const particoes = separarParticoes([treino, competicao]);

    expect([...particoes]).toEqual([treino, competicao]);
  });

  test("recusa o mesmo conteúdo no treino e na competição, mesmo com ids diferentes", () => {
    const treino = dataset("t1", "treino", [caso("a")]);
    const copia = dataset("c1", "competicao", [caso("a")]);

    expect(() => separarParticoes([treino, copia])).toThrow(ParticoesSobrepostas);
  });

  test("compara o conteúdo sem depender da ordem das chaves", () => {
    const treino = dataset("t1", "treino", [{ pergunta: "a", resposta: "r" }]);
    const copia = dataset("c1", "competicao", [{ resposta: "r", pergunta: "a" }]);

    expect(() => separarParticoes([treino, copia])).toThrow(ParticoesSobrepostas);
  });

  test("diz quais datasets se sobrepõem", () => {
    const treino = dataset("t1", "treino", [caso("a")]);
    const copia = dataset("c1", "competicao", [caso("a")]);

    try {
      separarParticoes([treino, copia]);
      expect.unreachable();
    } catch (erro) {
      expect(erro).toBeInstanceOf(ParticoesSobrepostas);
      expect((erro as ParticoesSobrepostas).sobreposicoes).toEqual([
        { treino: ["t1"], competicao: ["c1"] },
      ]);
    }
  });

  test("com impressões por caso, recusa um caso repetido dentro de datasets diferentes", () => {
    const treino = dataset("t1", "treino", [caso("a"), caso("b")]);
    const competicao = dataset("c1", "competicao", [caso("c"), caso("b")]);
    const porPergunta = (d: DatasetDeCasos) => d.dados.map((c) => c.pergunta);

    expect(() => separarParticoes([treino, competicao])).not.toThrow();
    expect(() => separarParticoes([treino, competicao], { impressoes: porPergunta })).toThrow(
      ParticoesSobrepostas,
    );
  });

  test("aceita o mesmo conteúdo repetido dentro de uma partição só", () => {
    const um = dataset("c1", "competicao", [caso("a")]);
    const outro = dataset("c2", "competicao", [caso("a")]);

    expect(() => separarParticoes([um, outro])).not.toThrow();
  });

  test("recusa dois datasets com o mesmo id", () => {
    const um = dataset("x", "treino", [caso("a")]);
    const outro = dataset("x", "competicao", [caso("b")]);

    expect(() => separarParticoes([um, outro])).toThrow(/id repetido: x/);
  });
});

describe("soDaParticao", () => {
  test("separa os datasets de uma partição, para uma rodada de validação no treino", () => {
    const treino = dataset("t1", "treino", [caso("a")]);
    const competicao = dataset("c1", "competicao", [caso("b")]);
    const particoes = separarParticoes([treino, competicao]);

    expect([...soDaParticao(particoes, "treino")]).toEqual([treino]);
    expect([...soDaParticao(particoes, "competicao")]).toEqual([competicao]);
  });
});
