export type PortalTagEntry = {
  tag: string
  label: string
}

export type StoredPortalList = {
  name: string
  entries: PortalTagEntry[]
  color: string
  size: number | null
  extraSpacing: boolean
}

export const MAX_PORTAL_LISTS = 4

export function defaultPortalList(entries: PortalTagEntry[] = [{ tag: "", label: "" }], name = "List 1"): StoredPortalList {
  return { name, entries, color: "fff", size: 2, extraSpacing: false }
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

function parseEntries(value: unknown): PortalTagEntry[] | null {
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

export function createPortalMasterList(lists: { entries: PortalTagEntry[] }[]) {
  return {
    format: "valheim-portal-tags",
    version: 1,
    entries: lists.flatMap((list) => list.entries.map(({ tag, label }) => ({ tag, label }))),
  }
}

export function parsePortalMasterList(input: string): PortalTagEntry[] | null {
  let value: unknown
  try {
    value = JSON.parse(input)
  } catch {
    return null
  }
  if (typeof value !== "object" || value === null || !("format" in value) ||
      value.format !== "valheim-portal-tags" || !("version" in value) ||
      value.version !== 1 || !("entries" in value)) return null
  return parseEntries(value.entries)
}

export function parseStoredPortalTags(input: string): PortalTagEntry[] | null {
  try {
    return parseEntries(JSON.parse(input))
  } catch {
    return null
  }
}

export function parseStoredPortalLists(
  input: string,
  minSize: number,
  maxSize: number,
): StoredPortalList[] | null {
  let value: unknown
  try {
    value = JSON.parse(input)
  } catch {
    return null
  }
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_PORTAL_LISTS) return null
  const lists: StoredPortalList[] = []
  for (const [index, list] of value.entries()) {
    if (typeof list !== "object" || list === null) return null
    const entries = parseEntries(list.entries)
    const name: unknown = list.name === undefined ? `List ${index + 1}` : list.name
    if (
      entries === null ||
      typeof name !== "string" || !name.trim() ||
      typeof list.color !== "string" || !/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(list.color) ||
      !(list.size === null || (typeof list.size === "number" && Number.isInteger(list.size) && list.size >= minSize && list.size <= maxSize)) ||
      typeof list.extraSpacing !== "boolean"
    ) return null
    lists.push({ name, entries, color: list.color, size: list.size, extraSpacing: list.extraSpacing })
  }
  return lists
}

export function restorePortalLists(
  saved: string | null,
  legacy: string | null,
  minSize: number,
  maxSize: number,
): StoredPortalList[] | null {
  if (saved !== null) return parseStoredPortalLists(saved, minSize, maxSize)
  if (legacy === null) return [defaultPortalList()]
  const entries = parseStoredPortalTags(legacy)
  return entries === null ? null : [defaultPortalList(entries)]
}

export function parsePortalTags(
  input: string,
  minSize: number,
  maxSize: number,
  extraSpacing = false,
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
  if (extraSpacing) {
    const entries: PortalTagEntry[] = []
    let index = 0
    while (index < lines.length) {
      const header = lines[index++].trim().match(/^([^:<>]+):$/)
      if (!header || !header[1].trim()) {
        return { ok: false, error: "Each spaced entry must start with a portal tag followed by a colon." }
      }
      const label = (lines[index++] ?? "").trim()
      if (/[<>]/.test(label)) {
        return { ok: false, error: "Labels cannot contain additional formatting." }
      }
      entries.push({ tag: header[1].trim(), label })
      if (index >= lines.length) break
      if (lines[index++].trim()) {
        return { ok: false, error: "Spaced entries must have one blank line between them." }
      }
      if (lines.slice(index).every((line) => !line.trim())) break
    }
    return { ok: true, entries, color, size }
  }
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

export function formatPortalTags(entries: PortalTagEntry[], extraSpacing = false): string | null {
  const populated = entries.filter(({ tag, label }) => tag.trim() || label.trim())
  if (
    !populated.length ||
    populated.some(({ tag, label }) =>
      !tag.trim() || /[:<>]|\\n|[\r\n]/.test(tag) || /[<>]|\\n|[\r\n]/.test(label),
    )
  ) return null
  return populated
    .map(({ tag, label }) => extraSpacing
      ? `${tag.trim()}:\\n${label.trim()}`
      : `${tag.trim()}: ${label.trim()}`,
    )
    .join(extraSpacing ? "\\n\\n" : "\\n")
}
