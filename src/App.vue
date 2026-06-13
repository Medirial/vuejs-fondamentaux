<script setup>
// Rien a declarer pour l'instant. Le bloc reste present car des l'etape suivante
// on y mettra les donnees affichees par le template.
</script>

<template>
  <header class="entete">
    <h1>Catalogue de produits</h1>
  </header>

  <main class="contenu">
    <p>
      Bienvenue. Cette application va grandir etape par etape jusqu'a devenir un
      catalogue complet avec panier.
    </p>
  </main>
</template>

<style scoped>
/* scoped signifie que ces regles ne s'appliquent qu'aux elements de CE composant.
   Vue ajoute un attribut unique sur chaque balise pour y arriver, ce qui evite
   d'avoir a inventer des prefixes de classes pour eviter les collisions. */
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
</style>
