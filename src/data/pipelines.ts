import type { DeploymentStatus, PipelineStep } from '@/types'

/** The 8 stages of every CloudPilot deployment, in order, with typical durations. */
const PIPELINE_TEMPLATE: ReadonlyArray<{ name: string; duration: string }> = [
  { name: 'Code Checkout', duration: '4s' },
  { name: 'Install Dependencies', duration: '38s' },
  { name: 'Run Tests', duration: '1m 12s' },
  { name: 'Build Application', duration: '52s' },
  { name: 'Build Docker Image', duration: '1m 4s' },
  { name: 'Push Image to Registry', duration: '21s' },
  { name: 'Deploy to AWS EC2', duration: '47s' },
  { name: 'Health Check', duration: '30s' },
]

/**
 * SIMULATED: turns a deployment's status into its 8 pipeline steps.
 * A real backend would return the real steps from the GitHub Actions run.
 *   Successful -> every step passed       Failed  -> everything passed except Health Check
 *   Running    -> 5 done, 1 running       Queued  -> nothing started yet
 */
export function buildPipeline(status: DeploymentStatus): PipelineStep[] {
  const last = PIPELINE_TEMPLATE.length - 1
  const runningIndex = 5 // "Push Image to Registry" is in progress for Running deployments

  return PIPELINE_TEMPLATE.map(({ name, duration }, i): PipelineStep => {
    switch (status) {
      case 'Successful':
        return { name, duration, state: 'success' }
      case 'Failed':
        return { name, duration, state: i === last ? 'failed' : 'success' }
      case 'Running':
        if (i < runningIndex) return { name, duration, state: 'success' }
        if (i === runningIndex) return { name, duration: 'running', state: 'running' }
        return { name, duration: '—', state: 'pending' }
      case 'Queued':
        return { name, duration: '—', state: 'pending' }
    }
  })
}
