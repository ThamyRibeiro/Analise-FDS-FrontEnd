import type { LucideIcon } from "lucide-react";

export type NavigationCardProps = {
  href: string;
  title: string;
  description: string;
  action: string;
  icon: LucideIcon;
  tone?: "blue" | "cyan";
};
