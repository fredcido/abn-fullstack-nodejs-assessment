import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { vuetifyPlugin } from '@/test-utils';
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

  function mountEdit() {
    return mount(Edit, {
      global: {
        plugins: [vuetifyPlugin()],
        provide: { api },
      },
    });
  }

  it('loads cocktail data into the form', async () => {
    const wrapper = mountEdit();
    await flushPromises();
    await wrapper.vm.$nextTick();

    expect(wrapper.find('input#title').element.value).toBe('Virgin Mojito');
    expect(wrapper.find('textarea#description').element.value).toBe('Minty and fresh');
  });

  it('shows success message and redirects after update', async () => {
    vi.useFakeTimers();
    const wrapper = mountEdit();
    await flushPromises();
    await wrapper.vm.$nextTick();

    await wrapper.find('input#title').setValue('Updated Mojito');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Cocktail updated successfully!');
    expect(api.updateCocktail).toHaveBeenCalledWith('1', {
      title: 'Updated Mojito',
      price: 4.5,
      description: 'Minty and fresh',
    });

    await vi.advanceTimersByTimeAsync(1500);
    expect(mockRouter.push).toHaveBeenCalledWith('/cocktails/1');
    vi.useRealTimers();
  });

  it('displays error on duplicate title', async () => {
    api.updateCocktail.mockRejectedValue(new Error('A cocktail with this title already exists'));
    const wrapper = mountEdit();
    await flushPromises();
    await wrapper.vm.$nextTick();

    await wrapper.find('input#title').setValue('Nojito');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('A cocktail with this title already exists');
  });

  it('does not submit when title is cleared', async () => {
    const wrapper = mountEdit();
    await flushPromises();
    await wrapper.vm.$nextTick();

    await wrapper.find('input#title').setValue('');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.updateCocktail).not.toHaveBeenCalled();
  });

  it('shows loading state initially', () => {
    const wrapper = mountEdit();
    expect(wrapper.find('.v-progress-linear').exists()).toBe(true);
  });
});
