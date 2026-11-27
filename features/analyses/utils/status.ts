import type {
  RuleFieldStatus,
  RuleStatus,
} from "@/features/analyses/types/analysis";

export const statusLabels: Record<RuleStatus, string> = {
  conforme: "Conforme",
  nao_conforme: "Não conforme",
  atencao: "Atenção",
  revisao_humana: "Revisão humana",
  nao_avaliavel: "Não avaliável",
};

export const statusClasses: Record<RuleStatus, string> = {
  conforme: "border-success/25 bg-success-soft text-success",
  nao_conforme: "border-danger/25 bg-danger-soft text-danger",
  atencao: "border-warning/25 bg-warning-soft text-warning-strong",
  revisao_humana: "border-review/25 bg-review-soft text-review",
  nao_avaliavel:
    "border-neutral-status/25 bg-neutral-status-soft text-neutral-status",
};

export const statusMarkerClasses: Record<RuleStatus, string> = {
  conforme: "bg-success",
  nao_conforme: "bg-danger",
  atencao: "bg-warning",
  revisao_humana: "bg-review",
  nao_avaliavel: "bg-neutral-status",
};

export const fieldStatusLabels: Record<RuleFieldStatus, string> = {
  presente: "Presente",
  vazio: "Vazio",
  nao_aplicavel: "Não aplicável",
  nao_disponivel: "Não disponível",
  ausente: "Ausente",
  nao_identificado: "Não identificado",
};
