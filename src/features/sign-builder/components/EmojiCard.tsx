import { Copy, Star } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { EmojiEntry } from "@/features/sign-builder/data"

type EmojiCardProps = {
  emoji: EmojiEntry
  isFavorite: boolean
  onToggleFavorite: (emoji: string) => void
  onCopyEmoji: (emoji: string) => void
  onInsertEmoji: (emoji: string) => void
}

export function EmojiCard({
  emoji,
  isFavorite,
  onToggleFavorite,
  onCopyEmoji,
  onInsertEmoji,
}: EmojiCardProps) {
  return (
    <article className="relative z-0 flex min-w-0 flex-col items-center border border-border bg-card p-2 text-card-foreground transition-transform duration-150 ease-out hover:z-10 hover:scale-110 motion-reduce:hover:scale-100">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        title={`${isFavorite ? "Remove" : "Add"} ${emoji.name} ${isFavorite ? "from" : "to"} favorites`}
        aria-label={`${isFavorite ? "Remove" : "Add"} ${emoji.name} ${isFavorite ? "from" : "to"} favorites`}
        aria-pressed={isFavorite}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onToggleFavorite(emoji.emoji)}
        className="absolute top-1 right-1 text-amber-600"
      >
        <Star
          aria-hidden="true"
          fill={isFavorite ? "currentColor" : "none"}
        />
      </Button>
      <Button
        type="button"
        variant="ghost"
        title={`Insert ${emoji.name} into sign text`}
        aria-label={`Insert ${emoji.name} into sign text`}
        onClick={() => onInsertEmoji(emoji.emoji)}
        className="h-auto w-full flex-col gap-2 px-1 pt-6 pb-1 whitespace-normal"
      >
        <span className="openmoji-preview text-7xl leading-none">
          {emoji.emoji}
        </span>
        <span className="w-full text-center text-xs leading-tight break-words">
          {emoji.name}
        </span>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-xs"
        title={`Copy ${emoji.name} with the selected sign color`}
        aria-label={`Copy ${emoji.name} with the selected sign color`}
        onClick={() => onCopyEmoji(emoji.emoji)}
      >
        <Copy aria-hidden="true" />
      </Button>
    </article>
  )
}