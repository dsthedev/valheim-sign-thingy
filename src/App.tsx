import { useRef, useState } from "react"

import {
  Composer,
  type ComposerHandle,
} from "@/features/sign-builder/components/Composer"
import { EmojiPicker } from "@/features/sign-builder/components/EmojiPicker"

export function App() {
  const [composition, setComposition] = useState("")
  const composerRef = useRef<ComposerHandle>(null)

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="border-b pb-5">
        <h1 className="text-2xl font-semibold">Valheim Sign Builder</h1>
      </header>
      <Composer
        ref={composerRef}
        value={composition}
        onValueChange={setComposition}
      />
      <EmojiPicker
        onInsertEmoji={(emoji) => composerRef.current?.insertText(emoji)}
      />
    </main>
  )
}

export default App
