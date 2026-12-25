import type { AuthResponse } from './types';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Kept in memory only: anything in localStorage is readable by injected scripts.
let accessToken: string | null = null;
let pendingRefresh: Promise<AuthResponse | null> | null = null;
let onSessionExpired: () => void = () => {};

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  return fetch(`/api${path}`, { ...init, headers, credentials: 'include' });
}

async function toError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
  const message = [body?.message].flat().filter(Boolean).join(', ');
  return new ApiError(response.status, message || 'Something went wrong. Please try again.');
}

/** Only one tab at a time may rotate the cookie. Falls back where Web Locks don't exist. */
function withCrossTabLock<T>(task: () => Promise<T>): Promise<T> {
  return navigator.locks ? navigator.locks.request('sous-refresh', task) : task();
}

/**
 * The API treats a reused refresh token as stolen and ends the session, so concurrent callers
 * must share one request.
 */
export function refreshSession(): Promise<AuthResponse | null> {
  pendingRefresh ??= withCrossTabLock(async () => {
    const response = await request('/auth/refresh', { method: 'POST' });
    if (response.status === 401) {
      accessToken = null;
      return null;
    }
    if (!response.ok) throw await toError(response);
    const session = (await response.json()) as AuthResponse;
    accessToken = session.accessToken;
    return session;
  }).finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const tokenUsed = accessToken;
  let response = await request(path, init);

  // A 401 from login/register means bad credentials, not an expired session.
  if (response.status === 401 && !path.startsWith('/auth/')) {
    // Another request may already have refreshed while this one was in flight.
    const renewed = accessToken !== tokenUsed || (await refreshSession()) !== null;
    if (renewed) response = await request(path, init);
    if (response.status === 401) onSessionExpired();
  }

  if (!response.ok) throw await toError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
