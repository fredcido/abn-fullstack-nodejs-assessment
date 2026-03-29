import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { vuetifyPlugin } from '@/test-utils';
import Detail from './detail.vue';

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '1' } }),
}));

const mockCocktail = {
  id: 1,
  title: 'Virgin Mojito',
  description: 'A refreshing mix of mint and lime',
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

  function mountDetail() {
    return mount(Detail, {
      global: {
        plugins: [vuetifyPlugin()],
        provide: { api },
        stubs: { 'router-link': { template: '<a><slot /></a>' } },
      },
    });
  }

  it('renders cocktail details after fetch', async () => {
    const wrapper = mountDetail();
    await flushPromises();

    expect(wrapper.text()).toContain('Virgin Mojito');
    expect(wrapper.text()).toContain('A refreshing mix of mint and lime');
    expect(wrapper.text()).toContain('4.5€');
  });

  it('fetches the correct cocktail by id', async () => {
    mountDetail();
    await flushPromises();

    expect(api.getCocktail).toHaveBeenCalledWith('1');
  });

  it('shows error when fetch fails', async () => {
    api.getCocktail.mockRejectedValue(new Error('Not found'));
    const wrapper = mountDetail();
    await flushPromises();

    expect(wrapper.text()).toContain('Not found');
  });

  it('shows loading state initially', () => {
    const wrapper = mountDetail();
    expect(wrapper.find('.v-progress-linear').exists()).toBe(true);
  });
});
