# Copilot instructions

## Project goal
Help Valheim players create strings made from text, symbols, and emoji, including multiline strings, and copy the result easily.

## Core features
- Search 1,922 emoji catalog entries by name or emoji character; matching is case- and diacritic-insensitive.
- Filter to favorited emojis. Favorites are saved in local storage and sorted first in the catalog.
- Choose from ten colors and copy an individual emoji with its Valheim color tag.
- Edit multiline sign text, insert emojis at the cursor or over a selection, and copy the full composition.
- Show copy feedback and provide a fallback clipboard path.
- Catalog emoji glyphs are rendered at 36px, composer text at 24px, and emoji cards scale up slightly on hover.

## Project guidance
- The running app is a React, TypeScript, Vite, Tailwind v4, and shadcn/ui project. The entry point is `src/main.tsx`; the main page is `src/App.tsx`.
- Keep catalog data, search, favorites persistence, clipboard handling, and UI components in their existing feature boundaries under `src/features/sign-builder/`.
- Reuse existing shadcn-style primitives from `src/components/ui/` and the configured Tailwind theme. Do not add a Tailwind browser CDN.
- Preserve per-emoji color copy, search, favorites, composer text, multiline line breaks, and cursor-aware emoji insertion when changing the UI.
- `old-index.html` is a legacy reference, not the running app. Verify behavior in the React implementation before documenting it as implemented.
- Do not claim how Valheim renders multiline text or color tags without verifying it in-game.

## Recommended / planned features
- Consider saved compositions only after the compose-and-copy workflow is solid.
- Avoid adding dependencies for small features unless they provide clear value.