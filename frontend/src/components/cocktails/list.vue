<template>
  <div>
    <h1>Cocktails List</h1>
    <div v-if="loading">Loading...</div>
    <div v-else-if="error">{{ error }}</div>
    <div v-else>
        <label for="search">Search by title or description:</label>
       <input type="text" id="search" v-model="search" @input="onSearch" />
      <ul>
        <li v-for="item in data" :key="item.id">
          <router-link :to="'/cocktails/' + item.id">
            <span style="font-weight: bold">{{ item.title }}</span> price: {{ item.price }}€
          </router-link>
        </li>
      </ul>
    </div>

  </div>
</template>

<script>
import { ref, inject, onMounted } from 'vue';

export default {
  name: 'CocktailList',
  setup() {
    const api = inject('api');
    const data = ref([]);
    const loading = ref(true);
    const error = ref(null);
    const search = ref('');
    let debounceTimer = null;

    const fetchData = async () => {
      try {
        data.value = await api.getCocktails(search.value || undefined);
      } catch (err) {
        error.value = err.message;
      } finally {
        loading.value = false;
      }
    };

    const onSearch = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(fetchData, 300);
    };

    onMounted(fetchData);

    return {
      data,
      loading,
      error,
      search,
      onSearch,
    };
  },
};
</script>

<style scoped>
/* Add your styles here */
</style>