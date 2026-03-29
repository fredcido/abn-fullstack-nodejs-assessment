import { waitFor, screen } from '@testing-library/vue';
import { renderWithVuetify } from '@/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Detail from './detail.vue';

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '1' } }),
}));

const mockCocktail = {
  id: 1,
  title: 'Virgin Mojito',
  description: 'Muddled mint, lime juice, sugar, soda water',
  price: 4.5,
};

describe('Cocktail Detail', () => {
  let api;

  beforeEach(() => {
    vi.restoreAllMocks();
    api = {
      getCocktail: vi.fn().mockResolvedValue(mockCocktail),
    };
  });

  function renderDetail() {
    return renderWithVuetify(Detail, {
      global: {
        provide: { api },
        stubs: { 'router-link': { template: '<a><slot /></a>' } },
      },
    });
  }

  it('renders cocktail details after fetch', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Virgin Mojito')).toBeInTheDocument();
      expect(screen.getByText('Muddled mint, lime juice, sugar, soda water')).toBeInTheDocument();
      expect(screen.getByText(/4\.5€/)).toBeInTheDocument();
    });
  });

  it('fetches the correct cocktail by id', async () => {
    renderDetail();
    await waitFor(() => expect(screen.getByText('Virgin Mojito')).toBeInTheDocument());
    expect(api.getCocktail).toHaveBeenCalledWith('1');
  });

  it('shows error when fetch fails', async () => {
    api.getCocktail.mockRejectedValue(new Error('Not found'));
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Not found')).toBeInTheDocument();
    });
  });

  it('shows loading state initially', () => {
    renderDetail();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });
});
