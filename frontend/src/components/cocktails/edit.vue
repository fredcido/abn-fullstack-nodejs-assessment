<template>
  <div>
    <h1 class="text-h4 mb-4">Edit Cocktail</h1>
    <v-progress-linear v-if="loading" indeterminate />
    <v-form v-else ref="formRef" @submit.prevent="submitForm">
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
      <v-alert v-if="success" type="success" class="mb-2">{{ success }}</v-alert>
      <v-btn type="submit" color="primary">Save</v-btn>
    </v-form>
  </div>
</template>

<script>
import { ref, inject, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

export default {
  name: 'CocktailEdit',
  setup() {
    const api = inject('api');
    const route = useRoute();
    const router = useRouter();
    const loading = ref(true);
    const error = ref(null);
    const success = ref(null);
    const formRef = ref(null);
    const form = ref({ title: '', price: '', description: '' });

    const fetchCocktail = async () => {
      try {
        const cocktail = await api.getCocktail(route.params.id);
        form.value = {
          title: cocktail.title,
          price: cocktail.price,
          description: cocktail.description,
        };
      } catch (err) {
        error.value = err.message;
      } finally {
        loading.value = false;
      }
    };

    const submitForm = async () => {
      const { valid } = await formRef.value.validate();
      if (!valid) return;
      error.value = null;
      success.value = null;
      try {
        await api.updateCocktail(route.params.id, form.value);
        success.value = 'Cocktail updated successfully!';
        setTimeout(() => router.push(`/cocktails/${route.params.id}`), 1500);
      } catch (err) {
        error.value = err.message;
      }
    };

    onMounted(fetchCocktail);

    return { formRef, form, loading, error, success, submitForm };
  },
};
</script>
