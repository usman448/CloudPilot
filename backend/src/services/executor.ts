import type { LogLevel } from '@prisma/client'
import { env } from '../config/env.js'
import { rand, sleep } from '../utils/misc.js'

/**
 * PIPELINE EXECUTOR — the seam for real integrations.
 * Today only SimulatedExecutor exists: it sleeps and writes plausible log lines. Nothing is built,
 * pushed or deployed. To add real AWS / GitHub Actions support later, implement this interface
 * (e.g. GithubActionsExecutor, AwsEc2Executor) and swap it in `pipeline.ts`.
 */
export interface StepContext {
  deploymentId: number
  projectId: string
  stepName: string
  hostPort: number | null
  containerPort: number
  envVars: Record<string, string>
  /** Writes a log line to the deployment's persistent log immediately (for long-running steps) */
  log: (level: LogLevel, message: string, accent?: boolean) => Promise<void>
  projectName: string
  environment: 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION'
  repoUrl: string
  branch: string
  commit: string
  imageTag: string
  healthEndpoint: string
  isRollback: boolean
  /** When true this step must fail */
  fail: boolean
}

export interface LogLine {
  level: LogLevel
  message: string
  accent?: boolean
}

export interface StepResult {
  ok: boolean
  logs: LogLine[]
  /** Real commit hash discovered during checkout */
  commit?: string
  /** Where the app is reachable after deploying, e.g. "localhost:8081" */
  host?: string
}

export interface PipelineExecutor {
  readonly name: string
  runStep(ctx: StepContext): Promise<StepResult>
  /** Called once when a deployment ends (success or failure): clean up temp files */
  finish?(deploymentId: number): Promise<void>
}

export const PIPELINE_STEPS = [
  'Code Checkout',
  'Install Dependencies',
  'Run Tests',
  'Build Application',
  'Build Docker Image',
  'Push Image to Registry',
  'Deploy to Server',
  'Health Check',
] as const

/** Steps a random simulated failure may hit. */
export const FAILABLE_STEPS = ['Run Tests', 'Build Docker Image', 'Deploy to Server', 'Health Check'] as const
/** A failure at these steps leaves the environment unhealthy (the app was already being replaced). */
export const IMPACTS_ENVIRONMENT = new Set<string>(['Deploy to Server', 'Health Check'])
/** On a rollback these steps just reuse the previously built image. */
const REUSED_ON_ROLLBACK = new Set<string>([
  'Code Checkout', 'Install Dependencies', 'Run Tests', 'Build Application', 'Build Docker Image', 'Push Image to Registry',
])

const short = (e: StepContext['environment']) => (e === 'PRODUCTION' ? 'prod' : e === 'STAGING' ? 'staging' : 'dev')

export class SimulatedExecutor implements PipelineExecutor {
  readonly name = 'simulated'

  async runStep(c: StepContext): Promise<StepResult> {
    const base = env.PIPELINE_STEP_MS
    const reuse = c.isRollback && REUSED_ON_ROLLBACK.has(c.stepName)
    await sleep(reuse ? Math.round(base * 0.15) : Math.round(base * (0.6 + Math.random() * 0.8)))

    if (reuse) return { ok: true, logs: [{ level: 'INFO', message: `${c.stepName} skipped · rollback reuses ${c.imageTag}` }] }

    switch (c.stepName) {
      case 'Code Checkout':
        return { ok: true, logs: [{ level: 'INFO', message: `Checked out ${c.branch}@${c.commit} from ${c.repoUrl}` }] }
      case 'Install Dependencies':
        return { ok: true, logs: [{ level: 'INFO', message: `Dependencies installed · ${rand(180, 620)} packages` }] }
      case 'Run Tests': {
        const total = rand(120, 180)
        if (c.fail) {
          const failed = rand(1, 4)
          return {
            ok: false,
            logs: [
              { level: 'ERROR', message: `Tests failed · ${failed} of ${total}` },
              { level: 'ERROR', message: 'Pipeline stopped: Run Tests failed' },
            ],
          }
        }
        return { ok: true, logs: [{ level: 'INFO', message: `Tests passed · ${total} of ${total}` }] }
      }
      case 'Build Application':
        return { ok: true, logs: [{ level: 'INFO', message: 'Application build completed' }] }
      case 'Build Docker Image':
        if (c.fail) {
          return {
            ok: false,
            logs: [
              { level: 'ERROR', message: 'docker build exited with code 1' },
              { level: 'ERROR', message: 'Pipeline stopped: Build Docker Image failed' },
            ],
          }
        }
        return { ok: true, logs: [{ level: 'INFO', message: `Docker build completed in ${rand(40, 90)}s` }] }
      case 'Push Image to Registry':
        return { ok: true, logs: [{ level: 'INFO', message: `Pushing image ${c.imageTag}` }] }
      case 'Deploy to Server':
        if (c.fail) {
          return {
            ok: false,
            logs: [
              { level: 'INFO', message: `Deploying ${c.imageTag} to AWS EC2 (${short(c.environment)})`, accent: true },
              { level: 'ERROR', message: 'Container exited immediately (code 137)' },
              { level: 'ERROR', message: 'Deployment marked as failed' },
            ],
          }
        }
        return {
          ok: true,
          logs: [
            { level: 'INFO', message: `Deploying ${c.imageTag} to AWS EC2 (${short(c.environment)})`, accent: true },
            { level: 'INFO', message: 'Container started on port 3000' },
          ],
        }
      case 'Health Check':
        if (c.fail) {
          return {
            ok: false,
            logs: [
              { level: 'INFO', message: `GET ${c.healthEndpoint} → 503`, accent: true },
              { level: 'WARN', message: 'Retry 2/3 · no healthy response' },
              { level: 'ERROR', message: 'Health check failed after 30s' },
              { level: 'ERROR', message: 'Deployment marked as failed' },
            ],
          }
        }
        return {
          ok: true,
          logs: [
            { level: 'INFO', message: `GET ${c.healthEndpoint} → 200` },
            { level: 'INFO', message: `Health check passed · ${c.imageTag} is live` },
          ],
        }
      default:
        return { ok: true, logs: [] }
    }
  }
}

