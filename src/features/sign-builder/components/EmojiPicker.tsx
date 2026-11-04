import { useEffect, useId, useRef, useState } from "react"
import { Search, Star } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { COLORS, EMOJIS } from "@/features/sign-builder/data"
import { filterEmojis } from "@/features/sign-builder/search"
import { useFavorites } from "@/features/sign-builder/use-favorites"
import { copyText } from "@/features/sign-builder/clipboard"
import { EmojiCard } from "@/features/sign-builder/components/EmojiCard"
import { ColorPicker } from "@/features/sign-builder/components/ColorPicker"

type EmojiPickerProps = {
  onInsertEmoji: (emoji: string) => void
  composition: string
  selectedColor: string
  onSelectedColorChange: (color: string) => void
}

export function EmojiPicker({
  onInsertEmoji,
  composition,
  selectedColor,
  onSelectedColorChange,
}: EmojiPickerProps) {
  const searchId = useId()
  const stickySearchId = useId()
  const gridTopRef = useRef<HTMLDivElement>(null)
  const { favorites, toggleFavorite } = useFavorites()
  const [query, setQuery] = useState("")
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [stickyVisible, setStickyVisible] = useState(false)
  const [copyStatus, setCopyStatus] = useState("")
  const emojis = filterEmojis(EMOJIS, query, favorites, favoritesOnly)
  const activeColor =
    COLORS.find((color) => color.hex === selectedColor)?.hex ?? COLORS[0].hex

  useEffect(() => {
    const gridTop = gridTopRef.current

    if (!gridTop || typeof IntersectionObserver === "undefined") {
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      setStickyVisible(
        !entry.isIntersecting && entry.boundingClientRect.top < 0,
      )
    })

    observer.observe(gridTop)
    return () => observer.disconnect()
  }, [])

  async function handleCopyEmoji(emoji: string) {
    const text = `<color=#${activeColor}>${emoji}`
    const copied = await copyText(text)

    setCopyStatus(copied ? `Copied ${text}` : "Copy failed.")
    window.setTimeout(() => setCopyStatus(""), 1800)
  }

  return (
    <section className="space-y-4" aria-label="Emoji catalog">
      <ColorPicker
        selectedColor={selectedColor}
        onSelectedColorChange={onSelectedColorChange}
      />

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

      <div className="flex min-h-5 items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {emojis.length} {emojis.length === 1 ? "emoji" : "emojis"}
        </span>
        <span className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {copyStatus}
        </span>
      </div>

      <div ref={gridTopRef} aria-hidden="true" className="h-px" />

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

      {stickyVisible && (
        <div className="fixed inset-x-2 bottom-2 z-50 mx-auto grid max-w-5xl grid-cols-[6rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 border border-border bg-background/95 p-2 shadow-lg backdrop-blur sm:flex sm:gap-3">
          <div
            className="relative isolate flex aspect-[2/1] w-24 shrink-0 items-center justify-center overflow-hidden bg-sky-400"
            role="img"
            aria-label={`Sign preview: ${composition || "empty"}`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[40%] bottom-[-0.25rem] left-1/2 z-20 w-2 -translate-x-1/2 border-x border-[#4b2d1b] bg-[#80502f]"
            />
            <div className="sign-preview-container relative z-30 flex aspect-[2/1] w-16 items-center justify-center overflow-hidden border-2 border-[#4b2d1b] bg-[#99633b] p-1 text-center">
              <span
                className="openmoji-preview sign-preview-text line-clamp-2 whitespace-pre-wrap break-words"
                style={{ color: `#${activeColor}` }}
              >
                {composition}
              </span>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-4 border-t border-emerald-950 bg-emerald-800"
            />
          </div>

          <div className="col-span-2 min-w-0 sm:col-span-1">
            <ColorPicker
              compact
              selectedColor={selectedColor}
              onSelectedColorChange={onSelectedColorChange}
            />
          </div>

          <div className="relative col-span-2 min-w-0 sm:col-span-1 sm:flex-1">
            <label htmlFor={stickySearchId} className="sr-only">
              Search emojis
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={stickySearchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Search emojis..."
              className="h-8 pl-8"
            />
          </div>

          <Button
            type="button"
            variant={favoritesOnly ? "secondary" : "ghost"}
            size="icon"
            title={favoritesOnly ? "Show all emojis" : "Show favorites only"}
            aria-label={favoritesOnly ? "Show all emojis" : "Show favorites only"}
            aria-pressed={favoritesOnly}
            onClick={() => setFavoritesOnly((current) => !current)}
          >
            <Star aria-hidden="true" fill={favoritesOnly ? "currentColor" : "none"} />
          </Button>
        </div>
      )}
    </section>
  )
}