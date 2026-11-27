import { ReportIcon } from "@/components/ui/icons";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-white shadow-sm shadow-primary/20 ring-1 ring-inset ring-white/15">
        <ReportIcon className="size-5.5" />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-bold tracking-tight text-text">
            Análise FDS<span className="text-accent">.</span>
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-text-subtle">
            Inteligência documental
          </span>
        </span>
      )}
    </div>
  );
}
