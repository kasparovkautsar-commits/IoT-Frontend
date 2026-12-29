import { ApiError, request } from '@/lib/api/client';
import type { LoginRequest, SessionResponse } from '@/type/api';

export function postLogin(credentials: LoginRequest) {
  return request<SessionResponse>('/api/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

export function postLogout() {
  return request<void>('/api/auth/logout', { method: 'POST' });
}

export async function getSession(): Promise<SessionResponse | null> {
  try {
    return await request<SessionResponse>('/api/auth/session');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;

    throw error;
  }
}
