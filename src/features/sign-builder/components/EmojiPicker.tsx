import { useId, useState } from "react"
import { Search, Star } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { COLORS, EMOJIS } from "@/features/sign-builder/data"
import { filterEmojis } from "@/features/sign-builder/search"
import { useFavorites } from "@/features/sign-builder/use-favorites"
import { copyText } from "@/features/sign-builder/clipboard"
import { EmojiCard } from "@/features/sign-builder/components/EmojiCard"

type EmojiPickerProps = {
  onInsertEmoji: (emoji: string) => void
  selectedColor: string
  onSelectedColorChange: (color: string) => void
}

export function EmojiPicker({
  onInsertEmoji,
  selectedColor,
  onSelectedColorChange,
}: EmojiPickerProps) {
  const searchId = useId()
  const { favorites, toggleFavorite } = useFavorites()
  const [query, setQuery] = useState("")
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [copyStatus, setCopyStatus] = useState("")
  const activeColor =
    COLORS.find((color) => color.hex === selectedColor)?.hex ?? COLORS[0].hex
  const emojis = filterEmojis(EMOJIS, query, favorites, favoritesOnly)

  async function handleCopyEmoji(emoji: string) {
    const text = `<color=#${activeColor}>${emoji}`
    const copied = await copyText(text)

    setCopyStatus(copied ? `Copied ${text}` : "Copy failed.")
    window.setTimeout(() => setCopyStatus(""), 1800)
  }

  return (
    <section className="space-y-4" aria-label="Emoji catalog">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={searchId} className="sr-only">
          Search emojis
        </label>
        <div className="relative min-w-48 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search emojis..."
            className="pl-9"
          />
        </div>
        <Button
          type="button"
          variant={favoritesOnly ? "secondary" : "outline"}
          aria-pressed={favoritesOnly}
          onClick={() => setFavoritesOnly((current) => !current)}
        >
          <Star aria-hidden="true" />
          Favorites
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Emoji copy color">
        {COLORS.map((color) => {
          const selected = color.hex === activeColor

          return (
            <button
              key={color.hex}
              type="button"
              title={`${color.name} (#${color.hex})`}
              aria-label={`${color.name} color`}
              aria-pressed={selected}
              onClick={() => onSelectedColorChange(color.hex)}
              className={`size-8 rounded-full border border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${selected ? "ring-2 ring-ring ring-offset-2" : ""}`}
              style={{ backgroundColor: `#${color.hex}` }}
            />
          )
        })}
      </div>

      <div className="flex min-h-5 items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {emojis.length} {emojis.length === 1 ? "emoji" : "emojis"}
        </span>
        <span className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {copyStatus}
        </span>
      </div>

      {emojis.length > 0 ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {emojis.map((emoji) => (
            <EmojiCard
              key={`${emoji.emoji}-${emoji.name}`}
              emoji={emoji}
              isFavorite={favorites.has(emoji.emoji)}
              onToggleFavorite={toggleFavorite}
              onCopyEmoji={handleCopyEmoji}
              onInsertEmoji={onInsertEmoji}
            />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No matching emojis.
        </p>
      )}
    </section>
  )
}