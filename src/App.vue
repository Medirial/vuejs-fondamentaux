<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { produits } from './data/produits.js'
import ProduitCarte from './components/ProduitCarte.vue'
import PanierLigne from './components/PanierLigne.vue'
import SectionPanneau from './components/SectionPanneau.vue'

const nomBoutique = 'Boutique Vue'
const devise = 'EUR'

const preferences = reactive({
  afficherDescriptions: true,
  vueCompacte: false
})

const panier = ref([])
const recherche = ref('')
const triSelectionne = ref('nom')
const historiqueRecherches = ref([])

const messages = [
  'Livraison offerte des 50 EUR',
  'Retours gratuits sous 30 jours',
  'Paiement en 3 fois'
]
const messageIndex = ref(0)

// Declare ici mais affecte dans onMounted : onUnmounted doit pouvoir le lire pour
// arreter le minuteur, il faut donc que la variable vive dans la portee du setup.
let intervalId = null

// Un computed met son resultat en cache et ne le recalcule que si recherche ou
// triSelectionne changent. Une simple fonction appelee dans le template referait tout
// le filtre et tout le tri a chaque rendu, meme si rien n'avait bouge.
const produitsAffiches = computed(() => {
  const terme = recherche.value.toLowerCase()

  const filtres = produits.filter((produit) => {
    return (
      produit.nom.toLowerCase().includes(terme) || produit.categorie.toLowerCase().includes(terme)
    )
  })

  // On trie une COPIE. sort() modifie le tableau sur place : appele directement sur
  // produits, il reordonnerait pour de bon les donnees importees, et le tri par nom
  // deviendrait impossible a retrouver ensuite.
  const copie = [...filtres]

  if (triSelectionne.value === 'prix-croissant') {
    return copie.sort((a, b) => a.prix - b.prix)
  }
  if (triSelectionne.value === 'prix-decroissant') {
    return copie.sort((a, b) => b.prix - a.prix)
  }
  return copie.sort((a, b) => a.nom.localeCompare(b.nom))
})

const totalPanier = computed(() => panier.value.reduce((somme, ligne) => somme + ligne.prix, 0))

// Ce compteur derive du panier : plus rien a incrementer a la main, donc plus aucun
// risque de desynchronisation entre le nombre affiche et le contenu reel.
const nombreArticles = computed(() => panier.value.length)

function ajouterAuPanier(produit) {
  panier.value.push(produit)
}

function retirerDuPanier(index) {
  panier.value.splice(index, 1)
}

// Un computed repond a la question "quelle valeur ?" ; un watch repond a la question
// "que faire quand ca change ?". Ici on ne calcule rien d'affichable a partir de la
// recherche, on veut juste garder une trace : c'est donc bien un watch.
watch(recherche, (nouvelle, ancienne) => {
  if (nouvelle.length < 3) {
    return
  }

  // On repart d'une liste sans l'entree en cours pour eviter les doublons, puis on
  // remet la nouvelle en tete et on coupe a trois. Le parametre ancienne n'est pas
  // utilise ici, il est garde pour montrer que watch le fournit toujours.
  const sansDoublon = historiqueRecherches.value.filter((terme) => terme !== nouvelle)
  historiqueRecherches.value = [nouvelle, ...sansDoublon].slice(0, 3)
})

// Sans deep, ce watch ne se declencherait que si panier.value etait remplace par un
// autre tableau. Or push et splice modifient le tableau existant : il faut donc
// demander a Vue de surveiller aussi l'interieur de la structure.
watch(
  panier,
  (nouveauPanier) => {
    localStorage.setItem('panier', JSON.stringify(nouveauPanier))
  },
  { deep: true }
)

// Le setup s'execute avant que le composant soit dans la page. onMounted attend ce
// moment : c'est la que l'on peut toucher au DOM reel et lancer des effets durables.
onMounted(() => {
  document.title = nomBoutique

  // JSON.parse leve si le contenu du stockage a ete corrompu a la main ou par une
  // ancienne version de l'application. On protege donc le demarrage plutot que de
  // laisser une exception empecher tout l'affichage.
  const sauvegarde = localStorage.getItem('panier')
  if (sauvegarde) {
    try {
      const donnees = JSON.parse(sauvegarde)
      if (Array.isArray(donnees)) {
        panier.value = donnees
      }
    } catch (erreur) {
      console.warn('Panier sauvegarde illisible, on repart avec un panier vide.')
    }
  }

  intervalId = setInterval(() => {
    messageIndex.value = (messageIndex.value + 1) % messages.length
  }, 4000)
})

// Sans ce nettoyage, le minuteur continuerait de tourner apres la disparition du
// composant et tenterait d'ecrire dans un etat qui n'est plus affiche.
onUnmounted(() => {
  clearInterval(intervalId)
})
</script>

<template>
  <p class="bandeau">{{ messages[messageIndex] }}</p>

  <header class="entete">
    <h1>{{ nomBoutique }}</h1>
    <span class="badge-panier">Panier : {{ nombreArticles }} article(s)</span>
  </header>

  <main class="contenu">
    <!-- SectionPanneau ne recoit aucune donnee, il recoit du contenu. C'est ce qui lui
         permet d'habiller aussi bien le catalogue que le panier sans rien savoir d'eux. -->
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

      <p v-if="recherche" class="apercu-liaison">Recherche en cours : {{ recherche }}</p>

      <div v-if="historiqueRecherches.length" class="historique">
        <span>Recherches recentes :</span>
        <ul>
          <li v-for="terme in historiqueRecherches" :key="terme">{{ terme }}</li>
        </ul>
      </div>

      <p v-if="produitsAffiches.length === 0">
        Aucun produit ne correspond a la recherche "{{ recherche }}".
      </p>

      <div class="grille" :class="{ compacte: preferences.vueCompacte }">
        <ProduitCarte
          v-for="produit in produitsAffiches"
          :key="produit.id"
          :produit="produit"
          :afficher-description="preferences.afficherDescriptions"
          @ajouter="ajouterAuPanier"
        />
      </div>

      <template #pied>{{ produitsAffiches.length }} produit(s) affiche(s)</template>
    </SectionPanneau>

    <SectionPanneau>
      <template #titre>Mon panier</template>

      <p v-if="panier.length === 0">Votre panier est vide.</p>

      <form v-else class="lignes" @submit.prevent>
        <PanierLigne
          v-for="(ligne, index) in panier"
          :key="index"
          :ligne="ligne"
          :index="index"
          @retirer="retirerDuPanier"
        />
      </form>

      <template #pied>
        <strong>Total : {{ totalPanier.toFixed(2) }} {{ devise }}</strong>
      </template>
    </SectionPanneau>
  </main>
</template>

<style scoped>
.bandeau {
  background-color: #1f2a37;
  color: #ffffff;
  text-align: center;
  padding: 0.4rem 1rem;
  font-size: 0.85rem;
  letter-spacing: 0.02em;
}

.entete {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  background-color: var(--couleur-principale);
  color: #ffffff;
  padding: 1.5rem;
  box-shadow: var(--ombre);
}

.entete h1 {
  font-size: 1.5rem;
}

.badge-panier {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: var(--rayon-bordure);
  padding: 0.35rem 0.7rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.contenu {
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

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

.apercu-liaison {
  margin-bottom: 1rem;
  font-size: 0.9rem;
  color: #5b6b7b;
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
