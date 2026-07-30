import { AUTH_TOKEN_KEY, AUTH_EXPIRES_KEY } from './constants';

export function saveToken(token: string, expiresAt: string) {
  sessionStorage.setItem(AUTH_TOKEN_KEY, token);
  sessionStorage.setItem(AUTH_EXPIRES_KEY, expiresAt);
}

export function getToken() {
  return sessionStorage.getItem(AUTH_TOKEN_KEY);
}

export function getTokenExpiry() {
  return sessionStorage.getItem(AUTH_EXPIRES_KEY);
}

export function removeToken() {
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(AUTH_EXPIRES_KEY);
}
