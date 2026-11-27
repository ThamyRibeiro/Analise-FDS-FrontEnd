import type { TablePanelProps } from "@/types/table";

export function TablePanel({ label, children, footer }: TablePanelProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-surface">
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className="relative min-h-0 flex-1 overflow-auto rounded-t-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
      >
        {children}
      </div>
      {footer && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-[11px] text-text-subtle">
          {footer}
        </div>
      )}
    </div>
  );
}
