import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type TableToolbarProps = {
  icon: LucideIcon;
  summary: ReactNode;
  searchLabel: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  isSearchDisabled?: boolean;
};

export type TablePanelProps = {
  label: string;
  children: ReactNode;
  footer?: ReactNode;
};
