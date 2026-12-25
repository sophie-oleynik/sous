import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch, refreshSession, setAccessToken, setSessionExpiredHandler } from './client';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const session = { accessToken: 'new', user: { id: '1', email: 'a@b.co', displayName: 'A' } };
const fetchMock = vi.fn<typeof fetch>();

const refreshCalls = () => fetchMock.mock.calls.filter(([url]) => url === '/api/auth/refresh');
const authHeader = (init?: RequestInit) => new Headers(init?.headers).get('Authorization');

describe('api client', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    setAccessToken('old');
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    setSessionExpiredHandler(() => {});
  });

  it('shares one refresh request between concurrent callers', async () => {
    fetchMock.mockImplementation(async () => json(200, session));
    await Promise.all([refreshSession(), refreshSession()]);
    expect(refreshCalls()).toHaveLength(1);
  });

  it('refreshes once and retries requests that got 401', async () => {
    fetchMock.mockImplementation(async (url, init) => {
      if (url === '/api/auth/refresh') return json(200, session);
      return authHeader(init) === 'Bearer new' ? json(200, { ok: true }) : json(401, {});
    });

    await expect(Promise.all([apiFetch('/recipes'), apiFetch('/tags')])).resolves.toEqual([
      { ok: true },
      { ok: true },
    ]);
    expect(refreshCalls()).toHaveLength(1);
  });

  it('reports an expired session when the refresh is rejected', async () => {
    const expired = vi.fn();
    setSessionExpiredHandler(expired);
    fetchMock.mockImplementation(async () => json(401, { message: 'Unauthorized' }));

    await expect(apiFetch('/recipes')).rejects.toMatchObject({ status: 401 });
    expect(expired).toHaveBeenCalled();
  });

  it('does not refresh on a failed login and surfaces the API message', async () => {
    fetchMock.mockImplementation(async () => json(401, { message: 'Invalid email or password' }));

    await expect(apiFetch('/auth/login', { method: 'POST' })).rejects.toThrow(
      'Invalid email or password',
    );
    expect(refreshCalls()).toHaveLength(0);
  });
});
