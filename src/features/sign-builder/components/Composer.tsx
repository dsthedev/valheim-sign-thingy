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

function getWrappedTextHeight(textarea: HTMLTextAreaElement, value: string) {
    const computedStyle = window.getComputedStyle(textarea)
    const horizontalPadding =
        Number.parseFloat(computedStyle.paddingLeft) +
        Number.parseFloat(computedStyle.paddingRight)
    const measurement = document.createElement("div")

    measurement.textContent = value || textarea.placeholder || " "
    Object.assign(measurement.style, {
        position: "fixed",
        top: "0",
        left: "-10000px",
        visibility: "hidden",
        pointerEvents: "none",
        width: `${Math.max(0, textarea.clientWidth - horizontalPadding)}px`,
        fontFamily: computedStyle.fontFamily,
        fontSize: computedStyle.fontSize,
        fontWeight: computedStyle.fontWeight,
        fontStyle: computedStyle.fontStyle,
        lineHeight: computedStyle.lineHeight,
        letterSpacing: computedStyle.letterSpacing,
        textAlign: computedStyle.textAlign,
        textTransform: computedStyle.textTransform,
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        wordBreak: "break-word",
    })

    document.body.append(measurement)
    const height = measurement.getBoundingClientRect().height
    measurement.remove()

    return height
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

        const updateVerticalAlignment = () => {
            const basePadding = window.matchMedia("(min-width: 640px)").matches
                ? 20
                : 12
            const availableHeight = textarea.clientHeight - basePadding * 2
            const textHeight = getWrappedTextHeight(textarea, value)
            const extraPadding = Math.max(0, (availableHeight - textHeight) / 2)
            const padding = `${basePadding + extraPadding}px`

            textarea.style.paddingTop = padding
            textarea.style.paddingBottom = padding
        }

        let disposed = false
        const observer = new ResizeObserver(updateVerticalAlignment)
        observer.observe(textarea)
        updateVerticalAlignment()
        document.fonts.ready.then(() => {
            if (!disposed) {
                updateVerticalAlignment()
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
            className="relative isolate flex min-h-[28rem] flex-col items-center justify-center overflow-visible bg-sky-400 px-4 pb-16 sm:min-h-[30rem]"
            aria-labelledby={`${inputId}-label`}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[45%] bottom-6 left-1/2 z-20 w-10 -translate-x-1/2 border-x-4 border-[#4b2d1b] bg-[#80502f] shadow-md"
            />
            <div className="relative z-30 flex w-full max-w-7xl flex-col items-center gap-1">
                <div className="sign-text-container relative aspect-[2/1] w-[84%] max-w-3xl border-[10px] border-[#4b2d1b] bg-[#99633b] p-3 shadow-[0_12px_24px_rgba(27,39,35,0.3)] sm:w-3/5 sm:border-[14px] sm:p-5 lg:w-[35%]">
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
                            const input = event.currentTarget
                            const normalizedValue = input.value
                                .replace(/\\n/g, "\n")
                                .toUpperCase()

                            if (normalizedValue !== input.value) {
                                pendingCursor.current = input.value
                                    .slice(0, input.selectionStart)
                                    .replace(/\\n/g, "\n")
                                    .toUpperCase().length
                            }

                            onValueChange(normalizedValue)
                            setCopyStatus("")
                        }}
                        placeholder="? ..."
                        className="openmoji-preview h-full min-h-0 w-full resize-none rounded-none border-0 bg-transparent px-3 py-3 text-center text-2xl leading-tight placeholder:text-[#382315]/70 focus-visible:border-0 focus-visible:ring-0 sm:px-5 sm:py-5 sm:text-4xl md:text-5xl lg:text-7xl xl:text-8xl 2xl:text-[8rem]"
                        style={{ color: textColor }}
                    />
                </div>
                <div className="flex min-h-12 w-[84%] max-w-3xl items-center justify-between gap-2 sm:w-3/5 lg:w-[35%]">
                    <div className="flex items-center gap-0.5 sm:gap-1">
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
                        </Button>            <Button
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