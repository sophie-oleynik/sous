import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import { RecipePage } from './RecipePage';

const recipe = {
  id: 'r1',
  authorId: 'u1',
  title: 'Toast',
  description: '',
  servings: 1,
  prepMinutes: 1,
  cookMinutes: 2,
  isPublic: true,
  isFavorite: false,
  tags: [],
  ingredients: [{ name: 'Bread', amount: 2, unit: 'slices' }],
  steps: [{ text: 'Toast it.' }],
};

const fetchMock = vi.fn<typeof fetch>();

function renderAs(userId: string) {
  fetchMock.mockImplementation(async () => Response.json(recipe));
  vi.stubGlobal('fetch', fetchMock);
  const auth: AuthContextValue = {
    status: 'authenticated',
    user: { id: userId, email: 'a@b.co', displayName: 'A' },
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  };
  render(
    <AuthContext value={auth}>
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={['/recipes/r1']}>
          <Routes>
            <Route path="recipes/:id" element={<RecipePage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </AuthContext>,
  );
}

describe('RecipePage', () => {
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('offers no owner actions on someone else’s recipe', async () => {
    renderAs('someone-else');

    expect(await screen.findByRole('heading', { name: 'Toast' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('does not delete on a double Enter', async () => {
    renderAs('u1');
    (await screen.findByRole('button', { name: 'Delete' })).focus();

    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false);
  });
});
