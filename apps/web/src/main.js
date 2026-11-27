import { createApp } from 'vue';
import { router } from '@/router/index.js';
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import { useAuthStore } from '@/stores/auth';

import App from './App.vue';
import './style.css';

import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';

const primevueOptions = {
    theme: {
        preset: Aura,
        options: {
            prefix: 'au',
            darkModeSelector: 'system',
            cssLayer: false,
        },
    },
};

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const app = createApp(App);

app.use(pinia);
app.use(PrimeVue, primevueOptions);

await useAuthStore().fetchUser();

app.use(router);
await router.isReady();

app.mount('#app');
