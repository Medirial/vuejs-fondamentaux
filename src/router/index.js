import { createRouter, createWebHistory } from 'vue-router'

import AccueilVue from '../views/AccueilVue.vue'
import CatalogueVue from '../views/CatalogueVue.vue'
import ProduitDetailVue from '../views/ProduitDetailVue.vue'
import PanierVue from '../views/PanierVue.vue'
import NonTrouveVue from '../views/NonTrouveVue.vue'

// Nommer les routes evite d'ecrire des URL en dur dans les templates. Le jour ou
// /produit/:id devient /articles/:id, seul ce fichier change.
const routes = [
  { path: '/', name: 'accueil', component: AccueilVue },
  { path: '/catalogue', name: 'catalogue', component: CatalogueVue },
  { path: '/produit/:id', name: 'produit', component: ProduitDetailVue },
  { path: '/panier', name: 'panier', component: PanierVue },

  // Cette route attrape tout ce qui n'a pas ete reconnu plus haut. Elle doit rester en
  // dernier : l'ordre de declaration decide en cas d'egalite.
  { path: '/:chemin(.*)', name: 'non-trouve', component: NonTrouveVue }
]

const router = createRouter({
  // createWebHistory produit de vraies URL sans diese. En production, le serveur doit
  // renvoyer index.html pour toutes les routes, sinon un rechargement direct fait un 404.
  history: createWebHistory(),
  routes
})

export default router
