import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router/index.js'
import './assets/main.css'

// Pinia doit etre installe avant le premier appel a un store dans un composant.
// Comme mount() reste en dernier, cette condition est respectee sans y penser.
createApp(App).use(createPinia()).use(router).mount('#app')
