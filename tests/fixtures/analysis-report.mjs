// Synthetic data for isolated tests only; never imported by the application.
const titles = [
  "Identificação",
  "Identificação de perigos",
  "Composição e informações sobre os ingredientes",
  "Medidas de primeiros-socorros",
  "Medidas de combate a incêndio",
  "Medidas de controle para derramamento ou vazamento",
  "Manuseio e armazenamento",
  "Controle de exposição e proteção individual",
  "Propriedades físicas e químicas",
  "Estabilidade e reatividade",
  "Informações toxicológicas",
  "Informações ecológicas",
  "Considerações sobre destinação final",
  "Informações sobre transporte",
  "Informações sobre regulamentações",
  "Outras informações",
];
const statuses = [
  "conforme",
  "nao_conforme",
  "atencao",
  "revisao_humana",
  "nao_avaliavel",
];

export function createAnalysisFixture() {
  const findings = Array.from({ length: 39 }, (_, index) => ({
    rule_id: `FDS-TEST-${String(index + 1).padStart(3, "0")}`,
    status: statuses[index % statuses.length],
    section_number:
      index === 38 ? 17 : index % 8 === 0 ? null : (index % 16) + 1,
    message:
      index === 0
        ? "As 16 seções obrigatórias foram identificadas."
        : `Verificação ${index + 1}: confira as informações e as evidências da seção.`,
    requirement: `Requisito documental de teste ${index + 1}.`,
    normative_reference: `Referência normativa de teste ${index + 1}.`,
    correction: `Corrija a informação descrita na verificação ${index + 1}.`,
    evidence: [
      {
        page: (index % 29) + 1,
        text:
          index === 0
            ? "Evidência exclusiva: vaporização controlada."
            : `Trecho de evidência ${index + 1} para avaliação profissional.`,
        source_text: `Trecho-fonte ${index + 1}`,
        found: index === 1 ? "1.0" : `Valor encontrado ${index + 1}`,
        expected: index === 1 ? "1" : null,
        correction: index === 1 ? "Substitua 1.0 por 1." : null,
        bounding_box: null,
      },
    ],
    fields: [
      {
        field_id: `campo-${index + 1}`,
        label: index === 0 ? "Identificação química" : `Campo ${index + 1}`,
        status: "presente",
        page: 1,
        evidence:
          index === 0
            ? "Composição exclusiva: acetato de etila."
            : "Conteúdo textual do campo encontrado no documento.",
        correction: null,
        bounding_box: null,
      },
    ],
    confidence: null,
  }));
  return {
    api_version: "v1",
    rule_set_version: "2023.1-teste",
    overall_status: "nao_conforme",
    summary: Object.fromEntries([
      ["total", findings.length],
      ...statuses.map((status) => [
        status,
        findings.filter((finding) => finding.status === status).length,
      ]),
    ]),
    document: {
      size_bytes: 565000,
      page_count: 29,
      text_extraction_quality: "boa",
      text_page_count: 29,
      empty_page_count: 0,
      failed_page_count: 0,
      ocr_attempted_page_count: 0,
      ocr_page_count: 0,
      low_confidence_ocr_page_count: 0,
      ocr_average_confidence: null,
    },
    sections: titles.map((title, index) => ({
      number: index + 1,
      displayed_number: String(index + 1),
      title,
      start_page: index + 1,
      end_page: index + 2,
      numbering_matches: true,
    })),
    findings,
    warnings: [],
    ai_assistance: {
      enabled: false,
      attempted: 0,
      accepted: 0,
      estimated_cost_usd: null,
      assessments: [],
      rejections: [],
    },
  };
}
