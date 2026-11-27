import { Button } from "@/components/ui/button";
import { ChevronIcon } from "@/components/ui/icons";
import { Select } from "@/components/ui/select";
import type { PaginationProps } from "@/types/pagination";

const defaultPageSizes = [6, 12, 24];

export function Pagination({
  label = "Paginação",
  page,
  pageSize,
  totalItems,
  pageSizes = defaultPageSizes,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize));
  const firstItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-text-muted">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span>{firstItem}–{lastItem} de {totalItems}</span>
        <div className="flex items-center gap-2">
          Por página
          <Select label="Por página" value={String(pageSize)} onChange={(value) => onPageSizeChange(Number(value))} options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))} dropdownMinWidth={120} className="w-18!" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="secondary" aria-label="Página anterior" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="px-3">
          <ChevronIcon aria-hidden="true" className="size-4 rotate-180" />
        </Button>
        <span className="min-w-24 text-center tabular-nums">Página {page} de {pageCount}</span>
        <Button variant="secondary" aria-label="Próxima página" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)} className="px-3">
          <ChevronIcon aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  );
}
