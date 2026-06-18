<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

// defineProps declare le contrat d'entree du composant, defineEmits celui de sortie.
// Le type et le required ne sont pas decoratifs : Vue previent dans la console si le
// parent envoie autre chose, ce qui evite une longue chasse au bug quand une donnee manque.
const props = defineProps({
  produit: {
    type: Object,
    required: true
  },
  afficherDescription: {
    type: Boolean,
    default: true
  },
  // La carte ne consulte pas le store elle-meme : elle recoit la reponse deja calculee.
  // Elle reste ainsi un composant d'affichage, reutilisable dans un ecran sans panier.
  dejaAuPanier: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['ajouter'])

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
      <!-- L'objet passe a :to est resolu par le router a partir du nom de la route.
           On evite ainsi d'ecrire '/produit/' + produit.id un peu partout. -->
      <h2>
        <RouterLink :to="{ name: 'produit', params: { id: produit.id } }">
          {{ produit.nom }}
        </RouterLink>
      </h2>

      <p v-show="afficherDescription" class="description">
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
        @click="emit('ajouter', props.produit)"
        :disabled="estIndisponible || dejaAuPanier"
      >
        {{ dejaAuPanier ? 'Deja au panier' : 'Ajouter au panier' }}
      </button>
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

.carte-corps h2 a {
  color: inherit;
  text-decoration: none;
}

.carte-corps h2 a:hover {
  text-decoration: underline;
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
</style>
