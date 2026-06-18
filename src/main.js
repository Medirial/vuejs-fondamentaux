import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import './assets/main.css'

// use() installe un plugin sur l'application. L'ordre importe peu ici, mais le mount
// doit rester en dernier : c'est lui qui declenche le premier rendu, une fois que le
// router est en place et sait quelle route afficher.
createApp(App).use(router).mount('#app')
