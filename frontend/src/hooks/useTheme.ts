import { useState, useEffect } from 'react'

type Theme = 'light' | 'dark'

const ThemeEnum = {
  LIGHT: 'light',
  DARK: 'dark',
} as const;

const STORAGE_KEY = 'aether-theme'

function getInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === ThemeEnum.LIGHT || stored === ThemeEnum.DARK) return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? ThemeEnum.DARK : ThemeEnum.LIGHT
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    const root = document.documentElement
    if (theme === ThemeEnum.DARK) {
      root.classList.add(ThemeEnum.DARK)
    } else {
      root.classList.remove(ThemeEnum.DARK)
    }
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  function toggleTheme(): void {
    setTheme(prev => (prev === ThemeEnum.LIGHT ? ThemeEnum.DARK : ThemeEnum.LIGHT))
  }

  return { theme, toggleTheme }
}
