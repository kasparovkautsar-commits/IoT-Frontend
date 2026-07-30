import { API_BASE_URL } from './client';
import type { LoginRequest, LoginResponse, ProblemDetails } from '@/type/api';

export async function postLogin(
  credentials: LoginRequest,
): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (!res.ok) {
    const problem = (await res.json().catch(() => null)) as
      | ProblemDetails
      | null;

    throw new Error(problem?.title ?? 'Username atau password salah');
  }

  return res.json() as Promise<LoginResponse>;
}
