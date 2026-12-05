# Valheim Sign Builder

A React, TypeScript, Vite, and shadcn/ui app for composing and copying text, symbols, and emoji for Valheim signs.

The portal tag editor requires a sign text expanding mod such as [ComfySigns](https://thunderstore.io/c/valheim/p/ComfyMods/ComfySigns/).

[Open Valheim Sign Thingy](https://dsthedev.github.io/valheim-sign-thingy/)

## Features

- Search 1,922 emoji catalog entries by name, emoji character, keywords, or aliases. Search ignores case and diacritics.
- Favorite emojis, persist favorites in local storage, filter to favorites, and show favorites first.
- Choose from ten colors and a text size from Default or 1 to 48 when copying an individual emoji or composition. Default is selected on load and omits the size tag; a numeric size adds `<size=n>` after the color tag.
- Compose editable multiline text, insert catalog emojis at the cursor or over a selection, and copy the full composition with the selected color and size tags.
- Fall back to a temporary textarea when the Clipboard API is unavailable, with success or failure feedback.
- View large emoji glyphs in the catalog and composer; catalog cards have a subtle hover scale.
- Open Portal Tags from the header or footer to manage one to four named lists of labels and portal tags for ComfySigns signs. Each list's name, entries, sign and label colors, size, alignment, and spacing are saved in local storage; the previous single list becomes list 1. Adding, importing sign text, previewing, copying, and common-entry actions apply to the active list. The JSON export combines all lists' entries in order without deduplicating, but does not include list names or settings. Importing that JSON replaces all lists with one merged list after confirmation. Common entries can be merged into the active list (updating matching labels) or replace it entirely. The sign preview is an approximation, not a guarantee of in-game appearance. New lists default to white tags, gray (`#888`) labels, size 2, and centered alignment. Portal size offers Default (no size tag) or 1–4; previously saved larger sizes are retained until changed. Each copied entry has the label and colon followed by the portal tag on the next line, using literal `\n` separators. Left and right alignment add `<align=left>` or `<align=right>`; centered alignment omits the tag. Extra spacing, off by default, adds a blank line between entries. Paste the result into the in-game sign input; paste label-first sign text into the dialog to replace the active list's rows. Reorder older tag-first sign text before importing. Imports accept optional leading hex color, size, and alignment tags and uniformly colored label tags; unsupported or conflicting formatting is rejected without changing the current rows. Automatic override can be enabled after confirmation to replace the active list whenever valid import text changes; it resets on reload.

The selected color and size apply to copied emoji and composition text. Composition line breaks are preserved. Verify multiline and color/size-tag rendering in Valheim before relying on how signs display them.

## Getting started

Requires Node.js and pnpm.

```bash
pnpm install
pnpm dev
```

## Checks

```bash
pnpm lint
pnpm test
pnpm build
```

The build script includes TypeScript project compilation.

## Project structure

- `src/features/sign-builder/data.ts` contains the typed colors, size bounds/default, and emoji catalog.
- `src/features/sign-builder/search.ts`, `use-favorites.ts`, and `clipboard.ts` contain search, favorites persistence, and clipboard behavior.
- `src/features/sign-builder/components/` contains the composer, picker, and reusable emoji card.
- `src/components/ui/` contains shadcn-style UI primitives.
- `old-index.html` is the legacy single-file implementation; the running app starts at `src/main.tsx`.
