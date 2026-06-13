import { createApp } from 'vue'
import App from './App.vue'
import './assets/main.css'

// createApp cree une instance d'application, mount l'accroche a un element du DOM.
// Les deux etapes sont separees expres : entre les deux on pourra brancher un router
// ou un store, ce que l'on fera dans les etapes suivantes.
createApp(App).mount('#app')
