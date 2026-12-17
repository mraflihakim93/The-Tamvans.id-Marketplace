const storageKey = 'marketplace.theme'

function systemPrefersDark() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // storage tidak bisa diakses, ikuti preferensi sistem
  }
  return systemPrefersDark() ? 'dark' : 'light'
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  try {
    localStorage.setItem(storageKey, theme)
  } catch {
    // penyimpanan tidak penting di sini, aman diabaikan
  }
}

export function initTheme() {
  applyTheme(getInitialTheme())
}
