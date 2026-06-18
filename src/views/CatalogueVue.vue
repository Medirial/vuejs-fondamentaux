<script setup>
import { ref, reactive, computed, watch } from 'vue'
import ProduitCarte from '../components/ProduitCarte.vue'
import SectionPanneau from '../components/SectionPanneau.vue'
import { usePanierStore } from '../stores/panier.js'
import { useProduits } from '../composables/useProduits.js'

// Les filtres n'interessent que cette vue, ils restent donc en etat local. Le panier
// concerne toute l'application : il vient du store, sans prop ni emit intermediaire.
const storePanier = usePanierStore()

const preferences = reactive({
  afficherDescriptions: true,
  vueCompacte: false
})

const recherche = ref('')
const triSelectionne = ref('nom')
const historiqueRecherches = ref([])

// Tout le chargement a demenage dans le composable. La vue recupere un etat deja
// reactif et n'a plus a savoir qu'il vient d'un fetch : elle affiche, c'est tout.
const { produits, chargement, erreur, chargerProduits } = useProduits()

const produitsAffiches = computed(() => {
  const terme = recherche.value.toLowerCase()

  const filtres = produits.value.filter((produit) => {
    return (
      produit.nom.toLowerCase().includes(terme) || produit.categorie.toLowerCase().includes(terme)
    )
  })

  const copie = [...filtres]

  if (triSelectionne.value === 'prix-croissant') {
    return copie.sort((a, b) => a.prix - b.prix)
  }
  if (triSelectionne.value === 'prix-decroissant') {
    return copie.sort((a, b) => b.prix - a.prix)
  }
  return copie.sort((a, b) => a.nom.localeCompare(b.nom))
})

watch(recherche, (nouvelle) => {
  if (nouvelle.length < 3) {
    return
  }

  const sansDoublon = historiqueRecherches.value.filter((terme) => terme !== nouvelle)
  historiqueRecherches.value = [nouvelle, ...sansDoublon].slice(0, 3)
})
</script>

<template>
  <SectionPanneau>
    <template #titre>Catalogue</template>

    <div class="filtres">
      <div class="champ">
        <label for="recherche">Rechercher</label>
        <input
          id="recherche"
          type="search"
          v-model.trim="recherche"
          placeholder="Rechercher un produit"
        />
      </div>

      <div class="champ">
        <label for="tri">Trier par</label>
        <select id="tri" v-model="triSelectionne">
          <option value="nom">Nom</option>
          <option value="prix-croissant">Prix croissant</option>
          <option value="prix-decroissant">Prix decroissant</option>
        </select>
      </div>

      <label class="champ-case">
        <input type="checkbox" v-model="preferences.afficherDescriptions" />
        Afficher les descriptions
      </label>

      <label class="champ-case">
        <input type="checkbox" v-model="preferences.vueCompacte" />
        Vue compacte
      </label>
    </div>

    <div v-if="historiqueRecherches.length" class="historique">
      <span>Recherches recentes :</span>
      <ul>
        <li v-for="terme in historiqueRecherches" :key="terme">{{ terme }}</li>
      </ul>
    </div>

    <button type="button" class="recharger" :disabled="chargement" @click="chargerProduits">
      Recharger les produits
    </button>

    <p v-if="chargement" class="chargement">Chargement des produits...</p>
    <p v-else-if="erreur" class="erreur">{{ erreur }} Affichage des produits locaux.</p>

    <template v-if="!chargement">
      <p v-if="produitsAffiches.length === 0">
        Aucun produit ne correspond a la recherche "{{ recherche }}".
      </p>

      <div class="grille" :class="{ compacte: preferences.vueCompacte }">
        <!-- Une action du store est branchee telle quelle sur l'evenement : elle recoit
             le produit emis. Le getter contient repond, lui, sur ce qui est deja au panier. -->
        <ProduitCarte
          v-for="produit in produitsAffiches"
          :key="produit.id"
          :produit="produit"
          :afficher-description="preferences.afficherDescriptions"
          :deja-au-panier="storePanier.contient(produit.id)"
          @ajouter="storePanier.ajouter"
        />
      </div>
    </template>

    <template #pied>
      {{ produitsAffiches.length }} produit(s) affiche(s),
      {{ storePanier.nombreArticles }} au panier
    </template>
  </SectionPanneau>
</template>

<style scoped>
.filtres {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 1rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: var(--rayon-bordure);
  padding: 0.8rem;
  margin-bottom: 1rem;
}

.champ {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.champ label {
  font-size: 0.85rem;
  font-weight: 600;
}

.champ input,
.champ select {
  font: inherit;
  padding: 0.4rem 0.6rem;
  border: 1px solid #cbd5e1;
  border-radius: var(--rayon-bordure);
}

.champ-case {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
}

.historique {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
  font-size: 0.85rem;
  color: #5b6b7b;
}

.historique ul {
  display: flex;
  gap: 0.4rem;
  list-style: none;
  flex-wrap: wrap;
}

.historique li {
  background-color: #e6edf4;
  border-radius: var(--rayon-bordure);
  padding: 0.15rem 0.5rem;
}

.recharger {
  font: inherit;
  cursor: pointer;
  margin-bottom: 1rem;
  border: 1px solid var(--couleur-principale);
  border-radius: var(--rayon-bordure);
  background-color: #ffffff;
  color: var(--couleur-principale);
  padding: 0.35rem 0.8rem;
}

.recharger:disabled {
  cursor: progress;
  opacity: 0.5;
}

.chargement {
  color: #5b6b7b;
  font-style: italic;
}

.erreur {
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: var(--rayon-bordure);
  color: #b91c1c;
  padding: 0.6rem 0.8rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.grille {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.2rem;
}

.grille.compacte {
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.7rem;
}
</style>
