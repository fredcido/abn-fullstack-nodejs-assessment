import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { vuetifyPlugin } from '@/test-utils';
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

  function mountList() {
    return mount(List, {
      global: {
        plugins: [vuetifyPlugin()],
        provide: { api },
        stubs: { 'router-link': { template: '<a><slot /></a>' } },
      },
    });
  }

  it('renders cocktails after fetch', async () => {
    const wrapper = mountList();
    await flushPromises();

    expect(wrapper.text()).toContain('Mojito');
    expect(wrapper.text()).toContain('Nojito');
  });

  it('shows loading state initially', () => {
    const wrapper = mountList();
    expect(wrapper.find('.v-progress-linear').exists()).toBe(true);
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

    const input = wrapper.find('input#search');
    await input.setValue('mint');
    await input.trigger('input');

    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    vi.useRealTimers();

    expect(api.getCocktails).toHaveBeenCalledWith({ search: 'mint', page: 1 });
  });

  it('resets to page 1 when searching', async () => {
    vi.useFakeTimers();
    const wrapper = mountList();
    await flushPromises();

    wrapper.vm.page = 3;

    const input = wrapper.find('input#search');
    await input.setValue('mint');
    await input.trigger('input');

    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    vi.useRealTimers();

    expect(wrapper.vm.page).toBe(1);
  });

  it('does not show pagination when only one page', async () => {
    const wrapper = mountList();
    await flushPromises();

    expect(wrapper.find('.v-pagination').exists()).toBe(false);
  });

  it('shows pagination when multiple pages', async () => {
    api.getCocktails.mockResolvedValue({
      items: mockCocktails,
      total: 25,
      page: 1,
      limit: 10,
      totalPages: 3,
    });
    const wrapper = mountList();
    await flushPromises();

    expect(wrapper.find('.v-pagination').exists()).toBe(true);
  });
});
