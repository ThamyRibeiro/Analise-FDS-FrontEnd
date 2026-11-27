import type { IconBadgeProps } from "@/types/layout";

const tones = {
  blue: "bg-accent-soft text-accent-strong ring-accent/15",
  cyan: "bg-module-users-soft text-module-users ring-module-users/15",
  violet:
    "bg-module-standard-soft text-module-standard ring-module-standard/15",
  green: "bg-module-privacy-soft text-module-privacy ring-module-privacy/15",
};

export function IconBadge({
  children,
  tone = "blue",
  className = "",
}: IconBadgeProps) {
  return (
    <span
      className={`grid size-11 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
