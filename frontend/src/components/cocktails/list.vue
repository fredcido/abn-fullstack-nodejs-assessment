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
      <v-pagination
        v-if="totalPages > 1"
        v-model="page"
        :length="totalPages"
        class="mt-4"
        @update:model-value="onPageChange"
      />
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
    const page = ref(1);
    const totalPages = ref(1);
    let debounceTimer = null;

    const fetchData = async () => {
      try {
        const response = await api.getCocktails({
          search: search.value || undefined,
          page: page.value,
        });
        data.value = response.items;
        totalPages.value = response.totalPages;
      } catch (err) {
        error.value = err.message;
      } finally {
        loading.value = false;
      }
    };

    const onSearch = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        page.value = 1;
        fetchData();
      }, 300);
    };

    const onClear = () => {
      search.value = '';
      page.value = 1;
      fetchData();
    };

    const onPageChange = () => {
      fetchData();
    };

    onMounted(fetchData);

    return {
      data,
      loading,
      error,
      search,
      page,
      totalPages,
      onSearch,
      onClear,
      onPageChange,
    };
  },
};
</script>
