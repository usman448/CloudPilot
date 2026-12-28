import Toggle from '@/components/ui/Toggle'

interface ToggleRowProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** "Auto-rollback on failed health check  [switch]" */
export default function ToggleRow({ label, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span>{label}</span>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  )
}
