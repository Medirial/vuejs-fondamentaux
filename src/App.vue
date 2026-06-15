<script setup>
import { ref, reactive } from 'vue'
import { produits } from './data/produits.js'

const nomBoutique = 'Boutique Vue'
const devise = 'EUR'

// reactive convient pour un groupe de champs lies entre eux : plutot que deux refs
// separees, on rassemble ici tout ce qui concerne l'affichage de la liste.
const preferences = reactive({
  afficherDescriptions: true,
  vueCompacte: false
})

// ref convient pour une valeur seule. Dans ce bloc <script setup>, on doit passer par
// .value pour lire ou ecrire (nombreArticles.value += 1), alors que dans le template
// Vue deballe la ref automatiquement : on y ecrit simplement {{ nombreArticles }}.
const nombreArticles = ref(0)
const panier = ref([])
</script>

<template>
  <header class="entete">
    <h1>{{ nomBoutique }}</h1>
    <span class="badge-panier">Panier : {{ nombreArticles }} article(s)</span>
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
        </div>
      </article>
    </div>
  </main>
</template>

<style scoped>
.entete {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  background-color: var(--couleur-principale);
  color: #ffffff;
  padding: 1.5rem;
  box-shadow: var(--ombre);
}

.entete h1 {
  font-size: 1.5rem;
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
</style>
