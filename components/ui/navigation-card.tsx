import Link from "next/link";
import { ChevronIcon } from "@/components/ui/icons";
import { IconBadge } from "@/components/ui/icon-badge";
import type { NavigationCardProps } from "@/types/navigation-card";

export function NavigationCard({
  href,
  title,
  description,
  action,
  icon: Icon,
  tone = "blue",
}: NavigationCardProps) {
  return (
    <Link
      href={href}
      className={`home-access surface-panel group relative flex min-w-0 flex-col justify-center p-4 outline-none hover:border-accent/50 hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-focus sm:p-5 lg:p-6 ${tone === "blue" ? "border-t-accent/60" : "border-t-module-users/60"}`}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        <IconBadge tone={tone}>
          <Icon className="size-5" />
        </IconBadge>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold tracking-tight text-text sm:text-lg">
            {title}
          </h2>
          <p className="home-access-description mt-1 hidden text-sm leading-5 text-text-muted md:block">
            {description}
          </p>
        </div>
        <span className="hidden size-8 shrink-0 place-items-center rounded-full border border-border text-text-subtle group-hover:border-accent/40 group-hover:text-accent-strong sm:grid">
          <ChevronIcon className="size-4" />
        </span>
      </div>
      <span className="home-access-description mt-4 flex items-center gap-1.5 text-xs font-semibold text-accent-strong md:ml-15">
        {action}
        <ChevronIcon className="size-3" />
      </span>
    </Link>
  );
}
