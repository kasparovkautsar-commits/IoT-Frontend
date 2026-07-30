import type { ProblemDetails } from '@/type/api';
import { getToken, removeToken } from '@/lib/auth/session';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'http://localhost:5029';

export class ApiError extends Error {
  status: number;

  constructor(
    status: number,
    message: string
  ) {
    super(message);

    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const token = getToken();

  const headers: HeadersInit = {};

  if (options.body) {
    headers['Content-Type'] =
      'application/json';
  }

  if (token) {
    headers['Authorization'] =
      `Bearer ${token}`;
  }

  const res = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method:
        options.method ?? 'GET',
      headers,
      body: options.body
        ? JSON.stringify(
            options.body
          )
        : undefined,
    },
  );

  if (res.status === 401) {
    removeToken();

    if (
      typeof window !==
        'undefined' &&
      window.location.pathname !==
        '/login'
    ) {
      window.location.href =
        '/login';
    }

    throw new ApiError(
      401,
      'Unauthorized',
    );
  }

  if (!res.ok) {
    const problem =
      (await res
        .json()
        .catch(() => null)) as
        | ProblemDetails
        | null;

    throw new ApiError(
      res.status,
      problem?.title ??
        `Request failed with status ${res.status}`,
    );
  }

  // Some endpoints (POST/PATCH/DELETE /rfid-cards) return 201/204 with no body.
  const text = await res.text();

  return (text ? JSON.parse(text) : undefined) as T;
}