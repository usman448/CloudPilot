import { Check, Loader2 } from 'lucide-react'
import type { PipelineStep, PipelineStepState } from '@/types'
import { cn } from '@/utils/cn'

const stateLabel: Record<PipelineStepState, string> = {
  success: 'passed', failed: 'failed', running: 'in progress', pending: 'not started',
}

/** Circle styling per state: colours come from tokens, so both themes work. */
const circleClasses: Record<PipelineStepState, string> = {
  success: 'border-success bg-success-soft text-success',
  failed: 'border-danger bg-danger-soft text-danger',
  running: 'border-info bg-info-soft text-info',
  pending: 'border-line-strong text-muted',
}

function StepIcon({ state }: { state: PipelineStepState }) {
  if (state === 'success') return <Check size={16} strokeWidth={3} aria-hidden="true" />
  if (state === 'failed') return <span className="text-[15px] font-bold leading-none" aria-hidden="true">!</span>
  if (state === 'running') return <Loader2 size={16} className="animate-spin" aria-hidden="true" />
  return null // pending: an empty ring
}

/** The CI/CD timeline: one circle per stage with its name and duration. Purely presentational. */
export default function DeploymentPipeline({ steps }: { steps: PipelineStep[] }) {
  return (
    <ol className="grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-4 xl:grid-cols-8">
      {steps.map((step) => (
        <li key={step.name} className="flex flex-col items-center gap-1 text-center">
          <span className={cn('flex h-[34px] w-[34px] items-center justify-center rounded-full border-2', circleClasses[step.state])}>
            <StepIcon state={step.state} />
          </span>
          <span className="text-[12px] font-semibold leading-tight">
            {step.name}
            <span className="sr-only"> ({stateLabel[step.state]})</span>
          </span>
          <span className="text-[11px] text-muted">{step.duration}</span>
        </li>
      ))}
    </ol>
  )
}
