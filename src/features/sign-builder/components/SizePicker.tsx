import { useId } from "react"

import { SIGN_SIZE_MAX, SIGN_SIZE_MIN } from "@/features/sign-builder/data"

type SizePickerProps = {
  selectedSize: number | null
  onSelectedSizeChange: (size: number | null) => void
  compact?: boolean
  minSize?: number
  maxSize?: number
}

export function SizePicker({
  selectedSize,
  onSelectedSizeChange,
  compact = false,
  minSize = SIGN_SIZE_MIN,
  maxSize = SIGN_SIZE_MAX,
}: SizePickerProps) {
  const inputId = useId()
  const sizes = Array.from(
    { length: maxSize - minSize + 1 },
    (_, index) => minSize + index,
  )

  return (
    <div className={`flex items-center gap-2 ${compact ? "py-1" : ""}`}>
      <label
        htmlFor={inputId}
        className={
          compact ? "text-xs text-muted-foreground" : "text-sm font-medium"
        }
      >
        Sign text size
      </label>
      <select
        id={inputId}
        value={selectedSize ?? "default"}
        onChange={(event) => {
          const value = event.currentTarget.value
          onSelectedSizeChange(value === "default" ? null : Number(value))
        }}
        className="h-8 border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
      >
        <option value="default">Default</option>
        {selectedSize !== null && (selectedSize < minSize || selectedSize > maxSize) && (
          <option value={selectedSize} disabled>
            {selectedSize} (existing)
          </option>
        )}
        {sizes.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </div>
  )
}
