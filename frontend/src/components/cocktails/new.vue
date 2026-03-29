<template>
  <div>
    <h1 class="text-h4 mb-4">New Cocktail</h1>
    <v-form ref="formRef" @submit.prevent="submitForm">
      <v-text-field
        v-model="form.title"
        id="title"
        label="Title"
        :rules="[v => !!v || 'Title is required']"
        variant="outlined"
        class="mb-2"
      />
      <v-text-field
        v-model="form.price"
        id="price"
        label="Price"
        type="number"
        min="0"
        step="0.01"
        prefix="€"
        :rules="[v => v !== '' && v !== null || 'Price is required', v => v >= 0 || 'Price must be positive']"
        variant="outlined"
        class="mb-2"
      />
      <v-textarea
        v-model="form.description"
        id="description"
        label="Description"
        :rules="[v => !!v || 'Description is required']"
        variant="outlined"
        class="mb-2"
      />
      <v-alert v-if="error" type="error" class="mb-2">{{ error }}</v-alert>
      <v-btn type="submit" color="primary">Submit</v-btn>
    </v-form>
  </div>
</template>

<script>
import { ref, inject } from 'vue';
import { useRouter } from 'vue-router';

export default {
  name: 'NewCocktail',
  setup() {
    const api = inject('api');
    const router = useRouter();
    const formRef = ref(null);
    const error = ref(null);
    const form = ref({ title: '', price: '', description: '' });

    const submitForm = async () => {
      const { valid } = await formRef.value.validate();
      if (!valid) return;
      error.value = null;
      try {
        await api.createCocktail(form.value);
        router.push('/');
      } catch (err) {
        error.value = err.message;
      }
    };

    return { formRef, form, error, submitForm };
  },
};
</script>
