import { useRef } from "react";
import type { TabsProps } from "@/types/tabs";

export function Tabs<T extends string>({ id, label, items, value, onValueChange }: TabsProps<T>) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  return (
    <div role="tablist" aria-label={label} className="flex gap-1 border-b border-border">
      {items.map((item, index) => (
        <button
          key={item.value}
          ref={(element) => { buttons.current[index] = element; }}
          id={`${id}-tab-${item.value}`}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          aria-controls={`${id}-panel-${item.value}`}
          tabIndex={value === item.value ? 0 : -1}
          onClick={() => onValueChange(item.value)}
          onKeyDown={(event) => {
            let next = index;
            if (event.key === "ArrowRight") next = (index + 1) % items.length;
            else if (event.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = items.length - 1;
            else return;
            event.preventDefault();
            onValueChange(items[next].value);
            buttons.current[next]?.focus();
          }}
          className={`flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus sm:flex-none sm:px-5 ${
            value === item.value
              ? "border-accent text-accent-strong"
              : "border-transparent text-text-muted hover:bg-surface-subtle hover:text-text"
          }`}
        >
          {item.label}
          {item.count !== undefined && <span className="rounded-md bg-surface-subtle px-1.5 py-0.5 text-xs tabular-nums text-text-muted">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}
