import type { Project } from '@/types'

export const projects: Project[] = [
  {
    id: 'cloud-api', name: 'Cloud API', description: 'REST backend for the core platform',
    repoUrl: 'github.com/company/cloud-api', branch: 'main', environment: 'Production',
    health: 'Healthy', lastDeploymentStatus: 'Successful', lastDeploymentAgo: '2 min ago',
    workflow: 'deploy.yml', autoDeploy: 'On push',
    productionHost: 'ec2-3-110-24-8.aws', developmentHost: 'ec2-13-232-9-71.aws',
    healthEndpoint: '/api/health', responseMs: 182, uptimePercent: 99.98,
  },
  {
    id: 'ecommerce', name: 'E-Commerce Platform', description: 'Storefront, cart and checkout services',
    repoUrl: 'github.com/company/ecommerce', branch: 'release', environment: 'Production',
    health: 'Healthy', lastDeploymentStatus: 'Running', lastDeploymentAgo: '6 min ago',
    workflow: 'deploy.yml', autoDeploy: 'On push',
    productionHost: 'ec2-52-66-120-14.aws', developmentHost: 'ec2-13-126-77-203.aws',
    healthEndpoint: '/health', responseMs: 214, uptimePercent: 99.91,
  },
  {
    id: 'portfolio', name: 'Portfolio Website', description: 'Static marketing and portfolio site',
    repoUrl: 'github.com/company/portfolio', branch: 'main', environment: 'Development',
    health: 'Healthy', lastDeploymentStatus: 'Successful', lastDeploymentAgo: '2 h ago',
    workflow: 'pages.yml', autoDeploy: 'On push',
    productionHost: 'ec2-65-0-14-209.aws', developmentHost: 'ec2-3-108-52-61.aws',
    healthEndpoint: '/healthz', responseMs: 96, uptimePercent: 100,
  },
  {
    id: 'task-manager', name: 'Task Management App', description: 'Team tasks and sprint boards',
    repoUrl: 'github.com/company/task-manager', branch: 'develop', environment: 'Development',
    health: 'Unhealthy', lastDeploymentStatus: 'Failed', lastDeploymentAgo: '41 min ago',
    workflow: 'ci-cd.yml', autoDeploy: 'On push',
    productionHost: 'ec2-43-204-18-90.aws', developmentHost: 'ec2-13-233-61-142.aws',
    healthEndpoint: '/api/health', responseMs: 0, uptimePercent: 94.2,
  },
]
