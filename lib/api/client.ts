import type { ProblemDetails } from '@/type/api';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);

    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

/** Same-origin call to app/api. The session travels in an httpOnly cookie. */
export async function request<T>(
  path: string,
  { method = 'GET', body }: RequestOptions = {},
): Promise<T> {
  const res = await fetch(path, {
    method,
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });

  if (!res.ok) {
    const problem = (await res.json().catch(() => null)) as ProblemDetails | null;

    throw new ApiError(
      res.status,
      problem?.title ?? `Request failed with status ${res.status}`,
    );
  }

  const text = await res.text();

  return (text ? JSON.parse(text) : undefined) as T;
}

/** For signed-in pages: an expired session sends the user back to the login page. */
export async function apiFetch<T>(
  path: string,
  options?: RequestOptions,
): Promise<T> {
  try {
    return await request<T>(path, options);
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 401 &&
      window.location.pathname !== '/login'
    ) {
      // Full page load, so no cached data survives the session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/login');
    }

    throw error;
  }
}
