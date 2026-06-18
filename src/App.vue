<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'

const nomBoutique = 'Boutique Vue'

// Le panier reste ici parce qu'il concerne toutes les vues. On verra a l'etape suivante
// que ce choix oblige a le faire descendre dans chaque vue, y compris celles qui n'en
// ont aucun usage : c'est justement ce que Pinia viendra regler.
const panier = ref([])

const messages = [
  'Livraison offerte des 50 EUR',
  'Retours gratuits sous 30 jours',
  'Paiement en 3 fois'
]
const messageIndex = ref(0)
let intervalId = null

const nombreArticles = computed(() => panier.value.length)

function ajouterAuPanier(produit) {
  panier.value.push(produit)
}

function retirerDuPanier(index) {
  panier.value.splice(index, 1)
}

watch(
  panier,
  (nouveauPanier) => {
    localStorage.setItem('panier', JSON.stringify(nouveauPanier))
  },
  { deep: true }
)

onMounted(() => {
  document.title = nomBoutique

  const sauvegarde = localStorage.getItem('panier')
  if (sauvegarde) {
    try {
      const donnees = JSON.parse(sauvegarde)
      if (Array.isArray(donnees)) {
        panier.value = donnees
      }
    } catch (erreur) {
      console.warn('Panier sauvegarde illisible, on repart avec un panier vide.')
    }
  }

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

    <span class="badge-panier">Panier : {{ nombreArticles }} article(s)</span>
  </header>

  <main class="contenu">
    <!-- Tout ce que l'on pose ici est transmis a la vue affichee, quelle qu'elle soit.
         Pratique sur trois lignes, vite penible : chaque vue doit declarer panier meme
         quand elle ne s'en sert pas. -->
    <RouterView :panier="panier" @ajouter="ajouterAuPanier" @retirer="retirerDuPanier" />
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
