import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ShoppingListPage } from './ShoppingListPage';

const fetchMock = vi.fn<typeof fetch>();
const item = { id: 'i1', name: 'Milk', amount: 1.5, unit: 'l', checked: false };

function renderPage(patchStatus = 204) {
  fetchMock.mockImplementation(async (_url, init) => {
    if (init?.method === 'PATCH') return new Response(null, { status: patchStatus });
    if (init?.method === 'POST') return new Response(null, { status: 204 });
    return Response.json([item]);
  });
  vi.stubGlobal('fetch', fetchMock);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ShoppingListPage />
    </QueryClientProvider>,
  );
}

describe('ShoppingListPage', () => {
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('adds an item typed by hand', async () => {
    renderPage();
    await userEvent.type(screen.getByLabelText('Item'), 'Eggs');
    await userEvent.type(screen.getByLabelText('Amount'), '6');
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => expect(screen.getByLabelText('Item')).toHaveValue(''));
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({ name: 'Eggs', amount: 6, unit: null });
  });

  it('unticks the box again when saving fails', async () => {
    renderPage(500);
    const box = await screen.findByRole('checkbox', { name: /Milk/ });
    await userEvent.click(box);

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await waitFor(() => expect(box).not.toBeChecked());
  });
});
