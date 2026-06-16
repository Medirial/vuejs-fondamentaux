<script setup>
const props = defineProps({
  ligne: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    required: true
  }
})

// L'enfant ne connait pas le panier et ne doit pas le connaitre. Il renvoie seulement
// son index et laisse le parent decider ce que "retirer" veut dire.
const emit = defineEmits(['retirer'])

const devise = 'EUR'
</script>

<template>
  <div class="ligne">
    <span>{{ ligne.nom }}</span>
    <span>{{ ligne.prix.toFixed(2) }} {{ devise }}</span>
    <button type="button" @click.stop="emit('retirer', props.index)">Retirer</button>
  </div>
</template>

<style scoped>
.ligne {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eef2f6;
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
</style>
