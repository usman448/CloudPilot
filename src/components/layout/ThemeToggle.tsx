import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { notify } from '@/utils/notify'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const next = theme === 'light' ? 'dark' : 'light'

  return (
    <button
      type="button"
      onClick={() => {
        toggleTheme()
        notify.info(`${next === 'dark' ? 'Dark' : 'Light'} theme on`)
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="icon-btn group"
    >
      {theme === 'light'
        ? <Moon size={18} className="transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
        : <Sun size={18} className="transition-transform duration-700 group-hover:rotate-90 group-hover:scale-110" />}
    </button>
  )
}
