import { Button } from "@/components/ui/button";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/select";
import type { FindingFiltersProps } from "../types/report";
import { hasFindingFilters } from "../utils/filter-findings";
import { statusLabels } from "../utils/status";
import type { RuleStatus } from "../types/analysis";

const controlClassName =
  "min-h-11 w-full min-w-0 rounded-lg border border-border bg-background/70 px-3 text-[13px] text-text outline-none hover:border-border-strong focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20 sm:min-h-9";

export function FindingFilters({
  filters,
  sections,
  hasGeneralFindings,
  statuses,
  onChange,
  onReset,
}: FindingFiltersProps) {
  return (
    <div className="grid grid-cols-2 items-end gap-2 border-b border-border bg-surface px-3 py-3 sm:px-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,1fr)_auto]">
      <label className="col-span-2 min-w-0 space-y-1.5 lg:col-span-1">
        <span className="block text-xs font-semibold text-text-muted">
          Buscar nos achados
        </span>
        <span className="relative block">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-subtle"
          />
          <input
            type="search"
            value={filters.query}
            placeholder="Texto, regra ou evidência"
            onChange={(event) =>
              onChange({ ...filters, query: event.target.value })
            }
            className={`${controlClassName} pl-9 placeholder:text-text-subtle`}
          />
        </span>
      </label>
      <div className="min-w-0 space-y-1.5">
        <span className="block text-xs font-semibold text-text-muted">
          Situação
        </span>
        <Select<RuleStatus | "all" | "action_required">
          label="Situação"
          value={filters.status}
          onChange={(status) => onChange({ ...filters, status })}
          options={[
            { value: "action_required", label: "Precisa de ação" },
            { value: "all", label: "Todas as situações" },
            ...statuses.map((status) => ({
              value: status,
              label: statusLabels[status],
            })),
          ]}
        />
      </div>
      <div className="min-w-0 space-y-1.5">
        <span className="block text-xs font-semibold text-text-muted">
          Seção
        </span>
        <Select
          label="Seção"
          value={String(filters.section)}
          dropdownMinWidth={320}
          onChange={(value) => {
            onChange({
              ...filters,
              section:
                value === "all" || value === "general" ? value : Number(value),
            });
          }}
          options={[
            { value: "all", label: "Todas as seções" },
            ...(hasGeneralFindings
              ? [{ value: "general", label: "Geral / sem seção específica" }]
              : []),
            ...sections.map((section) => ({
              value: String(section.number),
              label: `${section.number}. ${section.title}`,
            })),
          ]}
        />
      </div>
      <Button
        variant="ghost"
        onClick={onReset}
        disabled={!hasFindingFilters(filters)}
        className="col-span-2 lg:col-span-1"
      >
        <CloseIcon aria-hidden="true" className="size-4" /> Limpar filtros
      </Button>
    </div>
  );
}
