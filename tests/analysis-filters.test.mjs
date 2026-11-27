import test from "node:test";
import assert from "node:assert/strict";
import { createAnalysisFixture } from "./fixtures/analysis-report.mjs";
import {
  defaultFindingFilters,
  filterFindings,
  getFindingSections,
  hasFindingFilters,
  indexFindings,
} from "../features/analyses/utils/filter-findings.ts";

const result = createAnalysisFixture();
const original = JSON.stringify(result);
const index = indexFindings(result.findings);
const filter = (filters) =>
  filterFindings(index, { ...defaultFindingFilters, ...filters });

test("sem filtros preserva a ordem, as referências e todos os achados", () => {
  assert.deepEqual(
    filter({}).map((item) => item.finding),
    result.findings,
  );
  assert.equal(filter({})[0].finding, result.findings[0]);
});

test("busca ignora caixa, acentos e espaços; combina termos em qualquer ordem", () => {
  assert.equal(filter({ query: "  CONTROLADA   vaporizacao  " }).length, 1);
  assert.equal(
    filter({ query: "FDS-test-001" })[0].finding.rule_id,
    "FDS-TEST-001",
  );
  assert.equal(filter({ query: "16 secoes" }).length, 1);
});

test("busca inclui requisito, referência, campos e evidências", () => {
  for (const query of [
    "Requisito documental de teste 39",
    "Referência normativa de teste 39",
    "campo-39",
    "acetato de etila",
    "identificacao quimica",
  ]) {
    assert.equal(filter({ query }).length, 1, query);
  }
});

test("busca inclui valores encontrados, esperados e correções detalhadas", () => {
  for (const query of [
    "FDS-TEST-003 Valor encontrado 3",
    "substitua 1.0 por 1",
    "FDS-TEST-004 Corrija a informação descrita na verificação 4",
  ]) {
    assert.equal(filter({ query }).length, 1, query);
  }
});

test("todos os status podem ser filtrados", () => {
  for (const status of [
    "conforme",
    "nao_conforme",
    "atencao",
    "revisao_humana",
    "nao_avaliavel",
  ]) {
    assert.equal(filter({ status }).length, result.summary[status]);
    assert(filter({ status }).every((item) => item.finding.status === status));
  }
});

test("filtro de pendências oculta somente achados conformes", () => {
  const pending = filter({ status: "action_required" });
  assert.equal(pending.length, result.findings.length - result.summary.conforme);
  assert(pending.every((item) => item.finding.status !== "conforme"));
});

test("busca, situação e seção são combináveis", () => {
  assert.equal(
    filter({ query: "FDS-TEST-002", status: "nao_conforme", section: 2 })
      .length,
    1,
  );
  assert.equal(
    filter({ query: "FDS-TEST-002", status: "conforme", section: 2 }).length,
    0,
  );
  assert.equal(
    filter({ query: "FDS-TEST-002", status: "nao_conforme", section: 3 })
      .length,
    0,
  );
});

test("achados gerais e seções não identificadas continuam acessíveis", () => {
  assert.equal(filter({ section: "general" }).length, 5);
  assert(
    filter({ section: "general" }).every(
      (item) => item.finding.section_number === null,
    ),
  );
  assert.equal(filter({ section: 17 }).length, 1);
  assert.equal(getFindingSections(result).at(-1).number, 17);
});

test("opções de seção são ordenadas e sem duplicatas", () => {
  const sections = getFindingSections({
    ...result,
    sections: [...result.sections].reverse().concat(result.sections[0]),
  });
  assert.deepEqual(
    sections.map((section) => section.number),
    [2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17],
  );
});

test("seções identificadas sem achados não aparecem no filtro", () => {
  assert(!getFindingSections(result).some((section) => section.number === 1));
  assert.deepEqual(getFindingSections({ ...result, findings: [] }), []);
});

test("vazio e sem correspondência são estados válidos", () => {
  assert.deepEqual(filterFindings([], defaultFindingFilters), []);
  assert.equal(filter({ query: "zzzz-sem-correspondencia" }).length, 0);
  assert.equal(
    hasFindingFilters({ ...defaultFindingFilters, query: "   " }),
    false,
  );
  assert.equal(
    hasFindingFilters({ ...defaultFindingFilters, section: "general" }),
    true,
  );
});

test("filtrar não modifica o resultado original nem as chaves", () => {
  const selected = filter({ query: "FDS-TEST-039" })[0];
  assert.equal(selected.key, index.at(-1).key);
  assert.equal(JSON.stringify(result), original);
});
