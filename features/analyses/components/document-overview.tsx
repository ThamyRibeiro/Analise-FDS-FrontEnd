import { FileIcon } from "@/components/ui/icons";
import type { DocumentOverviewProps } from "../types/report";

export function DocumentOverview({ result }: DocumentOverviewProps) {
  const metrics = [
    { label: "Qualidade", value: result.document.text_extraction_quality },
    { label: "Páginas com texto", value: result.document.text_page_count },
    { label: "Páginas via OCR", value: result.document.ocr_page_count },
    { label: "Falhas de leitura", value: result.document.failed_page_count },
  ];

  return (
    <div className="space-y-4">
      <section aria-labelledby="reading-title" className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-accent-soft text-accent-strong"><FileIcon aria-hidden="true" className="size-4" /></span>
          <div><h2 id="reading-title" className="font-semibold text-text">Qualidade da leitura</h2><p className="text-xs text-text-muted">Extração e OCR</p></div>
        </div>
        <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label}><dt className="text-xs text-text-muted">{metric.label}</dt><dd className="mt-1 text-lg font-semibold capitalize text-text">{metric.value}</dd></div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="sections-title" className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div><h2 id="sections-title" className="font-semibold text-text">Seções identificadas</h2><p className="mt-1 text-sm text-text-muted">{result.sections.length} de 16 seções encontradas</p></div>
          <span className="text-xs text-text-subtle">Localização no documento</span>
        </div>
        {result.sections.length === 0 ? (
          <p className="rounded-lg bg-surface-subtle p-4 text-sm text-text-muted">Nenhuma seção foi identificada. Consulte os achados e os avisos de leitura.</p>
        ) : (
          <div className="grid gap-2 md:grid-cols-2">
            {result.sections.map((section, index) => (
              <div
                key={`${section.number}-${section.start_page}-${index}`}
                className="flex min-h-14 min-w-0 items-center gap-3 border-b border-border px-1 py-2.5 text-left"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-background text-xs font-bold text-text">{section.displayed_number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block wrap-break-word text-sm font-medium text-text">{section.title}</span>
                  <span className="text-xs text-text-subtle">{section.start_page === section.end_page ? `Página ${section.start_page}` : `Páginas ${section.start_page}–${section.end_page}`}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
