<template>
  <div>
    <h1>Cocktail Details</h1>
    <div v-if="loading">Loading...</div>
    <div v-else-if="error">{{ error }}</div>
    <div v-else-if="cocktail">
      <h2>{{ cocktail.title }}</h2>
      <p>{{ cocktail.description }}</p>
      <p><strong>Price:</strong> {{ cocktail.price }}€</p>
    </div>
    <router-link v-if="cocktail" :to="'/cocktails/' + cocktail.id + '/edit'">Edit</router-link>
    &nbsp;|&nbsp;
    <router-link to="/">Back to list</router-link>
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
