export type PortalTagEntry = {
  tag: string
  label: string
}

export type PortalTagImport =
  | { ok: true; entries: PortalTagEntry[]; color: string | null; size: number | null }
  | { ok: false; error: string }

export function getPortalPreviewFontSize(size: number | null): number {
  return size === null ? 16 : Math.max(12, 12 + Math.floor((size - 2) / 4))
}

export function mergePortalTags(
  entries: PortalTagEntry[],
  presets: PortalTagEntry[],
): PortalTagEntry[] {
  const normalize = (tag: string) => tag.trim().toLowerCase()
  const labels = new Map(presets.map(({ tag, label }) => [normalize(tag), label]))
  const existing = new Set(entries.map(({ tag }) => normalize(tag)))
  return [
    ...entries.map((entry) => {
      const label = labels.get(normalize(entry.tag))
      return label === undefined ? entry : { ...entry, label }
    }),
    ...presets.filter(({ tag }) => !existing.has(normalize(tag))),
  ]
}

export function parseStoredPortalTags(input: string): PortalTagEntry[] | null {
  let value: unknown
  try {
    value = JSON.parse(input)
  } catch {
    return null
  }
  if (!Array.isArray(value)) return null
  const entries: PortalTagEntry[] = []
  for (const entry of value) {
    if (
      typeof entry !== "object" || entry === null ||
      typeof entry.tag !== "string" || typeof entry.label !== "string"
    ) return null
    entries.push({ tag: entry.tag, label: entry.label })
  }
  return entries
}

export function parsePortalTags(
  input: string,
  minSize: number,
  maxSize: number,
): PortalTagImport {
  let text = input.trim()
  let color: string | null = null
  let size: number | null = null

  const colorMatch = text.match(/^<color=#([0-9a-f]{3}|[0-9a-f]{6})>/i)
  if (colorMatch) {
    color = colorMatch[1]
    text = text.slice(colorMatch[0].length)
  }
  const sizeMatch = text.match(/^<size=(\d+)>/i)
  if (sizeMatch) {
    size = Number(sizeMatch[1])
    if (size < minSize || size > maxSize) {
      return { ok: false, error: `Size must be between ${minSize} and ${maxSize}.` }
    }
    text = text.slice(sizeMatch[0].length)
  }

  const lines = text.split(/\\n(?:\r?\n)?|\r?\n/)
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop()
  if (!lines.length) return { ok: false, error: "Enter at least one portal tag and label." }

  const entries: PortalTagEntry[] = []
  for (const line of lines) {
    const separator = line.indexOf(":")
    if (separator < 1 || /[<>]/.test(line)) {
      return { ok: false, error: "Each line must be a portal tag: label without additional formatting." }
    }
    const tag = line.slice(0, separator).trim()
    const label = line.slice(separator + 1).trim()
    if (!tag) return { ok: false, error: "Portal tags cannot be empty." }
    entries.push({ tag, label })
  }
  return { ok: true, entries, color, size }
}

export function formatPortalTags(entries: PortalTagEntry[]): string | null {
  const populated = entries.filter(({ tag, label }) => tag.trim() || label.trim())
  if (
    !populated.length ||
    populated.some(({ tag, label }) =>
      !tag.trim() || /[:<>]|\\n|[\r\n]/.test(tag) || /[<>]|\\n|[\r\n]/.test(label),
    )
  ) return null
  return populated.map(({ tag, label }) => `${tag.trim()}: ${label.trim()}`).join("\\n")
}
