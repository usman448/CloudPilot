import type { SelectHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

/** A native <select> styled like our inputs (native = accessible and mobile-friendly). */
export default function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn('input', className)} {...rest}>
      {children}
    </select>
  )
}
