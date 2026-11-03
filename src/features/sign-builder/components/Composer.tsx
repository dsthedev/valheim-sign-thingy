import { useId, useState } from "react"
import { Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { copyText } from "@/features/sign-builder/clipboard"

type ComposerProps = {
  value: string
  onValueChange: (value: string) => void
}

export function Composer({ value, onValueChange }: ComposerProps) {
  const inputId = useId()
  const [copyStatus, setCopyStatus] = useState("")

  async function handleCopy() {
    if (!value) {
      setCopyStatus("Enter sign text to copy.")
      return
    }

    const copied = await copyText(value)
    setCopyStatus(copied ? "Sign text copied." : "Copy failed.")
  }

  return (
    <section className="space-y-2" aria-labelledby={`${inputId}-label`}>
      <label
        id={`${inputId}-label`}
        htmlFor={inputId}
        className="text-sm font-medium"
      >
        Sign text
      </label>
      <Textarea
        id={inputId}
        rows={4}
        value={value}
        onChange={(event) => {
          onValueChange(event.currentTarget.value)
          setCopyStatus("")
        }}
        placeholder="Type text or insert emojis..."
      />
      <div className="flex min-h-8 items-center gap-3">
        <Button type="button" variant="outline" onClick={handleCopy}>
          <Copy aria-hidden="true" />
          Copy sign text
        </Button>
        <span
          className="text-sm text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          {copyStatus}
        </span>
      </div>
    </section>
  )
}