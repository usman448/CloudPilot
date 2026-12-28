import { lazy, type ComponentType } from 'react'
import { Navigate, createBrowserRouter } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import ForgotPasswordPage from '@/pages/ForgotPasswordPage'
import LoginPage from '@/pages/LoginPage'
import SetPasswordPage from '@/pages/SetPasswordPage'
import SignupPage from '@/pages/SignupPage'
import ProtectedRoute from '@/routes/ProtectedRoute'

/**
 * Pages behind the login are loaded only when first visited ("code splitting"), so the sign-in screens
 * open fast and the heavy chart library is not downloaded until someone opens a page that needs it.
 * <AppLayout> shows a loader inside the frame while a page downloads.
 */
const page = (load: () => Promise<{ default: ComponentType }>) => {
  const Page = lazy(load)
  return <Page />
}

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/accept-invite', element: <SetPasswordPage mode="invite" /> },
  { path: '/reset-password', element: <SetPasswordPage mode="reset" /> },
  {
    // Everything below requires sign-in and is drawn inside the sidebar + topbar frame.
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: page(() => import('@/pages/DashboardPage')) },
          { path: '/projects', element: page(() => import('@/pages/ProjectsPage')) },
          { path: '/projects/:id', element: page(() => import('@/pages/ProjectDetailsPage')) },
          { path: '/deployments', element: page(() => import('@/pages/DeploymentsPage')) },
          { path: '/deployments/:id', element: page(() => import('@/pages/DeploymentDetailsPage')) },
          { path: '/environments', element: page(() => import('@/pages/EnvironmentsPage')) },
          { path: '/monitoring', element: page(() => import('@/pages/MonitoringPage')) },
          { path: '/logs', element: page(() => import('@/pages/LogsPage')) },
          { path: '/alerts', element: page(() => import('@/pages/AlertsPage')) },
          { path: '/team', element: page(() => import('@/pages/TeamPage')) },
          { path: '/settings', element: page(() => import('@/pages/SettingsPage')) },
          { path: '/design-system', element: page(() => import('@/pages/DesignSystemPage')) },
          { path: '*', element: page(() => import('@/pages/NotFoundPage')) },
        ],
      },
    ],
  },
])
