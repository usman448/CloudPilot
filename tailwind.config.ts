import type { Config } from 'tailwindcss'

/**
 * Tailwind does not contain any real colours. Every colour name below points to
 * a CSS variable defined in src/styles/index.css. When <html data-theme="dark">
 * changes, the variables change, and every component updates automatically.
 *
 * `rgb(var(--x) / <alpha-value>)` lets us still write things like `bg-accent/20`.
 */
const channel = (name: string) => `rgb(var(--${name}) / <alpha-value>)`
const solid = (name: string) => `var(--${name})`

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: channel('page'),
        surface: channel('surface'),
        line: channel('line'),
        'line-strong': channel('line-strong'),
        fg: channel('fg'),
        muted: channel('muted'),
        field: channel('field'),
        'field-line': channel('field-line'),
        'sidebar-fg': channel('sidebar-fg'),
        'sidebar-muted': channel('sidebar-muted'),
        accent: channel('accent'),
        blush: channel('blush'),
        sage: channel('sage'),
        link: channel('link'),
        success: channel('success'),
        danger: channel('danger'),
        warning: channel('warning'),
        info: channel('info'),
        queued: channel('queued'),
        violet: channel('violet'),
        // "soft" = the tinted badge backgrounds (full colour values, no alpha channel)
        'success-soft': solid('success-soft'),
        'danger-soft': solid('danger-soft'),
        'warning-soft': solid('warning-soft'),
        'info-soft': solid('info-soft'),
        'queued-soft': solid('queued-soft'),
        'violet-soft': solid('violet-soft'),
        // Terminal / log viewer
        'log-fg': channel('log-fg'),
        'log-error': channel('log-error'),
        'log-warn': channel('log-warn'),
        'log-info': channel('log-info'),
        'log-error-bg': solid('log-error-bg'),
        'log-bg': channel('log-bg'),
      },
      backgroundImage: {
        app: solid('app-bg'),
        sidebar: solid('sidebar-bg'),
        topbar: solid('topbar-bg'),
        'btn-primary': solid('btn-primary-bg'),
        'nav-active': solid('nav-active-bg'),
        hero: solid('hero-bg'),
        'login-panel': solid('login-panel-bg'),
        avatar: solid('avatar-bg'),
        logo: solid('logo-bg'),
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['var(--font-heading)'],
        logo: ['"Playfair Display"', 'serif'],
        mono: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        btn: 'var(--radius-btn)',
        field: 'var(--radius-field)',
        search: 'var(--radius-search)',
      },
      boxShadow: {
        btn: 'var(--btn-shadow)',
        nav: 'var(--nav-shadow)',
        modal: 'var(--modal-shadow)',
        logo: 'var(--logo-shadow)',
      },
    },
  },
  plugins: [],
}

export default config
