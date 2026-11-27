import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { ApiClientError, isApiErrorPayload } from "@/lib/api/api-error";

const httpClient = axios.create({
  baseURL: "/api/fds",
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

export async function apiRequest<T>(
  path: string,
  config: AxiosRequestConfig = {},
): Promise<T> {
  try {
    const response = await httpClient.request<T>({
      ...config,
      url: path,
    });
    return response.data;
  } catch (requestError) {
    if (!(requestError instanceof AxiosError)) {
      throw new ApiClientError("Não foi possível concluir a solicitação.");
    }

    const status = requestError.response?.status ?? 503;
    const data: unknown = requestError.response?.data;

    if (isApiErrorPayload(data)) {
      throw new ApiClientError(
        data.error.message,
        data.error.code,
        status,
        data.error.details,
      );
    }

    throw new ApiClientError(
      "Não foi possível concluir a solicitação.",
      "UNEXPECTED_RESPONSE",
      status,
    );
  }
}
