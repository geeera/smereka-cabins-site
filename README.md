# Smereka cabins

A website for three fictional cabins in the Carpathians, in English and Ukrainian. A cabin assembles from its beams while you scroll.

Pet project. The place does not exist and the booking form sends nothing.

## What is inside

- **Prerendered.** Both language versions are complete HTML at build time. Without JavaScript the page reads well and the cabin stands finished.
- **Illustrations from code.** The forest, the ridges and the cabins are generated as SVG during the build. There are no image files.
- **Cheap scroll animation.** JavaScript sets one CSS variable, and the stylesheet moves every beam and board.
- **Booking price.** Weekend nights, limits and Ukrainian plurals are covered by tests.
- Respects reduced motion.

```sh
npm install
npm run dev     # the Ukrainian version is at /uk/index.html
npm test
```

Pages are marked `noindex`, because the business is fictional.

## Stack

TypeScript, Vite, SVG, CSS, Vitest
