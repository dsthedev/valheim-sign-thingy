import type { EmojiEntry } from "./data"

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
}

export function filterEmojis(
  emojis: readonly EmojiEntry[],
  query: string,
  favorites: ReadonlySet<string>,
  favoritesOnly: boolean,
): EmojiEntry[] {
  const normalizedQuery = normalize(query)

  return emojis
    .filter((item) => {
      const searchable = normalize(
        [
          item.name,
          item.emoji,
          ...(item.meta.keywords || []),
          ...(item.meta.aliases || []),
        ].join(" "),
      )

      const matchesSearch = searchable.includes(normalizedQuery)
      const matchesFavorites = !favoritesOnly || favorites.has(item.emoji)

      return matchesSearch && matchesFavorites
    })
    .sort((a, b) => {
      const favoriteOrder =
        Number(favorites.has(b.emoji)) - Number(favorites.has(a.emoji))

      return favoriteOrder || a.name.localeCompare(b.name)
    })
}