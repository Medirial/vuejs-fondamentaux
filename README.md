# 03 Vue.js fondamentaux

Construire un catalogue de produits avec panier en Vue 3 (Composition API et `<script setup>`)
et Vite, etape par etape, pour installer les fondamentaux du framework dans l'ordre ou ils
deviennent necessaires.

## Prerequis

Node.js 18 ou superieur et npm. Un editeur de texte et un navigateur recent suffisent pour le
reste. Cote langage, il faut etre a l'aise avec JavaScript moderne: fonctions flechees,
destructuration, spread, `map`, `filter` et `reduce`, promesses et `async/await`. Une base de
HTML et de CSS est necessaire, car tout le style est ecrit a la main dans des blocs
`<style scoped>`, sans framework CSS. Aucune connaissance prealable de Vue n'est supposee, et
aucun generateur de projet n'est utilise: tous les fichiers sont ecrits a la main.

## Installation et lancement

```
npm install
npm run dev
```

Le serveur de developpement affiche une URL locale, generalement `http://localhost:5173`.
`npm run build` produit la version de production dans `dist`, et `npm run preview` sert cette
version pour verification.

Les dependances changent au cours du parcours: Vue Router est ajoute a l'etape 14 et Pinia a
l'etape 15. Apres chaque changement de branche, relancez `npm install` si `package.json` a ete
modifie.

## Suivre le cours par les branches

Chaque etape correspond a une branche. Le code de la branche `step-NN-slug` contient l'etat du
projet une fois l'etape terminee, avec les commentaires qui expliquent les choix faits.

```
git checkout step-01-initialisation-vite-vue
git checkout step-02-template-interpolation-et-v-bind
```

La progression recommandee consiste a lire la section correspondante de [CONCEPTS.md](CONCEPTS.md),
a basculer sur la branche, a lire le code livre, puis a faire l'exercice de fin de section avant
de passer a la suite. Comparer deux branches consecutives avec
`git diff step-07-liaison-bidirectionnelle-v-model step-08-proprietes-calculees-computed` met en
evidence ce que l'etape a reellement apporte.

La liste complete des branches, dans l'ordre, se trouve dans [AVANCEMENT.md](AVANCEMENT.md).

## Documents lies

[AVANCEMENT.md](AVANCEMENT.md) donne la progression sous forme de cases a cocher.
[CONCEPTS.md](CONCEPTS.md) explique le concept de chaque etape, le piege associe et un exercice corrige.
[README.en.md](README.en.md) est la version anglaise de ce document.
