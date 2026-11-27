import { ReportIcon, ShieldIcon } from "@/components/ui/icons";

export function DocumentArt({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative h-36 w-28 ${className}`}>
      <div className="absolute inset-0 translate-x-2 -rotate-6 rounded-xl border border-accent/15 bg-accent/5" />
      <div className="relative flex h-full flex-col rounded-xl border border-accent/25 bg-surface p-4 shadow-lg shadow-black/5">
        <div className="flex items-center justify-between text-accent-strong">
          <ReportIcon className="size-5" />
          <span className="text-[10px] font-bold">FDS</span>
        </div>
        <div className="mt-4 h-1.5 w-4/5 rounded-full bg-text-muted/25" />
        <div className="mt-2 h-1 w-full rounded-full bg-border" />
        <div className="mt-2 h-1 w-3/4 rounded-full bg-border" />
        <div className="mt-auto flex gap-1.5">
          {[1, 2, 3, 4].map((item) => (
            <span key={item} className="h-4 flex-1 rounded-sm bg-accent-soft" />
          ))}
        </div>
      </div>
      <span className="absolute -bottom-2 -right-3 grid size-10 place-items-center rounded-xl border border-accent/25 bg-accent-soft text-accent-strong shadow-sm">
        <ShieldIcon className="size-5" />
      </span>
    </div>
  );
}
