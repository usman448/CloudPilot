import { Check, ChevronDown } from 'lucide-react'
import Dropdown from '@/components/ui/Dropdown'
import { cn } from '@/utils/cn'

interface FilterDropdownProps<T extends string> {
  label: string
  value: T
  options: readonly T[]
  onChange: (value: T) => void
}

/** Pill button "Status: All" that opens a list of choices. Generic: works with any string union. */
export default function FilterDropdown<T extends string>({ label, value, options, onChange }: FilterDropdownProps<T>) {
  return (
    <Dropdown
      align="left"
      panelClassName="min-w-[160px] !rounded-[14px]"
      trigger={({ open, toggle }) => (
        <button
          type="button" onClick={toggle} aria-haspopup="menu" aria-expanded={open}
          className="btn-ghost !px-3 !py-1.5 text-[12px]"
        >
          {label}: {value}
          <ChevronDown size={14} className={cn('transition-transform', open && 'rotate-180')} />
        </button>
      )}
    >
      {({ close }) => (
        <ul className="py-1">
          {options.map((option) => (
            <li key={option}>
              <button
                type="button" role="menuitemradio" aria-checked={option === value}
                onClick={() => { onChange(option); close() }}
                className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left menu-item"
              >
                {option}
                {option === value && <Check size={14} className="text-accent" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dropdown>
  )
}
