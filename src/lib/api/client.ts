import "server-only";

import type { z } from "zod";

import { API_BASE_URL, API_TIMEOUT_MS } from "@/lib/config";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly path: string,
  ) {
    super(`API request to ${path} failed with status ${status}`);
    this.name = "ApiError";
  }
}

export interface ApiResponse<T> {
  data: T;
  headers: Headers;
}

export async function apiFetch<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new ApiError(response.status, path);
  }

  const data = schema.parse(await response.json());
  return { data, headers: response.headers };
}
