"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CloseIcon,
  ChevronIcon,
  ReportIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { useLayoutStore } from "@/stores/layout-store";

const navigation = [
  {
    href: "/analises",
    label: "Analisar FDS",
    detail: "Documento e evidências",
    icon: ReportIcon,
  },
  {
    href: "/usuarios",
    label: "Usuários",
    detail: "Contas da plataforma",
    icon: UsersIcon,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = useLayoutStore((state) => state.isSidebarOpen);
  const closeSidebar = useLayoutStore((state) => state.closeSidebar);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      id="app-sidebar"
      aria-label="Menu lateral"
      onCancel={(event) => {
        event.preventDefault();
        closeSidebar();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX > rect.right ||
          event.clientY > rect.bottom ||
          event.clientX < rect.left ||
          event.clientY < rect.top
        )
          closeSidebar();
      }}
      className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(304px,88vw)] max-w-none flex-col border-0 border-r border-border bg-surface p-0 text-text shadow-2xl open:flex backdrop:bg-overlay backdrop:backdrop-blur-sm"
    >
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-border px-5">
        <Logo />
        <button
          type="button"
          onClick={closeSidebar}
          className="icon-button"
          aria-label="Fechar menu lateral"
        >
          <CloseIcon className="size-5" />
        </button>
      </div>
      <nav
        className="flex-1 space-y-2 overflow-y-auto px-3 py-5"
        aria-label="Navegação principal"
      >
        {navigation.map(({ href, label, detail, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={closeSidebar}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl border px-3 py-3.5 outline-none focus-visible:ring-2 focus-visible:ring-focus ${active ? "border-accent/25 bg-accent-soft text-accent-strong" : "border-transparent text-text-muted hover:bg-surface-subtle"}`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl ${active ? "bg-accent/10" : "bg-surface-subtle"}`}
              >
                <Icon className="size-4.75" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="mt-0.5 block text-[11px] text-text-subtle">
                  {detail}
                </span>
              </span>
              <ChevronIcon className="size-3.5" />
            </Link>
          );
        })}
      </nav>
      <div className="m-4 rounded-xl border border-border bg-background/65 p-4">
        <ShieldIcon className="mb-3 size-5 text-accent-strong" />
        <p className="text-xs font-semibold">Apoio à sua avaliação</p>
        <p className="mt-1.5 text-xs leading-5 text-text-subtle">
          A decisão final permanece com o profissional de química.
        </p>
      </div>
    </dialog>
  );
}
