import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RecipesPage } from './RecipesPage';

const fetchMock = vi.fn<typeof fetch>();
const lastListUrl = () =>
  fetchMock.mock.calls
    .map(([url]) => String(url))
    .filter((url) => url.startsWith('/api/recipes?'))
    .at(-1);

function renderAt(path: string) {
  fetchMock.mockImplementation(async (url) =>
    Response.json(
      String(url).startsWith('/api/tags') ? [] : { items: [], total: 0, page: 1, limit: 12 },
    ),
  );
  vi.stubGlobal('fetch', fetchMock);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <RecipesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('RecipesPage', () => {
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('reads filters from the URL', async () => {
    renderAt('/?scope=all&search=soup&page=2');

    expect(await screen.findByText('No recipes match these filters.')).toBeInTheDocument();
    expect(lastListUrl()).toBe('/api/recipes?scope=all&page=2&search=soup');
    expect(screen.getByLabelText('Search')).toHaveValue('soup');
  });

  it('searches after typing and returns to the first page', async () => {
    renderAt('/?page=3');

    await userEvent.type(screen.getByLabelText('Search'), 'pie');

    await waitFor(() => expect(lastListUrl()).toBe('/api/recipes?scope=mine&page=1&search=pie'));
  });
});
