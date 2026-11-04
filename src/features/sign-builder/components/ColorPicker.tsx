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
    COLORS.find((color) => color.hex === selectedColor)?.hex ?? COLORS[0].hex
  const swatchSize = compact ? "size-4" : "size-8"

  return (
    <div
      className={compact ? "min-w-0 overflow-x-auto py-1" : "space-y-2"}
      role="group"
      aria-label="Sign text color"
    >
      {!compact && <p className="text-sm font-medium">Sign color</p>}
      <div className="flex w-max items-center gap-1.5 sm:gap-2">
        {COLORS.map((color) => {
          const selected = color.hex === activeColor

          return (
            <button
              key={color.hex}
              type="button"
              title={`${color.name} (#${color.hex})`}
              aria-label={`${color.name} color`}
              aria-pressed={selected}
              onClick={() => onSelectedColorChange(color.hex)}
              className={`${swatchSize} shrink-0 rounded-full border border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${selected ? "ring-2 ring-ring ring-offset-2" : ""}`}
              style={{ backgroundColor: `#${color.hex}` }}
            />
          )
        })}
      </div>
    </div>
  )
}