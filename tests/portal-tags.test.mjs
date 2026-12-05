import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import ts from "typescript"

const source = await readFile(new URL("../src/features/sign-builder/portal-tags.ts", import.meta.url), "utf8")
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText
const { createPortalMasterList, formatPortalTags, getPortalPreviewFontSize, mergePortalTags, parsePortalMasterList, parsePortalTags, parseStoredPortalLists, parseStoredPortalTags, restorePortalLists, withPortalAlignment } = await import(
  `data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`
)
const parse = (input) => parsePortalTags(input, 2, 64)

test("imports tagged sign text with literal and physical line breaks", () => {
  assert.deepEqual(parse("<color=#fff><size=4>draven: silver\\n\n  draven2: moder\\n\n  draven3: ?\\n"), {
    ok: true,
    color: "fff",
    labelColor: null,
    size: 4,
    alignment: "center",
    entries: [
      { tag: "draven", label: "silver" },
      { tag: "draven2", label: "moder" },
      { tag: "draven3", label: "?" },
    ],
  })
})

test("serializes rows as literal newline separators and round-trips", () => {
  const entries = [{ tag: "draven", label: "silver" }, { tag: "other", label: "a: b" }]
  const formatted = formatPortalTags(entries)
  assert.equal(formatted, "draven: <color=#888>silver</color>\\nother: <color=#888>a: b</color>")
  assert.deepEqual(parse(`<color=#ffffff><size=2>${formatted}`), {
    ok: true, color: "ffffff", labelColor: "888", size: 2, alignment: "center", entries,
  })
})

test("extra spacing puts labels on the next line and one blank line between entries", () => {
  const entries = [{ tag: "draven", label: "silver: ore" }, { tag: "other", label: "" }]
  const formatted = formatPortalTags(entries, true)
  assert.equal(formatted, "draven:\\n<color=#888>silver: ore</color>\\n\\nother:\\n<color=#888></color>")
  assert.deepEqual(parsePortalTags(`<color=#fff><size=2>${formatted}`, 2, 64, true), {
    ok: true, color: "fff", labelColor: "888", size: 2, alignment: "center", entries,
  })
  assert.deepEqual(parsePortalTags("draven:\nsilver\n\nother:\nmoder", 2, 64, true), {
    ok: true, color: null, labelColor: null, size: null, alignment: "center",
    entries: [{ tag: "draven", label: "silver" }, { tag: "other", label: "moder" }],
  })
  assert.equal(parsePortalTags("draven:\\nsilver\\nother:\\nmoder", 2, 64, true).ok, false)
  assert.equal(parsePortalTags("draven:\\n<b>silver</b>", 2, 64, true).ok, false)
})

test("imports label colors and rejects conflicting or malformed formatting", () => {
  assert.deepEqual(parse("<color=#833><align=left>draven: <color=#BBB>silver</color>\\nother: plain"), {
    ok: true, color: "833", labelColor: "BBB", size: null, alignment: "left",
    entries: [{ tag: "draven", label: "silver" }, { tag: "other", label: "plain" }],
  })
  assert.equal(parse("draven: <color=#fff>silver</color>\\nother: <color=#888>ore</color>").ok, false)
  assert.equal(parse("draven: <color=#fff>silver</color>\\nother: <color=#FFFFFF>ore</color>").ok, true)
  assert.equal(parse("draven: <color=#bbb>silver").ok, false)
  assert.equal(formatPortalTags([{ tag: "draven", label: "silver" }], false, "DB7"), "draven: <color=#DB7>silver</color>")
})

test("alignment tags round-trip and center omits the tag", () => {
  const text = "draven: silver"
  assert.equal(withPortalAlignment(text, "center"), text)
  for (const alignment of ["left", "right"]) {
    const formatted = withPortalAlignment(text, alignment)
    assert.equal(formatted, `<align=${alignment}>${text}`)
    assert.deepEqual(parse(`<color=#fff><size=2>${formatted}`), {
      ok: true, color: "fff", labelColor: null, size: 2, alignment,
      entries: [{ tag: "draven", label: "silver" }],
    })
  }
  assert.equal(parse("<align=center>draven: silver").alignment, "center")
  assert.equal(parse("<align=invalid>draven: silver").ok, false)
  assert.equal(parsePortalTags("<align=right>draven:\\nsilver", 2, 64, true).alignment, "right")
})

test("rejects unsupported formatting, malformed rows and out-of-range sizes", () => {
  for (const text of [
    "<color=red>draven: silver",
    "<color=#fff><size=65>draven: silver",
    "<color=#fff><size=1>draven: silver",
    "draven: <b>silver</b>",
    "draven: silver\\nbad row",
    "draven: silver\\n\\nother: label",
  ]) assert.equal(parse(text).ok, false, text)
})

test("ignores blank rows but rejects unrepresentable or missing tags", () => {
  assert.equal(formatPortalTags([{ tag: "", label: "" }, { tag: "draven", label: "silver" }]), "draven: <color=#888>silver</color>")
  for (const entries of [
    [{ tag: "", label: "silver" }],
    [{ tag: "dra:ven", label: "silver" }],
    [{ tag: "draven", label: "line\\nbreak" }],
    [{ tag: "draven", label: "<b>silver" }],
  ]) assert.equal(formatPortalTags(entries), null)
})

test("restores saved rows including unfinished edits and rejects damaged storage", () => {
  const entries = [{ tag: "draven", label: "silver" }, { tag: "", label: "unfinished" }]
  assert.deepEqual(parseStoredPortalTags(JSON.stringify(entries)), entries)
  assert.deepEqual(parseStoredPortalTags("[]"), [])
  for (const stored of ["{", "{}", '[{"tag":"draven"}]', '[{"tag":1,"label":"x"}]']) {
    assert.equal(parseStoredPortalTags(stored), null)
  }
})

test("validates saved lists independently without losing entries or settings", () => {
  const lists = [
    { name: "Home", entries: [{ tag: "center", label: "Stones" }], color: "fff", labelColor: "DB7", size: 2, alignment: "left", extraSpacing: true },
    { name: "Travel", entries: [], color: "123456", labelColor: "888", size: null, alignment: "center", extraSpacing: false },
  ]
  assert.deepEqual(parseStoredPortalLists(JSON.stringify(lists), 2, 64), lists)
  for (const invalid of [
    [], Array(5).fill(lists[0]), [{ ...lists[0], color: "red" }],
    [{ ...lists[0], size: 65 }], [{ ...lists[0], entries: [{ tag: 1 }] }], [{ ...lists[0], name: "" }], [{ ...lists[0], alignment: "invalid" }], [{ ...lists[0], labelColor: "nope" }],
  ]) assert.equal(parseStoredPortalLists(JSON.stringify(invalid), 2, 64), null)
  assert.deepEqual(restorePortalLists(JSON.stringify(lists), "broken", 2, 64), lists)
  const { name: _name, ...unnamed } = lists[0]
  assert.deepEqual(parseStoredPortalLists(JSON.stringify([unnamed]), 2, 64), [{ ...lists[0], name: "List 1" }])
  const { alignment: _alignment, ...unaligned } = lists[0]
  assert.deepEqual(parseStoredPortalLists(JSON.stringify([unaligned]), 2, 64), [{ ...lists[0], alignment: "center" }])
  const { labelColor: _labelColor, ...withoutLabelColor } = lists[0]
  assert.deepEqual(parseStoredPortalLists(JSON.stringify([withoutLabelColor]), 2, 64), [{ ...lists[0], labelColor: "888" }])
})

test("migrates the previous single list without overwriting invalid saved data", () => {
  const entries = [{ tag: "center", label: "Stones" }, { tag: "", label: "unfinished" }]
  const legacy = JSON.stringify(entries)
  assert.deepEqual(restorePortalLists(null, legacy, 2, 64), [
    { name: "List 1", entries, color: "fff", labelColor: "888", size: 2, alignment: "center", extraSpacing: false },
  ])
  assert.equal(restorePortalLists(null, "broken", 2, 64), null)
  assert.equal(restorePortalLists("broken", legacy, 2, 64), null)
})

test("master JSON combines all entries without discarding duplicates or unfinished rows", () => {
  const lists = [
    { entries: [{ tag: "base", label: "first" }, { tag: "", label: "unfinished" }] },
    { entries: [{ tag: "base", label: "second" }] },
  ]
  const master = createPortalMasterList(lists)
  assert.deepEqual(parsePortalMasterList(JSON.stringify(master)), [
    { tag: "base", label: "first" },
    { tag: "", label: "unfinished" },
    { tag: "base", label: "second" },
  ])
  for (const invalid of ["{", "[]", '{"format":"valheim-portal-tags","version":2,"entries":[]}', '{"format":"valheim-portal-tags","version":1,"entries":[{"tag":1}]}']) {
    assert.equal(parsePortalMasterList(invalid), null)
  }
})

test("scales the approximate sign preview from size 2 in four-size steps", () => {
  assert.equal(getPortalPreviewFontSize(2), 12)
  assert.equal(getPortalPreviewFontSize(5), 12)
  assert.equal(getPortalPreviewFontSize(6), 13)
  assert.equal(getPortalPreviewFontSize(64), 27)
  assert.equal(getPortalPreviewFontSize(null), 16)
})

test("merges presets, updating all matching tags without removing other entries", () => {
  const entries = [
    { tag: " CENTER ", label: "old" },
    { tag: "custom", label: "keep" },
    { tag: "center", label: "also old" },
  ]
  const presets = [
    { tag: "center", label: "Sacrificial Stones" },
    { tag: "base", label: "Base" },
  ]
  assert.deepEqual(mergePortalTags(entries, presets), [
    { tag: " CENTER ", label: "Sacrificial Stones" },
    { tag: "custom", label: "keep" },
    { tag: "center", label: "Sacrificial Stones" },
    { tag: "base", label: "Base" },
  ])
})
