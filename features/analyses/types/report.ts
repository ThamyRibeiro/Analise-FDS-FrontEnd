import type { AnalysisFinding, AnalysisResponse, RuleStatus } from "./analysis";

export type AnalysisReportProps = {
  result: AnalysisResponse;
  file: File | null;
  fileName?: string;
  onNewDocument: () => void;
};
export type FindingLocation = {
  page: number;
  text: string;
  boundingBox: [number, number, number, number] | null;
  status: RuleStatus;
};
export type FindingCardProps = {
  finding: AnalysisFinding;
  canViewDocument: boolean;
  onViewLocation: (location: FindingLocation) => void;
};
export type ReportTab = "findings" | "document";
export type FindingFilters = {
  query: string;
  status: RuleStatus | "all" | "action_required";
  section: number | "all" | "general";
};
export type IndexedFinding = {
  key: string;
  finding: AnalysisFinding;
  searchText: string;
};
export type FindingSectionOption = { number: number; title: string };
export type FindingFiltersProps = {
  filters: FindingFilters;
  sections: FindingSectionOption[];
  hasGeneralFindings: boolean;
  statuses: RuleStatus[];
  onChange: (filters: FindingFilters) => void;
  onReset: () => void;
};
export type DocumentOverviewProps = { result: AnalysisResponse };
