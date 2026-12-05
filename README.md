# Valheim Sign Builder

A React, TypeScript, Vite, and shadcn/ui app for composing and copying text, symbols, and emoji for Valheim signs.

[Open Valheim Sign Thingy](https://dsthedev.github.io/valheim-sign-thingy/)

## Features

- Search 1,922 emoji catalog entries by name, emoji character, keywords, or aliases. Search ignores case and diacritics.
- Favorite emojis, persist favorites in local storage, filter to favorites, and show favorites first.
- Choose from ten colors and a text size from Default or 2 to 64 when copying an individual emoji or composition. Default is selected on load and omits the size tag; a numeric size adds `<size=n>` after the color tag.
- Compose editable multiline text, insert catalog emojis at the cursor or over a selection, and copy the full composition with the selected color and size tags.
- Fall back to a temporary textarea when the Clipboard API is unavailable, with success or failure feedback.
- View large emoji glyphs in the catalog and composer; catalog cards have a subtle hover scale.
- Open Portal Tags from the header or footer to edit, reorder, import, preview, and copy `portal tag: label` rows for a ComfySigns sign. Common entries can be merged into the list (updating matching labels) or replace it entirely. The sign preview is an approximation, not a guarantee of in-game appearance. The dialog has independent color and size settings, defaults to white and size 2, and copies literal `\n` separators. Extra spacing, off by default, puts each label on the line after its tag and a blank line between entries. Set the spacing toggle to match the format when importing. Paste the result into the in-game sign input; paste existing sign text into the dialog to replace the rows. Imports accept optional leading hex color and size tags and reject unsupported formatting without changing the current rows. Automatic override can be enabled after confirmation to replace the list whenever valid import text changes. Portal entries are saved in local storage, while color, size, spacing, and automatic override reset on reload.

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
