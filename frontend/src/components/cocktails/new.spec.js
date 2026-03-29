import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import New from './new.vue';

describe('New Cocktail', () => {
  let api;

  beforeEach(() => {
    api = {
      createCocktail: vi.fn().mockResolvedValue(true),
    };
  });

  const mockRouter = { push: vi.fn() };

  function mountNew() {
    return mount(New, {
      global: {
        provide: { api },
        mocks: { $router: mockRouter },
      },
    });
  }

  it('renders the form fields', () => {
    const wrapper = mountNew();

    expect(wrapper.find('#title').exists()).toBe(true);
    expect(wrapper.find('#price').exists()).toBe(true);
    expect(wrapper.find('#description').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true);
  });

  it('shows success message and redirects after submit', async () => {
    vi.useFakeTimers();
    const wrapper = mountNew();
    await wrapper.find('#title').setValue('Test Cocktail');
    await wrapper.find('#price').setValue('5');
    await wrapper.find('#description').setValue('A test');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Cocktail "Test Cocktail" created successfully!');
    expect(wrapper.find('#title').element.value).toBe('');

    await vi.advanceTimersByTimeAsync(1500);
    expect(mockRouter.push).toHaveBeenCalledWith('/');
    vi.useRealTimers();
  });

  it('displays error on duplicate title', async () => {
    api.createCocktail.mockRejectedValue(new Error('A cocktail with this title already exists'));

    const wrapper = mountNew();
    await wrapper.find('#title').setValue('Nojito');
    await wrapper.find('#price').setValue('4');
    await wrapper.find('#description').setValue('Dup');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('A cocktail with this title already exists');
    expect(wrapper.find('p[style="color: red;"]').exists()).toBe(true);
  });

  it('clears previous error on new submit', async () => {
    api.createCocktail
      .mockRejectedValueOnce(new Error('Error'))
      .mockResolvedValueOnce(true);

    const wrapper = mountNew();
    await wrapper.find('#title').setValue('Test');
    await wrapper.find('#price').setValue('5');
    await wrapper.find('#description').setValue('Desc');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('Error');

    await wrapper.find('#title').setValue('Test2');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('p[style="color: red;"]').exists()).toBe(false);
  });
});
