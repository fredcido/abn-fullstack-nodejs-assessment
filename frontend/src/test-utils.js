import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { render } from '@testing-library/vue';
import '@testing-library/jest-dom/vitest';

export function vuetifyPlugin() {
  return createVuetify({ components, directives });
}

export function renderWithVuetify(component, options = {}) {
  const vuetify = vuetifyPlugin();
  const { global: globalOpts = {}, ...rest } = options;
  return render(component, {
    global: {
      plugins: [vuetify],
      ...globalOpts,
    },
    ...rest,
  });
}
