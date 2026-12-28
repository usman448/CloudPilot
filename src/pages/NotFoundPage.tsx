import { Link } from 'react-router-dom'
import PageHeader from '@/components/ui/PageHeader'

export default function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" subtitle="That address doesn't match any CloudPilot screen." />
      <Link to="/dashboard" className="btn-primary">Back to Overview</Link>
    </>
  )
}
