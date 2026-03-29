<template>
  <div>
    <form @submit.prevent="submitForm">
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
      <button type="submit">Submit</button>
    </form>
  </div>
</template>

<script>
export default {
  name: 'NewCocktail',
  inject: ['api'],
  data() {
    return {
      form: {
        title: '',
        price: '',
        description: ''
      },
      error: null,
      success: null
    };
  },
  methods: {
    async submitForm() {
      this.error = null;
      this.success = null;
      try {
        await this.api.createCocktail(this.form);
        this.success = `Cocktail "${this.form.title}" created successfully!`;
        this.form.title = '';
        this.form.price = '';
        this.form.description = '';
        setTimeout(() => this.$router.push('/'), 1500);
      } catch (error) {
        this.error = error.message;
      }
    }
  }
};
</script>

<style scoped>
/* Optional: Add some basic styling */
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