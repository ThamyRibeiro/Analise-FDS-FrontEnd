"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronIcon, LogoutIcon, UserIcon } from "@/components/ui/icons";
import type { UserMenuProps } from "@/types/layout";

export function UserMenu({ email, isLoggingOut, onLogout }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const name = email?.split("@")[0] ?? "Minha conta";

  useEffect(() => {
    if (!isOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Abrir menu do usuário"
        aria-expanded={isOpen}
        aria-controls="user-menu"
        className="flex h-10 items-center gap-2 rounded-full border border-border bg-background/60 p-1 outline-none hover:border-accent/45 focus-visible:ring-2 focus-visible:ring-focus sm:pr-3"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-white ring-2 ring-primary/15">
          {email ? email[0].toUpperCase() : <UserIcon className="size-4" />}
        </span>
        <span className="hidden max-w-36 truncate text-[13px] font-semibold text-text md:block">
          {name}
        </span>
        <ChevronIcon
          className={`hidden size-3.5 text-text-subtle md:block ${isOpen ? "-rotate-90" : "rotate-90"}`}
        />
      </button>
      {isOpen && (
        <div
          id="user-menu"
          className="absolute right-0 top-12 w-[min(300px,calc(100vw-24px))] rounded-2xl border border-border bg-surface p-1.5 shadow-xl shadow-black/15"
        >
          <div className="px-3 py-3.5">
            <p className="text-xs text-text-subtle">Sua conta</p>
            <p className="mt-1 break-all text-sm font-semibold text-text">
              {email ?? "Carregando usuário..."}
            </p>
          </div>
          <div className="mx-2 border-t border-border" />
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={() => {
              setIsOpen(false);
              triggerRef.current?.focus();
              onLogout();
            }}
            className="mt-1 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-danger outline-none hover:bg-danger-soft focus-visible:ring-2 focus-visible:ring-focus"
          >
            <LogoutIcon className="size-4.5" /> Sair da conta
          </button>
        </div>
      )}
    </div>
  );
}
