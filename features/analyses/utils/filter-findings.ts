import type { AnalysisFinding, AnalysisResponse } from "../types/analysis";
import type {
  FindingFilters,
  FindingSectionOption,
  IndexedFinding,
} from "../types/report";

export const defaultFindingFilters: FindingFilters = {
  query: "",
  status: "all",
  section: "all",
};

export const actionRequiredFindingFilters: FindingFilters = {
  ...defaultFindingFilters,
  status: "action_required",
};

function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function indexFindings(findings: AnalysisFinding[]): IndexedFinding[] {
  return findings.map((finding, index) => ({
    key: `${finding.rule_id}-${index}`,
    finding,
    searchText: normalizeText(
      [
        finding.rule_id,
        finding.message,
        finding.correction,
        finding.requirement,
        finding.normative_reference,
        ...finding.evidence.flatMap((evidence) => [
          evidence.text,
          evidence.source_text,
          evidence.found,
          evidence.expected ?? "",
          evidence.correction ?? "",
        ]),
        ...finding.fields.flatMap((field) => [
          field.field_id,
          field.label,
          field.evidence ?? "",
          field.correction ?? "",
        ]),
      ].join(" "),
    ),
  }));
}

export function filterFindings(
  index: IndexedFinding[],
  filters: FindingFilters,
) {
  const terms = normalizeText(filters.query)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return index.filter(({ finding, searchText }) => {
    if (filters.status === "action_required" && finding.status === "conforme")
      return false;
    if (
      filters.status !== "all" &&
      filters.status !== "action_required" &&
      finding.status !== filters.status
    )
      return false;
    if (filters.section === "general" && finding.section_number !== null)
      return false;
    if (
      typeof filters.section === "number" &&
      finding.section_number !== filters.section
    )
      return false;
    return terms.every((term) => searchText.includes(term));
  });
}

export function getFindingSections(
  result: AnalysisResponse,
): FindingSectionOption[] {
  // Include sections referenced by findings even when extraction did not identify them.
  const titles = new Map(
    result.sections.map((section) => [section.number, section.title]),
  );
  const sections = new Map<number, string>();
  for (const finding of result.findings) {
    if (
      finding.section_number !== null &&
      !sections.has(finding.section_number)
    ) {
      sections.set(
        finding.section_number,
        titles.get(finding.section_number) ?? `Seção ${finding.section_number}`,
      );
    }
  }
  return Array.from(sections, ([number, title]) => ({ number, title })).sort(
    (a, b) => a.number - b.number,
  );
}

export function hasFindingFilters(filters: FindingFilters) {
  return (
    filters.query.trim() !== "" ||
    filters.status !== "all" ||
    filters.section !== "all"
  );
}
