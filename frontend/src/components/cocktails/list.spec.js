import { waitFor, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { renderWithVuetify } from '@/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import List from './list.vue';

const mockCocktails = [
  { id: 1, title: 'Mojito', description: 'Minty fresh', price: 4.5 },
  { id: 2, title: 'Nojito', description: 'No alcohol', price: 3.5 },
];

const mockResponse = {
  items: mockCocktails,
  total: 2,
  page: 1,
  limit: 10,
  totalPages: 1,
};

describe('Cocktail List', () => {
  let api;

  beforeEach(() => {
    api = {
      getCocktails: vi.fn().mockResolvedValue(mockResponse),
    };
  });

  function renderList() {
    return renderWithVuetify(List, {
      global: {
        provide: { api },
        stubs: { 'router-link': { template: '<a><slot /></a>' } },
      },
    });
  }

  it('renders cocktails after fetch', async () => {
    renderList();
    await waitFor(() => {
      expect(screen.getByText('Mojito')).toBeInTheDocument();
      expect(screen.getByText('Nojito')).toBeInTheDocument();
    });
  });

  it('shows loading state initially', () => {
    renderList();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('shows error when fetch fails', async () => {
    api.getCocktails.mockRejectedValue(new Error('Network error'));
    renderList();
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Network error');
    });
  });

  it('fetches filtered results when searching', async () => {
    api.getCocktails
      .mockResolvedValueOnce(mockResponse)
      .mockResolvedValueOnce({
        items: [mockCocktails[0]],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

    renderList();
    await waitFor(() => expect(screen.getByText('Nojito')).toBeInTheDocument());

    const input = screen.getByLabelText('Search by title or description');
    await userEvent.clear(input);
    await userEvent.type(input, 'mojito');

    await waitFor(() => {
      expect(screen.queryByText('Nojito')).not.toBeInTheDocument();
      expect(screen.getByText('Mojito')).toBeInTheDocument();
    });
  });

  it('does not show pagination when only one page', async () => {
    renderList();
    await waitFor(() => expect(screen.getByText('Mojito')).toBeInTheDocument());
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('shows pagination when multiple pages', async () => {
    api.getCocktails.mockResolvedValue({
      items: mockCocktails,
      total: 25,
      page: 1,
      limit: 10,
      totalPages: 3,
    });
    renderList();
    await waitFor(() => {
      expect(screen.getByRole('navigation')).toBeInTheDocument();
    });
  });
});
