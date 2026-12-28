import type { Deployment, Environment, DeploymentKind } from '@prisma/client'
import { prisma } from '../db.js'
import { env } from '../config/env.js'
import { conflict, notFound } from '../utils/errors.js'
import { randomHex, sleep } from '../utils/misc.js'
import { FAILABLE_STEPS, IMPACTS_ENVIRONMENT, PIPELINE_STEPS } from './executor.js'
import { executor } from './executorFactory.js'
import { formatDeploymentId } from './mappers.js'

/*
 * BACKEND-DRIVEN DEPLOYMENT SIMULATION.
 * POST /deployments writes a QUEUED row + 8 PENDING steps, returns immediately (202), and runs the
 * pipeline in the background: QUEUED -> RUNNING -> SUCCESSFUL | FAILED. Every step change and log
 * line is stored in PostgreSQL, so the UI simply polls GET /deployments/:id.
 * Nothing real is deployed to AWS; see executor.ts for the integration seam.
 */

interface Initiator {
  id: string | null
  name: string
}

export interface CreateDeploymentInput {
  projectId: string
  environment: Environment
  kind: DeploymentKind
  initiator: Initiator
  simulateFailure?: boolean
  /** Rollback only: the earlier successful deployment to restore */
  rollbackTo?: Deployment
}

const versionOf = (tag: string) => tag.split(':')[1] ?? tag

/** 'cloud-api:v1.8.4' -> 'cloud-api:v1.8.5' */
function nextTag(latestTag: string | undefined, fallbackImage: string): string {
  const m = latestTag?.match(/^(.*):v(\d+)\.(\d+)\.(\d+)$/)
  if (!m) return `${fallbackImage}:v1.0.0`
  return `${m[1]}:v${m[2]}.${m[3]}.${Number(m[4]) + 1}`
}

export async function createDeployment(input: CreateDeploymentInput): Promise<Deployment & { project: { name: string } }> {
  const project = await prisma.project.findUnique({ where: { id: input.projectId } })
  if (!project) throw notFound('Project')
  const targetEnv = await prisma.projectEnvironment.findUnique({
    where: { projectId_name: { projectId: input.projectId, name: input.environment } },
  })
  if (!targetEnv) throw notFound('Environment')

  const active = await prisma.deployment.findFirst({
    where: { projectId: input.projectId, environment: input.environment, status: { in: ['QUEUED', 'RUNNING'] } },
    select: { id: true },
  })
  if (active) throw conflict(`${formatDeploymentId(active.id)} is still in progress for this environment. Wait for it to finish.`)

  let commit: string
  let imageTag: string
  if (input.kind === 'ROLLBACK' && input.rollbackTo) {
    commit = input.rollbackTo.commit
    imageTag = input.rollbackTo.imageTag
  } else {
    const latest = await prisma.deployment.findFirst({
      where: { projectId: input.projectId, kind: 'DEPLOY' },
      orderBy: { id: 'desc' },
      select: { imageTag: true },
    })
    commit = randomHex(7)
    imageTag = nextTag(latest?.imageTag, project.id)
  }
  const previousImageTag = targetEnv.currentImageTag ?? '—'

  const created = await prisma.$transaction(async (tx) => {
    const dep = await tx.deployment.create({
      data: {
        projectId: input.projectId,
        environment: input.environment,
        kind: input.kind,
        commit,
        imageTag,
        previousImageTag,
        status: 'QUEUED',
        initiatedById: input.initiator.id,
        initiatedByName: input.initiator.name,
        rollbackToId: input.rollbackTo?.id ?? null,
        simulateFailure: input.simulateFailure ?? false,
        steps: { create: PIPELINE_STEPS.map((name, position) => ({ name, position })) },
      },
      include: { project: { select: { name: true } } },
    })
    await tx.logEntry.createMany({
      data: [
        { projectId: project.id, deploymentId: dep.id, environment: input.environment, level: 'INFO', message: executor.name === 'docker' ? 'Docker pipeline: building and running on this machine (no AWS or GitHub Actions involved)' : 'SIMULATED pipeline: no real AWS or GitHub action is performed' },
        { projectId: project.id, deploymentId: dep.id, environment: input.environment, level: 'INFO', message: `Waiting for a free runner · ${imageTag}` },
      ],
    })
    await tx.activity.create({
      data: {
        projectId: project.id,
        text: input.kind === 'ROLLBACK'
          ? `${input.initiator.name} started a rollback to ${versionOf(imageTag)}`
          : `${input.initiator.name} started deployment ${versionOf(imageTag)}`,
      },
    })
    return dep
  })

  // Fire and forget: the HTTP request is already answered.
  void runPipeline(created.id).catch((err) => console.error(`[pipeline] ${formatDeploymentId(created.id)} crashed`, err))
  return created
}

async function runPipeline(id: number): Promise<void> {
  const dep = await prisma.deployment.findUnique({ where: { id }, include: { project: true } })
  if (!dep) return
  const log = (level: 'INFO' | 'WARN' | 'ERROR', message: string, accent = false) =>
    prisma.logEntry.create({ data: { projectId: dep.projectId, deploymentId: id, environment: dep.environment, level, message, accent } })

  // Decide up front whether (and where) this run fails. Random failures exist ONLY in the simulated executor.
  let failAt: string | null = null
  const simulated = executor.name === 'simulated'
  const randomFail = simulated && dep.kind === 'DEPLOY' && Math.random() < env.PIPELINE_FAILURE_RATE
  if ((simulated && dep.simulateFailure) || randomFail) failAt = FAILABLE_STEPS[Math.floor(Math.random() * FAILABLE_STEPS.length)]

  try {
    await sleep(Math.min(1500, Math.max(300, env.PIPELINE_STEP_MS / 2))) // time spent "queued"
    await prisma.deployment.update({ where: { id }, data: { status: 'RUNNING', startedAt: new Date() } })

    const steps = await prisma.deploymentStep.findMany({ where: { deploymentId: id }, orderBy: { position: 'asc' } })
    let failedStep: string | null = null
    let commit = dep.commit
    const rawEnv = dep.project.envVars
    const envVars: Record<string, string> = {}
    if (rawEnv && typeof rawEnv === 'object' && !Array.isArray(rawEnv)) {
      for (const [k, v] of Object.entries(rawEnv)) envVars[k] = String(v)
    }

    for (const step of steps) {
      const started = new Date()
      await prisma.deploymentStep.update({ where: { id: step.id }, data: { state: 'RUNNING', startedAt: started } })
      const result = await executor.runStep({
        deploymentId: id,
        projectId: dep.projectId,
        hostPort: dep.project.hostPort,
        containerPort: dep.project.containerPort,
        envVars,
        log: async (level, message, accent = false) => { await log(level, message, accent) },
        stepName: step.name,
        projectName: dep.project.name,
        environment: dep.environment,
        repoUrl: dep.project.repoUrl,
        branch: dep.project.branch,
        commit,
        imageTag: dep.imageTag,
        healthEndpoint: dep.project.healthEndpoint,
        isRollback: dep.kind === 'ROLLBACK',
        fail: step.name === failAt,
      })
      for (const line of result.logs) await log(line.level, line.message, line.accent)
      if (result.commit && result.commit !== commit) {
        commit = result.commit
        await prisma.deployment.update({ where: { id }, data: { commit } })
      }
      if (result.host) {
        await prisma.projectEnvironment.update({
          where: { projectId_name: { projectId: dep.projectId, name: dep.environment } },
          data: { host: result.host },
        })
      }
      const finished = new Date()
      await prisma.deploymentStep.update({
        where: { id: step.id },
        data: { state: result.ok ? 'SUCCESS' : 'FAILED', finishedAt: finished, durationMs: finished.getTime() - started.getTime() },
      })
      if (!result.ok) {
        failedStep = step.name
        break
      }
    }

    await executor.finish?.(id)
    if (failedStep) await finishFailed(id, failedStep)
    else await finishSuccessful(id)
  } catch (err) {
    await executor.finish?.(id)
    console.error(`[pipeline] ${formatDeploymentId(id)} error`, err)
    await log('ERROR', 'Pipeline crashed unexpectedly')
    await prisma.deploymentStep.updateMany({ where: { deploymentId: id, state: 'RUNNING' }, data: { state: 'FAILED' } })
    await prisma.deployment.update({ where: { id }, data: { status: 'FAILED', finishedAt: new Date() } })
  }
}

async function finishSuccessful(id: number) {
  const dep = await prisma.deployment.findUniqueOrThrow({ where: { id }, include: { project: true } })
  await prisma.$transaction([
    prisma.deployment.update({ where: { id }, data: { status: 'SUCCESSFUL', finishedAt: new Date() } }),
    prisma.projectEnvironment.update({
      where: { projectId_name: { projectId: dep.projectId, name: dep.environment } },
      data: { currentImageTag: dep.imageTag, health: 'HEALTHY' },
    }),
    prisma.activity.create({
      data: {
        projectId: dep.projectId,
        text: dep.kind === 'ROLLBACK'
          ? `${dep.initiatedByName} rolled back to ${versionOf(dep.imageTag)}`
          : `${dep.initiatedByName} deployed ${versionOf(dep.imageTag)}`,
      },
    }),
  ])
}

async function finishFailed(id: number, failedStep: string) {
  const dep = await prisma.deployment.findUniqueOrThrow({ where: { id }, include: { project: true } })
  const impacts = IMPACTS_ENVIRONMENT.has(failedStep)
  await prisma.$transaction(async (tx) => {
    await tx.deployment.update({ where: { id }, data: { status: 'FAILED', finishedAt: new Date() } })
    await tx.alert.create({
      data: {
        projectId: dep.projectId,
        title: dep.kind === 'ROLLBACK' ? 'Rollback failed' : 'Deployment failed',
        source: `${dep.project.name} · ${formatDeploymentId(id)}`,
        severity: 'CRITICAL',
      },
    })
    await tx.activity.create({
      data: { projectId: dep.projectId, text: `${dep.initiatedByName}’s deployment ${versionOf(dep.imageTag)} failed at ${failedStep}` },
    })
    if (impacts) {
      await tx.projectEnvironment.update({
        where: { projectId_name: { projectId: dep.projectId, name: dep.environment } },
        data: { health: 'UNHEALTHY', responseMs: 0 },
      })
      await tx.alert.create({
        data: { projectId: dep.projectId, title: 'Application unhealthy', source: `${dep.project.name} · ${dep.project.healthEndpoint}`, severity: 'CRITICAL' },
      })
    }
  }, { maxWait: 15_000, timeout: 30_000 })

  // Workspace setting "auto rollback": a failed deploy that broke the environment is rolled back automatically.
  if (impacts && dep.kind === 'DEPLOY') {
    const settings = await prisma.workspaceSettings.findUnique({ where: { id: 1 } })
    if (settings?.autoRollback) {
      const previous = await findRollbackTarget(dep)
      if (previous) {
        await prisma.logEntry.create({
          data: { projectId: dep.projectId, deploymentId: id, environment: dep.environment, level: 'WARN', message: `Auto-rollback enabled: restoring ${previous.imageTag}` },
        })
        await createDeployment({
          projectId: dep.projectId,
          environment: dep.environment,
          kind: 'ROLLBACK',
          initiator: { id: null, name: 'CloudPilot (auto-rollback)' },
          rollbackTo: previous,
        }).catch((err) => console.error('[pipeline] auto-rollback not started:', err))
      }
    }
  }
}

/** The most recent SUCCESSFUL deployment of the same project + environment that is older than `dep`. */
export function findRollbackTarget(dep: Pick<Deployment, 'id' | 'projectId' | 'environment'>) {
  return prisma.deployment.findFirst({
    where: { projectId: dep.projectId, environment: dep.environment, status: 'SUCCESSFUL', id: { lt: dep.id } },
    orderBy: { id: 'desc' },
  })
}

/** Server restarted mid-pipeline? Those runs can never finish, so mark them failed instead of stuck. */
export async function recoverInterrupted(): Promise<void> {
  const stuck = await prisma.deployment.findMany({ where: { status: { in: ['QUEUED', 'RUNNING'] } } })
  for (const d of stuck) {
    await prisma.$transaction([
      prisma.deploymentStep.updateMany({ where: { deploymentId: d.id, state: 'RUNNING' }, data: { state: 'FAILED' } }),
      prisma.logEntry.create({
        data: { projectId: d.projectId, deploymentId: d.id, environment: d.environment, level: 'ERROR', message: 'Pipeline interrupted by a server restart' },
      }),
      prisma.deployment.update({ where: { id: d.id }, data: { status: 'FAILED', finishedAt: new Date() } }),
    ])
  }
  if (stuck.length) console.log(`[pipeline] marked ${stuck.length} interrupted deployment(s) as failed`)
}
