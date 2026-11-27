"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertIcon,
  FitIcon,
  LocateIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/components/ui/icons";
import { ViewModal } from "@/components/ui/view-modal";
import type { FindingLocation } from "../types/report";
import type { RuleStatus } from "../types/analysis";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";

type PdfEvidenceViewerProps = {
  file: File;
  location: FindingLocation | null;
  onClose: () => void;
};

type PageSize = { width: number; height: number };

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;
const RENDER_SCALE = 2.5;

const evidencePresentation: Record<RuleStatus, {
  asideTitle: string;
  iconClassName: string;
  markerLabel: string;
  modalTitle: string;
}> = {
  conforme: {
    asideTitle: "Evidência de conformidade",
    iconClassName: "text-success",
    markerLabel: "Trecho que comprova a conformidade",
    modalTitle: "Comprovação",
  },
  nao_conforme: {
    asideTitle: "Evidência da não conformidade",
    iconClassName: "text-danger",
    markerLabel: "Trecho relacionado à não conformidade",
    modalTitle: "Não conformidade",
  },
  atencao: {
    asideTitle: "Evidência do alerta",
    iconClassName: "text-warning-strong",
    markerLabel: "Trecho que exige atenção",
    modalTitle: "Alerta",
  },
  revisao_humana: {
    asideTitle: "Evidência para revisão",
    iconClassName: "text-review",
    markerLabel: "Trecho que exige revisão humana",
    modalTitle: "Revisão humana",
  },
  nao_avaliavel: {
    asideTitle: "Trecho não avaliável",
    iconClassName: "text-neutral-status",
    markerLabel: "Trecho que não pôde ser avaliado",
    modalTitle: "Item não avaliável",
  },
};

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

export function PdfEvidenceViewer({ file, location, onClose }: PdfEvidenceViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [pageSize, setPageSize] = useState<PageSize | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!location) return;
    const currentLocation = location;

    let cancelled = false;
    let worker: Worker | null = null;
    let renderTask: RenderTask | null = null;
    let loadingTask: PDFDocumentLoadingTask | null = null;
    let pdf: PDFDocumentProxy | null = null;

    async function renderPage() {
      setState("loading");
      try {
        const pdfjs = await import("pdfjs-dist");
        worker = new Worker(
          new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
          { type: "module" },
        );
        pdfjs.GlobalWorkerOptions.workerPort = worker;

        loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
        pdf = await loadingTask.promise;
        if (currentLocation.page < 1 || currentLocation.page > pdf.numPages) {
          throw new Error("Página fora do intervalo do documento.");
        }

        const page = await pdf.getPage(currentLocation.page);
        const naturalViewport = page.getViewport({ scale: 1 });
        const renderViewport = page.getViewport({ scale: RENDER_SCALE });
        const size = { width: naturalViewport.width, height: naturalViewport.height };
        const availableWidth = (viewportRef.current?.clientWidth ?? size.width) - 32;
        setPageSize(size);
        setZoom(clampZoom(availableWidth / size.width));
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas indisponível.");

        canvas.width = Math.ceil(renderViewport.width);
        canvas.height = Math.ceil(renderViewport.height);
        renderTask = page.render({ canvas, canvasContext: context, viewport: renderViewport });
        await renderTask.promise;

        if (!cancelled) {
          setState("ready");
        }
      } catch (error) {
        if (!cancelled && !(error instanceof Error && error.name === "RenderingCancelledException")) {
          setState("error");
        }
      }
    }

    void renderPage();
    return () => {
      cancelled = true;
      renderTask?.cancel();
      void loadingTask?.destroy();
      void pdf?.destroy();
      worker?.terminate();
    };
  }, [file, location]);

  if (!location) return null;

  const [x, y, width, height] = location.boundingBox ?? [0, 0, 0, 0];
  const zoomPercent = Math.round(zoom * 100);
  const displayedWidth = pageSize ? pageSize.width * zoom : 0;
  const displayedHeight = pageSize ? pageSize.height * zoom : 0;
  const presentation = evidencePresentation[location.status];

  function fitToWidth() {
    if (!pageSize || !viewportRef.current) return;
    setZoom(clampZoom((viewportRef.current.clientWidth - 32) / pageSize.width));
  }

  return (
    <ViewModal
      isOpen
      title={`${presentation.modalTitle} na página ${location.page}`}
      onClose={onClose}
      wide
      showFooter={false}
    >
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-background/45 px-3 py-2 sm:px-4">
          <span className="text-xs text-text-muted">Página {location.page}</span>
          <div className="flex flex-wrap items-center justify-end gap-1.5" role="group" aria-label="Controles de zoom do PDF">
            <button type="button" className="icon-button size-9! rounded-lg!" aria-label="Reduzir zoom" disabled={state !== "ready" || zoom <= MIN_ZOOM} onClick={() => setZoom((value) => clampZoom(value - ZOOM_STEP))}><ZoomOutIcon aria-hidden="true" className="size-4" /></button>
            <output aria-live="polite" className="min-w-14 text-center text-xs font-semibold tabular-nums text-text">{zoomPercent}%</output>
            <button type="button" className="icon-button size-9! rounded-lg!" aria-label="Aumentar zoom" disabled={state !== "ready" || zoom >= MAX_ZOOM} onClick={() => setZoom((value) => clampZoom(value + ZOOM_STEP))}><ZoomInIcon aria-hidden="true" className="size-4" /></button>
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
            <button type="button" disabled={state !== "ready"} onClick={fitToWidth} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"><FitIcon aria-hidden="true" className="size-3.5" />Ajustar largura</button>
            <button type="button" disabled={state !== "ready"} onClick={() => setZoom(1)} className="inline-flex min-h-9 items-center rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text outline-none hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50">Tamanho real</button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-1">
          <div ref={viewportRef} className="relative min-h-0 min-w-0 overflow-auto bg-surface-subtle/70">
            {state === "loading" && <div className="absolute inset-0 z-10 grid min-h-64 place-items-center bg-surface-subtle/90 px-6 text-center text-sm text-text-muted" role="status">Carregando a página…</div>}
            {state === "error" ? <div className="grid h-full min-h-64 place-items-center px-6 text-center"><div><AlertIcon className="mx-auto size-6 text-danger" /><p className="mt-3 text-sm font-semibold text-text">Não foi possível renderizar esta página.</p><p className="mt-1 text-xs leading-5 text-text-muted">A evidência textual continua disponível abaixo.</p></div></div> : pageSize && (
              <div className="min-h-full min-w-full py-4" style={{ width: `${displayedWidth + 32}px` }}>
                <div className="relative mx-auto overflow-hidden bg-white shadow-sm" style={{ width: `${displayedWidth}px`, height: `${displayedHeight}px` }}>
                  <canvas ref={canvasRef} className={`block h-full w-full ${state === "ready" ? "opacity-100" : "opacity-0"}`} aria-label={`Página ${location.page} do documento`} />
                  {state === "ready" && location.boundingBox && <span aria-label={presentation.markerLabel} className="pointer-events-none absolute bg-yellow-300/65 mix-blend-multiply" style={{ left: `calc(${x * 100}% - 2px)`, top: `calc(${y * 100}% - 2px)`, width: `calc(${width * 100}% + 4px)`, height: `calc(${height * 100}% + 4px)`, minHeight: "8px" }} />}
                </div>
              </div>
            )}
          </div>

          <aside className="max-h-44 overflow-y-auto border-t border-border bg-background/55 p-4 lg:h-full lg:max-h-none lg:border-l lg:border-t-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-text"><LocateIcon className={`size-4 ${presentation.iconClassName}`} />{presentation.asideTitle}</div>
            <p className="mt-2 text-xs text-text-muted">Página {location.page}</p>
            <p className="mt-3 wrap-break-word text-sm leading-6 text-text">{location.text}</p>
            {!location.boundingBox && <p className="mt-4 rounded-md border border-warning/30 bg-warning-soft p-3 text-xs leading-5 text-warning-strong">A API identificou a página, mas não informou uma posição exata para a marcação.</p>}
          </aside>
        </div>
      </div>
    </ViewModal>
  );
}
