import { defineStore } from 'pinia'

// Le premier argument est l'identifiant unique du store. Pinia s'en sert pour le
// retrouver, et les outils de developpement pour l'afficher sous ce nom.
export const usePanierStore = defineStore('panier', {
  // state est une fonction, pas un objet : chaque application obtient ainsi son propre
  // etat, sinon toutes les instances partageraient le meme tableau.
  state: () => ({
    lignes: []
  }),

  getters: {
    nombreArticles: (state) => state.lignes.length,
    total: (state) => state.lignes.reduce((somme, ligne) => somme + ligne.prix, 0),

    // Un getter peut renvoyer une fonction quand il a besoin d'un argument. Attention,
    // dans ce cas Pinia ne met plus le resultat en cache.
    contient: (state) => (id) => state.lignes.some((ligne) => ligne.id === id)
  },

  actions: {
    ajouter(produit) {
      this.lignes.push(produit)
      this.sauvegarder()
    },

    retirer(index) {
      this.lignes.splice(index, 1)
      this.sauvegarder()
    },

    vider() {
      this.lignes = []
      this.sauvegarder()
    },

    // La persistance est appelee depuis les actions plutot que par un watch : le store
    // devient le seul endroit ou le panier change, donc le seul endroit a sauvegarder.
    sauvegarder() {
      localStorage.setItem('panier', JSON.stringify(this.lignes))
    },

    charger() {
      try {
        const brut = localStorage.getItem('panier')
        if (brut) {
          const donnees = JSON.parse(brut)
          if (Array.isArray(donnees)) {
            this.lignes = donnees
          }
        }
      } catch (erreur) {
        console.warn('Panier sauvegarde illisible, on repart avec un panier vide.')
        this.lignes = []
      }
    }
  }
})
