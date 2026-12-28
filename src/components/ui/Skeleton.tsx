import { cn } from '@/utils/cn'

/** Grey pulsing placeholder shown while data loads. */
export default function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-md', className)} aria-hidden="true" />
}
