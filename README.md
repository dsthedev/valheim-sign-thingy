# Valheim Sign Builder

A React, TypeScript, Vite, and shadcn/ui app for composing and copying text, symbols, and emoji for Valheim signs.

[Open Valheim Sign Thingy](https://dsthedev.github.io/valheim-sign-thingy/)

## Features

- Search 1,922 emoji catalog entries by name, emoji character, keywords, or aliases. Search ignores case and diacritics.
- Favorite emojis, persist favorites in local storage, filter to favorites, and show favorites first.
- Choose from ten colors when copying an individual emoji. The copied value uses Valheim's `<color=#hex>emoji` tag format.
- Compose editable multiline text, insert catalog emojis at the cursor or over a selection, and copy the full composition.
- Fall back to a temporary textarea when the Clipboard API is unavailable, with success or failure feedback.
- View large emoji glyphs in the catalog and composer; catalog cards have a subtle hover scale.

The selected color applies to individual emoji copies. Composition is copied as entered, including line breaks. Verify multiline and color-tag rendering in Valheim before relying on how signs display them.

## Getting started

Requires Node.js and pnpm.

```bash
pnpm install
pnpm dev
```

## Checks

```bash
pnpm lint
pnpm build
```

The build script includes TypeScript project compilation. No test script is currently configured.

## Project structure

- `src/features/sign-builder/data.ts` contains the typed color and emoji catalog.
- `src/features/sign-builder/search.ts`, `use-favorites.ts`, and `clipboard.ts` contain search, favorites persistence, and clipboard behavior.
- `src/features/sign-builder/components/` contains the composer, picker, and reusable emoji card.
- `src/components/ui/` contains shadcn-style UI primitives.
- `old-index.html` is the legacy single-file implementation; the running app starts at `src/main.tsx`.
