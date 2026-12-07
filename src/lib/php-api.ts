import type { JourneyState, Resource } from "@/lib/types";

/**
 * Optional PHP sidecar service.
 *
 * The Next.js app works fully without this service. When
 * NEXT_PUBLIC_PHP_API_URL is set, features like report snapshots,
 * feedback storage, and the remote resource catalog light up.
 */
const RAW_BASE = process.env.NEXT_PUBLIC_PHP_API_URL ?? "";
const BASE = RAW_BASE.replace(/\/+$/, "");

export function phpApiConfigured(): boolean {
  return BASE.length > 0;
}

export function phpApiBase(): string {
  return BASE;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  if (!BASE) throw new Error("PHP service is not configured.");
  const headers: Record<string, string> = { ...(init?.headers as Record<string, string> | undefined) };
  // Only declare a JSON body when one is actually sent; otherwise GETs would
  // trigger an unnecessary CORS preflight.
  if (init?.body != null) headers["Content-Type"] = "application/json";
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String((data as { error?: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export interface ReportSnapshot {
  id: string;
  reportUrl: string;
}

export async function createReportSnapshot(
  state: JourneyState
): Promise<ReportSnapshot> {
  const payload = {
    profile: state.profile,
    plan: state.plan,
    skillGaps: state.skillGaps,
    assessmentResults: state.assessmentResults,
    planChanges: state.planChanges,
    generatedAt: new Date().toISOString(),
  };
  return requestJson<ReportSnapshot>("/api/report.php", {
    method: "POST",
    body: JSON.stringify({ payload }),
  });
}

export interface FeedbackInput {
  name?: string;
  email?: string;
  kind: "bug" | "idea" | "mentor" | "general";
  message: string;
  page?: string;
}

export async function submitFeedback(
  input: FeedbackInput
): Promise<{ ok: true; id: string; message: string }> {
  return requestJson<{ ok: true; id: string; message: string }>(
    "/api/feedback.php",
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  );
}

function normalizeResource(value: unknown): Resource | null {
  if (!value || typeof value !== "object") return null;
  const r = value as Record<string, unknown>;
  const id = typeof r.id === "string" ? r.id : "";
  const title = typeof r.title === "string" ? r.title : "";
  const url = typeof r.url === "string" ? r.url : "";
  const skillId = typeof r.skillId === "string" ? r.skillId : "";
  const description = typeof r.description === "string" ? r.description : "";
  const type = typeof r.type === "string" ? r.type : "article";
  const difficulty = typeof r.difficulty === "string" ? r.difficulty : "beginner";
  const durationMinutes =
    typeof r.durationMinutes === "number" ? r.durationMinutes : 60;
  if (!id || !title || !url || !skillId) return null;
  const allowedTypes = new Set([
    "video",
    "documentation",
    "article",
    "course",
    "practice",
    "project",
    "book",
  ]);
  const allowedDifficulty = new Set(["beginner", "intermediate", "advanced"]);
  return {
    id,
    title,
    url,
    skillId,
    description,
    type: (allowedTypes.has(type) ? type : "article") as Resource["type"],
    difficulty: (allowedDifficulty.has(difficulty)
      ? difficulty
      : "beginner") as Resource["difficulty"],
    durationMinutes,
  };
}

export async function fetchPhpResources(
  skillId?: string
): Promise<Resource[]> {
  const query = skillId && skillId !== "all" ? `?skillId=${encodeURIComponent(skillId)}` : "";
  const data = await requestJson<{ ok: boolean; resources?: unknown[] }>(
    `/api/resources.php${query}`
  );
  const items = Array.isArray(data.resources) ? data.resources : [];
  return items.map(normalizeResource).filter((r): r is Resource => Boolean(r));
}
