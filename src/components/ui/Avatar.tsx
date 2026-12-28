import { cn } from '@/utils/cn'

interface AvatarProps {
  size?: number
  className?: string
}

/** Round gradient avatar (the mockup uses plain gradient circles, no photos). */
export default function Avatar({ size = 26, className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 rounded-full bg-avatar ring-2 ring-white/40 transition-transform duration-300 hover:scale-110', className)}
      style={{ width: size, height: size }}
    />
  )
}
