<script setup>
import { produits } from './data/produits.js'

const nomBoutique = 'Boutique Vue'
const devise = 'EUR'
</script>

<template>
  <header class="entete">
    <h1>{{ nomBoutique }}</h1>
  </header>

  <main class="contenu">
    <div class="grille">
      <!-- :key doit etre une valeur stable et unique, d'ou l'usage de produit.id.
           Sans elle, Vue reutilise les noeuds existants dans le desordre des qu'on
           filtrera ou triera la liste, et l'affichage se desynchronise des donnees. -->
      <article v-for="produit in produits" :key="produit.id" class="carte" :title="produit.nom">
        <img :src="produit.image" :alt="produit.nom" />

        <div class="carte-corps">
          <h2>{{ produit.nom }}</h2>
          <p class="description">{{ produit.description }}</p>
          <p class="prix">{{ produit.prix.toFixed(2) }} {{ devise }}</p>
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

/* auto-fill plus minmax evite d'ecrire des media queries : la grille cree autant de
   colonnes que la largeur le permet, chacune faisant au minimum 220px. */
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
</style>
