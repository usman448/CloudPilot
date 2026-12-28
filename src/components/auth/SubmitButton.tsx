import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

interface SubmitButtonProps {
  loading: boolean
  loadingLabel: string
  children: ReactNode
}

/** Full-width primary button that swaps its label for a spinner while the request runs. */
export default function SubmitButton({ loading, loadingLabel, children }: SubmitButtonProps) {
  return (
    <button type="submit" disabled={loading} className="btn-primary w-full !py-3 text-[14px]" aria-busy={loading}>
      {loading ? (
        <>
          <Loader2 size={16} className="animate-spin-fast" aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </button>
  )
}
