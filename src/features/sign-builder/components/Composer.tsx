import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from "react"
import { Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { copyText } from "@/features/sign-builder/clipboard"

type ComposerProps = {
  value: string
  onValueChange: (value: string) => void
  ref?: Ref<ComposerHandle>
}

export type ComposerHandle = {
  insertText: (text: string) => void
}

export function Composer({ value, onValueChange, ref }: ComposerProps) {
  const inputId = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const pendingCursor = useRef<number | null>(null)
  const [copyStatus, setCopyStatus] = useState("")

  useImperativeHandle(
    ref,
    () => ({
      insertText(text) {
        const textarea = textareaRef.current
        const start = textarea?.selectionStart ?? value.length
        const end = textarea?.selectionEnd ?? value.length

        pendingCursor.current = start + text.length
        onValueChange(`${value.slice(0, start)}${text}${value.slice(end)}`)
        textarea?.focus()
      },
    }),
    [onValueChange, value],
  )

  useLayoutEffect(() => {
    const cursor = pendingCursor.current
    const textarea = textareaRef.current

    if (cursor === null || !textarea) {
      return
    }

    textarea.setSelectionRange(cursor, cursor)
    pendingCursor.current = null
  }, [value])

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
        ref={textareaRef}
        id={inputId}
        rows={4}
        value={value}
        onChange={(event) => {
          onValueChange(event.currentTarget.value)
          setCopyStatus("")
        }}
        placeholder="Type text or insert emojis..."
        className="openmoji-preview text-2xl leading-relaxed"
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