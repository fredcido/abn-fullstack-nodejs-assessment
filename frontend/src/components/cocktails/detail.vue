<template>
  <div>
    <h1 class="text-h4 mb-4">Cocktail Details</h1>
    <v-progress-linear v-if="loading" indeterminate />
    <v-alert v-else-if="error" type="error">{{ error }}</v-alert>
    <v-card v-else-if="cocktail">
      <v-card-title>{{ cocktail.title }}</v-card-title>
      <v-card-text>
        <p>{{ cocktail.description }}</p>
        <p class="text-h6 mt-2">{{ cocktail.price }}€</p>
      </v-card-text>
      <v-card-actions>
        <v-btn :to="'/cocktails/' + cocktail.id + '/edit'" color="primary" variant="outlined">Edit</v-btn>
        <v-btn to="/" variant="text">Back to list</v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
import { ref, inject, onMounted } from 'vue';
import { useRoute } from 'vue-router';

export default {
  name: 'CocktailDetail',
  setup() {
    const api = inject('api');
    const route = useRoute();
    const cocktail = ref(null);
    const loading = ref(true);
    const error = ref(null);

    const fetchCocktail = async () => {
      try {
        cocktail.value = await api.getCocktail(route.params.id);
      } catch (err) {
        error.value = err.message;
      } finally {
        loading.value = false;
      }
    };

    onMounted(fetchCocktail);

    return { cocktail, loading, error };
  },
};
</script>
