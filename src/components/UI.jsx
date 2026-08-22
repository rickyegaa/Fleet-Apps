import clsx from 'clsx'

export function Card({ className, children }) {
  return (
    <div className={clsx('bg-white rounded-2xl border border-base-200/70 shadow-card transition-shadow hover:shadow-cardHover', className)}>
      {children}
    </div>
  )
}

const ICON_TONES = {
  brand: 'bg-brand-50 text-brand-600',
  teal: 'bg-teal-50 text-teal-600',
  violet: 'bg-violet-50 text-violet-600',
  amber: 'bg-amber-50 text-amber-600',
  danger: 'bg-danger-50 text-danger-600',
  base: 'bg-base-100 text-base-800',
}

export function StatCard({ icon: Icon, label, value, sub, tone = 'brand', trend }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className={clsx('shrink-0 rounded-xl p-2.5', ICON_TONES[tone])}>
          {Icon && <Icon size={18} strokeWidth={2.2} />}
        </div>
        {trend && (
          <span className={clsx(
            'rounded-full px-2 py-0.5 text-xs font-medium',
            trend.direction === 'up' ? 'bg-teal-50 text-teal-600' : 'bg-danger-50 text-danger-600'
          )}>
            {trend.direction === 'up' ? '▲' : '▼'} {trend.value}
          </span>
        )}
      </div>
      <p className="mt-3 text-xs font-medium text-base-800/60">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-base-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-base-800/45">{sub}</p>}
    </Card>
  )
}

const BADGE_TONES = {
  base: 'bg-base-100 text-base-800',
  brand: 'bg-brand-50 text-brand-600',
  teal: 'bg-teal-50 text-teal-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  danger: 'bg-danger-50 text-danger-600',
}

export function Badge({ children, tone = 'base' }) {
  return (
    <span className={clsx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', BADGE_TONES[tone])}>
      {children}
    </span>
  )
}

export function KodeChip({ children }) {
  return (
    <span className="kode-chip inline-flex items-center rounded-md bg-base-900 px-1.5 py-0.5 text-[11px] text-white">
      {children}
    </span>
  )
}

export function Button({ children, variant = 'primary', className, ...props }) {
  const variants = {
    primary: 'bg-brand-500 text-white hover:bg-brand-600 shadow-sm shadow-brand-500/20 focus-visible:outline-brand-600',
    secondary: 'bg-white text-base-900 border border-base-200 hover:bg-base-50',
    danger: 'bg-danger-500 text-white hover:bg-danger-600',
    ghost: 'bg-transparent text-base-800 hover:bg-base-100',
  }
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function Input(props) {
  return (
    <input
      {...props}
      className={clsx(
        'w-full rounded-xl border border-base-200 bg-white px-3 py-2 text-sm text-base-900 placeholder:text-base-800/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500',
        props.className
      )}
    />
  )
}

export function Select(props) {
  return (
    <select
      {...props}
      className={clsx(
        'w-full rounded-xl border border-base-200 bg-white px-3 py-2 text-sm text-base-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500',
        props.className
      )}
    />
  )
}

export function Label({ children }) {
  return <label className="mb-1 block text-xs font-medium text-base-800/70">{children}</label>
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-base-300 bg-base-50 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-3 rounded-xl bg-brand-50 p-3 text-brand-500">
          <Icon size={24} />
        </div>
      )}
      <p className="font-display text-base font-semibold text-base-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-base-800/60">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-base-900/40 p-0 sm:p-4">
      <div
        className={clsx(
          'w-full rounded-t-2xl sm:rounded-2xl bg-white p-5 shadow-xl max-h-[92vh] overflow-y-auto',
          wide ? 'sm:max-w-2xl' : 'sm:max-w-md'
        )}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-base-900">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-base-800/50 hover:bg-base-100 hover:text-base-900"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// Small colored badge for due-date reminders (analogi jatuh tempo ganti oli)
export function DueBadge({ status, label }) {
  const tones = {
    overdue: 'bg-danger-50 text-danger-600',
    soon: 'bg-amber-50 text-amber-600',
    ok: 'bg-teal-50 text-teal-600',
    none: 'bg-base-100 text-base-800/50',
  }
  const labels = {
    overdue: '⏰ ' + label,
    soon: '⚠️ ' + label,
    ok: '✓ ' + label,
    none: label,
  }
  return (
    <span className={clsx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', tones[status])}>
      {labels[status]}
    </span>
  )
}
