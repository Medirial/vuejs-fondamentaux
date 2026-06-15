<script setup>
import { ref, reactive } from 'vue'
import { produits } from './data/produits.js'

const nomBoutique = 'Boutique Vue'
const devise = 'EUR'

const preferences = reactive({
  afficherDescriptions: true,
  vueCompacte: false
})

// Ce compteur maintenu a la main a cote du tableau est un doublon fragile : si l'on
// oublie de le mettre a jour quelque part, l'affichage ment. L'etape 08 le supprimera.
const nombreArticles = ref(0)
const panier = ref([])

function ajouterAuPanier(produit) {
  // On pousse le produit tel quel dans le tableau. panier est une ref, donc .value ;
  // en revanche push suffit, pas besoin de reaffecter panier.value pour que Vue voie
  // le changement, car la ref enveloppe le tableau dans un proxy reactif.
  panier.value.push(produit)
  nombreArticles.value += 1
}

function retirerDuPanier(index) {
  panier.value.splice(index, 1)
  nombreArticles.value -= 1
}

function basculerDescriptions() {
  // preferences vient de reactive : pas de .value ici, on manipule directement le champ.
  preferences.afficherDescriptions = !preferences.afficherDescriptions
}
</script>

<template>
  <header class="entete">
    <h1>{{ nomBoutique }}</h1>

    <div class="actions-entete">
      <button type="button" @click="basculerDescriptions">
        {{ preferences.afficherDescriptions ? 'Masquer' : 'Afficher' }} les descriptions
      </button>
      <span class="badge-panier">Panier : {{ nombreArticles }} article(s)</span>
    </div>
  </header>

  <main class="contenu">
    <p v-if="produits.length === 0">Aucun produit disponible pour le moment.</p>

    <div class="grille" :class="{ compacte: preferences.vueCompacte }">
      <article
        v-for="produit in produits"
        :key="produit.id"
        class="carte"
        :class="{ indisponible: produit.stock === 0 }"
        :title="produit.nom"
      >
        <img :src="produit.image" :alt="produit.nom" />

        <div class="carte-corps">
          <h2>{{ produit.nom }}</h2>

          <p v-show="preferences.afficherDescriptions" class="description">
            {{ produit.description }}
          </p>

          <p class="prix">{{ produit.prix.toFixed(2) }} {{ devise }}</p>

          <p v-if="produit.stock === 0" class="stock-rupture">Rupture de stock</p>
          <p v-else-if="produit.stock <= 2" class="stock-faible">
            Derniers exemplaires : {{ produit.stock }}
          </p>
          <p v-else class="stock-ok">En stock</p>

          <button
            type="button"
            class="bouton-ajouter"
            @click="ajouterAuPanier(produit)"
            :disabled="produit.stock === 0"
          >
            Ajouter au panier
          </button>
        </div>
      </article>
    </div>

    <section class="panier">
      <h2>Mon panier</h2>

      <p v-if="panier.length === 0">Votre panier est vide.</p>

      <!-- @submit.prevent remplace le classique event.preventDefault() en debut de
           gestionnaire. Sans lui, le navigateur rechargerait la page et l'etat serait perdu. -->
      <form v-else class="lignes" @submit.prevent>
        <div v-for="(ligne, index) in panier" :key="index" class="ligne">
          <span>{{ ligne.nom }}</span>
          <span>{{ ligne.prix.toFixed(2) }} {{ devise }}</span>
          <button type="button" @click.stop="retirerDuPanier(index)">Retirer</button>
        </div>
      </form>
    </section>
  </main>
</template>

<style scoped>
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

.actions-entete {
  display: flex;
  align-items: center;
  gap: 0.8rem;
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

.grille {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.2rem;
}

.grille.compacte {
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.7rem;
}

.carte {
  background-color: #ffffff;
  border: 1px solid #dde3e9;
  border-radius: var(--rayon-bordure);
  box-shadow: var(--ombre);
  overflow: hidden;
}

.carte img {
  display: block;
  width: 100%;
  height: 160px;
  object-fit: cover;
}

.carte-corps {
  padding: 1rem;
}

.carte-corps h2 {
  font-size: 1.05rem;
}

.description {
  color: #5b6b7b;
  font-size: 0.9rem;
  margin-top: 0.4rem;
}

.prix {
  margin-top: 0.8rem;
  font-weight: 700;
  color: var(--couleur-principale);
}

.stock-rupture,
.stock-faible,
.stock-ok {
  margin-top: 0.5rem;
  font-size: 0.85rem;
  font-weight: 600;
}

.stock-rupture {
  color: #b91c1c;
}

.stock-faible {
  color: #b45309;
}

.stock-ok {
  color: #15803d;
}

.indisponible {
  opacity: 0.55;
}

button {
  font: inherit;
  cursor: pointer;
  border: 1px solid var(--couleur-principale);
  border-radius: var(--rayon-bordure);
  background-color: var(--couleur-principale);
  color: #ffffff;
  padding: 0.4rem 0.8rem;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
  background-color: #94a3b8;
  border-color: #94a3b8;
}

.bouton-ajouter {
  width: 100%;
  margin-top: 0.8rem;
}

.panier {
  margin-top: 2rem;
  background-color: #ffffff;
  border: 1px solid #dde3e9;
  border-radius: var(--rayon-bordure);
  padding: 1rem;
}

.panier h2 {
  font-size: 1.1rem;
  margin-bottom: 0.6rem;
}

.ligne {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eef2f6;
}
</style>
