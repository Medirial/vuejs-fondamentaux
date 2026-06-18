# Concepts

Ce document rassemble les notions abordees par le projet. Chaque section correspond a une etape
du parcours et porte le meme numero que la branche associee, de 01 a 17. Les sections sont
ajoutees au fil de la progression et supposent connues celles qui les precedent.

Chaque section suit la meme trame: le probleme concret rencontre, le principe Vue qui y repond,
son application dans le code livre a cette etape, un piege frequent, puis un exercice suivi de
sa solution.

La version anglaise de ce document est [CONCEPTS.en.md](./CONCEPTS.en.md).

## 01 Structure minimale d'un projet Vue 3 avec Vite

### Le probleme

Un projet Vue moderne ne se resume pas a une balise `script` qui charge le framework. Le code
s'ecrit en composants monofichiers, une syntaxe que le navigateur ne comprend pas: il faut donc
un outil qui traduise ces fichiers avant de les servir. Passer par un generateur de projet
donne une arborescence qui fonctionne mais dont on ignore le role de chaque fichier, et le
moindre reglage devient une devinette.

### Le principe

Vite sert le code source sous forme de modules ES pendant le developpement, sans etape de
regroupement prealable, puis produit un bundle optimise pour la production. Il ne sait rien de
Vue par defaut: c'est le plugin `@vitejs/plugin-vue` qui decoupe un fichier `.vue` en ses trois
blocs `script`, `template` et `style`.

Le point d'entree est declare dans `index.html` par une balise `script type="module"`, et non
dans un fichier de configuration. L'application elle-meme se cree en deux temps: `createApp`
construit une instance, `mount` l'attache a un element existant du DOM. La separation laisse la
place a l'installation de plugins entre les deux, ce dont profiteront les etapes 14 et 15.

### Dans le projet

Sept fichiers composent la branche, tous ecrits a la main.

`package.json` declare le nom `catalogue-produits`, `"type": "module"`, les trois
scripts `dev`, `build` et `preview`, la dependance `vue` en `^3.4.21` et les deux dependances de
developpement `@vitejs/plugin-vue` et `vite`.

`vite.config.js` tient en trois lignes utiles:

```js
export default defineConfig({
  plugins: [vue()]
})
```

`index.html` contient `<div id="app"></div>`, laisse volontairement vide puisque
Vue en remplacera le contenu, et `<script type="module" src="/src/main.js"></script>`.

`src/main.js` fait `createApp(App).mount('#app')` apres avoir importe
`./assets/main.css`.

`src/App.vue` contient un bloc `<script setup>` encore vide, un `<header>` avec le
titre, un `<main>` avec un paragraphe d'accueil, et un `<style scoped>` pour la mise en page.

`src/assets/main.css` porte le reset, les variables CSS sur `:root`
(`--couleur-principale`, `--couleur-fond`, `--couleur-texte`, `--rayon-bordure`, `--ombre`) et la
typographie du `body`. Importe depuis `main.js`, il est global, contrairement aux blocs scoped.

`.gitignore` est le septieme fichier. Il exclut `node_modules`, `dist`, le
cache `.vite`, les fichiers `*.local`, `.DS_Store` et `.env`, c'est-a-dire tout ce qu'une
installation de dependances ou une compilation regenerent a l'identique.

### Piege courant

Oublier `plugins: [vue()]` dans `vite.config.js`. Le serveur demarre sans se plaindre, mais le
premier import d'un fichier `.vue` echoue avec un message obscur sur un caractere inattendu:
Vite a servi le fichier tel quel, comme si c'etait du JavaScript. Le second piege est de placer
du contenu HTML dans `<div id="app">`, contenu que `mount` efface au premier rendu.

### Exercice

Ajouter au projet un second point de montage: un `<div id="entete-secondaire"></div>` dans
`index.html`, et y monter une seconde application Vue minimale affichant un texte fixe.

Solution.

```js
import { createApp, h } from 'vue'

createApp({
  render: () => h('p', 'Deuxieme application montee independamment.')
}).mount('#entete-secondaire')
```

Une page peut heberger plusieurs applications Vue. Chacune a son propre element de montage, sa
propre configuration et ses propres plugins: rien n'est partage entre elles, ce qui rend visible
le fait que `createApp` cree une instance et non un singleton global.


## 02 Interpolation et liaison d'attributs

### Le probleme

Les donnees vivent dans le script, l'affichage dans le template. Il faut un moyen de faire
passer les unes dans l'autre, et ce moyen n'est pas le meme selon l'endroit vise: afficher un
prix entre deux balises n'a rien a voir avec remplir l'attribut `src` d'une image. Ecrire
`src="produitVedette.image"` produit une requete vers un fichier reellement nomme
`produitVedette.image`, ce qui echoue silencieusement.

### Le principe

Deux mecanismes se partagent le travail. Les moustaches `{{ }}` inserent du texte dans le
contenu d'un element et acceptent n'importe quelle expression JavaScript, pas seulement un nom
de variable. La directive `v-bind`, presque toujours ecrite sous sa forme raccourcie `:`, evalue
son expression et en met le resultat dans l'attribut.

`:class` accepte en plus un objet dont les cles sont des noms de classes et les valeurs des
conditions: la classe est ajoutee quand la valeur est vraie. Cela evite de concatener des
chaines de classes a la main.

Avec `<script setup>`, tout ce qui est declare a la racine du bloc est automatiquement visible
dans le template. Il n'y a ni `return`, ni `data()`, ni liste a tenir a jour.

### Dans le projet

`src/App.vue` est le seul fichier modifie. Le script declare trois constantes
JavaScript ordinaires, sans reactivite: `nomBoutique`, `devise` et l'objet `produitVedette` avec
ses champs `nom`, `prix`, `image`, `description` et `enPromotion`.

Le template les consomme des deux facons:

```html
<article
  class="carte"
  :class="{ promo: produitVedette.enPromotion }"
  :title="produitVedette.nom"
>
  <img :src="produitVedette.image" :alt="produitVedette.nom" />
  <p class="prix">{{ produitVedette.prix.toFixed(2) }} {{ devise }}</p>
</article>
```

L'appel a `toFixed(2)` dans les moustaches montre qu'une expression est acceptee. La classe
`promo` reste ecrite en dur dans `class`, tandis que `:class` ajoute conditionnellement le
badge defini par `.promo .prix::after` dans le `<style scoped>`.

Ces donnees sont encore figees: aucune modification n'est possible, aucun evenement n'est
branche. La reactivite arrive a l'etape 05.

### Piege courant

Confondre `class` et `:class` sur le meme element est courant mais sans danger: Vue fusionne les
deux. Le vrai piege est d'oublier les deux points, comme dans `title="produitVedette.nom"`, qui
affiche la chaine litterale au survol. Second piege, glisser une instruction plutot qu'une
expression dans les moustaches: `{{ if (prix > 50) ... }}` est invalide, il faut un ternaire.

### Exercice

Afficher sous le prix la mention `Livraison offerte` uniquement lorsque le prix depasse 50,
sans ajouter de champ a l'objet et sans utiliser de directive conditionnelle.

Solution.

```html
<p class="livraison">
  {{ produitVedette.prix > 50 ? 'Livraison offerte' : 'Livraison : 4,90 EUR' }}
</p>
```

Le ternaire est une expression, donc utilisable dans les moustaches. Cette forme convient pour
un texte court a deux branches. Des que la condition porte sur un bloc entier de balises, la
directive `v-if` de l'etape 04 est plus lisible.


## 03 Rendu de liste avec v-for et key

### Le probleme

Une boutique n'affiche pas un produit mais une collection, dont la taille varie. Recopier la
carte de l'etape 02 autant de fois qu'il y a d'articles est impossible a maintenir, et le nombre
d'articles n'est pas connu au moment ou l'on ecrit le template. Il faut decrire une seule fois
la forme d'une carte et laisser le framework la repeter.

### Le principe

La directive `v-for` s'ecrit sur l'element a repeter, pas sur son conteneur:
`v-for="produit in produits"` cree une instance de cet element par entree du tableau. La
variable declaree est locale a l'element et a ses descendants.

L'attribut `:key` accompagne obligatoirement un `v-for`. Il donne a Vue une identite stable pour
chaque element rendu, ce qui lui permet de retrouver quel noeud du DOM correspond a quelle
donnee quand la liste change d'ordre ou de taille. L'identifiant metier est le bon candidat.

Sortir les donnees du composant dans un module dedie prepare la suite: le jour ou elles
viendront d'un serveur, seul ce module changera. C'est exactement ce qui se produira a
l'etape 16.

### Dans le projet

`src/data/produits.js` exporte une constante nommee:

```js
export const produits = [
  { id: 1, nom: 'Casque audio sans fil', prix: 79.9, image: '...', description: '...', categorie: 'audio', stock: 5 },
  ...
]
```

Six objets y sont declares, repartis entre les categories `audio`, `ecrans` et `accessoires`.
Les stocks vont de 0 (Ecran portable 15 pouces) a 8 (Clavier mecanique compact), avec un article
a 2 (Enceinte nomade). Ces valeurs serviront des l'etape 04.

`src/App.vue` importe `{ produits }`, supprime `produitVedette` et remplace la
carte unique par une boucle:

```html
<article v-for="produit in produits" :key="produit.id" class="carte" :title="produit.nom">
```

Le contenu de la carte est celui de l'etape 02, avec `produit` a la place de `produitVedette`.
Le `<style scoped>` gagne la classe `.grille`, une grille CSS en
`repeat(auto-fill, minmax(220px, 1fr))` qui cree autant de colonnes que la largeur le permet,
sans media query.

### Piege courant

Utiliser l'index comme cle, `:key="index"`, alors que la liste peut etre filtree, triee ou
reordonnee. La cle designe alors une position et non un element: apres un tri, Vue croit que
l'element numero 0 est reste le meme et se contente de changer son texte, ce qui casse tout etat
local attache au noeud, comme le contenu d'un champ de saisie ou une case cochee. L'index reste
acceptable pour une liste jamais reordonnee, ce qui sera le cas des lignes du panier.

### Exercice

Afficher au-dessus de la grille la liste des categories presentes, sans doublon, en une seule
expression de template.

Solution.

```html
<ul class="categories">
  <li v-for="categorie in [...new Set(produits.map((p) => p.categorie))]" :key="categorie">
    {{ categorie }}
  </li>
</ul>
```

`Set` elimine les doublons, le spread le reconvertit en tableau iterable par `v-for`. La cle est
ici la chaine elle-meme, qui est bien unique. Ce calcul dans le template fonctionne mais sera
refait a chaque rendu: l'etape 08 montrera comment le mettre en cache avec `computed`.


## 04 Affichage conditionnel avec v-if et v-show

### Le probleme

Toutes les cartes se ressemblent alors que les produits n'ont pas le meme etat: certains sont en
rupture, d'autres presque epuises. Le stock est deja dans les donnees mais n'apparait nulle part.
Il faut donc afficher un bloc different selon une condition, et decider si l'element absent doit
disparaitre du document ou seulement de l'ecran.

### Le principe

`v-if` cree ou detruit reellement l'element et ses enfants. Quand la condition est fausse, rien
n'existe dans le DOM. Les directives `v-else-if` et `v-else` prolongent la chaine et doivent
suivre immediatement leur `v-if`, sans element intercale, faute de quoi Vue signale une erreur.

`v-show` rend toujours l'element et se contente de basculer `display: none`. Le cout est donc
paye une fois au rendu initial, puis chaque bascule est gratuite.

La regle de choix tient en une phrase: `v-show` quand on alterne souvent sur un element leger,
`v-if` quand la condition change peu ou que le sous-arbre est cher a construire. `v-show` ne
fonctionne pas avec `template` ni avec `v-else`.

### Dans le projet

`src/App.vue` est le seul fichier modifie. Chaque carte recoit un bandeau a trois
branches:

```html
<p v-if="produit.stock === 0" class="stock-rupture">Rupture de stock</p>
<p v-else-if="produit.stock <= 2" class="stock-faible">
  Derniers exemplaires : {{ produit.stock }}
</p>
<p v-else class="stock-ok">En stock</p>
```

L'ordre compte: la branche `<= 2` viendrait aussi bien pour un stock de 0, mais elle n'est
evaluee que si la premiere est fausse.

La carte elle-meme est grisee par `:class="{ indisponible: produit.stock === 0 }"`, dont la
regle `.indisponible` reduit l'opacite dans le `<style scoped>`.

Au-dessus de la grille, `<p v-if="produits.length === 0">Aucun produit disponible pour le
moment.</p>` couvre le cas de la liste vide. Il ne s'affiche jamais avec les donnees livrees,
mais l'etape 08 le fera vivre lorsque la recherche ne retournera rien.

Enfin, `const afficherDescriptions = true` pilote `v-show="afficherDescriptions"` sur le
paragraphe de description. La constante est volontairement figee: elle deviendra reactive a
l'etape 05, et c'est a ce moment que la difference entre les deux directives sera observable.

### Piege courant

Poser `v-if` et `v-for` sur le meme element. Dans Vue 3, `v-if` a la priorite et s'evalue avant
que la variable de boucle existe: `<li v-for="p in produits" v-if="p.stock > 0">` provoque une
erreur de variable indefinie. La solution est de deplacer le `v-if` sur un `<template>`
interieur, ou mieux, de filtrer la liste en amont comme le fera l'etape 08.

### Exercice

Afficher un badge `Nouveaute` sur les cartes dont l'identifiant est superieur a 4, en utilisant
un `<template>` pour ne pas ajouter de balise supplementaire dans le DOM.

Solution.

```html
<template v-if="produit.id > 4">
  <span class="badge-nouveaute">Nouveaute</span>
  <span class="badge-detail">Arrive cette semaine</span>
</template>
```

`<template>` porte la directive sans laisser de trace dans le document rendu: les deux `span`
apparaissent comme freres directs de leur parent. C'est le seul moyen d'appliquer un `v-if` ou
un `v-for` a un groupe d'elements sans introduire de conteneur artificiel, et cette balise
n'accepte pas `v-show`.


## 05 Etat reactif avec ref et reactive

### Le probleme

Toutes les valeurs manipulees jusqu'ici sont des constantes JavaScript ordinaires. Les modifier
apres le premier rendu ne change rien a l'ecran: Vue n'a aucun moyen de savoir qu'elles ont
bouge, donc aucune raison de refaire le rendu. Pour qu'une interface reagisse, il faut declarer
explicitement les donnees qui doivent etre surveillees.

### Le principe

`ref(valeur)` enveloppe n'importe quelle valeur dans un objet dote d'une propriete `value`. Vue
intercepte les lectures et les ecritures de cette propriete, ce qui lui permet de savoir quels
rendus dependent de quelle donnee.

La contrepartie est une regle a memoriser: dans le bloc `<script setup>`, on ecrit toujours
`compteur.value`; dans le template, Vue deballe la ref automatiquement et l'on ecrit simplement
`{{ compteur }}`.

`reactive(objet)` renvoie un proxy de l'objet passe. Il n'y a pas de `.value`, ni dans le script
ni dans le template. En echange, il ne fonctionne qu'avec des objets et des tableaux, et il perd
sa reactivite si on le destructure ou si on le remplace entierement.

En pratique, `ref` convient a une valeur isolee, `reactive` a un groupe de champs qui vont
ensemble. Une `ref` contenant un objet est elle aussi profondement reactive.

### Dans le projet

`src/App.vue` importe `{ ref, reactive }` et remplace la constante
`afficherDescriptions` de l'etape 04 par un groupe de preferences:

```js
const preferences = reactive({
  afficherDescriptions: true,
  vueCompacte: false
})

const nombreArticles = ref(0)
const panier = ref([])
```

Un commentaire place au-dessus de ces deux refs rappelle la regle du `.value`: dans le script on
ecrit `nombreArticles.value += 1`, jamais `nombreArticles += 1`, qui remplacerait l'objet ref par
un nombre et supprimerait toute reactivite.

Le template affiche `Panier : {{ nombreArticles }} article(s)` dans l'en-tete, sans `.value`, et
utilise `v-show="preferences.afficherDescriptions"` ainsi que
`:class="{ compacte: preferences.vueCompacte }"` sur la grille. Le `<style scoped>` recoit les
regles `.badge-panier` et `.compacte`.

Aucun bouton n'est encore branche: l'etat existe, il est reactif, mais rien ne le fait changer.
C'est l'objet de l'etape 06.

### Piege courant

Destructurer un objet reactif: `const { afficherDescriptions } = preferences` extrait la valeur
booleenne et coupe le lien avec le proxy. La variable obtenue ne se met plus a jour et l'ecrire
ne declenche aucun rendu. Il faut soit conserver l'acces par le proxy, soit passer par
`toRefs(preferences)`. Le symetrique existe pour `ref`: oublier `.value` dans le script donne
des comparaisons toujours fausses, puisque l'on compare un objet a un nombre.

### Exercice

Ajouter une preference `triParDefaut` valant `'nom'` et un compteur `nombreVisites` initialise a
`1`, puis incrementer ce compteur d'une unite dans le script.

Solution.

```js
const preferences = reactive({
  afficherDescriptions: true,
  vueCompacte: false,
  triParDefaut: 'nom'
})

const nombreVisites = ref(1)
nombreVisites.value += 1
```

Le champ ajoute a l'objet `reactive` s'ecrit sans ceremonie, `preferences.triParDefaut`, aussi
bien en lecture qu'en ecriture. Le compteur, valeur seule, passe par `ref` et donc par `.value`
des qu'on le manipule hors du template.


## 06 Gestion des evenements avec v-on

### Le probleme

L'etat est reactif depuis l'etape 05 mais rien ne le modifie: le panier reste vide et le badge
affiche zero. Il manque le lien entre une action de l'utilisateur, un clic sur un bouton, et une
fonction du script. Il faut aussi savoir ou ecrire cette fonction et comment lui transmettre le
produit concerne, puisque le bouton est repete par la boucle.

### Le principe

La directive `v-on`, raccourcie en `@`, attache un gestionnaire a un evenement du DOM.
L'expression peut etre un nom de fonction, auquel cas Vue passe l'objet evenement natif en
argument, ou un appel complet, auquel cas c'est cet appel qui est execute au declenchement. La
seconde forme est ce qui permet d'ecrire `@click="ajouterAuPanier(produit)"` dans une boucle.

Les fonctions se declarent avec `function` a la racine de `<script setup>` et sont visibles dans
le template sans autre formalite. Modifier une ref depuis une fonction se fait par `.value`, y
compris pour un tableau, mais `push` et `splice` suffisent: la ref enveloppe le tableau dans un
proxy, il n'est pas necessaire de le reaffecter.

Les modificateurs evitent le code repetitif autour de l'evenement. `@submit.prevent` remplace un
appel a `preventDefault`, `@click.stop` un appel a `stopPropagation`.

### Dans le projet

`src/App.vue` declare trois fonctions:

```js
function ajouterAuPanier(produit) {
  panier.value.push(produit)
  nombreArticles.value += 1
}

function retirerDuPanier(index) {
  panier.value.splice(index, 1)
  nombreArticles.value -= 1
}

function basculerDescriptions() {
  preferences.afficherDescriptions = !preferences.afficherDescriptions
}
```

Le contraste est instructif: `panier` vient de `ref` et exige `.value`, `preferences` vient de
`reactive` et se manipule directement.

Chaque carte recoit `<button @click="ajouterAuPanier(produit)" :disabled="produit.stock === 0">`,
l'en-tete un bouton branche sur `basculerDescriptions` dont le libelle change par ternaire, et
une nouvelle section panier liste les lignes avec `v-for="(ligne, index) in panier" :key="index"`.
Le formulaire qui les entoure porte `@submit.prevent` et le bouton de retrait `@click.stop`.

Un commentaire du fichier signale la faiblesse du compteur `nombreArticles` maintenu a la main
a cote du tableau: deux sources pour une meme information, donc un risque de desynchronisation
permanent que l'etape 08 supprimera.

### Piege courant

Ecrire `@click="ajouterAuPanier(produit)"` est correct, mais `@click="ajouterAuPanier"` dans le
meme contexte transmet l'objet `MouseEvent` a la place du produit, et la ligne ajoutee au panier
n'a ni `nom` ni `prix`. Autre piege, oublier `.prevent` sur la soumission d'un formulaire: le
navigateur recharge la page, l'application redemarre et tout l'etat en memoire disparait.

### Exercice

Ajouter un bouton `Vider le panier` qui remet le panier a zero, en une seule affectation.

Solution.

```js
function viderPanier() {
  panier.value = []
  nombreArticles.value = 0
}
```

```html
<button type="button" @click="viderPanier" :disabled="panier.length === 0">
  Vider le panier
</button>
```

Remplacer entierement `panier.value` fonctionne parce que c'est la propriete `value` qui est
reaffectee, et non la ref elle-meme. La double mise a jour du compteur rappelle une derniere
fois pourquoi cette duplication doit disparaitre.


## 07 Liaison bidirectionnelle avec v-model

### Le probleme

Un champ de recherche doit refleter l'etat et, en sens inverse, mettre a jour l'etat quand
l'utilisateur tape. Le faire a la main demande deux directives sur le meme element,
`:value="recherche"` pour la descente et `@input="recherche = $event.target.value"` pour la
remontee. C'est correct mais verbeux, et la formule change selon le type de champ: une case a
cocher expose `checked`, un `select` a sa propre logique.

### Le principe

`v-model` combine les deux liaisons en une seule directive et choisit automatiquement la bonne
propriete et le bon evenement selon l'element: `value` et `input` pour un champ texte, `checked`
et `change` pour une case a cocher, la valeur selectionnee pour un `select`.

Trois modificateurs completent la directive. `.trim` retire les espaces de debut et de fin avant
d'ecrire dans l'etat, `.number` convertit la saisie en nombre, `.lazy` synchronise sur `change`
plutot que sur chaque frappe.

`v-model` fonctionne aussi bien sur une `ref` que sur un champ d'objet `reactive`, puisque
l'expression est simplement une cible d'affectation.

### Dans le projet

`src/App.vue` ajoute deux refs, `const recherche = ref('')` et
`const triSelectionne = ref('nom')`, et une barre de filtres au-dessus de la grille:

```html
<input id="recherche" type="search" v-model.trim="recherche" placeholder="Rechercher un produit" />

<select id="tri" v-model="triSelectionne">
  <option value="nom">Nom</option>
  <option value="prix-croissant">Prix croissant</option>
  <option value="prix-decroissant">Prix decroissant</option>
</select>

<input type="checkbox" v-model="preferences.afficherDescriptions" />

<input type="checkbox" v-model="preferences.vueCompacte" />
```

Chaque champ a un `<label>` associe par `for` ou englobant, ce qui rend le formulaire utilisable
au clavier et par les lecteurs d'ecran.

La premiere case a cocher remplace le bouton `basculerDescriptions` de l'etape 06, dont la
fonction est supprimee: `v-model` fait le meme travail sans une ligne de JavaScript. La seconde
pilote `preferences.vueCompacte`, un champ declare a l'etape 05 qu'aucun controle ne touchait
jusqu'ici. Toutes deux visent une propriete d'un objet `reactive` et non une `ref`, ce qui ne
change rien a l'ecriture de la directive. La ligne
`<p v-if="recherche" class="apercu-liaison">Recherche en cours : {{ recherche }}</p>` rend la
liaison visible en direct.

La grille affiche toujours `produits` en entier: filtrer et trier n'est pas encore fait, et cette
limite est assumee. L'etape 08 la levera avec `computed`.

### Piege courant

Utiliser `v-model` sur une prop recue d'un parent. La directive genere une affectation, or les
props sont en lecture seule: Vue affiche un avertissement et la modification est perdue au rendu
suivant. Autre piege, oublier `.number` sur un champ numerique: `v-model="quantite"` avec un
`<input type="number">` stocke la chaine `'3'`, et `quantite + 1` donne `'31'`.

### Exercice

Ajouter un filtre de prix maximum, lie a un champ numerique, dont la valeur soit un vrai nombre.

Solution.

```js
const prixMaximum = ref(300)
```

```html
<label for="prix-max">Prix maximum</label>
<input id="prix-max" type="number" min="0" step="10" v-model.number="prixMaximum" />
<p>Budget retenu : {{ prixMaximum + 10 }} EUR maximum avec la marge.</p>
```

Sans `.number`, l'expression `prixMaximum + 10` afficherait `30010` par concatenation de chaines.
Le modificateur convertit la saisie en nombre au moment de l'ecriture dans la ref, ce qui evite
d'avoir a appeler `Number()` partout ou la valeur est utilisee.


## 08 Proprietes calculees avec computed

### Le probleme

La barre de filtres de l'etape 07 pilote deux refs qui ne servent a rien: la grille affiche
toujours la totalite du catalogue. Il faut deriver une nouvelle liste a partir des produits, de
la recherche et du tri. On pourrait ecrire une fonction et l'appeler dans le template, mais elle
serait reexecutee a chaque rendu, meme quand aucune de ses entrees n'a change. Le meme probleme
se pose pour le total du panier et pour le compteur d'articles, encore maintenu a la main.

### Le principe

`computed(() => ...)` cree une valeur derivee. Vue enregistre les dependances reactives lues
pendant l'execution de la fonction, met le resultat en cache, et ne recalcule que lorsqu'une de
ces dependances change. Le resultat est une `ref` en lecture seule: `.value` dans le script,
deballage automatique dans le template.

Une propriete calculee doit rester pure: elle lit des donnees et renvoie une valeur, sans
modifier l'etat, sans appel reseau et sans ecriture dans le stockage. Ces effets relevent de
`watch`, presente a l'etape 09. Deriver plutot que dupliquer supprime aussi une classe entiere
de bugs, une donnee calculee ne pouvant pas se desynchroniser de sa source.

### Dans le projet

`src/App.vue` cree trois valeurs derivees. La premiere filtre puis trie:

```js
const produitsAffiches = computed(() => {
  const terme = recherche.value.toLowerCase()
  const filtres = produits.filter((produit) => {
    return produit.nom.toLowerCase().includes(terme) || produit.categorie.toLowerCase().includes(terme)
  })
  const copie = [...filtres]
  if (triSelectionne.value === 'prix-croissant') return copie.sort((a, b) => a.prix - b.prix)
  if (triSelectionne.value === 'prix-decroissant') return copie.sort((a, b) => b.prix - a.prix)
  return copie.sort((a, b) => a.nom.localeCompare(b.nom))
})
```

Le passage en minuscules des deux cotes rend la comparaison insensible a la casse. La copie par
spread avant `sort` est indispensable, `sort` triant sur place.

Les deux autres remplacent du code existant:
`const totalPanier = computed(() => panier.value.reduce((somme, ligne) => somme + ligne.prix, 0))`
et `const nombreArticles = computed(() => panier.value.length)`. Cette derniere fait disparaitre
la ref de l'etape 05 ainsi que les increments manuels dans `ajouterAuPanier` et `retirerDuPanier`,
qui se reduisent chacune a une ligne.

Le template boucle desormais sur `produitsAffiches`, le message de liste vide teste
`produitsAffiches.length === 0` avec un texte reprenant le terme cherche, et le total apparait en
bas de la section panier.

### Piege courant

Appeler `sort` directement sur le tableau importe. `produits.sort(...)` reordonne le module pour
toute l'application, definitivement: le tri par nom d'origine devient introuvable et une autre
vue affichera les produits dans un ordre inattendu. La copie par `[...produits]` coute une
allocation et regle le probleme. Second piege, modifier une ref a l'interieur d'un `computed`:
le calcul se declenche alors lui-meme et Vue signale une boucle de mise a jour.

### Exercice

Ajouter une valeur calculee `panierParCategorie` qui compte les articles du panier par categorie.

Solution.

```js
const panierParCategorie = computed(() => {
  return panier.value.reduce((compte, ligne) => {
    compte[ligne.categorie] = (compte[ligne.categorie] || 0) + 1
    return compte
  }, {})
})
```

```html
<li v-for="(nombre, categorie) in panierParCategorie" :key="categorie">
  {{ categorie }} : {{ nombre }}
</li>
```

`v-for` accepte un objet et fournit alors la valeur puis la cle. Le calcul ne s'execute que
lorsque le panier change, et l'objet renvoye est recree a chaque fois, ce qui evite toute
accumulation de comptes obsoletes.


## 09 Observer les changements avec watch

### Le probleme

Deux besoins nouveaux ne rentrent pas dans le moule de `computed`. Le premier consiste a garder
une trace des recherches saisies, donc a accumuler au fil des changements plutot qu'a calculer a
partir de l'etat courant. Le second est d'ecrire le panier dans `localStorage`, une action sur le
monde exterieur. Une propriete calculee doit rester pure, ces deux cas demandent autre chose.

### Le principe

`watch(source, callback)` execute une fonction quand une source reactive change. La source peut
etre une `ref`, une fonction accesseur ou un tableau de sources, et le callback recoit la
nouvelle puis l'ancienne valeur.

Par defaut, `watch` est superficiel sur une `ref` contenant un tableau ou un objet: il ne se
declenche que si la propriete `value` est reaffectee. Les mutations internes, `push` ou `splice`,
passent inapercues. L'option `{ deep: true }` demande a Vue de surveiller aussi l'interieur de la
structure, au prix d'un parcours recursif a chaque comparaison.

La distinction avec `computed` tient en deux questions: `computed` repond a quelle valeur et son
resultat s'affiche, `watch` repond a que faire quand cela change et son resultat est un effet.

### Dans le projet

`src/App.vue` importe `watch` et ajoute `const historiqueRecherches = ref([])`.

```js
watch(recherche, (nouvelle, ancienne) => {
  if (nouvelle.length < 3) {
    return
  }
  const sansDoublon = historiqueRecherches.value.filter((terme) => terme !== nouvelle)
  historiqueRecherches.value = [nouvelle, ...sansDoublon].slice(0, 3)
})
```

Le seuil de trois caracteres evite d'enregistrer chaque frappe intermediaire. Le filtre retire
l'entree existante avant de la remettre en tete, ce qui supprime les doublons tout en remontant
le terme reutilise. Le parametre `ancienne` montre seulement que `watch` le fournit toujours.

Le second observateur assure la persistance:

```js
watch(
  panier,
  (nouveauPanier) => {
    localStorage.setItem('panier', JSON.stringify(nouveauPanier))
  },
  { deep: true }
)
```

Sans `deep`, il ne se declencherait jamais, puisque `ajouterAuPanier` fait `push` et
`retirerDuPanier` fait `splice`. L'historique s'affiche sous la barre de filtres avec
`v-if="historiqueRecherches.length"` et un `v-for`.

La relecture de cette sauvegarde n'existe pas encore, recharger la page repart d'un panier vide:
l'etape 13 comblera ce manque avec `onMounted`.

### Piege courant

Croire qu'un `watch` sur un tableau se declenche apres un `push`. Sans `deep`, rien ne se passe
et la sauvegarde ne contient jamais que l'etat initial. Autre erreur frequente, passer
`watch(panier.value, ...)`: la source devient le tableau brut au moment de l'appel, et remplacer
`panier.value` par un autre tableau rompt definitivement l'observation.

### Exercice

Afficher un message dans la console chaque fois que le total du panier depasse 200 EUR, sans
observer le tableau lui-meme.

Solution.

```js
watch(totalPanier, (nouveauTotal, ancienTotal) => {
  if (nouveauTotal > 200 && ancienTotal <= 200) {
    console.log('Le panier depasse 200 EUR, la livraison est offerte.')
  }
})
```

Observer la valeur calculee plutot que le panier evite `deep` entierement: `totalPanier` est un
nombre, donc sa comparaison est immediate. La double condition sur l'ancienne valeur garantit
que le message n'apparait qu'au franchissement du seuil, et non a chaque ajout au-dela.


## 10 Composants enfants et props

### Le probleme

`App.vue` a grossi a chaque etape: donnees, filtres, panier, observateurs, plus le balisage
complet d'une carte produit et ses regles CSS. Le fichier depasse ce qu'un lecteur peut tenir en
tete, et le markup de la carte n'est reutilisable nulle part ailleurs. Il faut extraire cette
carte dans son propre fichier et lui transmettre les donnees dont elle a besoin.

### Le principe

Un composant monofichier regroupe son script, son template et son style, ce qui en fait une unite
reutilisable des qu'il est importe et utilise comme une balise. `defineProps` declare le contrat
d'entree: la forme objet precise le type, le caractere obligatoire et une valeur par defaut. Ces
informations ne sont pas decoratives, Vue avertit dans la console quand le parent envoie autre
chose, ce qui transforme un bug silencieux en message explicite.

Les noms de props s'ecrivent en camelCase dans le script et en kebab-case dans le template du
parent: `afficherDescription` se passe par `:afficher-description`.

La regle du flux descendant est absolue. Les donnees vont du parent vers l'enfant, et l'enfant ne
reaffecte jamais une prop. Ecrire dans une prop peut sembler fonctionner un instant, mais le
parent, seul proprietaire de la donnee, ecrase la valeur au rendu suivant.

### Dans le projet

`src/components/ProduitCarte.vue` est le nouveau fichier:

```js
const props = defineProps({
  produit: { type: Object, required: true },
  afficherDescription: { type: Boolean, default: true }
})
```

Il recoit l'image liee, le nom, la description soumise a `v-show="afficherDescription"`, le prix
formate, le bandeau `v-if` / `v-else-if` / `v-else` sur le stock et la classe `indisponible`,
calculee par `const estIndisponible = computed(() => props.produit.stock === 0)` et lue sans
parentheses dans le template. Un `computed` convient ici pour la raison vue a l'etape 08: la valeur
derive d'une donnee reactive et n'est recalculee que lorsque le stock change. Les regles CSS de la
carte migrent dans son `<style scoped>` et disparaissent de `App.vue`.

`src/App.vue` importe le composant et boucle sur une cellule intermediaire:

```html
<div v-for="produit in produitsAffiches" :key="produit.id" class="cellule">
  <ProduitCarte :produit="produit" :afficher-description="preferences.afficherDescriptions" />
  <button type="button" @click="ajouterAuPanier(produit)" :disabled="produit.stock === 0">
    Ajouter au panier
  </button>
</div>
```

Le bouton reste chez le parent, car l'enfant ne sait pas encore lui parler. Cette gene est
volontaire et sera levee a l'etape 11. Filtres, tri, panier, `computed` et `watch` restent
inchanges dans `App.vue`, qui garde l'etat et les regles pendant que la carte se contente
d'afficher.

### Piege courant

Passer une prop sans les deux points: `afficher-description="preferences.afficherDescriptions"`
transmet la chaine de caracteres litterale. Comme toute chaine non vide est vraie, la
description reste visible quoi qu'il arrive, et le type `Boolean` declare provoque un
avertissement facile a manquer. Second piege, modifier `props.produit.stock` depuis l'enfant:
l'objet etant partage par reference, la mutation se propage au parent sans passer par ses
fonctions, et plus personne ne sait qui a change quoi.

### Exercice

Ajouter a `ProduitCarte` une prop `devise` avec `'EUR'` comme valeur par defaut, en remplacement
de la constante ecrite en dur dans le composant.

Solution.

```js
const props = defineProps({
  produit: { type: Object, required: true },
  afficherDescription: { type: Boolean, default: true },
  devise: { type: String, default: 'EUR' }
})
```

Le parent peut alors ecrire `<ProduitCarte :produit="produit" devise="USD" />`, ou ne rien
preciser du tout et laisser la valeur par defaut s'appliquer. Sur une prop de type chaine, la
forme sans deux points est cette fois correcte, puisque la valeur voulue est bien un litteral.


## 11 Remonter des evenements avec defineEmits

### Le probleme

Le bouton d'ajout est reste dans `App.vue`, en dehors de la carte a laquelle il appartient
visuellement, uniquement parce que l'enfant n'a aucun moyen de prevenir le parent d'un clic. Le
meme blocage empeche d'extraire une ligne de panier. Il manque le chemin inverse des props.

### Le principe

`defineEmits(['nom'])` declare les evenements qu'un composant peut emettre et renvoie une
fonction d'emission. L'enfant appelle `emit('nom', charge)` et le parent ecoute avec `@nom`,
exactement comme il ecouterait un evenement natif.

L'enfant ne decide de rien: il signale une intention et transmet le minimum d'information
necessaire, une ligne de panier renvoyant son index et non le tableau modifie. C'est le parent,
proprietaire de l'etat, qui choisit ce que cette intention produit. Declarer la liste des
evenements sert au passage de documentation pour le parent. Le motif tient en quatre mots: props
vers le bas, evenements vers le haut.

### Dans le projet

`src/components/ProduitCarte.vue` gagne `const emit = defineEmits(['ajouter'])` et
recupere le bouton laisse chez le parent a l'etape 10:

```html
<button type="button" @click="emit('ajouter', props.produit)" :disabled="estIndisponible">
  Ajouter au panier
</button>
```

`src/components/PanierLigne.vue` est cree sur le meme modele: props `ligne`
(Object, requis) et `index` (Number, requis), affichage du nom et du prix formate, et
`emit('retirer', props.index)` sur un bouton portant `@click.stop`.

Dans `src/App.vue`, la cellule intermediaire disparait et la boucle porte
directement sur le composant:

```html
<ProduitCarte
  v-for="produit in produitsAffiches"
  :key="produit.id"
  :produit="produit"
  :afficher-description="preferences.afficherDescriptions"
  @ajouter="ajouterAuPanier"
/>
```

Les lignes du panier suivent la meme forme avec `@retirer="retirerDuPanier"`. Les signatures de
`ajouterAuPanier(produit)` et `retirerDuPanier(index)` n'ont pas change, elles recoivent
simplement leur argument depuis l'evenement au lieu du template.

### Piege courant

Passer une fonction avec des parentheses la ou l'evenement fournit deja le bon argument.
`@ajouter="ajouterAuPanier"` transmet la charge emise, alors que `@ajouter="ajouterAuPanier()"`
appelle la fonction sans argument des le rendu. Second piege, le nom de l'evenement se transforme
en kebab-case dans le template: `emit('ajouterAuPanier')` s'ecoute avec `@ajouter-au-panier`, ce
qui est une bonne raison de choisir des noms d'evenements en un seul mot.

### Exercice

Permettre a `PanierLigne` de signaler un changement de quantite, en remontant a la fois l'index
et la nouvelle valeur.

Solution.

```js
const emit = defineEmits(['retirer', 'changer-quantite'])
```

```html
<input
  type="number"
  min="1"
  :value="ligne.quantite"
  @change="emit('changer-quantite', props.index, Number($event.target.value))"
/>
```

`emit` accepte autant d'arguments que necessaire et le parent les recoit dans le meme ordre, via
`@changer-quantite="(index, quantite) => ..."`. L'enfant lit `ligne.quantite` sans jamais
l'ecrire, ce qui laisse le parent seul maitre du panier.


## 12 Composition avec les slots

### Le probleme

Le catalogue et le panier partagent la meme presentation: un cadre, un titre, un corps, un pied.
Dupliquer ce balisage et ses regles CSS dans les deux zones garantit qu'elles divergeront. Une
prop par element variable est impraticable: le titre est un texte, mais le corps est une grille
de composants et le pied contient un total mis en forme. Les props transportent des donnees, pas
du balisage.

### Le principe

Un slot est un emplacement declare par un composant et rempli par son parent. Le composant decrit
la structure, le parent fournit le contenu.

`<slot></slot>` designe le slot par defaut, qui recoit tout ce que le parent place entre les
balises du composant. `<slot name="titre"></slot>` designe un slot nomme, alimente cote parent par
`<template #titre>`. Le texte ecrit entre les balises d'un slot sert de contenu de repli et
n'apparait que si le parent ne fournit rien.

L'objet `$slots` liste les slots reellement transmis, ce qui permet de ne rendre une zone que
lorsqu'elle a un contenu. Contrairement aux props, le contenu d'un slot est compile dans la
portee du parent: il a acces aux donnees du parent, pas a celles de l'enfant.

### Dans le projet

`src/components/SectionPanneau.vue` n'a ni prop ni logique, seulement une
structure:

```html
<section class="panneau">
  <header><slot name="titre">Section</slot></header>
  <div class="corps"><slot></slot></div>
  <footer v-if="$slots.pied"><slot name="pied"></slot></footer>
</section>
```

Le mot `Section` est le repli du titre. Le `v-if="$slots.pied"` evite un pied de page rendu vide
avec sa bordure et son espacement quand le parent n'en fournit pas. Tout le style du cadre vit
dans son `<style scoped>`.

`src/App.vue` enveloppe deux zones. Le catalogue recoit `<template #titre>Catalogue`,
la barre de filtres et la grille de `ProduitCarte` en contenu par defaut, et
`<template #pied>{{ produitsAffiches.length }} produit(s) affiche(s)</template>`. Le panier recoit
`<template #titre>Mon panier`, les `PanierLigne` ou le message de panier vide, et un pied
affichant `<strong>Total : {{ totalPanier.toFixed(2) }} {{ devise }}</strong>`.

Les styles de section devenus redondants sont retires de `App.vue`. Aucune logique metier ne
change: c'est un pur remaniement de presentation, et l'application se comporte exactement comme
a l'etape 11.

### Piege courant

Croire que le contenu d'un slot voit les variables de l'enfant. Ecrire
`<template #titre>{{ classeInterne }}</template>` echoue si `classeInterne` est declaree dans
`SectionPanneau`, car l'expression est evaluee dans la portee du parent. Faire remonter une
donnee de l'enfant vers son slot demande un slot a portee, avec `<slot :valeur="x">` cote enfant
et `<template #defaut="{ valeur }">` cote parent. Second piege, tester `$slots.pied` sans le
`v-if`: le pied s'affiche alors comme une bande vide.

### Exercice

Ajouter a `SectionPanneau` un slot nomme `actions` place dans l'en-tete, a droite du titre, et
l'utiliser pour poser un bouton d'effacement de la recherche sur le panneau du catalogue.

Solution.

```html
<header>
  <slot name="titre">Section</slot>
  <span v-if="$slots.actions" class="actions"><slot name="actions"></slot></span>
</header>
```

```html
<template #actions>
  <button type="button" :disabled="!recherche" @click="recherche = ''">
    Effacer la recherche
  </button>
</template>
```

Le bouton est ecrit dans `App.vue` et manipule donc `recherche`, une donnee du parent, alors qu'il
s'affiche a l'interieur de l'enfant. La vue compacte garde sa case a cocher dans la barre de
filtres. Le test sur `$slots.actions` garde le panneau propre pour les zones sans actions.


## 13 Cycle de vie des composants

### Le probleme

Le `watch` de l'etape 09 ecrit fidelement le panier dans `localStorage`, mais rien ne le relit:
un rechargement repart d'un panier vide. Le code de `<script setup>` s'execute avant que le
composant existe dans la page, il ne peut donc ni toucher au DOM reel ni supposer que l'affichage
est en place. Et si l'on demarre un minuteur, il faut un endroit pour l'arreter.

### Le principe

Un composant traverse des etapes: creation, montage dans le document, mises a jour, demontage.
La Composition API expose des fonctions qui enregistrent un rappel pour ces moments. `onMounted`
s'execute une fois le composant insere dans le document, c'est la que l'on lit le stockage, que
l'on lance un appel reseau ou un minuteur. `onUnmounted` s'execute juste avant la disparition du
composant et sert au nettoyage.

La regle qui accompagne ces deux hooks est symetrique: tout effet demarre doit etre arrete. Un
`setInterval` ou un `addEventListener` sur `window` laisse en place continue de tourner apres la
disparition du composant et ecrit dans un etat que plus personne n'affiche. Ces fonctions doivent
enfin etre appelees de facon synchrone dans le `setup`, jamais apres un `await`.

### Dans le projet

`src/App.vue` importe `onMounted` et `onUnmounted` et declare le bandeau tournant:
un tableau `messages` de trois textes, `const messageIndex = ref(0)` et `let intervalId = null`,
cette derniere a la racine du setup pour que les deux hooks y accedent.

```js
onMounted(() => {
  document.title = nomBoutique

  const sauvegarde = localStorage.getItem('panier')
  if (sauvegarde) {
    try {
      const donnees = JSON.parse(sauvegarde)
      if (Array.isArray(donnees)) panier.value = donnees
    } catch (erreur) {
      console.warn('Panier sauvegarde illisible, on repart avec un panier vide.')
    }
  }

  intervalId = setInterval(() => {
    messageIndex.value = (messageIndex.value + 1) % messages.length
  }, 4000)
})

onUnmounted(() => {
  clearInterval(intervalId)
})
```

Le `try/catch` protege le demarrage: un contenu de stockage corrompu ferait echouer `JSON.parse`
et empecherait tout l'affichage. Le test `Array.isArray` refuse une donnee valide mais de
mauvaise forme. Le template affiche `<p class="bandeau">{{ messages[messageIndex] }}</p>` au-dessus
de l'en-tete. Le panier survit desormais a un rechargement, la boucle etant complete: le `watch`
ecrit, `onMounted` relit. Les composants des etapes 10 a 12 sont inchanges.

### Piege courant

Oublier `clearInterval`. Le symptome est trompeur: tout fonctionne tant que le composant reste
affiche, et les fuites n'apparaissent qu'apres plusieurs navigations, sous forme de minuteurs
cumules qui accelerent le defilement du bandeau. Second piege, lire une valeur du DOM directement
dans `<script setup>`: le composant n'est pas monte et la recherche renvoie `null`.

### Exercice

Masquer les descriptions lorsque l'utilisateur appuie sur la touche Echap.

Solution.

```js
function surTouche(evenement) {
  if (evenement.key === 'Escape') {
    preferences.afficherDescriptions = false
  }
}

onMounted(() => window.addEventListener('keydown', surTouche))
onUnmounted(() => window.removeEventListener('keydown', surTouche))
```

La fonction est nommee et declaree en dehors des hooks, condition necessaire pour que
`removeEventListener` recoive exactement la meme reference que `addEventListener`. Deux fonctions
flechees ecrites en ligne creeraient deux references differentes et l'ecouteur resterait en place.


## 14 Navigation avec Vue Router

### Le probleme

Toute l'application tient dans une seule page: le catalogue et le panier s'empilent, aucune fiche
produit n'existe et aucune adresse ne designe un ecran precis. Impossible donc de partager le
lien d'un produit ou d'utiliser le bouton retour du navigateur.

### Le principe

Vue Router associe des chemins d'URL a des composants. `createRouter` recoit un mode d'historique
et une liste de routes, puis s'installe sur l'application par `use(router)`. `createWebHistory`
produit des URL propres, sans diese, en s'appuyant sur l'API History du navigateur. La
contrepartie est cote serveur: en production, toutes les adresses doivent renvoyer `index.html`,
sinon un rechargement direct sur `/panier` donne une erreur 404.

Le composant `RouterLink` genere une balise `<a>` mais intercepte le clic pour eviter le
rechargement complet, et pose la classe `router-link-active`. `RouterView` marque l'emplacement ou
la vue correspondant a l'URL courante est rendue. Nommer les routes evite d'ecrire des URL en dur,
et un segment dynamique `:id` se lit par `useRoute().params.id`, toujours sous forme de chaine.

### Dans le projet

`src/router/index.js` declare cinq routes:

```js
const routes = [
  { path: '/', name: 'accueil', component: AccueilVue },
  { path: '/catalogue', name: 'catalogue', component: CatalogueVue },
  { path: '/produit/:id', name: 'produit', component: ProduitDetailVue },
  { path: '/panier', name: 'panier', component: PanierVue },
  { path: '/:chemin(.*)', name: 'non-trouve', component: NonTrouveVue }
]
```

La route attrape-tout reste en dernier, l'ordre de declaration departageant les egalites.
`src/main.js` devient `createApp(App).use(router).mount('#app')`, et
`package.json` ajoute `vue-router` en `^4.3.0`.

Cinq vues apparaissent dans `src/views/`. `CatalogueVue.vue` reprend la barre de
filtres, `produitsAffiches` et la grille, tandis que `ProduitDetailVue.vue` lit le parametre:

```js
const produit = computed(() => {
  const identifiant = Number(route.params.id)
  return produits.find((element) => element.id === identifiant)
})
```

`PanierVue.vue` affiche les lignes et le total, `AccueilVue.vue` presente la boutique et
`NonTrouveVue.vue` propose un retour a l'accueil. `ProduitCarte.vue` rend le nom cliquable via
`<RouterLink :to="{ name: 'produit', params: { id: produit.id } }">`.

`src/App.vue` se reduit au bandeau, aux hooks de l'etape 13, a une barre de
`RouterLink` et a `<RouterView :panier="panier" @ajouter="..." @retirer="..." />`. Ces attributs
sont transmis a toutes les vues, y compris `NonTrouveVue` qui doit declarer une prop `panier`
dont elle n'a aucun usage. Cette lourdeur est le probleme que l'etape 15 resout.

### Piege courant

Comparer `route.params.id` avec `===` a un identifiant numerique. Un parametre d'URL est toujours
une chaine, donc `'3' === 3` est faux et le `find` ne trouve rien, sans erreur ni message.
`Number()` regle le cas. Second piege, placer la route attrape-tout avant les autres: seule la
page introuvable s'affiche alors.

### Exercice

Ajouter une route `/categorie/:nom` affichant les produits d'une seule categorie.

Solution.

```js
{ path: '/categorie/:nom', name: 'categorie', component: CategorieVue }
```

```js
const route = useRoute()
const produitsCategorie = computed(() =>
  produits.filter((produit) => produit.categorie === route.params.nom)
)
```

Le parametre etant ici une chaine, aucune conversion n'est necessaire. Le `computed` depend de
`route.params`, qui est reactif: naviguer de `/categorie/audio` a `/categorie/ecrans` reutilise
le composant et met la liste a jour, sans remontage.


## 15 Etat global avec Pinia

### Le probleme

Le panier vit dans `App.vue` alors qu'il concerne toutes les vues. Le faire descendre oblige a
poser des attributs sur `RouterView`, qui les transmet indistinctement a la vue affichee: chaque
vue doit declarer une prop `panier`, y compris `NonTrouveVue` qui n'en fait rien. Les evenements
doivent remonter par la meme chaine, chaque vue relayant `@ajouter` et `@retirer` sans y toucher.
La logique de sauvegarde est encore ailleurs, dans un `watch`.

### Le principe

Un store est un conteneur d'etat partage, accessible directement par tout composant qui le
demande, sans passer par la hierarchie. Pinia en propose un par module.

`defineStore('identifiant', options)` renvoie une fonction, par convention nommee
`useQuelqueChoseStore`, qui donne toujours la meme instance. Trois parties composent les options.
`state` est une fonction qui renvoie l'objet d'etat, forme obligatoire pour que chaque application
obtienne le sien. `getters` contient les valeurs derivees, equivalent des `computed`. `actions`
regroupe les fonctions qui modifient l'etat, avec `this` pointant sur le store.

Un getter peut renvoyer une fonction lorsqu'il a besoin d'un argument, mais Pinia ne met alors
plus le resultat en cache.

### Dans le projet

`src/stores/panier.js` centralise tout:

```js
export const usePanierStore = defineStore('panier', {
  state: () => ({ lignes: [] }),
  getters: {
    nombreArticles: (state) => state.lignes.length,
    total: (state) => state.lignes.reduce((somme, ligne) => somme + ligne.prix, 0),
    contient: (state) => (id) => state.lignes.some((ligne) => ligne.id === id)
  },
  actions: {
    ajouter(produit) { this.lignes.push(produit); this.sauvegarder() },
    retirer(index) { this.lignes.splice(index, 1); this.sauvegarder() },
    vider() { this.lignes = []; this.sauvegarder() },
    sauvegarder() { localStorage.setItem('panier', JSON.stringify(this.lignes)) },
    charger() { ... }
  }
})
```

La persistance est appelee depuis les actions plutot que par un `watch`: le store devient le seul
endroit ou le panier change, donc le seul a sauvegarder.

`src/main.js` devient `createApp(App).use(createPinia()).use(router).mount('#app')`
et `package.json` ajoute `pinia` en `^2.1.7`. `src/App.vue` perd la ref `panier`,
les deux fonctions, le `watch` et tous les attributs de `RouterView`, qui redevient
`<RouterView />`. Il appelle `storePanier.charger()` dans `onMounted` et affiche
`storePanier.nombreArticles` dans le badge.

`CatalogueVue.vue` branche `@ajouter="storePanier.ajouter"` et passe
`:deja-au-panier="storePanier.contient(produit.id)"` a la carte, qui adapte son libelle.
`PanierVue.vue` lit `storePanier.lignes` et `storePanier.total`, appelle `storePanier.retirer` et
ajoute un bouton `Vider le panier`.

### Piege courant

Destructurer le store: `const { lignes, total } = usePanierStore()` extrait des valeurs figees et
rompt la reactivite, exactement comme avec un objet `reactive`. Il faut soit garder
`storePanier.lignes`, soit passer par `storeToRefs`. Les actions, elles, se destructurent sans
probleme. Second piege, ecrire `state: { lignes: [] }` au lieu d'une fonction: toutes les
instances partageraient alors le meme tableau.

### Exercice

Ajouter un getter `lignesTriees` classant le panier par prix decroissant, sans modifier l'etat.

Solution.

```js
lignesTriees: (state) => [...state.lignes].sort((a, b) => b.prix - a.prix)
```

La copie par spread est indispensable pour la meme raison qu'a l'etape 08: `sort` trie sur place
et modifierait `state.lignes`, ce qui reviendrait a muter l'etat depuis un getter. Le resultat est
mis en cache et recalcule quand le tableau change, comme n'importe quelle valeur derivee.


## 16 Charger les produits depuis une API

### Le probleme

Le catalogue lit un tableau ecrit en dur dans `src/data/produits.js`. Un appel reseau change la
nature du probleme: la reponse n'est pas immediate, elle peut echouer, et sa forme ne correspond
pas a celle attendue par les composants. Afficher une grille vide pendant l'attente laisse de
plus croire que le catalogue ne contient rien.

### Le principe

Trois etats accompagnent tout appel reseau: les donnees, l'indicateur d'attente et l'erreur
eventuelle. Ce sont trois refs, et le template choisit quoi afficher a partir d'elles.
`fetch` renvoie une promesse qui se resout des que les en-tetes arrivent, y compris pour un code
404 ou 500, et ne rejette que sur une panne reseau. C'est donc au code de tester `reponse.ok` et
de lever lui-meme une erreur, sinon la lecture du JSON echoue plus loin et plus obscurement.

La structure `try / catch / finally` convient exactement: le `try` contient le chemin nominal, le
`catch` renseigne l'erreur et applique un repli, le `finally` eteint l'indicateur d'attente dans
tous les cas. Traduire une fois pour toutes la reponse vers la forme interne evite enfin
d'adapter chaque template aux noms de champs du fournisseur.

### Dans le projet

`src/views/CatalogueVue.vue` remplace l'import statique par un chargement:

```js
const produits = ref([])
const chargement = ref(true)
const erreur = ref(null)

async function chargerProduits() {
  chargement.value = true
  erreur.value = null
  try {
    const reponse = await fetch('https://fakestoreapi.com/products?limit=6')
    if (!reponse.ok) throw new Error('Reponse du serveur : ' + reponse.status)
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
```

`versProduitInterne(item)` convertit `title` en `nom`, `price` en `prix`, `category` en
`categorie` et fabrique un stock via `item.rating.count % 9`. Le tableau local, importe sous le
nom `produitsLocaux`, sert de repli.

Le template affiche `<p v-if="chargement">Chargement des produits...</p>`, puis
`<p v-else-if="erreur" class="erreur">{{ erreur }} Affichage des produits locaux.</p>`, et
enveloppe la grille dans `<template v-if="!chargement">`. Les filtres et le store Pinia sont
inchanges, `produitsAffiches` bouclant desormais sur `produits.value`. `ProduitDetailVue.vue`
continue de lire le tableau local, ce que l'etape 17 corrigera.

### Piege courant

Se fier a `fetch` pour signaler une erreur HTTP. Sans le test sur `reponse.ok`, un 404 poursuit
son chemin et `reponse.json()` echoue sur une page HTML, avec un message qui ne mentionne ni l'URL
ni le code. Second piege, oublier le `finally`: `chargement` reste alors vrai apres une erreur et
l'ecran affiche indefiniment le message d'attente.

### Exercice

Interrompre l'appel s'il depasse cinq secondes.

Solution.

```js
const controleur = new AbortController()
setTimeout(() => controleur.abort(), 5000)

const reponse = await fetch('https://fakestoreapi.com/products?limit=6', {
  signal: controleur.signal
})
```

L'annulation fait rejeter la promesse avec une erreur nommee `AbortError`, qui tombe dans le
`catch` existant et declenche donc le repli local sans traitement supplementaire. Le controleur
peut aussi etre appele depuis `onUnmounted` pour abandonner un appel encore en vol.


## 17 Extraire la logique dans un composable

### Le probleme

`ProduitDetailVue.vue` lit toujours le tableau local alors que `CatalogueVue.vue` charge les
produits depuis l'API: les deux vues n'affichent plus les memes donnees. Copier dans la fiche les
trois refs, la conversion, le chargement et le hook `onMounted` reglerait l'incoherence en creant
une duplication de quarante lignes, avec deux endroits a corriger au prochain changement d'API.

### Le principe

Un composable est une fonction qui utilise les fonctions de la Composition API et renvoie un etat
reactif. Ce n'est pas une syntaxe particuliere de Vue, seulement une fonction bien rangee dont le
nom commence par `use`. Elle permet ce que le mecanisme de composants ne permet pas: partager de
la logique sans partager de balisage.

Un composable peut enregistrer lui-meme ses hooks de cycle de vie. La contrepartie est qu'il doit
etre appele de facon synchrone a la racine de `<script setup>`, jamais dans un gestionnaire de
clic ni apres un `await`, puisque Vue doit savoir a quel composant rattacher ces hooks. Chaque
appel cree enfin ses propres refs: deux composants obtiennent deux etats distincts, ce qui
distingue un composable d'un store.

### Dans le projet

`src/composables/useProduits.js` accueille la logique ecrite a l'etape 16:

```js
export function useProduits() {
  const produits = ref([])
  const chargement = ref(true)
  const erreur = ref(null)

  async function chargerProduits() { ... }

  onMounted(chargerProduits)
  return { produits, chargement, erreur, chargerProduits }
}
```

`versProduitInterne` reste au niveau du module sans etre exportee, et le hook etant enregistre
dans le composable, l'appelant n'a rien a declencher.

`src/views/CatalogueVue.vue` perd tout son code de chargement au profit d'une seule
ligne, `const { produits, chargement, erreur, chargerProduits } = useProduits()`, et son template
ne change pas, hormis un bouton `Recharger les produits` branche sur `chargerProduits`.

`src/views/ProduitDetailVue.vue` appelle a son tour `useProduits()`:

```js
const { produits, chargement } = useProduits()

const produit = computed(() =>
  produits.value.find((element) => element.id === Number(route.params.id))
)
```

La vue affiche l'etat de chargement, puis la fiche ou le message `Produit introuvable`: la meme
logique sert deux vues sans duplication. Store, router, composants et slots restent inchanges.

### Piege courant

Attendre d'un composable qu'il partage l'etat entre plusieurs composants. Chaque vue declenche ici
son propre `fetch` et detient ses propres refs: modifier `produits` dans le catalogue ne change
rien dans la fiche, et un etat reellement commun releve du store de l'etape 15. Second piege,
appeler le composable dans un gestionnaire d'evenement: `onMounted` n'a alors plus de composant
auquel se rattacher et Vue emet un avertissement.

### Exercice

Ecrire `useTitreDocument(titre)`, qui pose le titre de l'onglet au montage et restaure le
precedent au demontage.

Solution.

```js
export function useTitreDocument(titre) {
  const ancienTitre = document.title

  onMounted(() => { document.title = titre })
  onUnmounted(() => { document.title = ancienTitre })
}
```

L'ancien titre est capture a l'appel, donc avant toute modification, et la fermeture le conserve
jusqu'au demontage. Ce composable ne renvoie rien: encapsuler un effet et son nettoyage suffit.
