import { Search } from 'lucide-react'
import { cn } from '@/utils/cn'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** 'search' = the topbar's pill shape with a magnifier; 'field' = normal input corners */
  shape?: 'field' | 'search'
  className?: string
  ariaLabel?: string
}

/** A controlled text input: the parent owns `value`, this just reports changes. */
export default function SearchBar({
  value, onChange, placeholder = 'Search', shape = 'field', className, ariaLabel = 'Search',
}: SearchBarProps) {
  const input = (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={cn('input', shape === 'search' && '!rounded-search !py-2.5', className)}
    />
  )
  if (shape !== 'search') return input
  return (
    <div className="field">
      <Search size={16} className="field-icon" aria-hidden="true" />
      {input}
    </div>
  )
}
