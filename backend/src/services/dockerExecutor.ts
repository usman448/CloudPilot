import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { access, mkdir, rm, statfs } from 'node:fs/promises'
import path from 'node:path'
import { env } from '../config/env.js'
import { clamp, sleep } from '../utils/misc.js'
import type { LogLine, PipelineExecutor, StepContext, StepResult } from './executor.js'

/*
 * REAL executor (EXECUTOR=docker). On the machine running this API it does:
 *   git clone -> docker build -> (optional docker push) -> docker run -> HTTP health check.
 * Requirements: git and docker in PATH, the Docker daemon running, and a Dockerfile at the repo root.
 * Commands are started WITHOUT a shell (argument arrays), and user input is validated first, so project
 * fields cannot inject shell commands. Note: a Dockerfile runs arbitrary code, so only deploy repos you trust.
 */

const REPO_RE = /^github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/
const BRANCH_RE = /^[A-Za-z0-9_][A-Za-z0-9_./-]*$/
const ENV_KEY_RE = /^[A-Za-z_][A-Za-z0-9_]*$/
const REUSED_ON_ROLLBACK = new Set(['Install Dependencies', 'Run Tests', 'Build Application', 'Build Docker Image', 'Push Image to Registry'])

export const containerName = (projectId: string, environment: string) => `cloudpilot-${projectId}-${environment.toLowerCase()}`

interface RunResult { code: number; lines: string[] }

function run(
  cmd: string,
  args: string[],
  opts: { cwd?: string; onLine?: (line: string) => void; timeoutMs?: number } = {},
): Promise<RunResult> {
  return new Promise((resolve) => {
    const lines: string[] = []
    let child: ChildProcessWithoutNullStreams
    try {
      child = spawn(cmd, args, { cwd: opts.cwd, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }, windowsHide: true })
    } catch (err) {
      return resolve({ code: 127, lines: [String(err)] })
    }
    const push = (chunk: Buffer) => {
      for (const raw of chunk.toString().split(/\r?\n/)) {
        const line = mask(raw).trimEnd()
        if (!line) continue
        lines.push(line)
        opts.onLine?.(line)
      }
    }
    child.stdout.on('data', push)
    child.stderr.on('data', push)
    const timer = opts.timeoutMs ? setTimeout(() => child.kill('SIGKILL'), opts.timeoutMs) : null
    child.on('error', (err: NodeJS.ErrnoException) => {
      lines.push(err.code === 'ENOENT' ? `"${cmd}" was not found. Install it and make sure it is in PATH.` : String(err))
      resolve({ code: 127, lines })
    })
    child.on('close', (code) => {
      if (timer) clearTimeout(timer)
      resolve({ code: code ?? 1, lines })
    })
  })
}

/** Never let the GitHub token reach logs. */
const mask = (line: string) => (env.GITHUB_TOKEN ? line.split(env.GITHUB_TOKEN).join('***') : line)

const tail = (lines: string[], n = 15): LogLine[] => lines.slice(-n).map((message) => ({ level: 'ERROR' as const, message }))
const fail = (message: string, lines: string[] = []): StepResult => ({ ok: false, logs: [{ level: 'ERROR', message }, ...tail(lines)] })

export class DockerExecutor implements PipelineExecutor {
  readonly name = 'docker'
  private workDirs = new Map<number, string>()

  async runStep(c: StepContext): Promise<StepResult> {
    const reuse = c.isRollback && REUSED_ON_ROLLBACK.has(c.stepName)
    if (reuse) return { ok: true, logs: [{ level: 'INFO', message: `${c.stepName} skipped · rollback reuses image ${c.imageTag}` }] }

    switch (c.stepName) {
      case 'Code Checkout': return c.isRollback ? this.ensureImage(c) : this.checkout(c)
      case 'Install Dependencies':
        return { ok: true, logs: [{ level: 'INFO', message: 'Dependencies are installed inside the Docker build (see your Dockerfile)' }] }
      case 'Run Tests':
        return { ok: true, logs: [{ level: 'WARN', message: 'Tests skipped: CloudPilot does not run tests yet. Run them in your own CI or inside the Dockerfile build' }] }
      case 'Build Application':
        return { ok: true, logs: [{ level: 'INFO', message: 'Application is built as part of the Docker image build' }] }
      case 'Build Docker Image': return this.build(c)
      case 'Push Image to Registry': return this.push(c)
      case 'Deploy to Server': return this.deploy(c)
      case 'Health Check': return this.healthCheck(c)
      default: return { ok: true, logs: [] }
    }
  }

  async finish(deploymentId: number): Promise<void> {
    const dir = this.workDirs.get(deploymentId)
    this.workDirs.delete(deploymentId)
    if (dir) await rm(dir, { recursive: true, force: true }).catch(() => undefined)
  }

  private async ensureImage(c: StepContext): Promise<StepResult> {
    const inspect = await run('docker', ['image', 'inspect', c.imageTag])
    if (inspect.code === 0) return { ok: true, logs: [{ level: 'INFO', message: `Rollback: image ${c.imageTag} found locally` }] }
    if (env.DOCKER_PUSH && env.DOCKER_REGISTRY) {
      const remote = `${env.DOCKER_REGISTRY}/${c.imageTag}`
      const pull = await run('docker', ['pull', remote])
      if (pull.code === 0) {
        await run('docker', ['tag', remote, c.imageTag])
        return { ok: true, logs: [{ level: 'INFO', message: `Rollback: pulled ${remote}` }] }
      }
    }
    return fail(`Rollback failed: image ${c.imageTag} is not available on this machine`, inspect.lines)
  }

  private async checkout(c: StepContext): Promise<StepResult> {
    if (!REPO_RE.test(c.repoUrl)) return fail(`Repository must look like github.com/owner/repo (got "${c.repoUrl}")`)
    if (!BRANCH_RE.test(c.branch)) return fail(`Invalid branch name "${c.branch}"`)

    const dir = path.resolve(env.WORKSPACE_DIR, `${c.projectId}-${c.deploymentId}`)
    this.workDirs.set(c.deploymentId, dir)
    await rm(dir, { recursive: true, force: true })
    await mkdir(path.dirname(dir), { recursive: true })

    const auth = env.GITHUB_TOKEN ? `x-access-token:${env.GITHUB_TOKEN}@` : ''
    const clone = await run('git', ['clone', '--depth', '1', '--branch', c.branch, `https://${auth}${c.repoUrl}.git`, dir], { timeoutMs: 180_000 })
    if (clone.code !== 0) {
      // Tell "can't reach GitHub" (internet/DNS/VPN) apart from "not allowed" (private repo, missing token).
      const output = clone.lines.join(' ')
      const network = /could not resolve host|failed to connect|timed out|connection (reset|refused)|unable to access/i.test(output) && !/\b40[134]\b|authentication failed|not found/i.test(output)
      const hint = network
        ? 'Cannot reach github.com from this machine (internet, DNS, VPN or firewall). Check your connection and try again'
        : 'For a private repo set GITHUB_TOKEN on the server, and check the repo URL and branch name'
      return fail(`git clone failed for ${c.repoUrl}@${c.branch}. ${hint}`, clone.lines)
    }
    const rev = await run('git', ['rev-parse', '--short', 'HEAD'], { cwd: dir })
    const commit = rev.lines[0] ?? c.commit
    try {
      await access(path.join(dir, 'Dockerfile'))
    } catch {
      return fail('No Dockerfile found in the repository root. Add one (see backend/README.md for examples)')
    }
    return { ok: true, commit, logs: [{ level: 'INFO', message: `Checked out ${c.branch}@${commit} from ${c.repoUrl}` }] }
  }

  private async build(c: StepContext): Promise<StepResult> {
    const dir = this.workDirs.get(c.deploymentId)
    if (!dir) return fail('Source code is missing (checkout did not run)')
    let streamed = 0
    const result = await run('docker', ['build', '--progress=plain', '-t', c.imageTag, '.'], {
      cwd: dir,
      timeoutMs: 20 * 60_000,
      onLine: (line) => {
        if (streamed++ < 400) void c.log('INFO', line)
      },
    })
    if (result.code !== 0) return fail('docker build failed', result.lines)
    return { ok: true, logs: [{ level: 'INFO', message: `Docker image built: ${c.imageTag}` }] }
  }

  private async push(c: StepContext): Promise<StepResult> {
    if (!env.DOCKER_PUSH || !env.DOCKER_REGISTRY) {
      return { ok: true, logs: [{ level: 'INFO', message: 'Registry push skipped (DOCKER_PUSH is off): image stays on this machine' }] }
    }
    const remote = `${env.DOCKER_REGISTRY}/${c.imageTag}`
    const tag = await run('docker', ['tag', c.imageTag, remote])
    if (tag.code !== 0) return fail('docker tag failed', tag.lines)
    const push = await run('docker', ['push', remote], { timeoutMs: 15 * 60_000 })
    if (push.code !== 0) return fail(`docker push to ${remote} failed (are you logged in? run "docker login")`, push.lines)
    return { ok: true, logs: [{ level: 'INFO', message: `Pushed ${remote}` }] }
  }

  private async deploy(c: StepContext): Promise<StepResult> {
    if (!c.hostPort) return fail('No host port configured. Open the project and set "Host port" in Deploy settings')
    const name = containerName(c.projectId, c.environment)
    const envArgs = Object.entries(c.envVars)
      .filter(([k]) => ENV_KEY_RE.test(k))
      .flatMap(([k, v]) => ['-e', `${k}=${v}`])

    await c.log('INFO', `Deploying ${c.imageTag} with Docker as "${name}" on port ${c.hostPort}`, true)
    await run('docker', ['rm', '-f', name]) // replace the previous container (ignore "not found")
    const started = await run('docker', ['run', '-d', '--name', name, '--restart', 'unless-stopped', '-p', `${c.hostPort}:${c.containerPort}`, ...envArgs, c.imageTag])
    if (started.code !== 0) return fail('docker run failed', started.lines)
    return { ok: true, host: `localhost:${c.hostPort}`, logs: [{ level: 'INFO', message: `Container ${name} started (port ${c.hostPort} → ${c.containerPort})` }] }
  }

  private async healthCheck(c: StepContext): Promise<StepResult> {
    if (!c.hostPort) return fail('No host port configured')
    const url = `http://localhost:${c.hostPort}${c.healthEndpoint}`
    const deadline = Date.now() + env.HEALTH_TIMEOUT_MS
    let lastStatus = 'no response'
    let attempt = 0
    while (Date.now() < deadline) {
      attempt++
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(4000) })
        lastStatus = String(res.status)
        if (res.status < 400) {
          return { ok: true, logs: [{ level: 'INFO', message: `GET ${c.healthEndpoint} → ${res.status}` }, { level: 'INFO', message: `Health check passed · ${c.imageTag} is live at ${url}` }] }
        }
      } catch {
        lastStatus = 'connection refused / timeout'
      }
      if (attempt % 3 === 0) await c.log('WARN', `Health check retry ${attempt} · ${lastStatus}`)
      await sleep(2000)
    }
    const logs = await run('docker', ['logs', '--tail', '15', containerName(c.projectId, c.environment)])
    return {
      ok: false,
      logs: [
        { level: 'INFO', message: `GET ${c.healthEndpoint} → ${lastStatus}`, accent: true },
        { level: 'ERROR', message: `Health check failed after ${Math.round(env.HEALTH_TIMEOUT_MS / 1000)}s`, },
        { level: 'ERROR', message: 'Last container output:' },
        ...tail(logs.lines),
        { level: 'ERROR', message: 'Deployment marked as failed' },
      ],
    }
  }
}

/** Real metrics for monitoring: docker stats + an HTTP probe + host disk usage. Returns null if the container is not running. */
export async function collectDockerMetrics(projectId: string, environment: string, hostPort: number | null, healthEndpoint: string) {
  const stats = await run('docker', ['stats', '--no-stream', '--format', '{{.CPUPerc}}|{{.MemPerc}}', containerName(projectId, environment)], { timeoutMs: 15_000 })
  if (stats.code !== 0 || !stats.lines[0]) return null
  const [cpuRaw, memRaw] = stats.lines[0].split('|')
  const cpu = clamp(Math.round(parseFloat(cpuRaw)) || 0, 0, 100)
  const memory = clamp(Math.round(parseFloat(memRaw)) || 0, 0, 100)

  let healthy = false
  let responseMs = 0
  if (hostPort) {
    const t0 = Date.now()
    try {
      const res = await fetch(`http://localhost:${hostPort}${healthEndpoint}`, { signal: AbortSignal.timeout(4000) })
      healthy = res.status < 400
      responseMs = Date.now() - t0
    } catch {
      healthy = false
    }
  }
  let disk = 0
  try {
    const s = await statfs(path.resolve('.'))
    disk = Math.round((1 - Number(s.bavail) / Number(s.blocks)) * 100)
  } catch {
    // statfs not supported: leave 0
  }
  return { cpu, memory, disk, responseMs: healthy ? responseMs : 0, healthy }
}
