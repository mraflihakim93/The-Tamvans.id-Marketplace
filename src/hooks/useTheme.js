import { useCallback, useEffect, useState } from 'react'
import { applyTheme, getInitialTheme } from '../lib/theme'

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || getInitialTheme())
  const [followsSystem, setFollowsSystem] = useState(() => {
    try {
      return !localStorage.getItem('marketplace.theme')
    } catch {
      return true
    }
  })

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      applyTheme(next)
      return next
    })
    setFollowsSystem(false)
  }, [])

  // Ikuti perubahan tema OS selama user belum memilih sendiri.
  useEffect(() => {
    if (!followsSystem) return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => {
      const next = e.matches ? 'dark' : 'light'
      applyTheme(next)
      setTheme(next)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [followsSystem])

  return { theme, toggle }
}
