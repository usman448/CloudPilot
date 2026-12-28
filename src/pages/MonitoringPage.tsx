import { useState } from 'react'
import HealthCheckStrip from '@/components/monitoring/HealthCheckStrip'
import MetricCard from '@/components/monitoring/MetricCard'
import RefreshedAgo from '@/components/monitoring/RefreshedAgo'
import UsageChartCard from '@/components/monitoring/UsageChartCard'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import Skeleton from '@/components/ui/Skeleton'
import StatusBadge from '@/components/ui/StatusBadge'
import { useAsync } from '@/hooks/useAsync'
import { useChartColors } from '@/hooks/useChartColors'
import { getMonitoring, refreshMonitoring } from '@/services/monitoringService'
import type { MonitoringSnapshot } from '@/types'
import { notify } from '@/utils/notify'
import { healthTone } from '@/utils/status'

export default function MonitoringPage() {
  const { data, loading, error, reload } = useAsync(getMonitoring)
  const colors = useChartColors()
  // After the first load, "Refresh" results are kept here and take priority over `data`.
  const [live, setLive] = useState<MonitoringSnapshot | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const snapshot = live ?? data

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      setLive(await refreshMonitoring())
    } catch {
      notify.error("Couldn't refresh metrics", 'Please try again.')
    } finally {
      setRefreshing(false)
    }
  }

  if (error) {
    return (
      <div className="card">
        <EmptyState title="Couldn't load monitoring data" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} />
      </div>
    )
  }

  if (loading || !snapshot) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[104px] rounded-card" />)}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-[250px] rounded-card" /><Skeleton className="h-[250px] rounded-card" />
        </div>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Monitoring"
        subtitle={<>{snapshot.target} · <RefreshedAgo since={snapshot.refreshedAt} /> · {snapshot.source === 'docker' ? <span title="Read from the running Docker container">live data</span> : <span title="Numbers are simulated">simulated data</span>}</>}
        actions={
          <>
            <StatusBadge label={snapshot.status} tone={healthTone[snapshot.status]} />
            <button type="button" className="btn-ghost !px-3 !py-1.5 text-[12px]" onClick={handleRefresh} disabled={refreshing}>
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {snapshot.metrics.map((m) => <MetricCard key={m.label} metric={m} />)}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <UsageChartCard title="CPU usage" data={snapshot.cpu} color={colors.line} gridColor={colors.grid} />
        <UsageChartCard title="Memory usage" data={snapshot.memory} color={colors.lineAlt} gridColor={colors.grid} />
      </div>

      <section className="card mt-4">
        <h3 className="mb-3 text-sm font-semibold">Health check history · last 60 min</h3>
        <HealthCheckStrip checks={snapshot.healthChecks} />
      </section>
    </>
  )
}
