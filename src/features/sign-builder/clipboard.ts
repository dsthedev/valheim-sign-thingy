export function withValheimTextTags(
  text: string,
  color: string,
  size: number | null,
): string {
  const hex = color.startsWith("#") ? color.slice(1) : color

  const sizeTag = size === null ? "" : `<size=${size}>`

  return `<color=#${hex}>${sizeTag}${text}`
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const textarea = document.createElement("textarea")

    textarea.value = text
    textarea.setAttribute("readonly", "")
    textarea.style.position = "fixed"
    textarea.style.opacity = "0"
    document.body.append(textarea)

    try {
      textarea.select()
      return document.execCommand("copy")
    } catch {
      return false
    } finally {
      textarea.remove()
    }
  }
}