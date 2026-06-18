import { ref, onMounted } from 'vue'
import { produits as produitsLocaux } from '../data/produits.js'

// Cette fonction reste privee au module : elle n'a de sens que pour ce composable, et
// ne pas l'exporter evite qu'elle soit appelee ailleurs avec autre chose que du JSON API.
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

// Convention : un composable est une fonction dont le nom commence par use, qui utilise
// les fonctions de la Composition API (ref, computed, onMounted...) et retourne un etat
// reactif. Ce n'est pas une syntaxe speciale de Vue, juste une fonction bien rangee.
export function useProduits() {
  const produits = ref([])
  const chargement = ref(true)
  const erreur = ref(null)

  async function chargerProduits() {
    chargement.value = true
    erreur.value = null

    try {
      const reponse = await fetch('https://fakestoreapi.com/products?limit=6')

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

  // Le hook est enregistre ici, pas dans le composant : celui qui appelle useProduits()
  // n'a donc rien a declencher lui-meme. Attention, cela impose d'appeler le composable
  // au niveau du <script setup>, jamais dans un gestionnaire de clic.
  onMounted(chargerProduits)

  // Chaque appel a useProduits() cree ses propres refs. Deux vues n'echangent donc rien
  // par ce biais : pour un etat reellement partage, c'est le role du store Pinia.
  return { produits, chargement, erreur, chargerProduits }
}
