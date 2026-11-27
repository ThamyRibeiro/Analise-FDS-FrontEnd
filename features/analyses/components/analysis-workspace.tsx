"use client";

import { type ChangeEvent, type DragEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertIcon, CheckIcon, ChevronIcon, CloseIcon, FileIcon, ReportIcon, ShieldIcon, UploadIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { IconBadge } from "@/components/ui/icon-badge";
import { GlobalSpinner } from "@/components/ui/global-spinner";
import { AnalysisReport } from "@/features/analyses/components/analysis-report";
import { useAnalysisStore } from "@/features/analyses/stores/analysis-store";
import { analyzeFds } from "@/features/analyses/services/analysis-service";
import { ApiClientError } from "@/lib/api/api-error";

const MAX_FILE_SIZE = 50 * 1024 * 1024;

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

function validateFile(file: File) {
  if (!file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type !== "application/pdf")) return "Selecione um arquivo PDF válido.";
  if (file.size > MAX_FILE_SIZE) return "O arquivo ultrapassa o limite de 50 MiB.";
  if (!file.size) return "O arquivo está vazio. Selecione outro PDF.";
  return null;
}

const guidelines = [
  { title: "PDF de até 50 MiB", description: "Até 100 páginas por documento." },
  { title: "Sem proteção por senha", description: "O conteúdo precisa estar acessível." },
  { title: "Confira antes de sair", description: "O resultado não é salvo após recarregar." },
];

export function AnalysisWorkspace() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const { error, fail, file, phase, reset, result, setFile, start, succeed } = useAnalysisStore();
  const isUploading = phase === "uploading";

  function selectFile(selectedFile?: File) {
    if (!selectedFile || isUploading) return;
    const validationError = validateFile(selectedFile);
    if (validationError) { fail(validationError); return; }
    setFile(selectedFile);
  }
  function handleInput(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
    event.target.value = "";
  }
  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    if (isUploading) return;
    if (event.dataTransfer.files.length > 1) { fail("Envie um PDF por vez."); return; }
    selectFile(event.dataTransfer.files[0]);
  }
  async function handleAnalyze() {
    if (!file || isUploading) return;
    start();
    try { succeed(await analyzeFds(file)); }
    catch (requestError) {
      if (requestError instanceof ApiClientError && requestError.status === 401) {
        router.replace("/login?session=expired");
        return;
      }
      fail(requestError instanceof ApiClientError ? requestError.message : "Não foi possível analisar o documento.");
    }
  }

  if (phase === "success" && result) {
    return <div className="w-full pb-2">
      <AnalysisReport result={result} file={file} fileName={file?.name} onNewDocument={reset} />
    </div>;
  }

  return (
    <div className="analysis-stage">
      <div className="mx-auto w-full max-w-310">
        <div className="surface-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <IconBadge className="size-9! rounded-lg!"><ReportIcon className="size-4.5" /></IconBadge>
              <h1 className="text-[15px] font-semibold tracking-tight">Nova análise documental</h1>
            </div>
            <span className="ml-12 rounded-md border border-accent/15 bg-accent-soft/55 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-accent-strong sm:ml-0">ABNT NBR 14725:2023</span>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_320px]">
            <section className="px-5 py-[clamp(1.25rem,4dvh,2rem)] sm:px-7 lg:px-8" aria-label="Enviar documento">
              <div onDragEnter={(event) => { event.preventDefault(); if (!isUploading) { dragDepth.current++; setIsDragging(true); } }} onDragOver={(event) => event.preventDefault()} onDragLeave={() => { dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setIsDragging(false); }} onDrop={handleDrop} className={`relative grid min-h-[clamp(15rem,calc(100dvh-25rem),21.875rem)] place-items-center rounded-2xl border border-dashed p-5 text-center ${isDragging ? "border-accent bg-accent-soft" : "border-accent/30 bg-background/70"}`}>
                <input ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={handleInput} className="hidden" disabled={isUploading} aria-label="Selecionar documento PDF" />
                {isUploading ? (
                  <div className="w-full max-w-sm" aria-busy="true">
                    <p className="break-all text-xs text-text-subtle">{file?.name}</p>
                    <GlobalSpinner message="Analisando documento..." />
                  </div>
                ) : file ? (
                  <div className="w-full max-w-sm">
                    <IconBadge className="mx-auto mb-5 size-16! rounded-2xl!" tone="green"><FileIcon className="size-7" /></IconBadge>
                    <h2 className="break-all text-base font-semibold text-text">{file.name}</h2>
                    <p className="mt-2 text-xs text-text-muted">PDF · {formatBytes(file.size)} · Pronto para enviar</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      <Button onClick={handleAnalyze}><ReportIcon className="size-4" />Analisar documento<ChevronIcon className="size-3.5" /></Button>
                      <Button variant="ghost" onClick={() => setFile(null)}><CloseIcon className="size-4" />Remover</Button>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-sm">
                    <div className="relative mx-auto mb-5 grid size-16 place-items-center rounded-2xl border border-accent/15 bg-surface text-accent-strong shadow-[0_6px_20px_-6px_rgba(37,99,235,0.15)]">
                      <UploadIcon className="size-8" />
                      <span className="absolute -bottom-1.5 -right-2 rounded-md border border-border bg-surface px-1.5 py-0.5 text-[9px] font-bold text-text-muted">PDF</span>
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">{isDragging ? "Solte para selecionar" : "Comece com a sua FDS"}</h2>
                    <p className="mt-3 text-sm leading-6 text-text-muted">Arraste o documento até aqui ou selecione um arquivo no seu dispositivo.</p>
                    <Button className="mt-5 px-5" onClick={() => inputRef.current?.click()}><UploadIcon className="size-4" />Selecionar PDF</Button>
                    <p className="mt-3 text-[11px] text-text-subtle">PDF · Até 50 MiB · 100 páginas</p>
                  </div>
                )}
              </div>
              {error && <div className="mt-4 flex gap-2.5 rounded-xl border border-danger/20 bg-danger-soft p-3 text-sm text-danger" role="alert"><AlertIcon className="size-4 shrink-0" />{error}</div>}
              <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-text-subtle"><ShieldIcon className="size-3.5 shrink-0" />Seu documento não é armazenado.</p>
            </section>

            <aside className="flex flex-col border-t border-border bg-background/40 p-5 sm:p-7 lg:border-l lg:border-t-0">
              <h2 className="text-sm font-semibold text-text">Antes de começar</h2>
              <ul className="mt-5 space-y-5">
                {guidelines.map((item) => <li key={item.title} className="flex gap-3"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-strong"><CheckIcon className="size-3" /></span><div><p className="text-[13px] font-medium text-text">{item.title}</p><p className="mt-1 text-xs leading-5 text-text-muted">{item.description}</p></div></li>)}
              </ul>
              <div className="mt-6 border-t border-border pt-5 lg:mt-auto">
                <div className="flex items-center gap-2 text-module-privacy"><ShieldIcon className="size-4" /><h3 className="text-xs font-semibold">Sua avaliação, com mais contexto</h3></div>
                <p className="mt-2 text-xs leading-5 text-text-muted">Consulte seções, achados e evidências. A conclusão permanece com o profissional de química.</p>
              </div>
            </aside>
          </div>
        </div>
        <p className="mt-4 text-center text-[11px] text-text-subtle">Da leitura do documento à revisão de cada evidência.</p>
      </div>
    </div>
  );
}
