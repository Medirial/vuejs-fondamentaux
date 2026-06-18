# Progress

Tick a step once its branch is checked out, the code is understood and the exercise from
[CONCEPTS.en.md](./CONCEPTS.en.md) is done. The steps are meant to be followed in order.

- [x] step-01-initialisation-vite-vue : hand written Vite and Vue 3 skeleton (package.json, vite.config.js, index.html, main.js, App.vue, main.css)
- [x] step-02-template-interpolation-et-v-bind : displays a featured product with mustache interpolation and attribute binding through v-bind
- [x] step-03-liste-de-produits-v-for : moves the data to src/data/produits.js and renders six cards in a grid with v-for and :key
- [x] step-04-affichage-conditionnel-v-if : shows stock levels with v-if, v-else-if and v-else, and hides descriptions with v-show
- [x] step-05-etat-reactif-ref-et-reactive : replaces the fixed constants with reactive state, ref for single values and reactive for the preferences object
- [x] step-06-evenements-et-methodes : adds the add and remove handlers, the cart section and the event modifiers .prevent and .stop
- [x] step-07-liaison-bidirectionnelle-v-model : adds the filter bar bound with v-model on an input, a select and a checkbox
- [x] step-08-proprietes-calculees-computed : derives the filtered and sorted list, the cart total and the item count with computed
- [x] step-09-observateurs-watch : records recent searches and saves the cart to localStorage with two watchers, one of them deep
- [x] step-10-composants-et-props : extracts ProduitCarte.vue and passes data down with defineProps
- [x] step-11-emission-evenements : sends intent back up with defineEmits, from ProduitCarte.vue and the new PanierLigne.vue
- [x] step-12-slots : introduces SectionPanneau.vue, a layout component driven by a default slot and the named slots titre and pied
- [x] step-13-cycle-de-vie : restores the saved cart and rotates a promotional banner in onMounted, then cleans up in onUnmounted
- [x] step-14-vue-router : splits the application into five routed views with Vue Router, including a dynamic /produit/:id route
- [x] step-15-pinia-store-panier : centralises the cart in a Pinia store with state, getters and actions, removing the props passed through RouterView
- [ ] step-16-appel-api-fetch : loads the products from a public API with fetch, handling loading, error and local fallback
- [ ] step-17-composable-personnalise : extracts the loading logic into useProduits() and reuses it in two views
