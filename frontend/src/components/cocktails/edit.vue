<template>
  <div>
    <h1>Edit Cocktail</h1>
    <div v-if="loading">Loading...</div>
    <form v-else @submit.prevent="submitForm">
      <div>
        <label for="title">Title:</label>
        <input type="text" v-model="form.title" id="title" required>
      </div>
      <div>
        <label for="price">Price:</label>
        <input type="number" v-model="form.price" id="price" required>
      </div>
      <div>
        <label for="description">Description:</label>
        <textarea v-model="form.description" id="description" required></textarea>
      </div>
      <p v-if="error" style="color: red">{{ error }}</p>
      <p v-if="success" style="color: green">{{ success }}</p>
      <button type="submit">Save</button>
    </form>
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

    return { form, loading, error, success, submitForm };
  },
};
</script>

<style scoped>
form {
  max-width: 400px;
  margin: 0 auto;
}
div {
  margin-bottom: 10px;
}
label {
  display: block;
  margin-bottom: 5px;
}
input, textarea {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}
button {
  padding: 10px 15px;
  background-color: #007bff;
  color: white;
  border: none;
  cursor: pointer;
}
button:hover {
  background-color: #0056b3;
}
</style>
