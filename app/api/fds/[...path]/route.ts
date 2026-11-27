import type { NextRequest } from "next/server";
import axios from "axios";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedRoutes = new Map<string, ReadonlySet<string>>([
  ["health", new Set(["GET"])],
  ["health/ready", new Set(["GET"])],
  ["auth/register", new Set(["POST"])],
  ["auth/login", new Set(["POST"])],
  ["auth/me", new Set(["GET"])],
  ["auth/logout", new Set(["POST"])],
  ["auth/users", new Set(["GET"])],
  ["analyses", new Set(["POST"])],
  ["analyses/review-pdf", new Set(["POST"])],
]);

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

function getApiUrl() {
  const configuredUrl = process.env.FDS_API_URL ?? process.env.BaseUrl;
  if (!configuredUrl) {
    throw new Error("A variável FDS_API_URL não foi configurada.");
  }

  return configuredUrl.replace(/\/$/, "");
}

function sanitizeSetCookie(value: string) {
  return value.replace(/;\s*Domain=[^;]+/gi, "");
}

async function proxyRequest(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const route = path.join("/");
  const allowedMethods = allowedRoutes.get(route);

  if (!allowedMethods || !allowedMethods.has(request.method)) {
    return Response.json(
      {
        error: {
          code: "ROUTE_NOT_ALLOWED",
          message: "Rota não permitida.",
          details: {},
        },
      },
      { status: 404 },
    );
  }

  try {
    const targetUrl = new URL(`/api/v1/${route}`, getApiUrl());
    targetUrl.search = request.nextUrl.search;

    const headers: Record<string, string> = {};
    const contentType = request.headers.get("content-type");
    const cookie = request.headers.get("cookie");
    const origin = request.headers.get("origin");

    if (contentType) headers["content-type"] = contentType;
    if (cookie) headers.cookie = cookie;
    if (origin) headers.origin = origin;
    headers.accept = request.headers.get("accept") ?? "application/json";

    const body = request.method === "GET" ? undefined : await request.arrayBuffer();
    const upstream = await axios.request<ArrayBuffer>({
      url: targetUrl.toString(),
      method: request.method,
      headers,
      data: body,
      responseType: "arraybuffer",
      validateStatus: () => true,
      timeout: 65_000,
      maxBodyLength: 55 * 1024 * 1024,
      maxContentLength: 110 * 1024 * 1024,
    });

    const responseHeaders = new Headers();
    const upstreamContentType = upstream.headers["content-type"];
    const setCookies = upstream.headers["set-cookie"];

    if (upstreamContentType) {
      responseHeaders.set("content-type", String(upstreamContentType));
    }
    if (setCookies) {
      for (const setCookie of setCookies) {
        responseHeaders.append("set-cookie", sanitizeSetCookie(setCookie));
      }
    }

    const responseBody = [204, 205, 304].includes(upstream.status)
      ? null
      : upstream.data;

    return new Response(responseBody, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    const isConfigurationError =
      error instanceof Error && error.message.includes("FDS_API_URL");

    return Response.json(
      {
        error: {
          code: isConfigurationError
            ? "API_NOT_CONFIGURED"
            : "API_UNAVAILABLE",
          message: isConfigurationError
            ? "A integração com a API ainda não foi configurada."
            : "A API de análise está indisponível no momento.",
          details: {},
        },
      },
      { status: isConfigurationError ? 500 : 503 },
    );
  }
}

export function GET(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context);
}

export function POST(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context);
}
