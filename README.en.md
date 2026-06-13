# Vue 3 Fundamentals: Product Catalogue

## Goal

Learn Vue 3 with the Composition API and `<script setup>` by building, in seventeen steps, a
product catalogue with a shopping cart, from a hand written Vite project up to a routed
application with a Pinia store, remote data and a custom composable.

## Prerequisites

Node.js 18 or later and npm. On the language side, modern JavaScript (modules, arrow functions,
array methods, destructuring, `async`/`await`) plus HTML and CSS. No prior Vue knowledge is
expected. Nothing else is required: the project uses no TypeScript, no test runner and no CSS
framework, every style rule is written by hand in scoped blocks.

## Install and run

```bash
npm install
npm run dev
```

`npm run dev` starts the Vite development server and prints a local URL. `npm run build`
produces the `dist` directory, and `npm run preview` serves that build locally. From step 14 the
project also depends on `vue-router`, and from step 15 on `pinia`, so run `npm install` again
after checking out those branches.

## Following the course through the branches

Each step lives on its own git branch whose name is the step slug. Move forward one step at a
time:

```bash
git checkout step-01-initialisation-vite-vue
git checkout step-08-proprietes-calculees-computed
```

The full list of branch names is in [AVANCEMENT.en.md](./AVANCEMENT.en.md). Branch names, source
file names and identifiers in the code are in French, because they are the same objects the
French course refers to; only the documentation is translated. A branch contains the state of the
application at the end of the step, so a diff between two consecutive branches shows exactly what
the step adds.

To see only what a step changes, compare it with the previous branch:
`git diff step-04-affichage-conditionnel-v-if step-05-etat-reactif-ref-et-reactive`. Read a step in
this order: the concept section, then the code, then the exercise.

## Documentation

- [AVANCEMENT.en.md](./AVANCEMENT.en.md): the seventeen steps as a checklist, to track progress.
- [CONCEPTS.en.md](./CONCEPTS.en.md): one section per step, with the problem it solves, the idea,
  where it appears in the code, the usual mistake and an exercise with its solution.
- [README.md](../../README.md): the French version of this document.
