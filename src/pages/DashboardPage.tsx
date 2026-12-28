import ApplicationHealth from '@/components/dashboard/ApplicationHealth'
import HeroBanner from '@/components/dashboard/HeroBanner'
import IntegrationCard from '@/components/dashboard/IntegrationCard'
import QuickActions from '@/components/dashboard/QuickActions'
import RecentAlerts from '@/components/dashboard/RecentAlerts'
import RecentDeployments from '@/components/dashboard/RecentDeployments'
import StatCard from '@/components/dashboard/StatCard'
import SuccessRateChart from '@/components/dashboard/SuccessRateChart'
import EmptyState from '@/components/ui/EmptyState'
import Skeleton from '@/components/ui/Skeleton'
import { useAuth } from '@/context/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { getDashboardData } from '@/services/dashboardService'
import { useNavigate } from 'react-router-dom'
import type { DashboardData } from '@/types'
import { notify } from '@/utils/notify'

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <Skeleton className="h-[130px] rounded-card" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[150px] rounded-card" />)}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <Skeleton className="h-[250px] rounded-card" />
        <Skeleton className="h-[250px] rounded-card" />
      </div>
    </div>
  )
}

const hasActive = (d: DashboardData) => d.recentDeployments.some((x) => x.status === 'Running' || x.status === 'Queued')

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useAsync(getDashboardData, { pollWhile: hasActive, pollMs: 3000 })

  if (loading) return <DashboardSkeleton />
  if (error || !data) {
    return (
      <div className="card">
        <EmptyState
          title="Couldn't load the overview"
          message={error ?? 'No data returned.'}
          action={<button className="btn-primary" onClick={reload}>Try again</button>}
        />
      </div>
    )
  }

  // Deployments are per project, so "Deploy now" on the overview sends you to pick one.
  const handleDeploy = () => {
    notify.info('Choose a project', 'Open a project and press "Deploy now" to start a deployment.')
    navigate('/projects')
  }

  return (
    <div className="flex flex-col gap-4">
      <HeroBanner
        firstName={user?.name.split(' ')[0] ?? 'there'}
        summary={data.summary}
        liveVersion={data.liveVersion}
        onDeploy={handleDeploy}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.stats.map((s) => <StatCard key={s.id} {...s} />)}
      </div>

      <QuickActions />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <SuccessRateChart label={data.successRate.label} points={data.successRate.points} />
        <ApplicationHealth items={data.appHealth} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <RecentDeployments deployments={data.recentDeployments} />
        <div className="flex flex-col gap-3">
          <RecentAlerts alerts={data.recentAlerts} />
          <IntegrationCard {...data.integration} />
        </div>
      </div>
    </div>
  )
}
