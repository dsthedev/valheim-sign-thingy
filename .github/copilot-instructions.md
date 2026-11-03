# Copilot instructions

## Project goal
Help Valheim players create strings made from text, symbols, and emoji, including multiline strings, and copy the result easily. This is the intended direction, not a claim that every part is implemented.

## Core features
- Search a large emoji catalog by name or emoji character; matching is case- and diacritic-insensitive.
- Filter to favorited emojis. Favorites are saved in local storage and sorted first in the catalog.
- Choose from ten colors and copy an individual emoji with its Valheim color tag.
- Show copy feedback and provide a fallback clipboard path.
- Keep the interface focused on finding and copying emojis.
- Do not describe planned behavior as implemented; verify feature claims in the code.

## Recommended / planned features
- Next: add an editable multiline composition area that accepts ordinary text and preserves line breaks.
- Let players insert emojis from the catalog into the composition, then copy the entire composition with brief success or failure feedback.
- Preserve the existing per-emoji copy, search, color, and favorites behavior when adding composition.
- Keep composition state, insertion, and clipboard handling separate from the emoji dataset and catalog rendering.
- Consider saved compositions only after the compose-and-copy workflow is solid.
- Avoid adding dependencies for small features unless they provide clear value.