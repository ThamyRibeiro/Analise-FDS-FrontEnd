"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronIcon, HomeIcon, MenuIcon } from "@/components/ui/icons";
import { ThemeControl } from "@/components/layout/theme-control";
import { useLayoutStore } from "@/stores/layout-store";
import type { HeaderProps } from "@/types/layout";

const routeNames: Record<string, string> = {
  home: "Início",
  analises: "Analisar FDS",
  usuarios: "Usuários",
};

export function Header({ children }: HeaderProps) {
  const pathname = usePathname();
  const toggleSidebar = useLayoutStore((state) => state.toggleSidebar);
  const isSidebarOpen = useLayoutStore((state) => state.isSidebarOpen);
  const routeName = routeNames[pathname.split("/")[1]] ?? "Análise FDS";

  return (
    <header className="app-header fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border bg-surface px-3 sm:px-5 lg:px-7">
      <div className="flex min-w-0 items-center gap-1 sm:gap-2">
        <button type="button" onClick={toggleSidebar} aria-label={isSidebarOpen ? "Fechar menu lateral" : "Abrir menu lateral"} aria-expanded={isSidebarOpen} aria-controls="app-sidebar" className="icon-button">
          <MenuIcon className="size-5" />
        </button>
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
        <nav aria-label="Localização" className="flex min-w-0 items-center gap-1 sm:gap-3">
          <Link href="/home" aria-label="Ir para a página inicial" aria-current={pathname === "/home" ? "page" : undefined} className={`icon-button ${pathname === "/home" ? "bg-accent-soft text-accent-strong" : ""}`}>
            <HomeIcon className="size-4.75" />
          </Link>
          <ChevronIcon className="size-3.5 shrink-0 text-text-subtle" />
          <span aria-current="page" title={routeName} className="flex min-w-0 items-center gap-2 rounded-full border border-border bg-background/65 px-2.5 py-1.5 text-xs font-semibold text-text sm:px-3.5 sm:text-[13px]">
            <span className="size-1.5 shrink-0 rounded-full bg-accent" />
            <span className="truncate">{routeName}</span>
          </span>
        </nav>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <ThemeControl />
        <span className="hidden h-5 w-px bg-border sm:block" />
        {children}
      </div>
    </header>
  );
}
