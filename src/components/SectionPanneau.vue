<script setup>
// Ce composant n'a aucune prop et aucune logique : il ne sert qu'a poser une mise en
// page. Tout ce qui varie est fourni par le parent sous forme de contenu, ce qui evite
// d'inventer une prop pour chaque texte.
</script>

<template>
  <section class="panneau">
    <header>
      <!-- Le texte ecrit entre les balises du slot est un contenu de repli : il s'affiche
           seulement si le parent ne fournit pas de <template #titre>. -->
      <slot name="titre">Section</slot>
    </header>

    <div class="corps">
      <slot></slot>
    </div>

    <!-- $slots liste les slots reellement transmis. Sans ce test, le pied de page serait
         rendu vide avec sa bordure et son espacement, meme quand il n'y a rien a mettre. -->
    <footer v-if="$slots.pied">
      <slot name="pied"></slot>
    </footer>
  </section>
</template>

<style scoped>
.panneau {
  background-color: #ffffff;
  border: 1px solid #dde3e9;
  border-radius: var(--rayon-bordure);
  box-shadow: var(--ombre);
  margin-bottom: 2rem;
  overflow: hidden;
}

header {
  padding: 0.8rem 1rem;
  border-bottom: 1px solid #eef2f6;
  font-size: 1.1rem;
  font-weight: 700;
}

.corps {
  padding: 1rem;
}

footer {
  padding: 0.7rem 1rem;
  border-top: 1px solid #eef2f6;
  background-color: #f8fafc;
  font-size: 0.9rem;
  text-align: right;
}
</style>
