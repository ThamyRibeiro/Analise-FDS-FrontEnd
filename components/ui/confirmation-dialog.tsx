"use client";

import { useEffect, useId, useRef } from "react";
import {
  AlertIcon,
  CheckIcon,
  CloseIcon,
  ShieldIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import type {
  ConfirmationDialogProps,
  ConfirmationDialogVariant,
} from "@/types/confirmation-dialog";

const variants: Record<
  ConfirmationDialogVariant,
  { icon: typeof ShieldIcon; className: string }
> = {
  neutral: {
    icon: ShieldIcon,
    className: "bg-accent-soft text-accent-strong ring-accent/15",
  },
  positive: {
    icon: CheckIcon,
    className: "bg-success-soft text-success ring-success/15",
  },
  destructive: {
    icon: AlertIcon,
    className: "bg-danger-soft text-danger ring-danger/15",
  },
};

export function ConfirmationDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancelar",
  variant = "neutral",
  isLoading = false,
  errorMessage,
  onCancel,
  onConfirm,
}: ConfirmationDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    (variant === "destructive" ? cancelRef : confirmRef).current?.focus();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, variant]);

  const { icon: Icon, className } = variants[variant];

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={isLoading}
      onCancel={(event) => {
        event.preventDefault();
        if (!isLoading) onCancel();
      }}
      onClick={(event) => {
        if (isLoading || event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onCancel();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-105 overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-text shadow-2xl backdrop:bg-overlay backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <span
            className={`grid size-12 place-items-center rounded-2xl ring-1 ring-inset ${className}`}
          >
            <Icon className="size-6" />
          </span>
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="icon-button disabled:opacity-40"
            aria-label="Fechar confirmação"
          >
            <CloseIcon className="size-4.5" />
          </button>
        </div>
        <h2 id={titleId} className="mt-5 text-xl font-semibold tracking-tight">
          {title}
        </h2>
        <p
          id={descriptionId}
          className="mt-2 text-sm leading-6 text-text-muted"
        >
          {description}
        </p>
        {errorMessage && (
          <p
            className="mt-4 rounded-xl border border-danger/20 bg-danger-soft px-3 py-2.5 text-sm leading-5 text-danger"
            role="alert"
          >
            {errorMessage}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-border bg-background/50 px-6 py-4">
        <Button
          ref={cancelRef}
          variant="secondary"
          onClick={onCancel}
          disabled={isLoading}
        >
          {cancelLabel}
        </Button>
        <Button
          ref={confirmRef}
          variant={variant === "destructive" ? "danger" : "primary"}
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading ? "Aguarde..." : confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
