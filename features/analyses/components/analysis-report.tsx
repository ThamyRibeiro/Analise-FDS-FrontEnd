"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertIcon, DownloadIcon, LoaderIcon, SearchIcon, UploadIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { Tabs } from "@/components/ui/tabs";
import { DocumentOverview } from "./document-overview";
import { FindingCard } from "./finding-card";
import { FindingFilters } from "./finding-filters";
import { PdfEvidenceViewer } from "./pdf-evidence-viewer";
import { StatusBadge } from "./status-badge";
import { generateReviewedPdf } from "../services/analysis-service";
import { ApiClientError } from "@/lib/api/api-error";
import type { RuleStatus } from "../types/analysis";
import type { AnalysisReportProps, FindingFilters as Filters, FindingLocation, ReportTab } from "../types/report";
import { actionRequiredFindingFilters, defaultFindingFilters, filterFindings, getFindingSections, hasFindingFilters, indexFindings } from "../utils/filter-findings";
import { statusLabels, statusMarkerClasses } from "../utils/status";

const summaryOrder: RuleStatus[] = ["nao_conforme", "revisao_humana", "atencao", "nao_avaliavel", "conforme"];

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AnalysisReport({ result, file, fileName, onNewDocument }: AnalysisReportProps) {
  const router = useRouter();
  const tabsId = useId();
  const findingsHeading = useRef<HTMLHeadingElement>(null);
  const [tab, setTab] = useState<ReportTab>("findings");
  const [filters, setFilters] = useState<Filters>(() =>
    result.findings.some((finding) => finding.status !== "conforme")
      ? actionRequiredFindingFilters
      : defaultFindingFilters,
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [downloadState, setDownloadState] = useState<"idle" | "loading" | "error">("idle");
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<FindingLocation | null>(null);
  const index = useMemo(() => indexFindings(result.findings), [result.findings]);
  const sections = useMemo(() => getFindingSections(result), [result]);
  const statuses = summaryOrder.filter((status) => result.findings.some((finding) => finding.status === status));
  const filtered = useMemo(() => filterFindings(index, filters), [index, filters]);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const visibleFindings = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const needsQualityReview = result.document.text_extraction_quality !== "boa";
  const isFiltered = hasFindingFilters(filters);
  const conformityPercent = result.summary.conformity_percent ?? (
    result.summary.total > 0
      ? Math.round((1000 * result.summary.conforme) / result.summary.total) / 10
      : 0
  );

  function changeFilters(next: Filters) {
    setFilters(next);
    setPage(1);
  }

  function focusFindings() {
    requestAnimationFrame(() => {
      findingsHeading.current?.focus({ preventScroll: true });
      findingsHeading.current?.parentElement?.scrollIntoView({ block: "start" });
    });
  }

  async function downloadReviewedPdf() {
    if (!file || downloadState === "loading") return;
    setDownloadState("loading");
    setDownloadError(null);
    try {
      const blob = await generateReviewedPdf(file);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "fds-revisada.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      setDownloadState("idle");
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        router.replace("/login?session=expired");
        return;
      }
      setDownloadState("error");
      setDownloadError(error instanceof ApiClientError ? error.message : "Não foi possível gerar o PDF revisado. Tente novamente.");
    }
  }

  return (
    <div className="space-y-4">
      <section aria-label="Resumo da análise" className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div className="min-w-0 flex-1 basis-64">
            <div className="flex flex-wrap items-center gap-3"><h1 className="font-semibold text-text">Resultado da análise</h1><StatusBadge status={result.overall_status} /></div>
            {fileName && <p className="mt-2 break-all text-xs leading-5 text-text-muted">{fileName}</p>}
            <p className="mt-2 wrap-break-word text-xs leading-5 text-text-muted">{result.summary.total} regras avaliadas · Conjunto normativo {result.rule_set_version}</p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="text-xs text-text-muted">{result.document.page_count} páginas · {formatBytes(result.document.size_bytes)}</p>
            <div className="flex flex-wrap gap-2">
              <Button disabled={!file || downloadState === "loading"} onClick={downloadReviewedPdf}>
                {downloadState === "loading" ? <LoaderIcon aria-hidden="true" className="fds-spinner size-4" /> : <DownloadIcon aria-hidden="true" className="size-4" />}
                {downloadState === "loading" ? "Gerando PDF..." : "Baixar PDF revisado"}
              </Button>
              <Button variant="secondary" disabled={downloadState === "loading"} onClick={onNewDocument}><UploadIcon aria-hidden="true" className="size-4" />Novo documento</Button>
            </div>
            <p className="max-w-sm text-left text-[11px] leading-4 text-text-subtle sm:text-right">O arquivo original fica disponível somente enquanto esta tela estiver aberta.</p>
          </div>
        </div>
        <div className="border-t border-border px-4 py-3 sm:px-5" aria-label="Percentual de regras conformes">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-sm font-semibold text-text">Regras conformes: {conformityPercent.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% de 100%</p>
            <p className="text-xs text-text-muted">{result.summary.conforme} de {result.summary.total} regras</p>
          </div>
          <div role="progressbar" aria-label="Regras conformes" aria-valuemin={0} aria-valuemax={100} aria-valuenow={conformityPercent} className="mt-2 h-2 overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-success" style={{ width: `${conformityPercent}%` }} />
          </div>
          <p className="mt-1.5 text-[11px] leading-4 text-text-subtle">Atenção, revisão humana e itens não avaliáveis não entram como conformes. Este percentual não é uma nota de aprovação da FDS.</p>
        </div>
        <div className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-5">
          {summaryOrder.map((status) => (
            <div
              key={status}
              className="flex items-center gap-3 bg-surface px-4 py-3 last:col-span-2 sm:last:col-span-1"
            >
              <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${statusMarkerClasses[status]}`} />
              <span><strong className="block text-lg leading-none tabular-nums text-text">{result.summary[status]}</strong><span className="mt-1 block text-xs text-text-muted">{statusLabels[status]}</span></span>
            </div>
          ))}
        </div>
        {!file && <p className="border-t border-border bg-warning-soft px-4 py-2 text-xs text-warning-strong sm:px-5" role="alert">O arquivo original não está mais disponível. Selecione-o novamente para gerar o PDF revisado.</p>}
        {downloadError && <p className="flex items-start gap-2 border-t border-border bg-danger-soft px-4 py-2 text-xs leading-5 text-danger sm:px-5" role="alert"><AlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{downloadError}</p>}
      </section>

      {(needsQualityReview || result.warnings.length > 0) && (
        <section className="rounded-xl border border-warning/30 bg-warning-soft p-4" aria-labelledby="quality-title">
          <div className="flex gap-3">
            <AlertIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning-strong" />
            <div className="min-w-0 wrap-break-word">
              <h2 id="quality-title" className="text-sm font-semibold text-warning-strong">A leitura do documento exige atenção</h2>
              {needsQualityReview && <p className="mt-1 text-sm leading-6 text-warning-strong/90">A qualidade da extração foi classificada como {result.document.text_extraction_quality}. Revise as evidências antes de concluir a avaliação.</p>}
              {result.warnings.length > 0 && (
                <ul className="mt-2 space-y-2 text-sm text-warning-strong/90">
                  {result.warnings.map((warning, warningIndex) => <li key={`${warning.code}-${warningIndex}`}><strong>{warning.code}:</strong> {warning.message}{warning.pages.length > 0 && ` (páginas ${warning.pages.join(", ")})`}</li>)}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <Tabs<ReportTab>
          id={tabsId}
          label="Detalhes do resultado"
          value={tab}
          onValueChange={setTab}
          items={[{ value: "findings", label: "Achados", count: result.findings.length }, { value: "document", label: "Documento e seções" }]}
        />
        <div id={`${tabsId}-panel-findings`} role="tabpanel" aria-labelledby={`${tabsId}-tab-findings`} hidden={tab !== "findings"} className="scroll-mt-24">
          <h2 ref={findingsHeading} tabIndex={-1} className="sr-only scroll-mt-24">Achados da análise</h2>
          <FindingFilters filters={filters} sections={sections} statuses={statuses} hasGeneralFindings={result.findings.some((finding) => finding.section_number === null)} onChange={changeFilters} onReset={() => changeFilters(defaultFindingFilters)} />
          <p role="status" aria-live="polite" aria-atomic="true" className="border-b border-border bg-background/40 px-4 py-2 text-xs text-text-muted">
            <strong className="font-semibold text-text">{filtered.length}</strong> de {result.findings.length} achados{isFiltered ? " correspondem aos filtros" : " no documento"} · Página {currentPage} de {Math.max(1, Math.ceil(filtered.length / pageSize))}
          </p>
          {visibleFindings.length > 0 ? (
            <div className="divide-y divide-border">
              {visibleFindings.map(({ key, finding }) => <FindingCard key={key} finding={finding} canViewDocument={Boolean(file)} onViewLocation={setSelectedLocation} />)}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border-strong bg-surface px-4 py-8 text-center">
              <SearchIcon aria-hidden="true" className="mx-auto size-6 text-text-subtle" />
              <h3 className="mt-3 text-sm font-semibold text-text">{isFiltered ? "Nenhum achado para estes filtros" : "Nenhum achado retornado"}</h3>
              <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-text-muted">{isFiltered ? "Tente outro termo ou remova os filtros para ver todos os achados." : "Consulte os dados do documento e os avisos de leitura. A ausência de achados não confirma conformidade."}</p>
              {isFiltered && <Button variant="secondary" className="mt-4" onClick={() => changeFilters(defaultFindingFilters)}>Ver todos os achados</Button>}
            </div>
          )}
          <Pagination
            label="Paginação dos achados"
            page={currentPage}
            pageSize={pageSize}
            totalItems={filtered.length}
            onPageChange={(nextPage) => { setPage(nextPage); focusFindings(); }}
            onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          />
        </div>
        <div id={`${tabsId}-panel-document`} role="tabpanel" aria-labelledby={`${tabsId}-tab-document`} hidden={tab !== "document"} tabIndex={0} className="bg-background/30 p-3 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus sm:p-4">
          <DocumentOverview result={result} />
        </div>
      </div>
      {file && <PdfEvidenceViewer file={file} location={selectedLocation} onClose={() => setSelectedLocation(null)} />}
    </div>
  );
}
