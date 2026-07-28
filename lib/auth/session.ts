import { AUTH_TOKEN_KEY } from './constants';

export function saveToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function getToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function removeToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}