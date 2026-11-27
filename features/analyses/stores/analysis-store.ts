"use client";

import { create } from "zustand";
import type { AnalysisResponse } from "@/features/analyses/types/analysis";

export type AnalysisPhase = "idle" | "uploading" | "success" | "error";

type AnalysisState = {
  phase: AnalysisPhase;
  file: File | null;
  result: AnalysisResponse | null;
  error: string | null;
  setFile: (file: File | null) => void;
  start: () => void;
  succeed: (result: AnalysisResponse) => void;
  fail: (message: string) => void;
  reset: () => void;
};

export const useAnalysisStore = create<AnalysisState>((set) => ({
  phase: "idle",
  file: null,
  result: null,
  error: null,
  setFile: (file) => set({ file, error: null }),
  start: () => set({ phase: "uploading", error: null, result: null }),
  succeed: (result) => set({ phase: "success", result, error: null }),
  fail: (error) => set({ phase: "error", error }),
  reset: () => set({ phase: "idle", file: null, result: null, error: null }),
}));
