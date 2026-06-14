// On sort les donnees du composant. Ce n'est pas encore une API, mais la forme des objets
// est deja celle que l'application manipulera jusqu'au bout : le jour ou l'on branchera
// un vrai serveur, seul ce fichier sera remplace.
export const produits = [
  {
    id: 1,
    nom: 'Casque audio sans fil',
    prix: 79.9,
    image: 'https://picsum.photos/seed/casque/400/260',
    description: 'Reduction de bruit active, autonomie de 30 heures.',
    categorie: 'audio',
    stock: 5
  },
  {
    id: 2,
    nom: 'Enceinte nomade',
    prix: 45.5,
    image: 'https://picsum.photos/seed/enceinte/400/260',
    description: 'Resistante aux eclaboussures, son stereo.',
    categorie: 'audio',
    stock: 2
  },
  {
    id: 3,
    nom: 'Ecran 27 pouces',
    prix: 249,
    image: 'https://picsum.photos/seed/ecran/400/260',
    description: 'Dalle IPS, 75 Hz, reglage en hauteur.',
    categorie: 'ecrans',
    stock: 3
  },
  {
    id: 4,
    nom: 'Ecran portable 15 pouces',
    prix: 189,
    image: 'https://picsum.photos/seed/portable/400/260',
    description: 'Alimentation par un seul cable USB-C.',
    categorie: 'ecrans',
    stock: 0
  },
  {
    id: 5,
    nom: 'Clavier mecanique compact',
    prix: 89,
    image: 'https://picsum.photos/seed/clavier/400/260',
    description: 'Format 65 pour cent, touches remplacables.',
    categorie: 'accessoires',
    stock: 8
  },
  {
    id: 6,
    nom: 'Souris ergonomique',
    prix: 39.9,
    image: 'https://picsum.photos/seed/souris/400/260',
    description: 'Forme verticale, six boutons programmables.',
    categorie: 'accessoires',
    stock: 6
  }
]
