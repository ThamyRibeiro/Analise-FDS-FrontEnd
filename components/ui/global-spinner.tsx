"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { LoaderIcon } from "@/components/ui/icons";
import type { GlobalSpinnerProps } from "@/types/global-spinner";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function GlobalSpinner({
  message = "Carregando...",
  fullScreen = false,
}: GlobalSpinnerProps) {
  const isClient = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const spinner = (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`${fullScreen ? "fixed inset-0 z-80" : "absolute inset-0 z-20 rounded-xl"} flex flex-col items-center justify-center bg-white/40 p-4 backdrop-blur-sm dark:bg-slate-900/40`}
    >
      <div className="flex max-w-full flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-center shadow-xl">
        <span
          aria-hidden="true"
          className="fds-spinner block size-8 text-primary dark:text-accent"
        >
          <LoaderIcon className="size-8" />
        </span>
        {message ? (
          <span className="text-sm font-semibold text-text-muted">
            {message}
          </span>
        ) : (
          <span className="sr-only">Carregando...</span>
        )}
      </div>
    </div>
  );
  if (fullScreen) return isClient ? createPortal(spinner, document.body) : null;
  return spinner;
}
