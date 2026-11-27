import type { RuleStatus } from "@/features/analyses/types/analysis";
import { statusClasses, statusLabels } from "@/features/analyses/utils/status";

export function StatusBadge({ status }: { status: RuleStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${statusClasses[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}
