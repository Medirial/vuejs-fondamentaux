<script setup>
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { usePanierStore } from '../stores/panier.js'
import { useProduits } from '../composables/useProduits.js'

// Cette vue est atteinte directement par son URL, sans passer par le catalogue. Avant
// Pinia il aurait fallu que App.vue lui fasse descendre le panier ; ici elle se sert.
const storePanier = usePanierStore()

const route = useRoute()
const devise = 'EUR'

// Deuxieme utilisation du composable, sans une ligne de fetch dupliquee. Chaque vue
// declenche son propre appel : c'est la contrepartie d'un etat non partage.
const { produits, chargement } = useProduits()

// Un parametre d'URL est toujours une chaine : '3' n'est pas egal a 3 avec ===.
// Number() fait la conversion, sinon le find ne trouverait jamais rien.
const produit = computed(() => {
  const identifiant = Number(route.params.id)
  return produits.value.find((element) => element.id === identifiant)
})
</script>

<template>
  <section class="fiche">
    <RouterLink class="retour" :to="{ name: 'catalogue' }">Retour au catalogue</RouterLink>

    <p v-if="chargement" class="chargement">Chargement du produit...</p>

    <div v-else-if="produit" class="detail">
      <img :src="produit.image" :alt="produit.nom" />

      <div>
        <h2>{{ produit.nom }}</h2>
        <p class="categorie">Categorie : {{ produit.categorie }}</p>
        <p class="description">{{ produit.description }}</p>
        <p class="prix">{{ produit.prix.toFixed(2) }} {{ devise }}</p>
        <p class="stock">Stock restant : {{ produit.stock }}</p>

        <button
          type="button"
          :disabled="produit.stock === 0 || storePanier.contient(produit.id)"
          @click="storePanier.ajouter(produit)"
        >
          {{ storePanier.contient(produit.id) ? 'Deja au panier' : 'Ajouter au panier' }}
        </button>
      </div>
    </div>

    <p v-else class="introuvable">
      Produit introuvable : aucun article ne porte l'identifiant {{ route.params.id }}.
    </p>
  </section>
</template>

<style scoped>
.fiche {
  background-color: #ffffff;
  border: 1px solid #dde3e9;
  border-radius: var(--rayon-bordure);
  box-shadow: var(--ombre);
  padding: 1.5rem;
}

.retour {
  display: inline-block;
  margin-bottom: 1rem;
  color: var(--couleur-principale);
}

.detail {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.detail img {
  width: 320px;
  max-width: 100%;
  border-radius: var(--rayon-bordure);
}

.categorie,
.stock {
  color: #5b6b7b;
  font-size: 0.9rem;
}

.description {
  margin: 0.8rem 0;
}

.prix {
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--couleur-principale);
}

button {
  font: inherit;
  cursor: pointer;
  margin-top: 1rem;
  border: 1px solid var(--couleur-principale);
  border-radius: var(--rayon-bordure);
  background-color: var(--couleur-principale);
  color: #ffffff;
  padding: 0.5rem 1rem;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
  background-color: #94a3b8;
  border-color: #94a3b8;
}

.chargement {
  color: #5b6b7b;
  font-style: italic;
}

.introuvable {
  color: #b91c1c;
  font-weight: 600;
}
</style>
