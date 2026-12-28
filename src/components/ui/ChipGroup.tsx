import { cn } from '@/utils/cn'

interface ChipGroupProps<T extends string> {
  label: string
  value: T
  options: readonly T[]
  onChange: (value: T) => void
}

/** A row of pill buttons where exactly one is selected (e.g. "All levels | Errors | Warnings"). */
export default function ChipGroup<T extends string>({ label, value, options, onChange }: ChipGroupProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option === value
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option)}
            className={cn('btn-ghost !px-3 !py-1.5 text-[12px]', selected && '!border-accent bg-accent/15')}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
