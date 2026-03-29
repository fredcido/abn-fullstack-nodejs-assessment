import { createApp } from 'vue';
import { createVuetify } from 'vuetify';
import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import App from './App.vue';
import router from './router';
import api from './api';

const vuetify = createVuetify();
const app = createApp(App);

app.use(router);
app.use(vuetify);
app.provide('api', api);

app.mount('#app');
