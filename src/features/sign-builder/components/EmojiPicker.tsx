import { useEffect, useId, useRef, useState } from "react"
import { ArrowUp, Copy, Search, Star, Trash2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { COLORS, EMOJIS } from "@/features/sign-builder/data"
import { filterEmojis } from "@/features/sign-builder/search"
import { useFavorites } from "@/features/sign-builder/use-favorites"
import {
  copyText,
  withValheimTextTags,
} from "@/features/sign-builder/clipboard"
import { EmojiCard } from "@/features/sign-builder/components/EmojiCard"
import { ColorPicker } from "@/features/sign-builder/components/ColorPicker"
import { SizePicker } from "@/features/sign-builder/components/SizePicker"

type EmojiPickerProps = {
  onInsertEmoji: (emoji: string) => void
  onClearComposition: () => void
  composition: string
  selectedColor: string
  onSelectedColorChange: (color: string) => void
  selectedSize: number | null
  onSelectedSizeChange: (size: number | null) => void
}

export function EmojiPicker({
  onInsertEmoji,
  onClearComposition,
  composition,
  selectedColor,
  onSelectedColorChange,
  selectedSize,
  onSelectedSizeChange,
}: EmojiPickerProps) {
  const searchId = useId()
  const stickySearchId = useId()
  const gridTopRef = useRef<HTMLDivElement>(null)
  const clearFavoritesRef = useRef<HTMLDivElement>(null)
  const { favorites, toggleFavorite, clearFavorites } = useFavorites()
  const [query, setQuery] = useState("")
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [stickyVisible, setStickyVisible] = useState(false)
  const [clearConfirmationOpen, setClearConfirmationOpen] = useState(false)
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

  useEffect(() => {
    if (!clearConfirmationOpen) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (!clearFavoritesRef.current?.contains(event.target as Node)) {
        setClearConfirmationOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setClearConfirmationOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [clearConfirmationOpen])

  async function handleCopyEmoji(emoji: string) {
    const text = withValheimTextTags(emoji, activeColor, selectedSize)
    const copied = await copyText(text)

    if (copied) {
      toast.success("EMOJI COPIED")
    } else {
      toast.error("COPY FAILED")
    }
  }

  function handleInsertEmoji(emoji: string) {
    onInsertEmoji(emoji)
    toast.success("EMOJI ADDED TO SIGN")
  }

  async function handleCopyComposition() {
    if (!composition) {
      toast.error("ENTER SIGN TEXT TO COPY")
      return
    }

    const copied = await copyText(
      withValheimTextTags(composition, activeColor, selectedSize),
    )
    if (copied) {
      toast.success("SIGN TEXT COPIED")
    } else {
      toast.error("COPY FAILED")
    }
  }

  function handleClearComposition() {
    if (!composition) {
      return
    }

    onClearComposition()
    toast.info("SIGN CLEARED")
  }

  return (
    <section className="space-y-4" aria-label="Emoji catalog">
      <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-2 lg:grid-cols-4">
        <SizePicker
          selectedSize={selectedSize}
          onSelectedSizeChange={onSelectedSizeChange}
        />
        <ColorPicker
          selectedColor={selectedColor}
          onSelectedColorChange={onSelectedColorChange}
        />
        <div className="relative min-w-0">
          <label htmlFor={searchId} className="sr-only">
            Search emojis
          </label>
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
            className="h-8 pl-9 pr-9"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              title="Clear search"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-1.5 -translate-y-1/2"
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
        <Button
          type="button"
          variant={favoritesOnly ? "secondary" : "outline"}
          className="w-full justify-start"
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
      </div>

      <div ref={gridTopRef} aria-hidden="true" className="h-px" />

      {emojis.length > 0 ? (
        <div
          className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
          style={{ overflowAnchor: "none" }}
        >
          {emojis.map((emoji) => (
            <EmojiCard
              key={`${emoji.emoji}-${emoji.name}`}
              emoji={emoji}
              isFavorite={favorites.has(emoji.emoji)}
              onToggleFavorite={toggleFavorite}
              onCopyEmoji={handleCopyEmoji}
              onInsertEmoji={handleInsertEmoji}
            />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No matching emojis.
        </p>
      )}

      <div className="flex items-center justify-between pt-2">
        <div ref={clearFavoritesRef} className="relative">
          {clearConfirmationOpen && (
            <div
              role="dialog"
              aria-label="Confirm clearing favorites"
              className="absolute right-0 bottom-full z-30 mb-2 w-56 border border-border bg-popover p-3 text-popover-foreground shadow-lg"
            >
              <p className="mb-3 text-sm">Clear all favorites?</p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setClearConfirmationOpen(false)}
                >
                  No
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    clearFavorites()
                    setClearConfirmationOpen(false)
                    toast.success("FAVORITES CLEARED")
                  }}
                >
                  Yes
                </Button>
              </div>
            </div>
          )}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={favorites.size === 0}
            aria-expanded={clearConfirmationOpen}
            onClick={() => setClearConfirmationOpen((open) => !open)}
            className="text-muted-foreground"
          >
            <Trash2 aria-hidden="true" />
            Clear favorites
          </Button>
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          title="Scroll to top"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUp aria-hidden="true" />
        </Button>
      </div>

      {stickyVisible && (
        <div className="fixed inset-x-2 bottom-2 z-50 mx-auto flex max-w-5xl flex-wrap items-center gap-2 border border-border bg-background/95 p-2 shadow-lg backdrop-blur lg:flex-nowrap lg:gap-3">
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

          <div className="grid w-full min-w-0 grid-cols-1 gap-2 md:flex-1 md:grid-cols-2 lg:grid-cols-4">
            <SizePicker
              compact
              selectedSize={selectedSize}
              onSelectedSizeChange={onSelectedSizeChange}
            />
            <ColorPicker
              compact
              selectedColor={selectedColor}
              onSelectedColorChange={onSelectedColorChange}
            />
            <div className="relative min-w-0">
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
                className="h-8 pl-8 pr-8"
              />
              {query && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  title="Clear search"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 right-1 -translate-y-1/2"
                >
                  <X aria-hidden="true" />
                </Button>
              )}
            </div>
            <Button
              type="button"
              variant={favoritesOnly ? "secondary" : "outline"}
              className="w-full justify-start"
              title={favoritesOnly ? "Show all emojis" : "Show favorites only"}
              aria-label={
                favoritesOnly ? "Show all emojis" : "Show favorites only"
              }
              aria-pressed={favoritesOnly}
              onClick={() => setFavoritesOnly((current) => !current)}
            >
              <Star aria-hidden="true" fill={favoritesOnly ? "currentColor" : "none"} />
              Favorites
            </Button>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Clear sign"
              aria-label="Clear sign"
              disabled={!composition}
              onClick={handleClearComposition}
            >
              <Trash2 aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Copy sign text"
              aria-label="Copy sign text"
              onClick={handleCopyComposition}
            >
              <Copy aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}