<script setup>
import PanierLigne from '../components/PanierLigne.vue'
import SectionPanneau from '../components/SectionPanneau.vue'
import { usePanierStore } from '../stores/panier.js'

// Plus de computed local pour le total : le calcul est devenu un getter du store, donc
// il est ecrit une seule fois et donne le meme resultat depuis n'importe quelle vue.
const storePanier = usePanierStore()

const devise = 'EUR'
</script>

<template>
  <SectionPanneau>
    <template #titre>Mon panier</template>

    <p v-if="storePanier.lignes.length === 0">Votre panier est vide.</p>

    <form v-else class="lignes" @submit.prevent>
      <!-- storePanier.retirer est passe directement en gestionnaire : l'evenement porte
           deja l'index, la signature de l'action correspond, pas besoin de fonction relais. -->
      <PanierLigne
        v-for="(ligne, index) in storePanier.lignes"
        :key="index"
        :ligne="ligne"
        :index="index"
        @retirer="storePanier.retirer"
      />
    </form>

    <template #pied>
      <strong>Total : {{ storePanier.total.toFixed(2) }} {{ devise }}</strong>
      <button
        type="button"
        class="vider"
        :disabled="storePanier.lignes.length === 0"
        @click="storePanier.vider()"
      >
        Vider le panier
      </button>
    </template>
  </SectionPanneau>
</template>

<style scoped>
.lignes {
  display: block;
}

.vider {
  font: inherit;
  cursor: pointer;
  margin-left: 1rem;
  border: 1px solid #b91c1c;
  border-radius: var(--rayon-bordure);
  background-color: #ffffff;
  color: #b91c1c;
  padding: 0.3rem 0.7rem;
}

.vider:disabled {
  cursor: not-allowed;
  opacity: 0.5;
  border-color: #94a3b8;
  color: #94a3b8;
}
</style>
