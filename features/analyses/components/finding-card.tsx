import { ChevronIcon, CorrectionIcon, EyeIcon } from "@/components/ui/icons";
import { StatusBadge } from "./status-badge";
import type { FindingCardProps } from "../types/report";
import { fieldStatusLabels } from "../utils/status";

const fieldHasProblem = (status: string) =>
  status !== "presente" && status !== "nao_aplicavel";

export function FindingCard({ finding, canViewDocument, onViewLocation }: FindingCardProps) {
  const isCompliant = finding.status === "conforme";
  const problemFields = finding.fields.filter((field) => fieldHasProblem(field.status));
  const comparisons = finding.evidence.filter((evidence) => evidence.expected !== null);
  const evidenceHeading = isCompliant ? "Evidência de conformidade" : "Onde está no documento";
  const evidenceButtonLabel = isCompliant ? "Ver comprovação" : "Ver página";

  return (
    <details className="group min-w-0 bg-surface open:bg-background/20">
      <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] gap-3 px-4 py-4 outline-none hover:bg-surface-subtle/55 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus sm:px-5">
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2.5">
            <StatusBadge status={finding.status} />
            <code className="break-all text-[11px] text-text-subtle">{finding.rule_id}</code>
            <span className="text-xs text-text-muted">{finding.section_number !== null ? `Seção ${finding.section_number}` : "Achado geral"}</span>
          </span>
          <span className="mt-2 block wrap-break-word text-sm font-semibold leading-5 text-text">{finding.requirement}</span>
          <span className={`mt-1 block wrap-break-word text-sm leading-5 ${isCompliant ? "text-success" : "text-text-muted"}`}>{finding.message}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 self-center text-xs font-semibold text-text-subtle">
          <span className="hidden sm:inline">Ver detalhes</span>
          <ChevronIcon aria-hidden="true" className="size-4 group-open:rotate-90" />
        </span>
      </summary>

      <div className="border-t border-border px-4 py-4 sm:px-5">
        <div className="min-w-0 space-y-4">
          {!isCompliant && (finding.correction || problemFields.length > 0) && (
            <section aria-label="O que precisa ser revisado">
              <h4 className="text-xs font-semibold text-text-subtle">O que precisa ser revisado</h4>
              <ul className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-px overflow-hidden rounded-lg border border-border bg-border">
                {finding.correction && (
                  <li className="min-w-0 bg-accent-soft/40 p-3.5">
                    <h5 className="flex items-center gap-2 text-xs font-semibold text-accent-strong"><CorrectionIcon className="size-4" />Ação recomendada</h5>
                    <p className="mt-1.5 wrap-break-word text-sm leading-5 text-text">{finding.correction}</p>
                  </li>
                )}
                {problemFields.map((field, index) => (
                  <li key={`${field.field_id}-${index}`} className="flex min-w-0 flex-col gap-3 bg-surface p-3.5">
                    <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-text">{field.label}</p><p className="mt-0.5 text-xs font-semibold text-danger">{fieldStatusLabels[field.status]}</p>{field.correction && <p className="mt-1.5 wrap-break-word text-sm leading-5 text-text-muted">{field.correction}</p>}</div>
                    {field.page !== null && <button type="button" disabled={!canViewDocument} onClick={() => onViewLocation({ page: field.page!, text: field.evidence ?? field.correction ?? field.label, boundingBox: field.bounding_box, status: finding.status })} className="inline-flex min-h-9 items-center justify-center gap-2 self-start rounded-lg border border-border bg-surface-subtle px-3 py-2 text-xs font-semibold text-text outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"><EyeIcon className="size-3.5" />Página {field.page}</button>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!isCompliant && comparisons.length > 0 && (
            <section aria-label="Encontrado e esperado">
              <h4 className="text-xs font-semibold text-text-subtle">Encontrado × esperado</h4>
              <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,28rem),1fr))] gap-2">
                {comparisons.map((evidence, index) => (
                  <div key={`${evidence.page}-${index}`} className="min-w-0 overflow-hidden rounded-lg border border-border">
                    <p className="border-b border-border bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-text-muted">Página {evidence.page}</p>
                    <dl className="grid sm:grid-cols-2">
                      <div className="min-w-0 bg-danger-soft/55 px-3 py-2.5"><dt className="text-[11px] font-semibold text-danger">Encontrado</dt><dd className="mt-1 wrap-break-word font-mono text-sm text-text">{evidence.found || "Não identificado"}</dd></div>
                      <div className="min-w-0 border-t border-border bg-success-soft/55 px-3 py-2.5 sm:border-l sm:border-t-0"><dt className="text-[11px] font-semibold text-success">Esperado</dt><dd className="mt-1 wrap-break-word font-mono text-sm text-text">{evidence.expected}</dd></div>
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          )}

          {finding.evidence.length > 0 && (
            <section aria-label={evidenceHeading}>
              <h4 className={`text-xs font-semibold ${isCompliant ? "text-success" : "text-text-subtle"}`}>{evidenceHeading}</h4>
              <ul className={`mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-px overflow-hidden rounded-lg border ${isCompliant ? "border-success/25 bg-success/25" : "border-border bg-border"}`}>
                {finding.evidence.map((evidence, index) => (
                  <li key={`${evidence.page}-${index}`} className={`flex min-w-0 flex-col gap-3 p-3 ${isCompliant ? "bg-success-soft/30" : "bg-surface"}`}>
                    <div className="min-w-0 flex-1"><strong className={`text-xs ${isCompliant ? "text-success" : "text-accent-strong"}`}>Página {evidence.page}</strong><p className="mt-1 wrap-break-word text-sm leading-5 text-text-muted">{evidence.text}</p>{!isCompliant && evidence.correction && evidence.correction !== finding.correction && <p className="mt-1.5 border-l-2 border-accent pl-3 text-xs leading-5 text-text-muted"><strong className="text-text">Correção específica:</strong> {evidence.correction}</p>}</div>
                    <button type="button" disabled={!canViewDocument} onClick={() => onViewLocation({ page: evidence.page, text: evidence.text, boundingBox: evidence.bounding_box, status: finding.status })} className={`inline-flex min-h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border bg-surface px-3 py-2 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50 ${isCompliant ? "border-success/30 text-success hover:bg-success-soft" : "border-border text-text hover:bg-surface-subtle"}`}><EyeIcon className="size-3.5" />{evidenceButtonLabel}</button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-label="Base normativa" className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <div className="min-w-0"><h4 className="text-xs font-semibold text-text-subtle">Base normativa</h4><p className="mt-1 wrap-break-word text-sm leading-6 text-text-muted">{finding.normative_reference}</p></div>
            {finding.confidence !== null && <p className="shrink-0 text-xs text-text-subtle">Confiança da avaliação: {Math.round(finding.confidence * 100)}%</p>}
          </section>
        </div>
      </div>
    </details>
  );
}
