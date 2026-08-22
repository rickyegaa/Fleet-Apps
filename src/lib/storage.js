// Simple localStorage wrapper used across the app.
// Everything lives client-side for now — no backend yet.

const PREFIX = 'fleetmon:'

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch (err) {
    console.error(`Gagal membaca "${key}" dari localStorage`, err)
    return fallback
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch (err) {
    console.error(`Gagal menyimpan "${key}" ke localStorage`, err)
    return false
  }
}

export function removeJSON(key) {
  localStorage.removeItem(PREFIX + key)
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
