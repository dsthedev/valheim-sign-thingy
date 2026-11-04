import { useEffect, useState } from "react"

const STORAGE_KEY = "valheim-sign-picker-favorites"

function readFavorites(): Set<string> {
  try {
    const storedValue: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]",
    )

    if (!Array.isArray(storedValue)) {
      return new Set()
    }

    return new Set(
      storedValue.filter((value): value is string => typeof value === "string"),
    )
  } catch {
    return new Set()
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(readFavorites)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]))
  }, [favorites])

  function toggleFavorite(emoji: string) {
    setFavorites((currentFavorites) => {
      const nextFavorites = new Set(currentFavorites)

      if (nextFavorites.has(emoji)) {
        nextFavorites.delete(emoji)
      } else {
        nextFavorites.add(emoji)
      }

      return nextFavorites
    })
  }

  function clearFavorites() {
    setFavorites(new Set())
  }

  return { favorites, toggleFavorite, clearFavorites }
}