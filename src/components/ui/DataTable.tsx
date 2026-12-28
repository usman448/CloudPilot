import type { ReactNode } from 'react'
import EmptyState from '@/components/ui/EmptyState'
import Skeleton from '@/components/ui/Skeleton'
import { cn } from '@/utils/cn'

export interface Column<T> {
  key: string
  header: string
  /** How to draw this column's cell for one row */
  render: (row: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  getRowKey: (row: T) => string
  /** If provided, rows become clickable (mouse and keyboard) */
  onRowClick?: (row: T) => void
  loading?: boolean
  emptyTitle?: string
  emptyMessage?: string
}

/**
 * One generic table for the whole app. Pages describe WHAT to show (columns);
 * this component decides HOW (header, hover, loading rows, empty state).
 */
export default function DataTable<T>({
  columns, rows, getRowKey, onRowClick, loading = false,
  emptyTitle = 'Nothing here yet', emptyMessage,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn('whitespace-nowrap border-b border-line px-2.5 py-2 text-[11px] font-medium text-muted', c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: 4 }).map((_, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key} className="border-b border-line/70 px-2.5 py-3"><Skeleton className="h-3 w-4/5" /></td>
                ))}
              </tr>
            ))}

          {!loading && rows.length === 0 && (
            <tr>
              <td colSpan={columns.length}><EmptyState title={emptyTitle} message={emptyMessage} /></td>
            </tr>
          )}

          {!loading &&
            rows.map((row) => (
              <tr
                key={getRowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={onRowClick ? (e) => e.key === 'Enter' && onRowClick(row) : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                className={cn(onRowClick && 'cursor-pointer hover:bg-accent/10')}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn('whitespace-nowrap border-b border-line/70 px-2.5 py-2.5', c.className)}>{c.render(row)}</td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}
