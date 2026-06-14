<script setup>
import { produits } from './data/produits.js'

const nomBoutique = 'Boutique Vue'
const devise = 'EUR'

// Valeur encore figee. Elle sert uniquement a montrer v-show en action ; a l'etape
// suivante elle deviendra reactive et pourra changer pendant l'execution.
const afficherDescriptions = true
</script>

<template>
  <header class="entete">
    <h1>{{ nomBoutique }}</h1>
  </header>

  <main class="contenu">
    <p v-if="produits.length === 0">Aucun produit disponible pour le moment.</p>

    <div class="grille">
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

          <!-- v-show garde toujours l'element dans le DOM et bascule display:none.
               Avec v-if a la place, l'element serait cree et detruit a chaque bascule :
               v-show coute moins cher quand on alterne souvent, v-if quand on alterne peu. -->
          <p v-show="afficherDescriptions" class="description">{{ produit.description }}</p>

          <p class="prix">{{ produit.prix.toFixed(2) }} {{ devise }}</p>

          <!-- v-else-if et v-else doivent suivre immediatement leur v-if, sans element
               intercale, sinon Vue perd le lien entre les branches et signale une erreur. -->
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
  background-color: var(--couleur-principale);
  color: #ffffff;
  padding: 1.5rem;
  box-shadow: var(--ombre);
}

.entete h1 {
  font-size: 1.5rem;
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
