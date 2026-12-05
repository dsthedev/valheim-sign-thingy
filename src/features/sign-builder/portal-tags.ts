export type PortalTagEntry = {
  tag: string
  label: string
}

export type PortalAlignment = "left" | "center" | "right"

export function isPortalAlignment(value: unknown): value is PortalAlignment {
  return value === "left" || value === "center" || value === "right"
}

export type StoredPortalList = {
  name: string
  entries: PortalTagEntry[]
  color: string
  labelColor: string
  size: number | null
  alignment: PortalAlignment
  extraSpacing: boolean
}

export const MAX_PORTAL_LISTS = 4
export const PORTAL_SIZE_MIN = 1
export const PORTAL_SIZE_MAX = 4
export const PORTAL_LABEL_COLOR = "#888"

export function defaultPortalList(entries: PortalTagEntry[] = [{ tag: "", label: "" }], name = "List 1"): StoredPortalList {
  return { name, entries, color: "fff", labelColor: PORTAL_LABEL_COLOR.slice(1), size: 2, alignment: "center", extraSpacing: false }
}

export type PortalTagImport =
  | { ok: true; entries: PortalTagEntry[]; color: string | null; labelColor: string | null; size: number | null; alignment: PortalAlignment }
  | { ok: false; error: string }

export function getPortalPreviewFontSize(size: number | null): number {
  return size === null ? 16 : Math.max(12, 12 + Math.floor((size - 2) / 4))
}

export function withPortalAlignment(text: string, alignment: PortalAlignment): string {
  return alignment === "center" ? text : `<align=${alignment}>${text}`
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
    entries: lists.flatMap((list) => list.entries.map(({ label, tag }) => ({ label, tag }))),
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
    const alignment: unknown = list.alignment === undefined ? "center" : list.alignment
    const labelColor: unknown = list.labelColor === undefined ? PORTAL_LABEL_COLOR.slice(1) : list.labelColor
    if (
      entries === null ||
      typeof name !== "string" || !name.trim() ||
      typeof list.color !== "string" || !/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(list.color) ||
      typeof labelColor !== "string" || !/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(labelColor) ||
      !(list.size === null || (typeof list.size === "number" && Number.isInteger(list.size) && list.size >= minSize && list.size <= maxSize)) ||
      !isPortalAlignment(alignment) ||
      typeof list.extraSpacing !== "boolean"
    ) return null
    lists.push({ name, entries, color: list.color, labelColor, size: list.size, alignment, extraSpacing: list.extraSpacing })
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

function parsePortalLabel(text: string): { text: string; color: string | null } | null {
  const label = text.trim()
  const wrapped = label.match(/^<color=#([0-9a-f]{3}|[0-9a-f]{6})>([^<>]*)<\/color>$/i)
  if (wrapped) return { text: wrapped[2].trim(), color: wrapped[1] }
  return /[<>]/.test(label) ? null : { text: label, color: null }
}

export function parsePortalTags(
  input: string,
  minSize: number,
  maxSize: number,
): PortalTagImport {
  let text = input.trim()
  let color: string | null = null
  let labelColor: string | null = null
  let size: number | null = null
  let alignment: PortalAlignment = "center"

  function recordLabelColor(value: string | null): boolean {
    if (value === null) return true
    const expand = (hex: string) => hex.length === 3
      ? [...hex.toLowerCase()].map((digit) => digit + digit).join("")
      : hex.toLowerCase()
    if (labelColor !== null && expand(labelColor) !== expand(value)) return false
    labelColor = value
    return true
  }

  const colorMatch = text.match(/^<color=#([0-9a-f]{3}|[0-9a-f]{6})>/i)
  const startsWithColoredLabel = /^<color=#[0-9a-f]{3}(?:[0-9a-f]{3})?>[^<>]*<\/color>\s*:/i.test(text)
  if (colorMatch && !startsWithColoredLabel) {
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
  const alignMatch = text.match(/^<align=(left|center|right)>/i)
  if (alignMatch) {
    const value = alignMatch[1].toLowerCase()
    if (isPortalAlignment(value)) alignment = value
    text = text.slice(alignMatch[0].length)
  }

  const lines = text.split(/\\n(?:\r?\n)?|\r?\n/)
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop()
  if (!lines.length) return { ok: false, error: "Enter at least one portal tag and label." }

  const entries: PortalTagEntry[] = []
  let index = 0
  while (index < lines.length) {
    if (!lines[index].trim()) {
      if (!entries.length || (index + 1 < lines.length && !lines[index + 1].trim())) {
        return { ok: false, error: "Use at most one blank line between entries." }
      }
      index++
      continue
    }
    const line = lines[index++].trim()
    if (!line.endsWith(":")) {
      return { ok: false, error: "Each entry must start with a label and colon, followed by the portal tag on the next line." }
    }
    const label = parsePortalLabel(line.slice(0, -1))
    const tag = (lines[index++] ?? "").trim()
    if (!tag || /[<>]/.test(tag) || label === null) {
      return { ok: false, error: "Each label must be followed by a portal tag without additional formatting." }
    }
    if (tag.includes(":")) return { ok: false, error: "Portal tags cannot contain colons." }
    if (!recordLabelColor(label.color)) return { ok: false, error: "Labels must use the same color." }
    entries.push({ tag, label: label.text })
  }
  return { ok: true, entries, color, labelColor, size, alignment }
}

export function formatPortalTags(entries: PortalTagEntry[], extraSpacing = false, labelColor = PORTAL_LABEL_COLOR.slice(1)): string | null {
  const populated = entries.filter(({ tag, label }) => tag.trim() || label.trim())
  if (
    !populated.length ||
    populated.some(({ tag, label }) =>
      !tag.trim() || /[:<>]|\\n|[\r\n]/.test(tag) || /[<>]|\\n|[\r\n]/.test(label),
    )
  ) return null
  return populated
    .map(({ tag, label }) => {
      const coloredLabel = `<color=#${labelColor}>${label.trim()}</color>`
      return `${coloredLabel}:\\n${tag.trim()}`
    })
    .join(extraSpacing ? "\\n\\n" : "\\n")
}
