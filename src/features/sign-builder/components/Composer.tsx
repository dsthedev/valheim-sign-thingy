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
  textColor: string
  ref?: Ref<ComposerHandle>
}

export type ComposerHandle = {
  insertText: (text: string) => void
}

export function Composer({
  value,
  onValueChange,
  textColor,
  ref,
}: ComposerProps) {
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
    <section
      className="relative isolate flex min-h-[34rem] flex-col items-center justify-center overflow-visible bg-sky-400 px-4 pb-20"
      aria-labelledby={`${inputId}-label`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[40%] bottom-[-1rem] left-1/2 z-20 w-6 -translate-x-1/2 border-x-4 border-[#4b2d1b] bg-[#80502f] shadow-md"
      />
      <div className="relative z-30 flex w-full max-w-7xl flex-col items-center gap-2">
        <div className="relative aspect-[2/1] w-[90%] max-w-3xl border-[10px] border-[#4b2d1b] bg-[#99633b] p-3 shadow-[0_12px_24px_rgba(27,39,35,0.3)] sm:w-2/3 sm:border-[14px] sm:p-5 lg:w-2/5">
          <label
            id={`${inputId}-label`}
            htmlFor={inputId}
            className="sr-only"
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
            className="openmoji-preview h-full min-h-0 w-full resize-none rounded-none border-0 bg-transparent px-3 py-3 text-center text-2xl leading-relaxed placeholder:text-[#382315]/70 focus-visible:border-0 focus-visible:ring-0 sm:px-5 sm:py-5 sm:text-[2rem]"
            style={{ color: textColor }}
          />
        </div>
        <div className="flex min-h-12 w-[90%] max-w-3xl items-center justify-end gap-2 pr-4 sm:w-2/3 lg:w-2/5">
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            title="Copy sign text"
            aria-label="Copy sign text"
            onClick={handleCopy}
            className="rounded-full bg-transparent hover:bg-black/10"
          >
            <Copy aria-hidden="true" className="size-6" />
          </Button>
          <span
            className="text-sm text-white"
            role="status"
            aria-live="polite"
          >
            {copyStatus}
          </span>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 border-t-4 border-emerald-950 bg-emerald-800 shadow-[0_-5px_12px_rgba(13,40,28,0.2)]"
      />
    </section>
  )
}