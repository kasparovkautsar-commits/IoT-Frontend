import type { ProblemDetails } from '@/type/api';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5029';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: options.body
      ? { 'Content-Type': 'application/json' }
      : undefined,
    body: options.body
      ? JSON.stringify(options.body)
      : undefined,
  });

  if (!res.ok) {
    const problem = (await res
      .json()
      .catch(() => null)) as ProblemDetails | null;

    throw new ApiError(
      res.status,
      problem?.title ?? `Request failed with status ${res.status}`,
    );
  }

  return res.json() as Promise<T>;
}
