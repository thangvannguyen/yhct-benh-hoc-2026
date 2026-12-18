import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getStoredTheme, setStoredTheme } from './storage'

const AppContext = createContext(null)

function prefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )
}

export function AppProvider({ children }) {
  // theme: 'light' | 'dark' | null (follow system)
  const [theme, setTheme] = useState(() => getStoredTheme())
  const isDark = theme ? theme === 'dark' : prefersDark()

  useEffect(() => {
    const root = document.documentElement
    if (theme) root.setAttribute('data-theme', theme)
    else root.removeAttribute('data-theme')
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((cur) => {
      const dark = cur ? cur === 'dark' : prefersDark()
      const next = dark ? 'light' : 'dark'
      setStoredTheme(next)
      return next
    })
  }, [])

  const value = useMemo(() => ({ theme, isDark, toggleTheme }), [theme, isDark, toggleTheme])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
