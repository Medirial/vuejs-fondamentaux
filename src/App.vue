<script setup>
// De simples constantes JavaScript suffisent ici. Tout ce qui est declare a la racine
// de <script setup> est automatiquement visible dans le template, sans return ni data().
const nomBoutique = 'Boutique Vue'
const devise = 'EUR'

const produitVedette = {
  nom: 'Casque audio sans fil',
  prix: 79.9,
  image: 'https://picsum.photos/seed/casque/400/260',
  description: 'Reduction de bruit active, autonomie de 30 heures.',
  enPromotion: true
}
</script>

<template>
  <header class="entete">
    <h1>{{ nomBoutique }}</h1>
  </header>

  <main class="contenu">
    <!-- :class avec un objet : la classe promo est ajoutee seulement si la valeur est vraie.
         Pratique, car on n'a pas a concatener des chaines de classes a la main. -->
    <article
      class="carte"
      :class="{ promo: produitVedette.enPromotion }"
      :title="produitVedette.nom"
    >
      <!-- Sans les deux points, src="produitVedette.image" chercherait un fichier
           nomme litteralement produitVedette.image. Le : dit a Vue d'evaluer l'expression. -->
      <img :src="produitVedette.image" :alt="produitVedette.nom" />

      <div class="carte-corps">
        <h2>{{ produitVedette.nom }}</h2>
        <p class="description">{{ produitVedette.description }}</p>

        <!-- Les moustaches acceptent une expression JavaScript, pas seulement un nom
             de variable. On garde tout de meme les expressions courtes et lisibles. -->
        <p class="prix">{{ produitVedette.prix.toFixed(2) }} {{ devise }}</p>
      </div>
    </article>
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

.carte {
  max-width: 400px;
  background-color: #ffffff;
  border: 1px solid #dde3e9;
  border-radius: var(--rayon-bordure);
  box-shadow: var(--ombre);
  overflow: hidden;
}

.carte img {
  display: block;
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.carte-corps {
  padding: 1rem;
}

.carte-corps h2 {
  font-size: 1.1rem;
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

.promo {
  border-color: #d97706;
  border-width: 2px;
}

.promo .prix::after {
  content: 'Promotion';
  display: inline-block;
  margin-left: 0.5rem;
  padding: 0.1rem 0.4rem;
  border-radius: var(--rayon-bordure);
  background-color: #d97706;
  color: #ffffff;
  font-size: 0.75rem;
}
</style>
