import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { vuetifyPlugin } from '@/test-utils';
import New from './new.vue';

describe('New Cocktail', () => {
  let api;
  const mockRouter = { push: vi.fn() };

  beforeEach(() => {
    api = {
      createCocktail: vi.fn().mockResolvedValue(true),
    };
    mockRouter.push.mockReset();
  });

  function mountNew() {
    return mount(New, {
      global: {
        plugins: [vuetifyPlugin()],
        provide: { api },
        mocks: { $router: mockRouter },
      },
    });
  }

  it('renders the form fields', () => {
    const wrapper = mountNew();

    expect(wrapper.find('input#title').exists()).toBe(true);
    expect(wrapper.find('input#price').exists()).toBe(true);
    expect(wrapper.find('textarea#description').exists()).toBe(true);
  });

  it('shows success message and redirects after submit', async () => {
    vi.useFakeTimers();
    const wrapper = mountNew();
    await wrapper.find('input#title').setValue('Test Cocktail');
    await wrapper.find('input#price').setValue('5');
    await wrapper.find('textarea#description').setValue('A test');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Cocktail "Test Cocktail" created successfully!');

    await vi.advanceTimersByTimeAsync(1500);
    expect(mockRouter.push).toHaveBeenCalledWith('/');
    vi.useRealTimers();
  });

  it('displays error on duplicate title', async () => {
    api.createCocktail.mockRejectedValue(new Error('A cocktail with this title already exists'));

    const wrapper = mountNew();
    await wrapper.find('input#title').setValue('Nojito');
    await wrapper.find('input#price').setValue('4');
    await wrapper.find('textarea#description').setValue('Dup');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('A cocktail with this title already exists');
  });

  it('does not submit when form is empty', async () => {
    const wrapper = mountNew();
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.createCocktail).not.toHaveBeenCalled();
  });

  it('clears previous error on new submit', async () => {
    api.createCocktail
      .mockRejectedValueOnce(new Error('Error'))
      .mockResolvedValueOnce(true);

    const wrapper = mountNew();
    await wrapper.find('input#title').setValue('Test');
    await wrapper.find('input#price').setValue('5');
    await wrapper.find('textarea#description').setValue('Desc');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('Error');

    await wrapper.find('input#title').setValue('Test2');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('.v-alert--type-error').exists()).toBe(false);
  });
});
