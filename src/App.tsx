import { useRef, useState } from "react"

import {
  Composer,
  type ComposerHandle,
} from "@/features/sign-builder/components/Composer"
import { EmojiPicker } from "@/features/sign-builder/components/EmojiPicker"
import { COLORS } from "@/features/sign-builder/data"

export function App() {
  const [composition, setComposition] = useState("")
  const [selectedColor, setSelectedColor] = useState(COLORS[0].hex)
  const composerRef = useRef<ComposerHandle>(null)

  return (
    <div className="min-h-svh">
      <header className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
        <h1 className="text-2xl font-semibold">Valheim Sign Builder</h1>
      </header>
      <Composer
        ref={composerRef}
        value={composition}
        onValueChange={setComposition}
        textColor={`#${selectedColor}`}
      />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
        <EmojiPicker
          composition={composition}
          selectedColor={selectedColor}
          onSelectedColorChange={setSelectedColor}
          onInsertEmoji={(emoji) => composerRef.current?.insertText(emoji)}
        />
      </main>
    </div>
  )
}

export default App
