<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { usePanierStore } from './stores/panier.js'

const nomBoutique = 'Boutique Vue'

// usePanierStore renvoie toujours la meme instance. N'importe quel composant peut
// l'appeler et lira exactement le meme etat : plus rien a faire descendre par props.
const storePanier = usePanierStore()

const messages = [
  'Livraison offerte des 50 EUR',
  'Retours gratuits sous 30 jours',
  'Paiement en 3 fois'
]
const messageIndex = ref(0)
let intervalId = null

onMounted(() => {
  document.title = nomBoutique

  // La relecture du stockage est devenue une action du store. App.vue se contente de
  // decider du moment ou elle a lieu, il ne connait plus le format des donnees.
  storePanier.charger()

  intervalId = setInterval(() => {
    messageIndex.value = (messageIndex.value + 1) % messages.length
  }, 4000)
})

onUnmounted(() => {
  clearInterval(intervalId)
})
</script>

<template>
  <p class="bandeau">{{ messages[messageIndex] }}</p>

  <header class="entete">
    <h1>{{ nomBoutique }}</h1>

    <!-- RouterLink genere une vraie balise <a> mais intercepte le clic : la page n'est
         pas rechargee. La classe router-link-active est posee par le router lui-meme. -->
    <nav class="navigation">
      <RouterLink :to="{ name: 'accueil' }">Accueil</RouterLink>
      <RouterLink :to="{ name: 'catalogue' }">Catalogue</RouterLink>
      <RouterLink :to="{ name: 'panier' }">Panier</RouterLink>
    </nav>

    <span class="badge-panier">Panier : {{ storePanier.nombreArticles }} article(s)</span>
  </header>

  <main class="contenu">
    <RouterView />
  </main>
</template>

<style scoped>
.bandeau {
  background-color: #1f2a37;
  color: #ffffff;
  text-align: center;
  padding: 0.4rem 1rem;
  font-size: 0.85rem;
  letter-spacing: 0.02em;
}

.entete {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  background-color: var(--couleur-principale);
  color: #ffffff;
  padding: 1.5rem;
  box-shadow: var(--ombre);
}

.entete h1 {
  font-size: 1.5rem;
}

.navigation {
  display: flex;
  gap: 0.5rem;
}

.navigation a {
  color: #ffffff;
  text-decoration: none;
  padding: 0.35rem 0.7rem;
  border-radius: var(--rayon-bordure);
}

.navigation a.router-link-active {
  background-color: rgba(255, 255, 255, 0.25);
  font-weight: 600;
}

.badge-panier {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: var(--rayon-bordure);
  padding: 0.35rem 0.7rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.contenu {
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}
</style>
