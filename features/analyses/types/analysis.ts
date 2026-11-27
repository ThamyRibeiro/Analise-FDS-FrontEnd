export type RuleStatus =
  | "conforme"
  | "nao_conforme"
  | "atencao"
  | "revisao_humana"
  | "nao_avaliavel";

export type RuleFieldStatus =
  | "presente"
  | "vazio"
  | "nao_aplicavel"
  | "nao_disponivel"
  | "ausente"
  | "nao_identificado";

export type AnalysisEvidence = {
  page: number;
  text: string;
  source_text: string;
  found: string;
  expected: string | null;
  correction: string | null;
  bounding_box: [number, number, number, number] | null;
};

export type AnalysisField = {
  field_id: string;
  label: string;
  status: RuleFieldStatus;
  page: number | null;
  evidence: string | null;
  correction: string | null;
  bounding_box: [number, number, number, number] | null;
};

export type AnalysisFinding = {
  rule_id: string;
  status: RuleStatus;
  section_number: number | null;
  requirement: string;
  normative_reference: string;
  message: string;
  correction: string | null;
  evidence: AnalysisEvidence[];
  fields: AnalysisField[];
  confidence: number | null;
};

export type AnalysisResponse = {
  api_version: "v1";
  rule_set_version: string;
  overall_status: RuleStatus;
  summary: Record<RuleStatus | "total", number> & { conformity_percent?: number };
  document: {
    size_bytes: number;
    page_count: number;
    text_extraction_quality: "boa" | "parcial" | "insuficiente";
    text_page_count: number;
    empty_page_count: number;
    failed_page_count: number;
    ocr_attempted_page_count: number;
    ocr_page_count: number;
    low_confidence_ocr_page_count: number;
    ocr_average_confidence: number | null;
  };
  sections: Array<{
    number: number;
    displayed_number: string;
    title: string;
    start_page: number;
    end_page: number;
    numbering_matches: boolean;
  }>;
  findings: AnalysisFinding[];
  warnings: Array<{
    code: string;
    message: string;
    pages: number[];
  }>;
  ai_assistance: {
    enabled: boolean;
    attempted: number;
    accepted: number;
    estimated_cost_usd: number | null;
    assessments: unknown[];
    rejections: unknown[];
  };
};
