<script setup>
import { RouterLink } from 'vue-router'

// Meme cette page, qui n'a rien a voir avec les achats, doit declarer le panier.
// Repeter cela dans les cinq vues est exactement le probleme que Pinia va supprimer.
defineProps({
  panier: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <section class="non-trouve">
    <h2>Page introuvable</h2>
    <p>L'adresse demandee ne correspond a aucune page de la boutique.</p>
    <RouterLink :to="{ name: 'accueil' }">Retour a l'accueil</RouterLink>
  </section>
</template>

<style scoped>
.non-trouve {
  background-color: #ffffff;
  border: 1px solid #dde3e9;
  border-radius: var(--rayon-bordure);
  padding: 1.5rem;
  max-width: 480px;
}

.non-trouve p {
  margin: 0.6rem 0 1rem;
}
</style>
