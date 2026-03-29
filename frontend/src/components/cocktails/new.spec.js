import { waitFor, screen, fireEvent } from '@testing-library/vue';
import { renderWithVuetify } from '@/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import New from './new.vue';

const mockRouter = { push: vi.fn() };

vi.mock('vue-router', () => ({
  useRouter: () => mockRouter,
}));

describe('New Cocktail', () => {
  let api;

  beforeEach(() => {
    api = {
      createCocktail: vi.fn().mockResolvedValue(true),
    };
    mockRouter.push.mockReset();
  });

  function renderNew() {
    return renderWithVuetify(New, {
      global: {
        provide: { api },
      },
    });
  }

  it('renders the form fields', () => {
    renderNew();
    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Price')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });

  it('redirects to list after submit', async () => {
    renderNew();

    await fireEvent.update(screen.getByLabelText('Title'), 'Test Cocktail');
    await fireEvent.update(screen.getByLabelText('Price'), '5');
    await fireEvent.update(screen.getByLabelText('Description'), 'A test');
    await fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/');
    });
  });

  it('displays error on duplicate title', async () => {
    api.createCocktail.mockRejectedValue(new Error('A cocktail with this title already exists'));
    renderNew();

    await fireEvent.update(screen.getByLabelText('Title'), 'Nojito');
    await fireEvent.update(screen.getByLabelText('Price'), '4');
    await fireEvent.update(screen.getByLabelText('Description'), 'Dup');
    await fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByText('A cocktail with this title already exists')).toBeInTheDocument();
    });
  });

  it('does not submit when form is empty', async () => {
    renderNew();
    await fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });
    expect(api.createCocktail).not.toHaveBeenCalled();
  });

  it('clears previous error on new submit', async () => {
    api.createCocktail
      .mockRejectedValueOnce(new Error('Error'))
      .mockResolvedValueOnce(true);

    renderNew();
    await fireEvent.update(screen.getByLabelText('Title'), 'Test');
    await fireEvent.update(screen.getByLabelText('Price'), '5');
    await fireEvent.update(screen.getByLabelText('Description'), 'Desc');
    await fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.getByText('Error')).toBeInTheDocument();
    });

    await fireEvent.update(screen.getByLabelText('Title'), 'Test2');
    await fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(screen.queryByText('Error')).not.toBeInTheDocument();
    });
  });
});
