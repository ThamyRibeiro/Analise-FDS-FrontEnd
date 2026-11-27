import type { ReactNode } from "react";

export type HeaderProps = { children: ReactNode };

export type UserMenuProps = {
  email?: string;
  isLoggingOut: boolean;
  onLogout: () => void;
};

export type IconBadgeProps = {
  children: ReactNode;
  tone?: "blue" | "cyan" | "violet" | "green";
  className?: string;
};
