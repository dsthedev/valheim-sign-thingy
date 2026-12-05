import { Dialog } from "@base-ui/react/dialog"
import { Tabs } from "@base-ui/react/tabs"
import { ArrowDown, ArrowUp, ChevronDown, Copy, Pencil, Plus, Trash2, X } from "lucide-react"
import { Fragment, useEffect, useId, useRef, useState, type SetStateAction } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { copyText, withValheimTextTags } from "@/features/sign-builder/clipboard"
import { SizePicker } from "@/features/sign-builder/components/SizePicker"
import { COLORS, SIGN_SIZE_MAX } from "@/features/sign-builder/data"
import { createPortalMasterList, defaultPortalList, formatPortalTags, getPortalPreviewFontSize, isPortalAlignment, MAX_PORTAL_LISTS, mergePortalTags, parsePortalMasterList, parsePortalTags, PORTAL_LABEL_COLOR, PORTAL_SIZE_MAX, PORTAL_SIZE_MIN, restorePortalLists, withPortalAlignment, type PortalAlignment, type PortalTagEntry, type StoredPortalList } from "@/features/sign-builder/portal-tags"

type Row = PortalTagEntry & { id: number }
type PortalList = {
  id: number
  name: string
  rows: Row[]
  color: string
  labelColor: string
  size: number | null
  alignment: PortalAlignment
  extraSpacing: boolean
  importText: string
  importError: string
  automaticImport: boolean
}

const STORAGE_KEY = "valheim-sign-portal-tag-lists"
const LEGACY_STORAGE_KEY = "valheim-sign-portal-tags"
const LEGACY_PORTAL_SIZE_MAX = 64
const COMMON_ENTRIES: PortalTagEntry[] = [
  { tag: "center", label: "Sacrificial Stones" },
  { tag: "base", label: "Base" },
  { tag: "roaming", label: "Roaming" },
  { tag: "trader", label: "Trader" },
  { tag: "resources", label: "Resource runs" },
]

function readStoredLists(): { lists: StoredPortalList[]; error: string } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const legacy = stored === null ? localStorage.getItem(LEGACY_STORAGE_KEY) : null
    const lists = restorePortalLists(stored, legacy, PORTAL_SIZE_MIN, Math.max(SIGN_SIZE_MAX, LEGACY_PORTAL_SIZE_MAX))
    if (lists !== null) return { lists, error: "" }
    return { lists: [defaultPortalList()], error: "Saved portal tags could not be read. They have not been overwritten; saving is disabled until the problem is resolved." }
  } catch {
    return { lists: [defaultPortalList()], error: "Local storage is unavailable. Portal tags cannot be saved." }
  }
}

function makePortalList(list: StoredPortalList, id: number): PortalList {
  return {
    id,
    name: list.name,
    rows: list.entries.map((entry, rowId) => ({ ...entry, id: rowId })),
    color: list.color,
    labelColor: list.labelColor,
    size: list.size,
    alignment: list.alignment,
    extraSpacing: list.extraSpacing,
    importText: "",
    importError: "",
    automaticImport: false,
  }
}

type PortalTagsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PortalTagsDialog({ open, onOpenChange }: PortalTagsDialogProps) {
  const [storedLists] = useState(readStoredLists)
  const [lists, setLists] = useState<PortalList[]>(() => storedLists.lists.map(makePortalList))
  const [activeId, setActiveId] = useState(0)
  const [confirmAutomaticImport, setConfirmAutomaticImport] = useState(false)
  const [commonEntriesOpen, setCommonEntriesOpen] = useState(false)
  const [deleteListOpen, setDeleteListOpen] = useState(false)
  const [renameDraft, setRenameDraft] = useState<string | null>(null)
  const [pendingMasterImport, setPendingMasterImport] = useState<PortalTagEntry[] | null>(null)
  const masterFileRef = useRef<HTMLInputElement>(null)
  const nextId = useRef(Math.max(0, ...lists.map((list) => list.rows.length)))
  const nextListId = useRef(lists.length)
  const activeList = lists.find((list) => list.id === activeId) ?? lists[0]
  const { rows, color, labelColor, size, alignment, extraSpacing, importText, importError, automaticImport } = activeList
  const colorId = useId()
  const importId = useId()
  const previewId = useId()
  const options = [{ name: "White", hex: "fff" }, ...COLORS]
  const labelOptions = [{ name: "Gray", hex: PORTAL_LABEL_COLOR.slice(1) }, { name: "Light gray", hex: "bbb" }, ...options]
  const matchingLabelColor = labelOptions.find((option) => option.hex.toLowerCase() === labelColor.toLowerCase())
  const customColor = !options.some((option) => option.hex.toLowerCase() === color.toLowerCase())
  const formatted = formatPortalTags(rows, extraSpacing, labelColor)
  const output = formatted === null ? "" : withValheimTextTags(withPortalAlignment(formatted, alignment), color, size)

  useEffect(() => {
    if (storedLists.error) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lists.map((list) => ({
        name: list.name,
        entries: list.rows.map(({ label, tag }) => ({ label, tag })),
        color: list.color,
        labelColor: list.labelColor,
        size: list.size,
        alignment: list.alignment,
        extraSpacing: list.extraSpacing,
      }))))
    } catch {
      toast.error("PORTAL TAGS COULD NOT BE SAVED")
    }
  }, [lists, storedLists.error])

  function updateActiveList(update: (list: PortalList) => PortalList) {
    setLists((current) => current.map((list) => list.id === activeList.id ? update(list) : list))
  }

  function setRows(update: SetStateAction<Row[]>) {
    updateActiveList((list) => ({
      ...list,
      rows: typeof update === "function" ? update(list.rows) : update,
    }))
  }

  function setColor(color: string) {
    updateActiveList((list) => ({ ...list, color }))
  }

  function setLabelColor(labelColor: string) {
    updateActiveList((list) => ({ ...list, labelColor }))
  }

  function setSize(size: number | null) {
    updateActiveList((list) => ({ ...list, size }))
  }

  function setAlignment(alignment: PortalAlignment) {
    updateActiveList((list) => ({ ...list, alignment }))
  }

  function setExtraSpacing(extraSpacing: boolean) {
    updateActiveList((list) => ({ ...list, extraSpacing }))
  }

  function setImportText(importText: string) {
    updateActiveList((list) => ({ ...list, importText }))
  }

  function setImportError(importError: string) {
    updateActiveList((list) => ({ ...list, importError }))
  }

  function setAutomaticImport(automaticImport: boolean) {
    updateActiveList((list) => ({ ...list, automaticImport }))
  }

  function addList() {
    if (lists.length >= MAX_PORTAL_LISTS) return
    const id = nextListId.current++
    let number = 1
    while (lists.some((list) => list.name.toLowerCase() === `list ${number}`)) number++
    setLists((current) => [...current, makePortalList(defaultPortalList(undefined, `List ${number}`), id)])
    setActiveId(id)
    setRenameDraft(null)
  }

  function deleteActiveList() {
    if (lists.length <= 1) return
    const index = lists.findIndex((list) => list.id === activeList.id)
    const remaining = lists.filter((list) => list.id !== activeList.id)
    setLists(remaining)
    setActiveId(remaining[Math.max(0, index - 1)].id)
    setDeleteListOpen(false)
    setRenameDraft(null)
  }

  function renameList() {
    const name = renameDraft?.trim()
    if (!name) {
      toast.error("ENTER A LIST NAME")
      return
    }
    updateActiveList((list) => ({ ...list, name }))
    setRenameDraft(null)
  }

  function exportMasterList() {
    let url: string | null = null
    try {
      const master = createPortalMasterList(lists.map((list) => ({ entries: list.rows })))
      url = URL.createObjectURL(new Blob([JSON.stringify(master, null, 2)], { type: "application/json" }))
      const link = document.createElement("a")
      link.href = url
      link.download = "portal-tags-master.json"
      document.body.append(link)
      try {
        link.click()
      } finally {
        link.remove()
      }
      const downloadUrl = url
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
      url = null
      toast.info("MASTER LIST DOWNLOAD STARTED")
    } catch {
      if (url !== null) URL.revokeObjectURL(url)
      toast.error("MASTER LIST EXPORT FAILED")
    }
  }

  async function readMasterFile(file: File) {
    try {
      const entries = parsePortalMasterList(await file.text())
      if (entries === null) {
        toast.error("INVALID MASTER LIST JSON")
        return
      }
      setPendingMasterImport(entries)
    } catch {
      toast.error("MASTER LIST FILE COULD NOT BE READ")
    }
  }

  function replaceWithMasterList() {
    if (pendingMasterImport === null) return
    const id = nextListId.current++
    nextId.current = Math.max(nextId.current, pendingMasterImport.length)
    setLists([makePortalList(defaultPortalList(pendingMasterImport), id)])
    setActiveId(id)
    setRenameDraft(null)
    setPendingMasterImport(null)
    toast.success("MASTER LIST IMPORTED")
  }

  function updateRow(id: number, field: "tag" | "label", value: string) {
    setRows((current) => current.map((row) => row.id === id ? { ...row, [field]: value } : row))
  }

  function moveRow(index: number, direction: -1 | 1) {
    setRows((current) => {
      const target = index + direction
      if (target < 0 || target >= current.length) return current
      const moved = [...current]
      ;[moved[index], moved[target]] = [moved[target], moved[index]]
      return moved
    })
  }

  function handleImport(text: string, automatic: boolean) {
    const result = parsePortalTags(text, PORTAL_SIZE_MIN, Math.max(SIGN_SIZE_MAX, LEGACY_PORTAL_SIZE_MAX))
    if (!result.ok) {
      setImportError(result.error)
      return
    }
    setRows(result.entries.map((entry) => ({ ...entry, id: nextId.current++ })))
    if (result.color !== null) {
      const matchingColor = options.find((option) => option.hex.toLowerCase() === result.color?.toLowerCase())
      setColor(matchingColor?.hex ?? result.color)
    }
    if (result.labelColor !== null) {
      const option = labelOptions.find((item) => item.hex.toLowerCase() === result.labelColor?.toLowerCase())
      setLabelColor(option?.hex ?? result.labelColor)
    }
    if (result.size !== null) setSize(result.size)
    setAlignment(result.alignment)
    setImportError("")
    if (!automatic) toast.success("PORTAL TAGS IMPORTED")
  }

  function applyCommonEntries(replaceAll: boolean) {
    const entries = replaceAll ? COMMON_ENTRIES : mergePortalTags(rows, COMMON_ENTRIES)
    setRows(entries.map(({ tag, label }) => ({ tag, label, id: nextId.current++ })))
    setCommonEntriesOpen(false)
    toast.success("COMMON PORTAL ENTRIES ADDED")
  }

  async function handleCopy() {
    if (!output) {
      toast.error("ENTER VALID PORTAL TAGS TO COPY")
      return
    }
    if (await copyText(output)) {
      toast.success("PORTAL TAGS COPIED")
    } else {
      toast.error("COPY FAILED")
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/60" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col border border-border bg-background text-foreground normal-case shadow-xl outline-none">
          <p className="border-b border-amber-300 bg-amber-100 px-4 py-2 text-center text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
            The portal tag editor requires a sign text expanding mod such as{" "}
            <a href="https://thunderstore.io/c/valheim/p/ComfyMods/ComfySigns/" className="font-semibold underline">
              ComfySigns
            </a>.
          </p>
          <div className="flex items-start justify-between gap-4 border-b border-border p-4 sm:p-6">
            <div>
              <Dialog.Title className="flex items-center gap-2 text-xl font-semibold">
                Portal Tags <Pencil aria-hidden="true" className="size-4" />
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                Manage label and portal tag entries, then copy them into your ComfySigns sign input.
              </Dialog.Description>
            </div>
            <Dialog.Close render={<Button type="button" variant="ghost" size="icon" aria-label="Close portal tags" />}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="space-y-5 overflow-y-auto p-4 sm:p-6">
            {storedLists.error && <p role="alert" className="text-sm text-destructive">{storedLists.error}</p>}
            <Tabs.Root value={activeList.id} onValueChange={(value) => {
              if (typeof value === "number" && lists.some((list) => list.id === value)) {
                setActiveId(value)
                setRenameDraft(null)
              }
            }}>
              <div className="flex flex-wrap items-center gap-2">
                <Tabs.List aria-label="Portal tag lists" className="flex flex-wrap gap-1">
                  {lists.map((list) => (
                    <Tabs.Tab key={list.id} value={list.id} className="h-9 max-w-40 truncate border border-border px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-1 focus-visible:ring-ring aria-selected:bg-primary aria-selected:text-primary-foreground">
                      {list.name}
                    </Tabs.Tab>
                  ))}
                </Tabs.List>
                <Button type="button" variant="outline" size="icon" aria-label="Add list" title="Add list" disabled={lists.length >= MAX_PORTAL_LISTS} onClick={addList}><Plus aria-hidden="true" /></Button>
                <Button type="button" variant="outline" size="icon" aria-label={`Rename ${activeList.name}`} title="Rename active list" onClick={() => setRenameDraft(activeList.name)}><Pencil aria-hidden="true" /></Button>
                <Button type="button" variant="outline" size="icon" aria-label={`Remove ${activeList.name}`} title="Remove active list" disabled={lists.length <= 1} onClick={() => setDeleteListOpen(true)}><X aria-hidden="true" /></Button>
              </div>
              {renameDraft !== null && (
                <form className="mt-2 flex max-w-sm gap-2" onSubmit={(event) => {
                  event.preventDefault()
                  renameList()
                }}>
                  <Input aria-label="List name" value={renameDraft} onChange={(event) => setRenameDraft(event.currentTarget.value)} maxLength={40} autoFocus />
                  <Button type="submit" variant="secondary">Save</Button>
                  <Button type="button" variant="ghost" onClick={() => setRenameDraft(null)}>Cancel</Button>
                </form>
              )}
              {lists.map((list) => (
                <Tabs.Panel key={list.id} value={list.id}>
                  {list.id === activeList.id && (
                    <div className="space-y-5 pt-4">
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                          <label htmlFor={colorId} className="text-sm font-medium">Sign color</label>
                          <select
                            id={colorId}
                            value={color}
                            onChange={(event) => setColor(event.currentTarget.value)}
                            className="h-8 border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                          >
                            {customColor && <option value={color}>Custom #{color}</option>}
                            {options.map((option) => <option key={option.hex} value={option.hex}>{option.name}</option>)}
                          </select>
                          <span aria-hidden="true" className="size-4 border border-foreground/30" style={{ backgroundColor: `#${color}` }} />
                        </div>
                        <label className="flex items-center gap-2 text-sm font-medium">
                          Label color
                          <select
                            value={matchingLabelColor?.hex ?? labelColor}
                            onChange={(event) => setLabelColor(event.currentTarget.value)}
                            className="h-8 border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                          >
                            {!matchingLabelColor && <option value={labelColor}>Custom #{labelColor}</option>}
                            {labelOptions.map((option) => <option key={option.hex} value={option.hex}>{option.name}</option>)}
                          </select>
                          <span aria-hidden="true" className="size-4 border border-foreground/30" style={{ backgroundColor: `#${labelColor}` }} />
                        </label>
                        <SizePicker selectedSize={size} onSelectedSizeChange={setSize} minSize={PORTAL_SIZE_MIN} maxSize={PORTAL_SIZE_MAX} />
                        <label className="flex items-center gap-2 text-sm font-medium">
                          Alignment
                          <select
                            value={alignment}
                            onChange={(event) => {
                              const value = event.currentTarget.value
                              if (isPortalAlignment(value)) setAlignment(value)
                            }}
                            className="h-8 border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                          >
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                          </select>
                        </label>
                        <span className="text-xs text-muted-foreground">Size 2 recommended to fit more text.</span>
                        <label className="flex items-center gap-2 text-sm font-medium">
                          <input type="checkbox" checked={extraSpacing} onChange={(event) => {
                            setExtraSpacing(event.currentTarget.checked)
                            setImportError("")
                          }} className="size-4 accent-teal-700" />
                          Extra spacing newlines
                        </label>
                      </div>

                      <section aria-label="Portal tag entries" className="space-y-2">
                        {rows.map((row, index) => (
                          <div key={row.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                            <label className="flex h-9 min-w-36 flex-1 items-stretch border border-input focus-within:border-ring focus-within:ring-1 focus-within:ring-ring/50">
                              <span className="flex shrink-0 items-center border-r border-input bg-muted px-2 text-xs text-muted-foreground">Label {index + 1}</span>
                              <Input value={row.label} onChange={(event) => updateRow(row.id, "label", event.currentTarget.value)} placeholder="silver" className="h-full border-0 normal-case focus-visible:ring-0" />
                            </label>
                            <label className="flex h-9 min-w-40 flex-1 items-stretch border border-input focus-within:border-ring focus-within:ring-1 focus-within:ring-ring/50">
                              <span className="flex shrink-0 items-center border-r border-input bg-muted px-2 text-xs text-muted-foreground">Portal tag {index + 1}</span>
                              <Input value={row.tag} onChange={(event) => updateRow(row.id, "tag", event.currentTarget.value)} placeholder="draven" className="h-full border-0 normal-case focus-visible:ring-0" />
                            </label>
                            <div className="flex">
                              <Button type="button" variant="ghost" size="icon" aria-label={`Move row ${index + 1} up`} disabled={index === 0} onClick={() => moveRow(index, -1)}><ArrowUp aria-hidden="true" /></Button>
                              <Button type="button" variant="ghost" size="icon" aria-label={`Move row ${index + 1} down`} disabled={index === rows.length - 1} onClick={() => moveRow(index, 1)}><ArrowDown aria-hidden="true" /></Button>
                              <Button type="button" variant="ghost" size="icon" aria-label={`Remove row ${index + 1}`} onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))}><Trash2 aria-hidden="true" /></Button>
                            </div>
                          </div>
                        ))}
                        <div className="flex gap-2">
                          <Button type="button" size="lg" className="h-11 min-w-0 flex-1 bg-teal-700 text-sm text-white hover:bg-teal-800" onClick={() => {
                            const id = nextId.current++
                            setRows((current) => [...current, { id, tag: "", label: "" }])
                          }}>
                            <Plus aria-hidden="true" /> Add entry
                          </Button>
                          <Button type="button" size="lg" className="h-11 min-w-0 flex-1 text-sm" disabled={!output} onClick={handleCopy}>
                            <Copy aria-hidden="true" /> Copy sign text
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Need a starting point?{" "}
                          <Button type="button" variant="link" className="h-auto p-0 text-sm font-bold" onClick={() => setCommonEntriesOpen(true)}>
                            Use common entries
                          </Button>
                        </p>
                        <p className="text-xs text-muted-foreground">Blank rows are ignored. Tags cannot contain colons; rows cannot contain formatting tags or line breaks.</p>
                        {!output && rows.some((row) => row.tag.trim() || row.label.trim()) && <p role="status" className="text-sm text-destructive">Check that each entry has a tag and contains no unsupported formatting or line breaks.</p>}
                      </section>

                      <details className="group border border-border">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3 text-sm font-medium focus-visible:outline focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                          <span>Import existing sign text{automaticImport && " (automatic override on)"}</span>
                          <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="space-y-2 border-t border-border p-3">
                          <label htmlFor={importId} className="sr-only">Import existing sign text</label>
                          <p className="text-xs text-muted-foreground">Put each label and colon on one line, followed by its portal tag on the next. Older tag-first text must be reordered before importing.</p>
                          <Textarea id={importId} value={importText} onChange={(event) => {
                            const text = event.currentTarget.value
                            setImportText(text)
                            if (automaticImport) handleImport(text, true)
                            else setImportError("")
                          }} placeholder={"<color=#fff><size=4>silver:\\ndraven\\nmoder:\\ndraven2"} className="min-h-20 normal-case" aria-invalid={!!importError} aria-describedby={importError ? `${importId}-error` : undefined} />
                          {importError && <p id={`${importId}-error`} role="alert" className="text-sm text-destructive">{importError} Current entries were not changed.</p>}
                          <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="outline" onClick={() => handleImport(importText, false)}>Replace entries with imported text</Button>
                            <Button type="button" variant={automaticImport ? "secondary" : "outline"} aria-pressed={automaticImport} onClick={() => {
                              if (automaticImport) setAutomaticImport(false)
                              else setConfirmAutomaticImport(true)
                            }}>
                              Automatic override: {automaticImport ? "On" : "Off"}
                            </Button>
                          </div>
                          {automaticImport && <p className="text-xs text-muted-foreground">Valid changes to the import text immediately replace your saved entries. Invalid text leaves them unchanged.</p>}
                        </div>
                      </details>

                      <details className="group border border-border">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3 text-sm font-medium focus-visible:outline focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                          Code Preview &amp; Sign Preview
                          <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="space-y-2 border-t border-border p-3">
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="min-w-0 space-y-2">
                              <label htmlFor={previewId} className="block text-sm font-medium">Code Preview</label>
                              <Textarea id={previewId} readOnly value={output} placeholder="Add a valid portal tag to preview the copied text." className="min-h-40 font-mono normal-case" />
                            </div>
                            <div className="min-w-0 space-y-2">
                              <h3 className="text-sm font-medium">Sign Preview</h3>
                              <div className="min-h-40 overflow-auto border-8 border-[#4b2d1b] bg-[#99633b] p-3 text-center">
                                {formatted ? (
                                  <div
                                    className="whitespace-pre-wrap break-words leading-tight normal-case"
                                    style={{ color: `#${color}`, fontSize: `${getPortalPreviewFontSize(size)}px`, textAlign: alignment }}
                                  >
                                    {rows.filter((row) => row.tag.trim() || row.label.trim()).map((row, index) => (
                                      <Fragment key={row.id}>
                                        {index > 0 && (extraSpacing ? "\n\n" : "\n")}
                                        <span style={{ color: `#${labelColor}` }}>{row.label.trim()}</span>
                                        {`:\n${row.tag.trim()}`}
                                      </Fragment>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-sm text-white">Add a valid portal tag to preview the sign.</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">Sign preview is an approximation; the in-game appearance may differ.</p>
                        </div>
                      </details>
                    </div>
                  )}
                </Tabs.Panel>
              ))}
            </Tabs.Root>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-2 sm:px-6">
            <span className="text-xs text-muted-foreground">JSON contains merged entries only.</span>
            <input ref={masterFileRef} type="file" accept=".json,application/json" className="hidden" onChange={(event) => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ""
              if (file) void readMasterFile(file)
            }} />
            <Button type="button" size="xs" variant="outline" onClick={() => masterFileRef.current?.click()}>Import JSON</Button>
            <Button type="button" size="xs" variant="outline" onClick={exportMasterList}>Export JSON</Button>
          </div>
          <Dialog.Root open={pendingMasterImport !== null} onOpenChange={(open) => {
            if (!open) setPendingMasterImport(null)
          }}>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/60" />
              <Dialog.Popup className="fixed top-1/2 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-4 border border-border bg-background p-5 text-foreground normal-case shadow-xl outline-none">
                <Dialog.Title className="text-lg font-semibold">Replace all lists?</Dialog.Title>
                <Dialog.Description className="text-sm text-muted-foreground">
                  Importing replaces all current lists with one merged list. Existing list names and settings will be lost; the JSON contains entries only.
                </Dialog.Description>
                <div className="flex flex-wrap justify-end gap-2">
                  <Dialog.Close render={<Button type="button" variant="outline" />}>Cancel</Dialog.Close>
                  <Button type="button" variant="destructive" onClick={replaceWithMasterList}>Replace all lists</Button>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
          <Dialog.Root open={deleteListOpen} onOpenChange={setDeleteListOpen}>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/60" />
              <Dialog.Popup className="fixed top-1/2 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-4 border border-border bg-background p-5 text-foreground normal-case shadow-xl outline-none">
                <Dialog.Title className="text-lg font-semibold">Remove {activeList.name}?</Dialog.Title>
                <Dialog.Description className="text-sm text-muted-foreground">
                  This permanently removes this list and its saved entries and settings.
                </Dialog.Description>
                <div className="flex flex-wrap justify-end gap-2">
                  <Dialog.Close render={<Button type="button" variant="outline" />}>Cancel</Dialog.Close>
                  <Button type="button" variant="destructive" onClick={deleteActiveList}>Remove list</Button>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
          <Dialog.Root open={commonEntriesOpen} onOpenChange={setCommonEntriesOpen}>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/60" />
              <Dialog.Popup className="fixed top-1/2 left-1/2 z-[80] max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-4 overflow-y-auto border border-border bg-background p-5 text-foreground normal-case shadow-xl outline-none">
                <Dialog.Title className="text-lg font-semibold">Use common entries</Dialog.Title>
                <Dialog.Description className="text-sm text-muted-foreground">
                  Add these entries and update matching tags, or replace the entire list. Replacing all removes your existing entries.
                </Dialog.Description>
                <ul className="space-y-1 text-sm">
                  {COMMON_ENTRIES.map(({ tag, label }) => <li key={tag}>{label}: {tag}</li>)}
                </ul>
                <p className="text-xs text-muted-foreground">Matching ignores case and surrounding spaces. All matching entries will have their labels replaced.</p>
                <div className="flex flex-wrap justify-end gap-2">
                  <Dialog.Close render={<Button type="button" variant="outline" />}>Cancel</Dialog.Close>
                  <Button type="button" variant="secondary" onClick={() => applyCommonEntries(false)}>Add / update matches</Button>
                  <Button type="button" variant="destructive" onClick={() => applyCommonEntries(true)}>Replace all</Button>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
          <Dialog.Root open={confirmAutomaticImport} onOpenChange={setConfirmAutomaticImport}>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/60" />
              <Dialog.Popup className="fixed top-1/2 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-4 border border-border bg-background p-5 text-foreground normal-case shadow-xl outline-none">
                <Dialog.Title className="text-lg font-semibold">Enable automatic override?</Dialog.Title>
                <Dialog.Description className="text-sm text-muted-foreground">
                  Each valid change to the import text will immediately replace your portal entries and save the replacement. This can overwrite your current list. Invalid text will not replace it.
                </Dialog.Description>
                <div className="flex flex-wrap justify-end gap-2">
                  <Dialog.Close render={<Button type="button" variant="outline" />}>Cancel</Dialog.Close>
                  <Button type="button" onClick={() => {
                    setAutomaticImport(true)
                    setConfirmAutomaticImport(false)
                  }}>Enable automatic override</Button>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
