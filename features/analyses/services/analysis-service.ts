import { apiRequest } from "@/lib/api/api-client";
import { ApiClientError, isApiErrorPayload } from "@/lib/api/api-error";
import type { AnalysisResponse } from "@/features/analyses/types/analysis";

export function analyzeFds(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<AnalysisResponse>("/analyses", {
    method: "POST",
    data: formData,
  });
}

export async function generateReviewedPdf(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  let response: Response;
  try {
    response = await fetch("/api/fds/analyses/review-pdf", {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/pdf, application/json" },
      body: formData,
    });
  } catch {
    throw new ApiClientError(
      "Não foi possível gerar o PDF revisado. Verifique sua conexão e tente novamente.",
      "API_UNAVAILABLE",
      503,
    );
  }

  if (!response.ok) {
    const contentType = response.headers.get("content-type") ?? "";
    const payload: unknown = contentType.includes("application/json")
      ? await response.json().catch(() => null)
      : null;

    if (isApiErrorPayload(payload)) {
      throw new ApiClientError(
        payload.error.message,
        payload.error.code,
        response.status,
        payload.error.details,
      );
    }

    throw new ApiClientError(
      "Não foi possível gerar o PDF revisado. Tente novamente.",
      "UNEXPECTED_RESPONSE",
      response.status,
    );
  }

  return response.blob();
}
