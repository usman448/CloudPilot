import 'dotenv/config'
import { z } from 'zod'

const bool = (def: boolean) =>
  z.enum(['true', 'false']).default(def ? 'true' : 'false').transform((v) => v === 'true')

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  COOKIE_SECURE: bool(false),
  TRUST_PROXY: bool(false),
  SESSION_TTL_HOURS: z.coerce.number().positive().default(12),
  REMEMBER_TTL_DAYS: z.coerce.number().positive().default(30),
  PIPELINE_STEP_MS: z.coerce.number().int().min(0).default(2500),
  PIPELINE_FAILURE_RATE: z.coerce.number().min(0).max(1).default(0.1),
  METRICS_SIMULATOR: bool(true),
  METRICS_INTERVAL_MS: z.coerce.number().int().min(1000).default(60000),
  ALLOW_DEMO_SEED: bool(false),
  // Self-service sign-up. First account ever becomes Admin; everyone after that is a Viewer until an Admin changes the role.
  ALLOW_SIGNUP: bool(true),
  // simulated = fake pipeline (demo). docker = REAL: git clone -> docker build -> docker run on this machine.
  EXECUTOR: z.enum(['simulated', 'docker']).default('simulated'),
  WORKSPACE_DIR: z.string().default('.cloudpilot-work'),
  GITHUB_TOKEN: z.string().optional(), // only needed for private repos; server-side only
  DOCKER_PUSH: bool(false),
  DOCKER_REGISTRY: z.string().optional(), // e.g. docker.io/yourname  (used when DOCKER_PUSH=true)
  // E-mail via EmailJS (REST API, called from the server so keys stay secret)
  APP_URL: z.string().default('http://localhost:5173'),
  EMAILJS_SERVICE_ID: z.string().optional(),
  EMAILJS_TEMPLATE_ID: z.string().optional(),
  EMAILJS_PUBLIC_KEY: z.string().optional(),
  EMAILJS_PRIVATE_KEY: z.string().optional(),
  HEALTH_TIMEOUT_MS: z.coerce.number().int().min(1000).default(40000),
})

const parsed = schema.safeParse(process.env)
if (!parsed.success) {
  console.error('Invalid environment configuration:')
  for (const issue of parsed.error.issues) console.error(` - ${issue.path.join('.')}: ${issue.message}`)
  process.exit(1)
}

export const env = {
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  corsOrigins: parsed.data.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean),
}
