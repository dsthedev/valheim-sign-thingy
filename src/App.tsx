import { useRef, useState } from "react"
import { Code2, Heart, Moon, Pencil, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"
import { toast } from "@/components/ui/toast"
import {
  Composer,
  type ComposerHandle,
} from "@/features/sign-builder/components/Composer"
import { EmojiPicker } from "@/features/sign-builder/components/EmojiPicker"
import { PortalTagsDialog } from "@/features/sign-builder/components/PortalTagsDialog"
import { COLORS } from "@/features/sign-builder/data"

export function App() {
  const [composition, setComposition] = useState("")
  const [selectedColor, setSelectedColor] = useState(COLORS[0].hex)
  const [selectedSize, setSelectedSize] = useState<number | null>(null)
  const [portalTagsOpen, setPortalTagsOpen] = useState(false)
  const composerRef = useRef<ComposerHandle>(null)
  const { theme, setTheme } = useTheme()
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  function handleSelectedColorChange(color: string) {
    setSelectedColor(color)
    const colorName = COLORS.find((option) => option.hex === color)?.name
    toast.success(`${colorName ?? "SIGN"} COLOR CHANGED`)
  }

  function handleSelectedSizeChange(size: number | null) {
    setSelectedSize(size)
    toast.success(
      size === null
        ? "SIGN TEXT SIZE SET TO DEFAULT"
        : `SIGN TEXT SIZE CHANGED TO ${size}`,
    )
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="w-full bg-sky-400 px-4 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto w-full max-w-7xl">
          <h1 className="norse-title text-center text-5xl leading-none text-white sm:text-7xl lg:text-8xl">
            Valheim Sign Thingy
          </h1>
          <div className="mt-3 flex justify-center">
            <Button type="button" variant="secondary" onClick={() => setPortalTagsOpen(true)}>
              Portal Tag List <Pencil aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>
      <Composer
        ref={composerRef}
        value={composition}
        onValueChange={setComposition}
        textColor={`#${selectedColor}`}
        textSize={selectedSize}
      />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
        <EmojiPicker
          composition={composition}
          onClearComposition={() => setComposition("")}
          selectedColor={selectedColor}
          onSelectedColorChange={handleSelectedColorChange}
          selectedSize={selectedSize}
          onSelectedSizeChange={handleSelectedSizeChange}
          onInsertEmoji={(emoji) => composerRef.current?.insertText(emoji)}
        />
      </main>
      <footer className="mt-auto flex w-full items-center justify-between border-t border-border px-4 py-2 sm:px-6">
        <div
          className="flex items-center gap-2 text-muted-foreground"
          role="img"
          aria-label="Code plus heart"
        >
          <Code2 aria-hidden="true" className="size-5" />
          <span aria-hidden="true">+</span>
          <Heart aria-hidden="true" className="size-5 text-rose-700" />
        </div>
        <p className="hidden">
          By <a href="#">Author Name</a>
        </p>
        <Button type="button" variant="ghost" onClick={() => setPortalTagsOpen(true)}>
          Portal Tags <Pencil aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title={isDark ? "Switch to light theme" : "Switch to dark theme"}
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </Button>
      </footer>
      <PortalTagsDialog open={portalTagsOpen} onOpenChange={setPortalTagsOpen} />
    </div>
  )
}

export default App
