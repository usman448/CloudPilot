import { Toaster } from 'sonner'
import { useTheme } from '@/context/ThemeContext'

/** Renders toast popups. Styled with our tokens so toasts match the current theme. */
export default function ToastHost() {
  const { theme } = useTheme()
  return (
    <Toaster
      theme={theme}
      position="bottom-right"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: 'card-glow flex w-[356px] max-w-[92vw] items-start gap-3 !p-3.5 text-fg shadow-modal',
          title: 'font-semibold',
          description: 'text-muted',
        },
      }}
    />
  )
}
