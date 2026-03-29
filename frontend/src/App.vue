<template>
  <v-app>
    <v-app-bar color="primary">
      <v-toolbar-title>Cocktail App</v-toolbar-title>
      <v-btn to="/" variant="text">List</v-btn>
      <v-btn to="/new" variant="text">New Cocktail</v-btn>
    </v-app-bar>
    <v-main>
      <v-container>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
export default {
  name: 'App',
};
</script>
