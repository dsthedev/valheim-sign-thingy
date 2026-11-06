import { Select } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"

import { COLORS } from "@/features/sign-builder/data"

type ColorPickerProps = {
  selectedColor: string
  onSelectedColorChange: (color: string) => void
  compact?: boolean
}

export function ColorPicker({
  selectedColor,
  onSelectedColorChange,
  compact = false,
}: ColorPickerProps) {
  const activeColor =
    COLORS.find((color) => color.hex === selectedColor) ?? COLORS[0]

  return (
    <div className="flex items-center gap-2">
      <Select.Root
        value={activeColor.hex}
        onValueChange={(color) => {
          if (typeof color === "string") {
            onSelectedColorChange(color)
          }
        }}
      >
        <div className="flex items-center gap-2">
          <Select.Label
            className={
              compact ? "text-xs text-muted-foreground" : "text-sm font-medium"
            }
          >
            Sign color
          </Select.Label>
          <Select.Trigger
            aria-label="Sign text color"
            className="flex h-8 min-w-28 items-center justify-between gap-2 border border-input bg-background px-2 text-sm text-foreground outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="size-4 shrink-0 rounded-full border border-foreground/30"
                style={{ backgroundColor: `#${activeColor.hex}` }}
              />
              <span>{activeColor.name}</span>
            </span>
            <Select.Icon>
              <ChevronDown aria-hidden="true" className="size-4" />
            </Select.Icon>
          </Select.Trigger>
        </div>
        <Select.Portal>
          <Select.Positioner className="z-[60] outline-none" sideOffset={4}>
            <Select.Popup className="min-w-[var(--anchor-width)] border border-border bg-popover text-popover-foreground shadow-lg">
              <Select.List className="max-h-64 overflow-y-auto p-1">
                {COLORS.map((color) => (
                  <Select.Item
                    key={color.hex}
                    value={color.hex}
                    className="flex cursor-default items-center gap-2 px-2 py-1.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                  >
                    <Select.ItemIndicator className="w-4 shrink-0">
                      <Check aria-hidden="true" className="size-4" />
                    </Select.ItemIndicator>
                    <span
                      aria-hidden="true"
                      className="size-4 shrink-0 rounded-full border border-foreground/30"
                      style={{ backgroundColor: `#${color.hex}` }}
                    />
                    <Select.ItemText>{color.name}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  )
}
