import { SearchIcon } from "@/components/ui/icons";
import type { TableToolbarProps } from "@/types/table";

export function TableToolbar({
  icon: Icon,
  summary,
  searchLabel,
  searchValue,
  onSearchChange,
  isSearchDisabled = false,
}: TableToolbarProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-2.5">
      <div className="flex min-w-0 items-center gap-2.5 pl-1">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-accent/15 bg-accent-soft text-accent-strong">
          <Icon className="size-4.5" />
        </span>
        <p className="text-[13px] text-text-muted" aria-live="polite">{summary}</p>
      </div>
      <label className="flex h-11 w-full items-center gap-2 rounded-lg border border-border bg-background px-3 focus-within:border-accent focus-within:ring-2 focus-within:ring-focus/20 sm:w-72">
        <SearchIcon className="size-4 shrink-0 text-text-subtle" />
        <span className="sr-only">{searchLabel}</span>
        <input
          type="search"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchLabel}
          disabled={isSearchDisabled}
          className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-text-subtle disabled:opacity-50"
        />
      </label>
    </div>
  );
}
