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


## 03 Rendering a list with v-for

### The problem

A catalogue with a single product is a mockup. With six products, copying the card markup six times
is already unmaintainable: a change to the price formatting has to be applied six times, and adding
a seventh product means writing markup instead of adding data. What the interface really describes
is a rule, one card per product, not six independent blocks.

### The idea

The `v-for` directive repeats an element for each entry of a collection, exposing the current item
under the name given in the expression. Vue also asks for a `key`, a stable and unique identifier
per item. The key is not decoration: it tells Vue which DOM node corresponds to which item when the
list is filtered, sorted or reordered.

### In this project

`src/data/produits.js` exports `const produits`, an array of six objects with `id`,
`nom`, `prix`, `image`, `description`, `categorie` (one of `audio`, `ecrans`, `accessoires`) and
`stock`. Two stock values matter for the following steps: the portable screen is at `0` and the
speaker at `2`. The shape of these objects is already the shape the whole application will
manipulate, so when step 16 fetches remote data it only has to convert the API payload into this
same shape.

`src/App.vue` imports `{ produits }` from `./data/produits.js`, drops the `produitVedette` constant
of step 02, and repeats the card:

```html
<article v-for="produit in produits" :key="produit.id" class="carte" :title="produit.nom">
```

Everything inside the loop is the markup of step 02 with `produit` in place of `produitVedette`:
`:src`, `:alt`, the name, the description and the formatted price. The `nomBoutique` and `devise`
constants are still there and still used.

The scoped style adds the grid, with `display: grid`,
`grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))` and a gap, so the number of columns
adapts to the width without a single media query.

### Common mistake

Using the loop index as key, `:key="index"`. It looks unique, and it is, but it is not stable: when
the list is sorted, item positions change while the indexes stay `0, 1, 2`, so Vue believes nothing
moved and reuses the nodes in place. The visible symptom is component state, such as a checked box
or a focused input, sticking to the wrong row. Use the business identifier, `produit.id`, whenever
one exists.

### Exercise

Display the position of each product in the catalogue, starting at 1, next to its name, without
adding a field to the data file.

Solution. `v-for` accepts a second parameter, the index:

```html
<article v-for="(produit, index) in produits" :key="produit.id" class="carte">
  <h2>{{ index + 1 }}. {{ produit.nom }}</h2>
</article>
```

The key still comes from `produit.id`, not from `index`. The index is fine for display, since it
describes a position on screen. It is not fine as an identity, since it says nothing about the item
itself.


## 04 Conditional rendering with v-if and v-show

### The problem

A product card must not say the same thing whether eight units are available, two are left, or none
at all. Expressing that with ternaries inside interpolation, as step 02 ended up doing, stops
working as soon as there are three cases: the expression grows, the CSS class it should also switch
cannot be expressed on the same line, and the template becomes unreadable. Rendering also has to
handle the empty case, when there is nothing at all to display.

### The idea

Vue offers two mechanisms that look alike and are not. `v-if`, with its companions `v-else-if` and
`v-else`, decides whether an element is created at all: when the condition is false the element is
absent from the DOM. `v-show` always renders the element and only toggles `display: none`. The
first is right when a branch is rarely taken or expensive to render, the second when the same
element is shown and hidden repeatedly.

### In this project

`src/App.vue` adds a stock banner inside the loop, using the three branch form:

```html
<p v-if="produit.stock === 0" class="stock-rupture">Rupture de stock</p>
<p v-else-if="produit.stock <= 2" class="stock-faible">
  Derniers exemplaires : {{ produit.stock }}
</p>
<p v-else class="stock-ok">En stock</p>
```

The same condition also drives the card appearance through
`:class="{ indisponible: produit.stock === 0 }"`, and the `.indisponible` rule lowers the opacity.
Above the grid, `<p v-if="produits.length === 0">` covers the empty catalogue case, which never
happens with the static data but will happen in step 16 while the request is in flight.

The description paragraph uses the other directive,
`<p v-show="afficherDescriptions" class="description">`, driven by a constant still hardcoded to
`true` in `<script setup>`. Inspecting the page with the browser tools makes the difference
concrete: the hidden description is still in the DOM with an inline `display: none`, while the two
unused stock branches are simply not there. `src/data/produits.js` is untouched by this step.

### Common mistake

Inserting an element between `v-if` and `v-else`. The branches must be immediate siblings; a
comment is tolerated, an element is not, and Vue reports that `v-else` has no matching `v-if`. The
second mistake is putting `v-if` and `v-for` on the same element. Their precedence is not what most
people expect, and the readable fix is to move the condition to a wrapping `<template v-if>` or,
better, to filter the list before rendering it, which is what step 08 does with `computed`.

### Exercise

Add a third state to the banner, `Stock limite` for a quantity between 3 and 4, without touching
the existing branches other than by inserting one line.

Solution. Order matters, because the first matching branch wins. The new condition has to come
after the `<= 2` test, otherwise it would never be reached for a stock of 1 or 2:

```html
<p v-if="produit.stock === 0" class="stock-rupture">Rupture de stock</p>
<p v-else-if="produit.stock <= 2" class="stock-faible">
  Derniers exemplaires : {{ produit.stock }}
</p>
<p v-else-if="produit.stock <= 4" class="stock-limite">Stock limite</p>
<p v-else class="stock-ok">En stock</p>
```

Placing the new test first would swallow the low stock case, since `1 <= 4` is also true. A
`v-if` chain is read from top to bottom, exactly like an `if` chain in JavaScript.


## 05 Reactive state with ref and reactive

### The problem

Everything displayed so far is frozen. `const afficherDescriptions = true` can be flipped to
`false` in the source, but changing it at runtime does nothing: the value changes in memory and the
page keeps showing what it showed before. A plain JavaScript variable has no way of telling anyone
that it changed, so the interface cannot follow. Until that is solved, no button and no form can be
useful.

### The idea

Vue provides two functions that wrap a value in a structure it can observe. `ref` takes any value,
including a primitive, and returns an object exposing it through `.value`. `reactive` takes an
object and returns a proxy of it, tracking reads and writes on its properties. When a tracked value
changes, every part of the render that depends on it is scheduled for update, and nothing else is.

The rule that trips everyone up is where `.value` is required. Inside `<script setup>` a `ref` is an
object, so reading or writing it goes through `.value`. In the template Vue unwraps top level refs
automatically, so `{{ nombreArticles }}` is correct and `{{ nombreArticles.value }}` is not. An
object created with `reactive` behaves the same in both places, with no `.value` anywhere.

### In this project

`src/App.vue` imports `{ ref, reactive }` from `vue` and replaces the constant of
step 04 with a group of related settings:

```js
const preferences = reactive({ afficherDescriptions: true, vueCompacte: false })
const nombreArticles = ref(0)
const panier = ref([])
```

`preferences` gathers two flags that belong together, which is what `reactive` is good at, and it
is used as `preferences.afficherDescriptions` in both the script and the template. The counter and
the cart each hold a single value, so they are refs, and a comment above them restates where
`.value` belongs: `nombreArticles.value += 1` when the script writes to them, plain
`{{ nombreArticles }}` when the template reads them.

The template gains a cart badge in the header, `Panier : {{ nombreArticles }} article(s)`, without
`.value`, plus `v-show="preferences.afficherDescriptions"` on each description and
`:class="{ compacte: preferences.vueCompacte }"` on the grid. There is still no button and no event
in this step: the state is reactive but nothing modifies it yet, which keeps the focus on the
declaration rules.

### Common mistake

Destructuring a reactive object, as in `const { afficherDescriptions } = preferences`. The
extracted variable is a plain copy and loses all connection to the proxy: writing to it updates
nothing, and reading it never sees later changes. The `ref` equivalent is forgetting `.value` in
the script, where `nombreArticles + 1` produces the string `[object Object]1` instead of a number.

### Exercise

Explain why `const panier = ref([])` makes `panier.value.push(produit)` reactive even though
`panier.value` is never reassigned, and say what changes if the cart is declared with
`reactive([])` instead.

Solution. `ref` does not just store the array, it wraps it: when the value passed in is an object or
an array, Vue converts it internally with `reactive`, so `panier.value` is a proxy. Calling `push`
goes through that proxy, which notifies the dependencies, and the display updates. Reassignment is
therefore not required. With `reactive([])` the array would also be reactive, but it could never be
replaced wholesale: `panier = donnees` would rebind the variable and lose the proxy, whereas
`panier.value = donnees` keeps it, which is exactly what step 13 needs when restoring the cart from
storage. The counterpart appears in step 09: a `watch` placed on `panier` does not fire on `push`
unless the `deep` option is set, because the ref itself, the outer box, has not changed.


## 06 Event handling and methods

### The problem

The state is reactive since step 05, but nothing changes it. An interface that only reads its data
is a report, not an application. What is missing is the other direction: a click has to reach a
JavaScript function, and that function has to modify the state so the display follows. Doing it
with `addEventListener` would mean finding the element first, which reintroduces the manual DOM
work the framework is supposed to remove.

### The idea

The `v-on` directive, almost always written with its `@` shorthand, attaches a handler declared in
the script to an event of an element. The expression can be a function name, in which case the
native event object is passed, or a call with explicit arguments, which is how the current item of
a `v-for` is forwarded. Modifiers appended to the event name replace the usual boilerplate:
`.prevent` calls `preventDefault()`, `.stop` calls `stopPropagation()`, `.once` detaches the
handler after the first call.

### In this project

`src/App.vue` declares three functions in `<script setup>`. `ajouterAuPanier(produit)`
pushes the product into `panier.value` and increments `nombreArticles.value`.
`retirerDuPanier(index)` calls `panier.value.splice(index, 1)` and decrements the counter.
`basculerDescriptions()` flips `preferences.afficherDescriptions`, with no `.value` since
`preferences` comes from `reactive`.

Each card gets a button bound to the current product and disabled when the item is out of stock:

```html
<button type="button" @click="ajouterAuPanier(produit)" :disabled="produit.stock === 0">
  Ajouter au panier
</button>
```

The header gains a toggle button whose label follows the state, and a cart section is added below
the grid, listing `v-for="(ligne, index) in panier"` with a remove button per row and
`<p v-if="panier.length === 0">Votre panier est vide.</p>` otherwise. Two modifiers are shown in
context: `@submit.prevent` on the cart form, without which the browser would reload the page and
wipe the state, and `@click.stop` on the remove button.

The file ends with a comment that matters for the next steps: `nombreArticles` is maintained by
hand next to the array it describes, and any place that forgets to update it makes the badge lie.
Step 08 removes that duplication.

### Common mistake

Writing `@click="ajouterAuPanier(produit)"` when the intent is to pass the function itself, or the
reverse, `@click="retirerDuPanier"` when an index is needed. In the second form Vue passes the DOM
event as first argument, so `splice(PointerEvent, 1)` silently removes nothing sensible. Use the
bare name only when the handler expects the event, and use a call when you need to choose the
argument.

### Exercise

Add a `viderPanier()` function and a button that empties the cart, keeping the badge correct.

Solution. In the script:

```js
function viderPanier() {
  panier.value = []
  nombreArticles.value = 0
}
```

In the template, next to the cart title:

```html
<button type="button" :disabled="panier.length === 0" @click="viderPanier">Vider le panier</button>
```

Note the two lines needed to keep the counter in sync, and note that forgetting the second one
would leave the badge showing a stale number. This is precisely the fragility that `computed`
removes in step 08.


## 07 Two-way binding with v-model

### The problem

A form field holds a value the user controls, and the application holds a value it controls. Wiring
them together by hand means two things at once: bind the field value from the state with `:value`,
and write the state back from the event with `@input="recherche = $event.target.value"`. It is not
hard, it is repetitive, and the details differ for each field type since a checkbox reports through
`checked` and a select through its own value.

### The idea

`v-model` bundles the binding and the event into one attribute. On a text input it maps to `value`
plus `input`, on a checkbox to `checked` plus `change`, on a select to the selected option. Two
modifiers cover the common conversions: `.trim` strips leading and trailing whitespace before
storing, and `.number` converts the string the DOM always produces into a number.

### In this project

`src/App.vue` adds two refs, `const recherche = ref('')` and
`const triSelectionne = ref('nom')`, then a filter bar above the grid with four controls. The
search field uses the trimming variant, since a trailing space typed by accident would otherwise
make every search fail:

```html
<input id="recherche" type="search" v-model.trim="recherche" placeholder="Rechercher un produit" />
```

The select is bound with `v-model="triSelectionne"` and offers `nom`, `prix-croissant` and
`prix-decroissant`. Two checkboxes follow, bound to properties of the reactive object rather than
to refs. `v-model="preferences.afficherDescriptions"` replaces the toggle button of step 06
together with its `basculerDescriptions` function, which is deleted, and
`v-model="preferences.vueCompacte"` finally drives the flag declared in step 05, which no control
had touched so far. Each control has an associated `<label>`.

Below the bar, `<p v-if="recherche">Recherche en cours : {{ recherche }}</p>` makes the binding
visible while typing. Filtering and sorting are not implemented yet and the grid still shows all
six products. That gap is intentional: the binding is isolated first, and step 08 turns the two
refs into an actual derived list.

### Common mistake

Combining `v-model` with a `:value` binding on the same element. `v-model` already sets `value`, so
the two fight and the field either resets on every keystroke or stops updating. The other classic
mistake is forgetting `.number` on a numeric input: `<input type="number" v-model="quantite">`
stores `"3"`, and a later `quantite + 1` gives `"31"` instead of `4`.

### Exercise

Add a maximum price field and display the value it holds, making sure it is stored as a number.

Solution. Declare the state, using `null` rather than `0` so that an empty field does not filter
everything out:

```js
const prixMaximum = ref(null)
```

Then bind it with the numeric modifier:

```html
<label for="prix-max">Prix maximum</label>
<input id="prix-max" type="number" min="0" v-model.number="prixMaximum" />
<p v-if="prixMaximum !== null">Sous {{ prixMaximum }} {{ devise }}</p>
```

Typing `50` now stores the number `50`, which a comparison such as `produit.prix <= prixMaximum`
can use directly. Without `.number`, that comparison would run on strings and rank `"100"` below
`"9"`.


## 08 Derived state with computed

### The problem

Two values in the application are not really state, they are consequences. The filtered and sorted
list follows from the products, the search term and the sort choice. The cart total follows from
the cart contents. Step 06 also left a counter maintained by hand next to the array it counts, with
one increment in `ajouterAuPanier` and one decrement in `retirerDuPanier`, so any new code path
that forgets to update it makes the header lie.

Putting these computations in the template is possible but wasteful. A function called from a
template runs again at every render, even when none of its inputs changed, so filtering and sorting
six products would be redone because an unrelated flag was toggled.

### The idea

`computed` declares a value derived from reactive sources. Vue records which sources the getter
reads, caches the result, and recomputes only when one of those sources changes. Anything that can
be derived should be derived, because a derived value cannot go out of sync with what it describes.

### In this project

`src/App.vue` imports `computed` and introduces `produitsAffiches`. The getter reads
`recherche.value`, matches it case insensitively against `nom` and `categorie`, then sorts a copy:

```js
const copie = [...filtres]
if (triSelectionne.value === 'prix-croissant') return copie.sort((a, b) => a.prix - b.prix)
```

Copying matters. `sort` mutates in place, so calling it on the imported `produits` array would
permanently reorder the source data and make the original order unrecoverable. The default branch
sorts by name with `localeCompare`.

The template switches to `v-for="produit in produitsAffiches"` and the empty message now tests
`produitsAffiches.length === 0` with wording that mentions the search term. Two more derived values
appear: `totalPanier`, a `reduce` over the cart lines, displayed at the bottom of the cart section,
and `nombreArticles`, now `computed(() => panier.value.length)`. The ref of step 05 is deleted
along with both manual updates, so `ajouterAuPanier` is reduced to a single `push` and
`retirerDuPanier` to a single `splice`.

### Common mistake

Mutating state inside a computed getter, for example pushing into an array or assigning to another
ref. A getter must be a pure function of its sources; a side effect there runs at unpredictable
times, can trigger the computation again and produces loops that are painful to diagnose. When the
goal is to do something rather than to produce a value, the tool is `watch`, introduced in step 09.
The other frequent mistake is calling the computed like a function in the template,
`{{ totalPanier() }}`, which fails because a computed is a value, unwrapped like a ref.

### Exercise

Add a `panierEstVide` computed and use it in the cart section, then explain what it buys compared to
testing `panier.length === 0` directly in the template.

Solution.

```js
const panierEstVide = computed(() => panier.value.length === 0)
```

```html
<p v-if="panierEstVide">Votre panier est vide.</p>
```

The gain is not performance, since the comparison is trivial. It is that the definition of an empty
cart now lives in one place. If the rule later becomes "no line with a positive quantity", every
template that used the computed follows automatically, while inline conditions would each have to
be found and edited.


## 09 Reacting to changes with watch

### The problem

Some reactions to a change produce no value at all. Saving the cart to `localStorage`, recording the
last searches, logging a request, starting a timer: none of these can be expressed as a `computed`,
because there is nothing to display at the end. Forcing them into a getter is worse than useless,
since a getter is expected to be pure and may run more often than you think.

### The idea

`watch` takes a reactive source, a callback receiving the new and the previous value, and an options
object. The callback runs after the source changes, which is the right place for a side effect. The
`deep` option extends observation to the inside of an object or an array, at the cost of a full
traversal on each check.

The distinction to keep is short. `computed` answers the question "what value?", `watch` answers the
question "what should happen when this changes?".

### In this project

`src/App.vue` imports `watch` and adds `const historiqueRecherches = ref([])`. The
first watcher records searches of at least three characters, removing any earlier occurrence of the
same term before putting it back on top and cutting the list to three entries:

```js
watch(recherche, (nouvelle, ancienne) => {
  if (nouvelle.length < 3) return
  const sansDoublon = historiqueRecherches.value.filter((terme) => terme !== nouvelle)
  historiqueRecherches.value = [nouvelle, ...sansDoublon].slice(0, 3)
})
```

The `ancienne` parameter is unused here and kept on purpose to show that `watch` always provides
it. The history is displayed under the filter bar with `v-if="historiqueRecherches.length"` and a
`v-for`.

The second watcher persists the cart:

```js
watch(panier, (nouveauPanier) => {
  localStorage.setItem('panier', JSON.stringify(nouveauPanier))
}, { deep: true })
```

Without `deep`, this callback would only fire if `panier.value` were replaced by another array. The
cart is modified with `push` and `splice`, which mutate the existing array, so the option is
required. Reading that saved value back at startup is not done yet; it belongs to the lifecycle
hooks of step 13.

### Common mistake

Passing the value instead of the source, as in `watch(recherche.value, ...)`. That hands `watch` a
plain string, which cannot be tracked, and the callback never runs. The source must be the ref
itself, a getter function such as `() => preferences.afficherDescriptions`, or an array of sources.
The second mistake is enabling `deep` everywhere by reflex: on a large structure the traversal is
not free, and it is often cheaper to watch a specific getter.

### Exercise

Persist the sort choice so it can be restored later, and explain why `deep` is not needed here.

Solution.

```js
watch(triSelectionne, (nouveauTri) => {
  localStorage.setItem('tri', nouveauTri)
})
```

`triSelectionne` holds a string. A string cannot be modified in place, only replaced, so any change
is a change of the ref itself and the watcher fires without any option. `deep` is only relevant
when the watched value is an object or an array whose interior can change while the reference stays
the same.


## 10 Child components and props

### The problem

After nine steps `App.vue` holds the data, the filters, the cart, two watchers, three computed
values and the whole markup of a product card, plus the styles that go with it. The file is long
enough that finding the stock banner requires scrolling, and the card markup cannot be reused
anywhere else, for instance on a product detail page. Size is not the real issue; the absence of a
boundary is.

### The idea

A single file component groups a template, a script and a style. Splitting the interface into such
components draws boundaries: each one has a declared input, its own markup and styles scoped to
itself. Data enters through props, declared with `defineProps`, which also documents the expected
type and whether the prop is required. Vue warns in the console when the contract is broken, which
turns a silent display bug into an explicit message.

Props flow downward and are read only. A child never assigns to a prop it received, because the
parent owns the value and would overwrite it on the next render.

### In this project

`src/components/ProduitCarte.vue` is a pure display component. Its script declares
the contract and nothing else:

```js
const props = defineProps({
  produit: { type: Object, required: true },
  afficherDescription: { type: Boolean, default: true }
})
```

The card markup moves here in full: the bound image, the name, the description under
`v-show="afficherDescription"`, the formatted price, the three branch stock banner and the
`indisponible` class, driven by `const estIndisponible = computed(() => props.produit.stock === 0)`
and read in the template without parentheses. A computed is the right tool here for the reason
step 08 gave: the value derives from reactive data, so Vue caches it and recomputes it only when
the stock changes.
The related style rules move with it and are removed from `App.vue`. The `devise` constant is
redeclared locally, since passing it as a prop on every card for a value that never changes would
add noise.

`src/App.vue` imports the component and replaces the body of the loop:

```html
<ProduitCarte :produit="produit" :afficher-description="preferences.afficherDescriptions" />
```

The add to cart button stays in `App.vue`, wrapped with the component inside a `.cellule` div that
carries the `v-for`. That is not an oversight: the child has no way to talk back to its parent yet,
which is exactly what step 11 introduces.

### Common mistake

Writing `:afficherDescription` in the template. HTML attribute names are case insensitive, so the
DOM lowercases it and the prop is never matched. The convention is camelCase in the script and
kebab-case in the template, hence `:afficher-description`. The other mistake is assigning to a prop,
for example `props.produit.stock = 0` inside the child. It appears to work on screen because the
object is shared, but the owner of the data is the parent, and the next render restores its value.

### Exercise

Add an optional `devise` prop to `ProduitCarte.vue`, defaulting to `EUR`, and pass it from
`App.vue`.

Solution. In the child, replace the local constant with a declared prop:

```js
const props = defineProps({
  produit: { type: Object, required: true },
  afficherDescription: { type: Boolean, default: true },
  devise: { type: String, default: 'EUR' }
})
```

In the parent, `<ProduitCarte :produit="produit" :devise="devise" />`. The template of the child
does not change, since `devise` is still resolved the same way. Whether this is an improvement
depends on the application: it is right the day a second currency exists, and premature before
that.


## 11 Emitting events to the parent

### The problem

Step 10 left the add to cart button outside the card, in `App.vue`, wrapped around the component in
an artificial `div`. The button belongs to the card visually and logically, but it acts on the
cart, which the card knows nothing about and should keep knowing nothing about. Letting the child
import the cart state directly would work today and would make the component unusable in any screen
without a cart.

### The idea

The child declares the events it can send with `defineEmits` and calls the returned function when
something happens. It does not perform the action, it reports an intent, together with the data the
parent needs to act. The parent listens with `@` in the template, exactly as it would for a native
event.

The full pattern is: props down, events up. Data flows from parent to child, intent flows from child
to parent, and the state stays in one place with one owner.

### In this project

`src/components/ProduitCarte.vue` adds `const emit = defineEmits(['ajouter'])` and
receives the button that used to live in the parent:

```html
<button type="button" class="bouton-ajouter" @click="emit('ajouter', props.produit)"
        :disabled="estIndisponible">
  Ajouter au panier
</button>
```

`src/components/PanierLigne.vue` is new. It declares two props, `ligne` (Object,
required) and `index` (Number, required), displays the name and the formatted price, and emits
`emit('retirer', props.index)` from its remove button. It sends back an index and lets the parent
decide what removing means, so it does not need to know the cart exists.

`src/App.vue` now listens rather than renders. The `.cellule` wrapper of step 10 disappears and the
`v-for` moves back onto the component:

```html
<ProduitCarte v-for="produit in produitsAffiches" :key="produit.id" :produit="produit"
              :afficher-description="preferences.afficherDescriptions" @ajouter="ajouterAuPanier" />
```

The cart rows become `<PanierLigne :ligne="ligne" :index="index" @retirer="retirerDuPanier" />`.
Neither `ajouterAuPanier` nor `retirerDuPanier` changes signature: they receive their argument from
the event payload instead of from the template.

### Common mistake

Mistyping the event name on one of the two sides. Emitting `ajouter` and listening for `@ajout`
produces no error at all, since Vue has no way to know the listener was meant to match. Declaring
the names in `defineEmits` limits the damage, because the list acts as documentation and unknown
listeners fall through to the root element as native attributes. The second mistake is emitting the
whole state instead of the minimum, for example sending the entire cart back up rather than the
index to remove.

### Exercise

Let `PanierLigne.vue` also emit a `dupliquer` event that adds the same line to the cart again.

Solution. In the child, extend the declaration and add a button:

```js
const emit = defineEmits(['retirer', 'dupliquer'])
```

```html
<button type="button" @click="emit('dupliquer', props.ligne)">Dupliquer</button>
```

In `App.vue`, listen with `@dupliquer="ajouterAuPanier"`. The existing function is reused as is,
because the payload is a product object, the same shape `ajouterAuPanier` already expects. That
reuse is a good sign: the child talks about what happened, not about how the parent should store
it.


## 12 Composition with slots

### The problem

The catalogue section and the cart section share a look: a white panel with a rounded border, a
title bar and a footer line. The rules are duplicated in the scoped style of `App.vue`, once per
section. Turning that into a component with props is possible in theory and quickly absurd in
practice, because the content is not a string: the catalogue holds a filter bar and a grid of
components, the cart holds a list or an empty message. A prop cannot carry markup.

### The idea

A slot is a hole in a child template that the parent fills with content. The default slot takes
everything the parent puts between the component tags. Named slots take specific fragments, marked
by `<template #nom>` on the parent side. Text written inside the slot tag serves as fallback when
the parent provides nothing. The special `$slots` object lists the slots actually received, which
lets a component skip a whole region rather than render it empty.

Props pass data, slots pass content. That is the distinction to keep.

### In this project

`src/components/SectionPanneau.vue` has no props and no logic at all, only a layout:

```html
<section class="panneau">
  <header><slot name="titre">Section</slot></header>
  <div class="corps"><slot></slot></div>
  <footer v-if="$slots.pied"><slot name="pied"></slot></footer>
</section>
```

The word `Section` inside the title slot is the fallback. The `v-if="$slots.pied"` test matters
visually: without it the footer would still be rendered with its border, its padding and its grey
background even when there is nothing to show. All the panel styling lives in the scoped block of
this file.

`src/App.vue` wraps two regions in it. The catalogue passes `<template #titre>Catalogue</template>`,
the filter bar, the search history and the grid of `ProduitCarte` as default content, and
`<template #pied>{{ produitsAffiches.length }} produit(s) affiche(s)</template>`. The cart passes
`Mon panier` as title, the `PanierLigne` list or the empty message as content, and the total inside
the footer slot. The now redundant section rules are deleted from `App.vue`, and no business logic
changes in this step.

### Common mistake

Expecting the slot content to be evaluated in the child scope. It is not: the expressions written
between the component tags are compiled in the parent, so they see the parent state and cannot see
the child variables. Passing data the other way requires a scoped slot, where the child exposes
values on the slot tag and the parent receives them with `#nom="{ valeur }"`. The second mistake is
forgetting the `$slots` test and shipping an empty bordered footer on every panel that has no
footer.

### Exercise

Add an optional `actions` slot to `SectionPanneau.vue`, displayed in the header on the right of the
title, and use it in the cart panel for an empty cart button.

Solution. In the child, inside the existing header:

```html
<header>
  <slot name="titre">Section</slot>
  <span v-if="$slots.actions" class="actions"><slot name="actions"></slot></span>
</header>
```

In `App.vue`, inside the cart panel:

```html
<template #actions>
  <button type="button" :disabled="panier.length === 0" @click="panier = []">Vider</button>
</template>
```

The catalogue panel provides no `actions` slot and therefore renders exactly as before, since the
`v-if` skips the span entirely. Its compact view control stays where it already is, the checkbox
bound to `preferences.vueCompacte` in the filter bar since step 07.


## 13 Component lifecycle hooks

### The problem

Step 09 saves the cart to `localStorage` on every change, and step 13 opens with that saving being
useless: nothing reads it back, so a page reload still starts with an empty cart. The reading has to
happen once, at the right moment, not on every render and not before the component exists. The same
question arises for anything with a duration, such as a rotating banner driven by `setInterval`:
where does it start, and, more importantly, who stops it?

### The idea

A component goes through phases, and Vue exposes functions to hook into them. `onMounted` runs once
after the component has been inserted into the DOM, which is where initial reads, measurements and
subscriptions belong. `onUnmounted` runs just before it is destroyed, and it exists so that
everything started in the first hook can be undone. A timer, a listener or an open connection that
survives its component keeps writing into state nobody displays any more.

### In this project

`src/App.vue` imports `onMounted` and `onUnmounted`. The mount hook does three things.
It sets `document.title = nomBoutique`. It reads the saved cart back, guarded because stored JSON
can be corrupted by hand or left over from an older version:

```js
const sauvegarde = localStorage.getItem('panier')
if (sauvegarde) {
  try {
    const donnees = JSON.parse(sauvegarde)
    if (Array.isArray(donnees)) panier.value = donnees
  } catch (erreur) {
    console.warn('Panier sauvegarde illisible, on repart avec un panier vide.')
  }
}
```

The `Array.isArray` check is as important as the `try`, since valid JSON is not necessarily the
shape the application expects. Third, it starts the promotional rotation over the three entries of
the `messages` array, advancing `messageIndex` every four seconds with the modulo operator.

The interval identifier is declared with `let intervalId = null` at setup level, not inside the
hook, so that `onUnmounted(() => clearInterval(intervalId))` can reach it. The current message is
displayed by a banner at the top of the template, `{{ messages[messageIndex] }}`. No file is
created in this step, and the components of steps 10 to 12 are untouched. The cart now survives a
reload, which closes the loop opened in step 09.

### Common mistake

Starting an effect without cleaning it up. In an application with a single root component the leak
is invisible, since the component lives as long as the page. As soon as routing arrives in step 14
and views are mounted and unmounted, a forgotten interval keeps running behind every navigation and
they accumulate. The other mistake is expecting `onMounted` to be the place for asynchronous data
the first render depends on: the render already happened, so the template must handle the state
where the data is not there yet.

### Exercise

Pause the rotation while the browser tab is hidden, and restore it when it becomes visible again.

Solution. Register a listener in the same hook and remove it in the other one:

```js
function surVisibilite() {
  if (document.hidden) {
    clearInterval(intervalId)
    intervalId = null
  } else if (intervalId === null) {
    intervalId = setInterval(() => {
      messageIndex.value = (messageIndex.value + 1) % messages.length
    }, 4000)
  }
}

onMounted(() => document.addEventListener('visibilitychange', surVisibilite))
onUnmounted(() => {
  document.removeEventListener('visibilitychange', surVisibilite)
  clearInterval(intervalId)
})
```

The `intervalId === null` test avoids starting a second timer if the event fires twice, which would
make the banner advance at double speed.


## 14 Navigation with Vue Router

### The problem

Everything is on one screen: the filter bar, the catalogue, the cart, and soon a product detail
view. Toggling regions with `v-if` would work for two of them and fail on the things users expect
from a web application. A cart cannot be bookmarked, a product cannot be shared as a link, and the
back button leaves the site instead of going back one screen. What is missing is an address for
each state of the interface.

### The idea

Vue Router maps URLs to components. Routes are declared once, with a path, a name and a component.
`RouterLink` renders a real anchor but intercepts the click, so navigation happens without a full
page reload. `RouterView` marks the place where the matched component is rendered. A path segment
prefixed with a colon is a parameter, readable inside the view through `useRoute()`.

Naming routes is what keeps URLs out of templates: links refer to a name and a parameter object, so
changing a path later touches only the router file.

### In this project

`src/router/index.js` declares five routes: `/` for `AccueilVue.vue`, `/catalogue`,
`/produit/:id`, `/panier`, and the catch all `'/:chemin(.*)'` for `NonTrouveVue.vue`, which must
stay last since order decides on ties. The router is built with `createWebHistory()`, which produces
clean URLs and requires the production server to return `index.html` for every path, otherwise a
direct reload gives a 404. `src/main.js` becomes `createApp(App).use(router).mount('#app')`.

The five views live in `src/views/`. `CatalogueVue.vue` receives the filter bar, the computed list
and the grid moved out of `App.vue`. `ProduitDetailVue.vue` reads the parameter and finds the
product:

```js
const produit = computed(() => {
  const identifiant = Number(route.params.id)
  return produits.find((element) => element.id === identifiant)
})
```

`App.vue` shrinks to the promotional banner and lifecycle hooks of step 13, a navigation bar of
`RouterLink` elements styled through the automatic `router-link-active` class, and `<RouterView />`.

The cart state stays in `App.vue` at this step and is handed to the views through attributes placed
on the router outlet:

```html
<RouterView :panier="panier" @ajouter="ajouterAuPanier" @retirer="retirerDuPanier" />
```

Every view then has to declare a `panier` prop, including `AccueilVue.vue` and `NonTrouveVue.vue`
which barely use it, otherwise the attribute lands on their root element as raw HTML. That
repetition is deliberate and is the problem step 15 removes.

### Common mistake

Comparing `route.params.id` with a number. A URL parameter is always a string, so `'3' === 3` is
false and `find` returns `undefined` for every product. The fix is the explicit `Number()`
conversion shown above. The other frequent mistake is declaring the catch all route before the
specific ones, which makes it swallow every path.

### Exercise

Add a `/categorie/:nom` route showing only the products of one category, and link to it from the
navigation bar for `audio`.

Solution. In the router, before the catch all:

```js
{ path: '/categorie/:nom', name: 'categorie', component: CategorieVue }
```

In `src/views/CategorieVue.vue`, filter on the parameter, which needs no conversion since it is
already a string:

```js
const route = useRoute()
const liste = computed(() => produits.filter((p) => p.categorie === route.params.nom))
```

In the navigation bar, `<RouterLink :to="{ name: 'categorie', params: { nom: 'audio' } }">Audio
</RouterLink>`. Since the component stays the same when moving from one category to another, the
`computed` is what keeps the display correct: it depends on `route.params`, so it recomputes even
though the view is not remounted.


## 15 Global state with Pinia

### The problem

Step 14 ended with the cart owned by `App.vue` and pushed down to every view through attributes on
`RouterView`. Two views actually use it, three declare it because otherwise the attribute would leak
onto their root element. Adding one field to that shared state means editing the outlet, the props
of five views, and the handlers in between. This is prop drilling, and it gets worse with every new
screen.

### The idea

Pinia stores state outside the component tree. A store is declared once with `defineStore`, given a
unique identifier, and retrieved from any component by calling its `use` function. Every call
returns the same instance, so two views read exactly the same data with no wiring between them.

A store has three parts. `state` is a function returning the data, so each application gets its own
copy. `getters` are derived values, the equivalent of `computed`. `actions` are the only functions
allowed to modify the state, which concentrates the write paths in one file.

### In this project

`src/stores/panier.js` defines the store. State holds `lignes: []`. Getters expose
`nombreArticles`, `total` computed with `reduce`, and `contient`, which returns a function so it can
take an argument:

```js
contient: (state) => (id) => state.lignes.some((ligne) => ligne.id === id)
```

That form is useful and comes with a caveat noted in the code: a getter returning a function is no
longer cached. Actions are `ajouter`, `retirer`, `vider`, plus `sauvegarder` and `charger`. Every
mutating action calls `sauvegarder` itself, so persistence follows the writes instead of being
watched from outside, and the `deep` watcher of step 09 is deleted.

`src/main.js` becomes `createApp(App).use(createPinia()).use(router).mount('#app')`. `App.vue` loses
the `panier` ref, both handler functions, the persistence watcher and all attributes on the outlet,
which is plain `<RouterView />` again. It keeps `usePanierStore()` for two things: calling
`storePanier.charger()` in `onMounted` and showing `storePanier.nombreArticles` in the navigation
badge.

`CatalogueVue.vue` binds the action straight to the event, `@ajouter="storePanier.ajouter"`, and
passes `:deja-au-panier="storePanier.contient(produit.id)"` so `ProduitCarte.vue` can disable its
button and show `Deja au panier`. The card still receives everything through props and never touches
the store, which keeps it reusable. `PanierVue.vue` reads `storePanier.lignes` and
`storePanier.total` and adds a `Vider le panier` button.

### Common mistake

Destructuring the store, as in `const { lignes, total } = usePanierStore()`. The extracted values
are plain copies and stop updating, exactly like destructuring a `reactive` object in step 05. Keep
the store object and access it through it, or use `storeToRefs` when separate refs are really
wanted. Actions are safe to destructure, since they are bound functions.

### Exercise

Add a quantity to each cart line instead of pushing the same product twice, without changing any
component.

Solution. Change the `ajouter` action and the `total` getter, and nothing else:

```js
total: (state) => state.lignes.reduce((somme, ligne) => somme + ligne.prix * ligne.quantite, 0)
```

```js
ajouter(produit) {
  const existante = this.lignes.find((ligne) => ligne.id === produit.id)
  if (existante) existante.quantite += 1
  else this.lignes.push({ ...produit, quantite: 1 })
  this.sauvegarder()
}
```

The views keep calling `storePanier.ajouter` with the same argument and reading `storePanier.total`
the same way. Having a single write path is what makes a change of this kind local.


## 16 Loading products from an API

### The problem

The six products come from a file bundled with the application, so they are available instantly and
never fail. Real data arrives over the network: it takes time, it can fail, and it comes in whatever
shape the server chose. Rendering it means handling three situations rather than one, and none of
them can be ignored. A grid that stays empty for a second while a request is in flight reads as an
empty catalogue.

### The idea

Any remote read needs three pieces of state next to each other: the data, a flag saying the request
is still running, and the error if it failed. `fetch` returns a promise, so the call goes in an
`async` function wrapped in `try`, `catch` and `finally`. The `finally` block is where the loading
flag is cleared, because it runs on both paths.

Converting the payload into the shape the components already use, right at the boundary, is what
keeps a change of provider from spreading through every template.

### In this project

`src/views/CatalogueVue.vue` replaces the static import with a remote load. The local
array is still imported, renamed `produitsLocaux`, because it becomes the fallback:

```js
const produits = ref([])
const chargement = ref(true)
const erreur = ref(null)
```

`versProduitInterne(item)` maps the API fields onto the internal ones, `item.title` to `nom`,
`item.price` to `prix`, `item.category` to `categorie`, and derives a plausible `stock` from
`item.rating.count % 9`, guarded because the field may be missing. `chargerProduits` calls
`fetch('https://fakestoreapi.com/products?limit=6')` and checks the response before parsing:

```js
if (!reponse.ok) throw new Error('Reponse du serveur : ' + reponse.status)
const donnees = await reponse.json()
produits.value = donnees.map(versProduitInterne)
```

The `catch` block fills `erreur` with a readable message and falls back to `produitsLocaux`, so the
application stays usable offline. The `finally` block sets `chargement.value = false`.
`onMounted(chargerProduits)` triggers the load.

The template gains `<p v-if="chargement">Chargement des produits...</p>`, an error line under
`v-else-if`, and wraps the grid in `<template v-if="!chargement">`. The `produitsAffiches` computed
now reads `produits.value` instead of the imported array, the filters and the Pinia store are
untouched, and `src/data/produits.js` stays in the project as the fallback source.
`ProduitDetailVue.vue` still reads the local array at this step.

### Common mistake

Assuming `fetch` rejects on an HTTP error. It does not: a 404 or a 500 resolves normally, and only a
network failure rejects. Without the `reponse.ok` check the code parses an error page as JSON and
fails somewhere far from the cause. The second mistake is clearing the loading flag inside `try`
only, which leaves the spinner forever when the request throws.

### Exercise

Prevent a slow request from hanging the interface indefinitely by aborting it after five seconds.

Solution. Use `AbortController`, which `fetch` accepts through its `signal` option:

```js
const controleur = new AbortController()
const minuteur = setTimeout(() => controleur.abort(), 5000)

try {
  const reponse = await fetch('https://fakestoreapi.com/products?limit=6', {
    signal: controleur.signal
  })
  ...
} catch (probleme) {
  erreur.value = 'Chargement distant impossible (' + probleme.message + ').'
  produits.value = produitsLocaux
} finally {
  clearTimeout(minuteur)
  chargement.value = false
}
```

An abort raises an error, so it lands in the existing `catch` and the local fallback applies without
any further change. Clearing the timer in `finally` matters as much as clearing the loading flag.


## 17 Extracting logic into a composable

### The problem

The detail view needs the products too, and after step 16 the products come from an API. Copying the
three refs, the conversion function and the whole `chargerProduits` body from `CatalogueVue.vue`
into `ProduitDetailVue.vue` would duplicate around forty lines, including the error handling and the
fallback. Two copies drift: a fix to one of them is a bug that survives in the other.

Moving the loading into the Pinia store is one option, but a store is for state shared across the
application, whereas each view wants its own copy of a list it shares with nobody.

### The idea

A composable is a plain function whose name starts with `use`, which calls Composition API functions
and returns reactive state. There is no special syntax and no registration: it works because `ref`,
`computed` and lifecycle hooks can be called from any function that runs during a component setup.
Each call creates its own refs, so two components using the same composable have separate state.

### In this project

`src/composables/useProduits.js` holds the loading logic from step 16. The mapping
helper `versProduitInterne` stays module private, since it only makes sense for this API payload.
The exported function creates the three refs, defines `chargerProduits` with the same
`try`/`catch`/`finally` structure and the same local fallback, registers the hook itself and returns
the state:

```js
onMounted(chargerProduits)
return { produits, chargement, erreur, chargerProduits }
```

Registering `onMounted` inside the composable means the caller has nothing to trigger. It also
imposes a rule: the composable has to be called at the top level of `<script setup>`, never inside a
click handler, since a lifecycle hook can only attach to the component currently being set up.

`src/views/CatalogueVue.vue` drops all of its loading code and keeps one line,
`const { produits, chargement, erreur, chargerProduits } = useProduits()`. Its template is unchanged
apart from a `Recharger les produits` button wired to `chargerProduits` and disabled while
`chargement` is true. `src/views/ProduitDetailVue.vue` calls the same composable, finds its product
in a computed over `produits.value` and `route.params.id`, shows a loading line first, then either
the full card or the not found message. Everything built in the earlier steps is unchanged and
`npm run build` still passes.

### Common mistake

Expecting a composable to share state between components. It does not: each call builds new refs,
which is why both views fire their own request. When the state genuinely has to be shared, declare
the refs at module level, outside the function, or use a store. The other mistake is calling the
composable conditionally or inside an event handler, which leaves `onMounted` with no component to
attach to and prints a warning.

### Exercise

Add a `rafraichirSi(secondes)` function to the composable that reloads only when the last successful
load is older than the given delay.

Solution. Keep a timestamp in the closure, set it on each success, and test it before reloading:

```js
export function useProduits() {
  const produits = ref([])
  const chargement = ref(true)
  const erreur = ref(null)
  let dernierChargement = 0

  async function chargerProduits() {
    ...
    produits.value = donnees.map(versProduitInterne)
    dernierChargement = Date.now()
    ...
  }

  function rafraichirSi(secondes) {
    if (Date.now() - dernierChargement > secondes * 1000) chargerProduits()
  }

  onMounted(chargerProduits)
  return { produits, chargement, erreur, chargerProduits, rafraichirSi }
}
```

`dernierChargement` is a plain variable, not a ref, because nothing displays it. Making everything
reactive by reflex costs tracking for no benefit; a value only needs to be reactive when the
interface depends on it.
