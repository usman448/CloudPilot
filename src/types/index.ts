/**
 * Shared TypeScript types. These describe the SHAPE of CloudPilot's data.
 * A future Node/Express + PostgreSQL API should return objects with these shapes,
 * so the UI never needs rewriting when the backend replaces the mock data.
 */

export type Environment = 'Development' | 'Staging' | 'Production'
export type DeploymentStatus = 'Successful' | 'Failed' | 'Running' | 'Queued'
export type HealthStatus = 'Healthy' | 'Unhealthy'
export type Role = 'Admin' | 'Developer' | 'Viewer'
export type MemberStatus = 'Active' | 'Invited'
export type AlertSeverity = 'Critical' | 'Warning'
export type LogLevel = 'INFO' | 'WARN' | 'ERROR'
/** Colour families used by badges and dots (mapped to tokens in index.css) */
export type BadgeTone = 'success' | 'danger' | 'warning' | 'info' | 'queued' | 'violet'
export type PipelineStepState = 'success' | 'failed' | 'running' | 'pending'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface Project {
  id: string
  name: string
  description: string
  repoUrl: string
  branch: string
  environment: Environment
  health: HealthStatus
  lastDeploymentStatus: DeploymentStatus
  lastDeploymentAgo: string
  workflow: string
  autoDeploy: string
  productionHost: string
  developmentHost: string
  healthEndpoint: string
  /** Deploy settings (real Docker deployments) */
  containerPort?: number
  hostPort?: number | null
  /** Names only: values stay on the server */
  envKeys?: string[]
  responseMs: number
  uptimePercent: number
}

export interface Deployment {
  id: string
  projectId: string
  projectName: string
  environment: Environment
  commit: string
  imageTag: string
  status: DeploymentStatus
  initiatedBy: string
  when: string
  previousImageTag: string
  /** Set by the backend: a rollback is a NEW deployment that restores an older release */
  kind?: 'Deploy' | 'Rollback'
  rollbackToId?: string | null
}

export interface PipelineStep {
  name: string
  duration: string
  state: PipelineStepState
}

export interface LogEntry {
  id: string
  time: string
  level: LogLevel
  message: string
  /** Draws the line in the highlight colour (used for "Deploying ..." style lines) */
  accent?: boolean
}

export interface Alert {
  id: string
  title: string
  source: string
  severity: AlertSeverity
  when: string
  read: boolean
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: Role
  status: MemberStatus
}

export interface ActivityItem {
  id: string
  text: string
  when: string
}

export interface TimeSeriesPoint {
  label: string
  value: number
}

export interface MetricSummary {
  label: string
  display: string
  percent: number
}

export interface WorkspaceSettings {
  workspaceName: string
  githubOrg: string
  awsRegion: string
  dockerRegistry: string
  autoRollback: boolean
  requireTwoFactor: boolean
}

// ---- Dashboard ----------------------------------------------------------------
export type StatAccent = 'accent' | 'success' | 'danger' | 'info'

export interface StatCardData {
  id: string
  label: string
  value: string
  badge: string
  badgeTone: BadgeTone
  accent: StatAccent
  series: number[]
}

export interface AppHealthItem {
  id: string
  name: string
  health: HealthStatus
  uptimePercent: number
}

export interface AlertSummary {
  id: string
  text: string
  severity: AlertSeverity
}

export interface IntegrationStatus {
  title: string
  detail: string
  status: string
}

export interface DashboardData {
  summary: string
  liveVersion: string
  stats: StatCardData[]
  successRate: { label: string; points: TimeSeriesPoint[] }
  appHealth: AppHealthItem[]
  recentDeployments: Deployment[]
  recentAlerts: AlertSummary[]
  integration: IntegrationStatus
}

// ---- Projects -----------------------------------------------------------------
/** What the "Add New Project" form collects. A backend would turn this into a full Project. */
export interface NewProjectInput {
  name: string
  description: string
  repoUrl: string
  branch: string
  environment: Environment
}

export interface ProjectDetails {
  project: Project
  deployments: Deployment[]
  activity: ActivityItem[]
}

// ---- Deployments --------------------------------------------------------------
export interface DeploymentDetails {
  deployment: Deployment
  steps: PipelineStep[]
  logs: LogEntry[]
}

// ---- Monitoring & Logs ----------------------------------------------------------
export interface HealthCheckResult {
  /** 59 = oldest check (left), 0 = newest (right) */
  minutesAgo: number
  healthy: boolean
}

export interface MonitoringSnapshot {
  /** e.g. "Cloud API · Production" */
  target: string
  status: HealthStatus
  metrics: MetricSummary[]
  cpu: TimeSeriesPoint[]
  memory: TimeSeriesPoint[]
  healthChecks: HealthCheckResult[]
  /** Epoch milliseconds of the last (simulated) refresh */
  refreshedAt: number
  source?: 'docker' | 'simulated'
}

export type LogLevelFilter = 'All levels' | 'Errors' | 'Warnings'

export interface LogsData {
  /** e.g. "Task Management App · Development" */
  source: string
  entries: LogEntry[]
}

// ---- Team ---------------------------------------------------------------------
/** What the "Add member" form collects. The new member starts as "Invited". */
export interface NewMemberInput {
  name: string
  email: string
  role: Role
}
