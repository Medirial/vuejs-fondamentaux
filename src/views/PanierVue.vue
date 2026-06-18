<script setup>
import { computed } from 'vue'
import PanierLigne from '../components/PanierLigne.vue'
import SectionPanneau from '../components/SectionPanneau.vue'

const props = defineProps({
  panier: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['retirer'])

const devise = 'EUR'

// Le total est calcule a partir de la prop : cette vue derive, elle ne stocke rien.
// Le tableau reste la propriete de App.vue, qui est seul a le modifier.
const total = computed(() => props.panier.reduce((somme, ligne) => somme + ligne.prix, 0))
</script>

<template>
  <SectionPanneau>
    <template #titre>Mon panier</template>

    <p v-if="panier.length === 0">Votre panier est vide.</p>

    <form v-else class="lignes" @submit.prevent>
      <!-- La cle est la position et non produit.id : le meme article peut se trouver
           deux fois dans le panier, et deux cles identiques empecheraient Vue de savoir
           quelle ligne retirer. -->
      <PanierLigne
        v-for="(ligne, index) in panier"
        :key="index"
        :ligne="ligne"
        :index="index"
        @retirer="emit('retirer', $event)"
      />
    </form>

    <template #pied>
      <strong>Total : {{ total.toFixed(2) }} {{ devise }}</strong>
    </template>
  </SectionPanneau>
</template>

<style scoped>
.lignes {
  display: block;
}
</style>
