"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "./button";
import { CloseIcon } from "./icons";
import type { ViewModalProps } from "@/types/view-modal";

export function ViewModal({ isOpen, title, onClose, children, wide = false, showFooter = true }: ViewModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { dialog.close(); document.body.style.overflow = overflow; };
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}
      className={`fixed inset-0 m-auto border border-border bg-surface p-0 text-text shadow-2xl backdrop:bg-overlay backdrop:backdrop-blur-sm ${wide ? "flex h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-7xl flex-col overflow-hidden rounded-xl sm:h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:rounded-2xl" : "max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-xl overflow-y-auto rounded-2xl"}`}
    >
      <header className={`flex items-center justify-between gap-4 border-b border-border bg-surface-subtle/40 ${wide ? "shrink-0 px-4 py-3 sm:px-5" : "px-6 py-4"}`}>
        <h2 id={titleId} className="text-base font-semibold">{title}</h2>
        <button ref={closeRef} type="button" aria-label="Fechar visualização" onClick={onClose} className="icon-button"><CloseIcon aria-hidden="true" className="size-4" /></button>
      </header>
      <div className={wide ? "min-h-0 flex-1 overflow-hidden" : "px-6 py-6"}>{children}</div>
      {showFooter && <footer className={`flex shrink-0 justify-end border-t border-border bg-surface-subtle/40 ${wide ? "px-4 py-2.5 sm:px-5" : "px-6 py-3"}`}>
        <Button variant="secondary" onClick={onClose}>Fechar</Button>
      </footer>}
    </dialog>
  );
}
