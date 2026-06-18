<script setup>
import { RouterLink } from 'vue-router'
import { usePanierStore } from '../stores/panier.js'

// Plus aucune prop a declarer : la vue va chercher elle-meme ce dont elle a besoin.
const storePanier = usePanierStore()
</script>

<template>
  <section class="accueil">
    <h2>Bienvenue</h2>

    <p>
      Ce catalogue rassemble du materiel audio, des ecrans et des accessoires. Parcourez
      les produits, ajoutez ce qui vous plait au panier, le contenu est conserve entre
      deux visites.
    </p>

    <p class="rappel">
      Votre panier contient actuellement {{ storePanier.nombreArticles }} article(s).
    </p>

    <RouterLink class="lien-action" :to="{ name: 'catalogue' }">Voir le catalogue</RouterLink>
  </section>
</template>

<style scoped>
.accueil {
  background-color: #ffffff;
  border: 1px solid #dde3e9;
  border-radius: var(--rayon-bordure);
  box-shadow: var(--ombre);
  padding: 1.5rem;
  max-width: 640px;
}

.accueil h2 {
  margin-bottom: 0.6rem;
}

.rappel {
  margin-top: 0.8rem;
  color: #5b6b7b;
  font-size: 0.9rem;
}

.lien-action {
  display: inline-block;
  margin-top: 1.2rem;
  background-color: var(--couleur-principale);
  color: #ffffff;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: var(--rayon-bordure);
}
</style>
