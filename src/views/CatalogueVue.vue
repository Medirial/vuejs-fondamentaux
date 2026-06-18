<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { produits as produitsLocaux } from '../data/produits.js'
import ProduitCarte from '../components/ProduitCarte.vue'
import SectionPanneau from '../components/SectionPanneau.vue'
import { usePanierStore } from '../stores/panier.js'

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

// Trois etats vont ensemble pour tout appel reseau : les donnees, le fait qu'on attende
// encore, et l'echec eventuel. Sans le drapeau de chargement, l'ecran afficherait une
// grille vide pendant une seconde et l'utilisateur croirait le catalogue vide.
const produits = ref([])
const chargement = ref(true)
const erreur = ref(null)

// L'API publique n'a pas les memes noms de champs que nos composants. On traduit ici,
// une bonne fois, plutot que d'aller renommer produit.title dans chaque template.
function versProduitInterne(item) {
  return {
    id: item.id,
    nom: item.title,
    prix: item.price,
    image: item.image,
    description: item.description,
    categorie: item.category,
    stock: item.rating ? item.rating.count % 9 : 5
  }
}

async function chargerProduits() {
  chargement.value = true
  erreur.value = null

  try {
    const reponse = await fetch('https://fakestoreapi.com/products?limit=6')

    // fetch ne rejette pas sur un code 404 ou 500, il resout quand meme. C'est a nous
    // de regarder reponse.ok, sinon on essaierait de lire du JSON qui n'existe pas.
    if (!reponse.ok) {
      throw new Error('Reponse du serveur : ' + reponse.status)
    }

    const donnees = await reponse.json()
    produits.value = donnees.map(versProduitInterne)
  } catch (probleme) {
    erreur.value = 'Chargement distant impossible (' + probleme.message + ').'
    produits.value = produitsLocaux
  } finally {
    chargement.value = false
  }
}

onMounted(chargerProduits)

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
