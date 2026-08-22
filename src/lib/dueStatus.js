// Shared "jatuh tempo" (due date) logic — analogi ganti oli mobil:
// isi/ganti hari ini + interval hari -> tanggal jatuh tempo berikutnya.
// Dipakai untuk solar, sparepart, dan maintenance.

export function addDays(dateStr, days) {
  if (!dateStr || !days) return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return ''
  d.setDate(d.getDate() + Number(days))
  return d.toISOString().slice(0, 10)
}

export function daysUntil(dateStr) {
  if (!dateStr) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  if (isNaN(target.getTime())) return null
  target.setHours(0, 0, 0, 0)
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

// status: 'overdue' | 'soon' | 'ok' | 'none'
export function getDueStatus(dateStr, soonThresholdDays = 7) {
  const days = daysUntil(dateStr)
  if (days === null) return { status: 'none', days: null }
  if (days < 0) return { status: 'overdue', days }
  if (days <= soonThresholdDays) return { status: 'soon', days }
  return { status: 'ok', days }
}

export function formatDueLabel({ status, days }) {
  if (status === 'none') return '—'
  if (status === 'overdue') return `Lewat ${Math.abs(days)} hari`
  if (days === 0) return 'Jatuh tempo hari ini'
  return `${days} hari lagi`
}
