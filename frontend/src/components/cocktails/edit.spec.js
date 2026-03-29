import { waitFor, screen, fireEvent } from '@testing-library/vue';
import { renderWithVuetify } from '@/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Edit from './edit.vue';

const mockCocktail = {
  id: 1,
  title: 'Virgin Mojito',
  description: 'Minty and fresh',
  price: 4.5,
};

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '1' } }),
  useRouter: () => mockRouter,
}));

const mockRouter = { push: vi.fn() };

describe('Edit Cocktail', () => {
  let api;

  beforeEach(() => {
    vi.restoreAllMocks();
    mockRouter.push.mockReset();
    api = {
      getCocktail: vi.fn().mockResolvedValue(mockCocktail),
      updateCocktail: vi.fn().mockResolvedValue(mockCocktail),
    };
  });

  function renderEdit() {
    return renderWithVuetify(Edit, {
      global: {
        provide: { api },
      },
    });
  }

  it('loads cocktail data into the form', async () => {
    renderEdit();
    await waitFor(() => {
      expect(screen.getByLabelText('Title')).toHaveValue('Virgin Mojito');
      expect(screen.getByLabelText('Description')).toHaveValue('Minty and fresh');
    });
  });

  it('shows success message and redirects after update', async () => {
    vi.useFakeTimers();
    renderEdit();

    await waitFor(() => expect(screen.getByLabelText('Title')).toHaveValue('Virgin Mojito'));

    await fireEvent.update(screen.getByLabelText('Title'), 'Updated Mojito');
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(screen.getByText('Saved!')).toBeInTheDocument();
    });

    expect(api.updateCocktail).toHaveBeenCalledWith('1', {
      title: 'Updated Mojito',
      price: 4.5,
      description: 'Minty and fresh',
    });

    await vi.advanceTimersByTimeAsync(1000);
    expect(mockRouter.push).toHaveBeenCalledWith('/cocktails/1');
    vi.useRealTimers();
  });

  it('displays error on duplicate title', async () => {
    api.updateCocktail.mockRejectedValue(new Error('A cocktail with this title already exists'));
    renderEdit();

    await waitFor(() => expect(screen.getByLabelText('Title')).toHaveValue('Virgin Mojito'));

    await fireEvent.update(screen.getByLabelText('Title'), 'Nojito');
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(screen.getByText('A cocktail with this title already exists')).toBeInTheDocument();
    });
  });

  it('does not submit when title is cleared', async () => {
    renderEdit();
    await waitFor(() => expect(screen.getByLabelText('Title')).toHaveValue('Virgin Mojito'));

    await fireEvent.update(screen.getByLabelText('Title'), '');
    await fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });
    expect(api.updateCocktail).not.toHaveBeenCalled();
  });

  it('shows loading state initially', () => {
    renderEdit();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });
});
