import { RouterProvider } from 'react-router-dom'
import ToastHost from '@/components/ui/ToastHost'
import { useSpotlight } from '@/hooks/useSpotlight'
import { router } from '@/routes'

export default function App() {
  useSpotlight()
  return (
    <>
      <RouterProvider router={router} />
      <ToastHost />
    </>
  )
}
