import { cn } from '@/utils/cn'

interface LogoProps {
  /** Text colour class. White on the dark sidebar, normal text colour elsewhere. */
  textClassName?: string
}

export default function Logo({ textClassName = 'text-white' }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="logo-mark h-7 w-7 rounded-[9px] bg-logo shadow-logo" aria-hidden="true" />
      <span className={cn('font-logo text-[21px] font-bold', textClassName)}>CloudPilot</span>
    </div>
  )
}
