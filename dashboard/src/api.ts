import type { ApiHealth } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

export async function getApiHealth(
  signal?: AbortSignal
): Promise<ApiHealth> {
  const response = await fetch(`${API_BASE_URL}/api/v1/health`, { signal });

  if (!response.ok) {
    throw new Error(`Backend returned HTTP ${response.status}`);
  }

  return (await response.json()) as ApiHealth;
}