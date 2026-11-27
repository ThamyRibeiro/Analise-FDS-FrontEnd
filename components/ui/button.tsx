import type { ButtonProps, ButtonVariant } from "@/types/button";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover border-transparent shadow-sm shadow-primary/15",
  secondary:
    "border-border-strong bg-surface text-text hover:bg-surface-subtle",
  ghost:
    "border-transparent bg-transparent text-text-muted hover:bg-surface-subtle hover:text-text",
  danger: "border-danger/20 bg-danger-soft text-danger hover:bg-danger-soft/70",
};

export function Button({
  className = "",
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-9 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
