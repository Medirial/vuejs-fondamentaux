# Concepts

This document explains the seventeen steps of the product catalogue project. Each section matches
one step of the curriculum and one git branch, in the same order, and can be read before or after
the code of that step.

Every section follows the same layout: the problem the step addresses, the idea Vue proposes to
solve it, where that idea appears in the delivered code, the mistake that is usually made, and an
exercise followed by its solution. The wording assumes the previous steps have been read, since
the application is built up one layer at a time.

The French version of this document is [CONCEPTS.md](./CONCEPTS.md).

## 01 Bootstrapping the Vite + Vue 3 project

### The problem

A scaffolding command creates a working Vue project in ten seconds and about thirty files. That is
convenient once you know the framework, and useless while you are learning it: nothing tells you
which files are the application, which ones belong to the build tool, and what would break if you
deleted one of them. The first questions of any new stack are always the same. Where does the code
start? Who renders the first component? Who turns a `.vue` file into something a browser accepts?

### The idea

A Vue application built with Vite needs very few files. An HTML page declares a mount point and
loads a module. That module creates the application instance and attaches it to the mount point. A
root component describes what to display. A configuration file tells Vite to handle single file
components. Everything else is optional. Writing those files by hand once makes the rest of the
course readable, because no file is ever a mystery.

### In this project

The branch holds the whole skeleton. `package.json` declares `"type": "module"`, the
three scripts `dev`, `build` and `preview`, the `vue` dependency in `^3.4.21` and the two dev
dependencies `@vitejs/plugin-vue` and `vite`. `vite.config.js` is four lines and exports
`defineConfig({ plugins: [vue()] })`. Without that plugin, Vite would treat a `.vue` file as plain
text instead of splitting it into script, template and style.

`index.html` sits at the project root, not in a `public` folder, because with Vite the HTML page is
the entry point of the build. It contains `<div id="app"></div>`, left empty on purpose since Vue
replaces its content, and the module script pointing at `/src/main.js`.

`src/main.js` imports `createApp` from `vue`, the root component from `./App.vue` and the global
stylesheet, then calls `createApp(App).mount('#app')`. Creation and mounting are two separate
calls, which is what later allows `.use(router)` and `.use(createPinia())` to be inserted between
them.

`src/App.vue` has an empty `<script setup>` block, a `<template>` with a header and a main region,
and a `<style scoped>` block. `src/assets/main.css` holds what cannot be scoped: the `box-sizing`
reset, the margin reset and the CSS variables declared on `:root` (`--couleur-principale`,
`--couleur-fond`, `--couleur-texte`, `--rayon-bordure`, `--ombre`), which every scoped block of the
project reuses.

### Common mistake

Dropping the `type="module"` attribute on the script tag, or pointing it at a file that does not
exist. Vite serves real ES modules in development, so a classic script tag fails immediately. The
second frequent mistake is expecting a scoped style block to reach the whole page. The `scoped`
attribute limits the rules to the elements of that component, which is exactly why the global
variables and the reset live in `src/assets/main.css`.

### Exercise

Rename the mount point from `app` to `boutique` and check that the application still starts. Then
say what happens if you change only one of the two places involved.

Solution. Edit `index.html` so it reads `<div id="boutique"></div>`, and `src/main.js` so it reads
`createApp(App).mount('#boutique')`. If only the HTML is changed, `mount('#app')` finds no element
and Vue logs a warning in the console: the page stays blank and no exception is thrown. If only
`main.js` is changed, the result is the same, since the selector matches nothing. The mount point
is a contract between two files, and both sides have to agree.


## 02 Template, interpolation and attribute binding

### The problem

Data lives in JavaScript, the page is HTML. Without a framework the two are joined by hand:
`document.querySelector`, then `textContent`, then `setAttribute`, repeated for every value and
repeated again every time a value changes. The code that describes the interface ends up scattered
across event handlers, and reading the HTML no longer tells you what will actually be displayed.

### The idea

In a Vue template a value is inserted with double curly braces, and an attribute is computed with
`v-bind`, usually written with its colon shorthand. Inside the braces the content is a JavaScript
expression, not just a variable name, so formatting can happen in place. Anything declared at the
top level of `<script setup>` is visible in the template, with no `return` statement and no
`data()` method to write.

### In this project

`src/App.vue` declares three plain constants: `nomBoutique`, `devise` and the
`produitVedette` object with `nom`, `prix`, `image`, `description` and `enPromotion`. They are not
reactive yet, and that is deliberate. Step 05 introduces reactivity once interpolation is
understood.

The template shows the shop name with `{{ nomBoutique }}` and the price with an expression,
`{{ produitVedette.prix.toFixed(2) }} {{ devise }}`, which produces `79.90 EUR` instead of the raw
`79.9`. The image uses the bound form, `:src="produitVedette.image"` and
`:alt="produitVedette.nom"`, and the card also receives `:title="produitVedette.nom"`.

Classes get a specific treatment. `:class="{ promo: produitVedette.enPromotion }"` adds the `promo`
class only when the flag is true, so no string concatenation is needed. The static `class="carte"`
and the dynamic `:class` coexist on the same element and Vue merges them. The scoped style defines
`.carte`, `.prix` and `.promo`, the last one adding a coloured border and a badge through
`.promo .prix::after`.

### Common mistake

Writing `src="produitVedette.image"` without the colon. The browser then looks for a file literally
named `produitVedette.image` and the image breaks. The colon is what turns an attribute value into
an expression to evaluate. The mirror mistake is `:alt="{{ produitVedette.nom }}"`. Braces belong
to text content, never inside an attribute that is already bound.

### Exercise

Add a `stock` property set to `0` on `produitVedette` and display `Rupture de stock` next to the
price, using only interpolation and `v-bind`, with no other directive.

Solution. Add `stock: 0` to the object, then use a ternary inside the braces and a bound class:

```html
<p class="prix">{{ produitVedette.prix.toFixed(2) }} {{ devise }}</p>
<p :class="{ epuise: produitVedette.stock === 0 }">
  {{ produitVedette.stock === 0 ? 'Rupture de stock' : 'En stock' }}
</p>
```

This works, but the expression is already long, and a second condition such as a low stock warning
would make it unreadable. That limit is the reason `v-if` exists, and step 04 replaces this ternary
with it.
