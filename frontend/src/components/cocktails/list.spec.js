import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import List from './list.vue';

const mockCocktails = [
  { id: 1, title: 'Mojito', description: 'Minty fresh', price: 4.5 },
  { id: 2, title: 'Nojito', description: 'No alcohol', price: 3.5 },
];

describe('Cocktail List', () => {
  let api;

  beforeEach(() => {
    api = {
      getCocktails: vi.fn().mockResolvedValue(mockCocktails),
    };
  });

  function mountList() {
    return mount(List, {
      global: {
        provide: { api },
        stubs: { 'router-link': { template: '<a><slot /></a>' } },
      },
    });
  }

  it('renders cocktails after fetch', async () => {
    const wrapper = mountList();
    await flushPromises();

    const items = wrapper.findAll('li');
    expect(items).toHaveLength(2);
    expect(items[0].text()).toContain('Mojito');
    expect(items[1].text()).toContain('Nojito');
  });

  it('shows loading state initially', () => {
    const wrapper = mountList();
    expect(wrapper.text()).toContain('Loading...');
  });

  it('shows error when fetch fails', async () => {
    api.getCocktails.mockRejectedValue(new Error('Network error'));
    const wrapper = mountList();
    await flushPromises();

    expect(wrapper.text()).toContain('Network error');
  });

  it('fetches with search query when typing', async () => {
    vi.useFakeTimers();
    const wrapper = mountList();
    await flushPromises();

    await wrapper.find('#search').setValue('mint');
    await wrapper.find('#search').trigger('input');

    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    vi.useRealTimers();

    expect(api.getCocktails).toHaveBeenCalledWith('mint');
  });
});
