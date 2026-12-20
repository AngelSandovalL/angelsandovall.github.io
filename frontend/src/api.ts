import type { ContactPayload, ContactResponse, HealthResponse, MetricEvent } from "./types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (typeof body.detail === "string") {
        detail = body.detail;
      }
    } catch {
      // Ignore non-JSON error bodies (e.g., static hosting 404 HTML)
    }
    throw new Error(detail);
  }

  return (await response.json()) as T;
}

export const portfolioApi = {
  checkHealth: async (): Promise<HealthResponse | null> => {
    try {
      return await apiFetch<HealthResponse>("/api/health");
    } catch {
      return null;
    }
  },

  submitContact: (payload: ContactPayload): Promise<ContactResponse> =>
    apiFetch<ContactResponse>("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  trackEvent: async (event: MetricEvent): Promise<void> => {
    try {
      await apiFetch("/api/metrics/event", {
        method: "POST",
        body: JSON.stringify({ event }),
      });
    } catch {
      // Telemetry is strictly best-effort so static-only mode never throws
    }
  },
};
