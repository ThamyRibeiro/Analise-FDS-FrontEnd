"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ChevronIcon } from "./icons";
import type { SelectPosition, SelectProps } from "@/types/select";

const MARGIN = 8;
const GAP = 6;

export function Select<T extends string>({ label, value, options, onChange, disabled = false, placeholder = "Selecione...", className = "", dropdownMinWidth }: SelectProps<T>) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const typeahead = useRef({ text: "", time: 0 });
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState<SelectPosition>({ left: 0, top: 0, width: 0, maxHeight: 260 });
  const selected = options.find((option) => option.value === value);
  const active = Math.min(activeIndex, options.length - 1);

  const updatePosition = useCallback(() => {
    if (!trigger.current) return;
    const rect = trigger.current.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, dropdownMinWidth ?? rect.width), window.innerWidth - MARGIN * 2);
    const below = window.innerHeight - rect.bottom - MARGIN - GAP;
    const above = rect.top - MARGIN - GAP;
    const desiredHeight = Math.min(260, options.length * 44 + 8);
    const up = below < desiredHeight && above > below;
    setPosition({
      left: Math.max(MARGIN, Math.min(rect.left, window.innerWidth - width - MARGIN)),
      width,
      maxHeight: Math.max(0, Math.min(260, up ? above : below)),
      ...(up ? { bottom: window.innerHeight - rect.top + GAP } : { top: rect.bottom + GAP }),
    });
  }, [dropdownMinWidth, options.length]);

  function openMenu(index = Math.max(0, options.findIndex((option) => option.value === value))) {
    if (disabled || options.length === 0) return;
    updatePosition();
    setActiveIndex(index);
    typeahead.current = { text: "", time: 0 };
    setOpen(true);
  }

  function choose(index: number) {
    if (!options[index]) return;
    onChange(options[index].value);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      const target = event.target as Node | null;
      if (target && !trigger.current?.contains(target) && !popup.current?.contains(target)) setOpen(false);
    }
    function scroll(event: Event) {
      if (popup.current?.contains(event.target as Node)) return;
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 64 || rect.top > window.innerHeight) setOpen(false);
      else updatePosition();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open || !popup.current) return;
    const menu = popup.current;
    const option = menu.querySelectorAll<HTMLElement>("[role=option]")[active];
    if (!option) return;
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = option.offsetTop + option.offsetHeight - menu.clientHeight;
    }
  }, [open, active]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open && active >= 0 ? `${id}-option-${active}` : undefined}
        disabled={disabled || options.length === 0}
        title={selected?.label}
        onClick={() => open ? setOpen(false) : openMenu()}
        onKeyDown={(event) => {
          if (event.key === "Tab") { setOpen(false); return; }
          if (event.key === "Escape") { if (open) { event.preventDefault(); event.stopPropagation(); setOpen(false); } return; }
          if (["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            if (!open) { openMenu(event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : undefined); return; }
            if (event.key === "Enter" || event.key === " ") choose(active);
            else if (event.key === "Home") setActiveIndex(0);
            else if (event.key === "End") setActiveIndex(options.length - 1);
            else setActiveIndex(Math.max(0, Math.min(options.length - 1, active + (event.key === "ArrowDown" ? 1 : -1))));
            return;
          }
          if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
            event.preventDefault();
            const time = Date.now();
            const query = (time - typeahead.current.time < 600 ? typeahead.current.text : "") + event.key;
            typeahead.current = { text: query, time };
            const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
            const match = options.findIndex((option) => normalize(option.label).startsWith(normalize(query)));
            if (match >= 0) { if (!open) openMenu(match); else setActiveIndex(match); typeahead.current = { text: query, time }; }
          }
        }}
        className={`flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-lg border bg-background/70 px-3 text-left text-[13px] text-text outline-none hover:border-border-strong focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-9 ${open ? "border-accent ring-2 ring-accent/20" : "border-border"} ${className}`}
      >
        <span className="min-w-0 flex-1 truncate">{selected?.label ?? placeholder}</span>
        <ChevronIcon aria-hidden="true" className={`size-4 shrink-0 text-text-subtle ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>
      {open && createPortal(
        <div ref={popup} id={`${id}-list`} role="listbox" aria-label={label} style={position} className="fixed z-40 overflow-y-auto overscroll-contain rounded-lg border border-border bg-surface p-1 shadow-xl shadow-black/15">
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={value === option.value}
              onPointerDown={(event) => event.preventDefault()}
              onPointerMove={() => setActiveIndex(index)}
              onClick={() => choose(index)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-[13px] sm:min-h-9 ${index === active ? "bg-surface-subtle" : ""} ${value === option.value ? "font-semibold text-accent-strong" : "text-text-muted"}`}
            >
              <span className="min-w-0 flex-1 wrap-break-word">{option.label}</span>
              {value === option.value && <CheckIcon aria-hidden="true" className="size-4 shrink-0" />}
            </div>
          ))}
        </div>, document.body,
      )}
    </>
  );
}
