<template>
  <div>
    <h1 class="text-h4 mb-4">New Cocktail</h1>
    <v-form ref="form" @submit.prevent="submitForm">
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
      <v-btn type="submit" color="primary">Submit</v-btn>
    </v-form>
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
      const { valid } = await this.$refs.form.validate();
      if (!valid) return;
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
