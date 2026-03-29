<template>
  <div>
    <h1 class="text-h4 mb-4">Cocktails List</h1>
    <v-progress-linear v-if="loading" indeterminate />
    <v-alert v-else-if="error" type="error">{{ error }}</v-alert>
    <div v-else>
      <v-text-field
        id="search"
        v-model="search"
        label="Search by title or description"
        prepend-inner-icon="mdi-magnify"
        clearable
        variant="outlined"
        class="mb-4"
        @input="onSearch"
        @click:clear="onClear"
      />
      <v-list>
        <v-list-item
          v-for="item in data"
          :key="item.id"
          :to="'/cocktails/' + item.id"
        >
          <v-list-item-title>{{ item.title }}</v-list-item-title>
          <v-list-item-subtitle>{{ item.price }}€</v-list-item-subtitle>
        </v-list-item>
      </v-list>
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

    const onClear = () => {
      search.value = '';
      fetchData();
    };

    onMounted(fetchData);

    return {
      data,
      loading,
      error,
      search,
      onSearch,
      onClear,
    };
  },
};
</script>
