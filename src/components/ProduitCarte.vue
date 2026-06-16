<script setup>
import { computed } from 'vue'

// defineProps declare le contrat d'entree du composant. Le type et le required ne sont
// pas decoratifs : Vue previent dans la console si le parent envoie autre chose, ce qui
// evite de longues chasses au bug quand une donnee manque.
const props = defineProps({
  produit: {
    type: Object,
    required: true
  },
  afficherDescription: {
    type: Boolean,
    default: true
  }
})

// La devise est figee ici pour l'instant. On aurait pu la recevoir en prop, mais cela
// ferait une prop de plus a passer sur chaque carte pour une valeur qui ne change jamais.
const devise = 'EUR'

// Le flux est descendant : on lit props.produit, on ne lui reaffecte jamais rien.
// Ecrire props.produit.stock = 0 ici "marcherait" a l'ecran, mais le parent, seul
// proprietaire de la donnee, ecraserait la valeur au rendu suivant.
const estIndisponible = computed(() => props.produit.stock === 0)
</script>

<template>
  <article class="carte" :class="{ indisponible: estIndisponible }" :title="produit.nom">
    <img :src="produit.image" :alt="produit.nom" />

    <div class="carte-corps">
      <h2>{{ produit.nom }}</h2>

      <p v-show="afficherDescription" class="description">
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
</template>

<style scoped>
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
