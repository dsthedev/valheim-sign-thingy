import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from "react"
import { Copy, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { copyText } from "@/features/sign-builder/clipboard"

const MIN_FONT_SIZE = 24
const MAX_FONT_SIZE = 64

function getFittingFontSize(textarea: HTMLTextAreaElement, value: string) {
  if (!value) {
    return MAX_FONT_SIZE
  }

  const measurement = textarea.cloneNode(false) as HTMLTextAreaElement
  measurement.value = value
  measurement.id = ""
  measurement.setAttribute("aria-hidden", "true")
  measurement.tabIndex = -1
  measurement.style.position = "fixed"
  measurement.style.top = "0"
  measurement.style.left = "-10000px"
  measurement.style.visibility = "hidden"
  measurement.style.pointerEvents = "none"
  measurement.style.width = `${textarea.clientWidth}px`
  measurement.style.height = `${textarea.clientHeight}px`
  measurement.style.resize = "none"
  measurement.style.overflow = "hidden"
  document.body.append(measurement)

  let minimum = MIN_FONT_SIZE
  let maximum = MAX_FONT_SIZE
  let bestFit = MIN_FONT_SIZE

  while (minimum <= maximum) {
    const fontSize = Math.floor((minimum + maximum) / 2)

    measurement.style.fontSize = `${fontSize}px`
    measurement.style.lineHeight = `${fontSize * 1.1}px`

    if (
      measurement.scrollWidth <= measurement.clientWidth + 1 &&
      measurement.scrollHeight <= measurement.clientHeight + 1
    ) {
      bestFit = fontSize
      minimum = fontSize + 1
    } else {
      maximum = fontSize - 1
    }
  }

  measurement.remove()
  return bestFit
}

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
  const [fontSize, setFontSize] = useState(MAX_FONT_SIZE)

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

  useLayoutEffect(() => {
    const textarea = textareaRef.current

    if (!textarea) {
      return
    }

    let disposed = false
    const updateFontSize = () => {
      const nextFontSize = getFittingFontSize(textarea, value)
      setFontSize((currentFontSize) =>
        currentFontSize === nextFontSize ? currentFontSize : nextFontSize,
      )
    }
    const observer = new ResizeObserver(updateFontSize)

    observer.observe(textarea)
    updateFontSize()
    document.fonts.ready.then(() => {
      if (!disposed) {
        updateFontSize()
      }
    })

    return () => {
      disposed = true
      observer.disconnect()
    }
  }, [value])

  async function handleCopy() {
    if (!value) {
      setCopyStatus("Enter sign text to copy.")
      return
    }

    const copied = await copyText(value)
    setCopyStatus(copied ? "Sign text copied." : "Copy failed.")
  }

  function replaceComposition(nextValue: string) {
    pendingCursor.current = nextValue.length
    onValueChange(nextValue)
    setCopyStatus("")
    textareaRef.current?.focus()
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
        <div className="sign-text-container relative aspect-[2/1] w-[90%] max-w-3xl border-[10px] border-[#4b2d1b] bg-[#99633b] p-3 shadow-[0_12px_24px_rgba(27,39,35,0.3)] sm:w-2/3 sm:border-[14px] sm:p-5 lg:w-2/5">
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
              onValueChange(event.currentTarget.value.toUpperCase())
              setCopyStatus("")
            }}
            placeholder="Type text or insert emojis..."
            className="openmoji-preview h-full min-h-0 w-full resize-none rounded-none border-0 bg-transparent px-3 py-3 text-center placeholder:text-[#382315]/70 focus-visible:border-0 focus-visible:ring-0 sm:px-5 sm:py-5"
            style={{ color: textColor, fontSize, lineHeight: 1.1 }}
          />
        </div>
        <div className="flex min-h-12 w-[90%] max-w-3xl items-center justify-between gap-2 sm:w-2/3 lg:w-2/5">
          <div className="flex items-center gap-0.5 sm:gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              title="Clear sign"
              aria-label="Clear sign"
              disabled={!value}
              onClick={() => replaceComposition("")}
              className="rounded-full bg-transparent hover:bg-black/10"
            >
              <Trash2 aria-hidden="true" className="size-6" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              title="Set sign to house"
              aria-label="Set sign to house"
              onClick={() => replaceComposition("🏠")}
              className="rounded-full bg-transparent hover:bg-black/10"
            >
              <span aria-hidden="true" className="openmoji-preview text-2xl">
                🏠
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              title="Set sign to money bag"
              aria-label="Set sign to money bag"
              onClick={() => replaceComposition("💰")}
              className="rounded-full bg-transparent hover:bg-black/10"
            >
              <span aria-hidden="true" className="openmoji-preview text-2xl">
                💰
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              title="Set sign to flame"
              aria-label="Set sign to flame"
              onClick={() => replaceComposition("🔥")}
              className="rounded-full bg-transparent hover:bg-black/10"
            >
              <span aria-hidden="true" className="openmoji-preview text-2xl">
                🔥
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              title="Set sign to question mark"
              aria-label="Set sign to question mark"
              onClick={() => replaceComposition("❓")}
              className="rounded-full bg-transparent hover:bg-black/10"
            >
              <span aria-hidden="true" className="openmoji-preview text-2xl">
                ❓
              </span>
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="text-sm text-white"
              role="status"
              aria-live="polite"
            >
              {copyStatus}
            </span>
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
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 border-t-4 border-emerald-950 bg-emerald-800 shadow-[0_-5px_12px_rgba(13,40,28,0.2)]"
      />
    </section>
  )
}