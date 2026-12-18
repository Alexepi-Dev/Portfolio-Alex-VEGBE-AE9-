import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { dictionaries } from '../i18n'
import { siteSettingsFallback } from '../data/content'
import { isSupabaseConfigured, supabase } from '../services/supabase'
import { mapSiteSettings } from '../services/siteSettings'

const SettingsContext = createContext(null)

const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(key, value) } catch { /* stockage indisponible */ } }

function getInitialTheme() {
  const saved = read('theme')
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function SettingsProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = read('lang')
    if (saved === 'fr' || saved === 'en') return saved
    return (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr'
  })
  const [theme, setTheme] = useState(getInitialTheme)
  const [siteSettings, setSiteSettings] = useState(siteSettingsFallback)

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let active = true
    const applySettings = (data) => {
      if (active && data) setSiteSettings(mapSiteSettings(data))
    }
    supabase.from('site_settings').select('availability, email, phone, whatsapp, location, cv_path, socials').eq('id', true).maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          console.error('Unable to load public site settings; using local defaults.', error)
          return
        }
        applySettings(data)
      })
    const onSettingsUpdated = (event) => applySettings(event.detail)
    window.addEventListener('site-settings-updated', onSettingsUpdated)
    return () => {
      active = false
      window.removeEventListener('site-settings-updated', onSettingsUpdated)
    }
  }, [])

  useEffect(() => { document.documentElement.lang = lang; write('lang', lang) }, [lang])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#070d22' : '#fbf8f4')
  }, [theme])

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return undefined
    const onChange = (event) => {
      const saved = read('theme')
      if (saved !== 'dark' && saved !== 'light') {
        setTheme(event.matches ? 'dark' : 'light')
      }
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggleLang = useCallback(() => setLang((l) => (l === 'fr' ? 'en' : 'fr')), [])
  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      write('theme', next)
      return next
    })
  }, [])

  const value = useMemo(() => ({ lang, theme, t: dictionaries[lang], toggleLang, toggleTheme, siteSettings }), [lang, theme, toggleLang, toggleTheme, siteSettings])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
