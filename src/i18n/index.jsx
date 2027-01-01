// Tiny i18n runtime for PlantSaathi.
//
// A React context holds the current language; useT() gives components a
// t(key, vars) translator that re-renders them when the language flips.
// No dependency — STRINGS is a flat per-language map (see ./strings.js).
//
// Language is persisted under localStorage 'lang' and is part of
// cloudSync SYNC_KEYS, so the preference rides along with the garden.

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { STRINGS, DEFAULT_LANG, LANGUAGES } from './strings.js'
import { scheduleSync } from '../utils/cloudSync.js'

const LANG_KEY = 'lang'
const I18nContext = createContext(null)

// Read the saved language, falling back to English for unknown values.
export function getStoredLang() {
  try {
    const l = localStorage.getItem(LANG_KEY)
    return l && STRINGS[l] ? l : DEFAULT_LANG
  } catch {
    return DEFAULT_LANG
  }
}

// Fill {placeholders} in a template from a vars object.
function interpolate(str, vars) {
  if (!vars) return str
  let out = str
  for (const k of Object.keys(vars)) {
    out = out.split(`{${k}}`).join(String(vars[k]))
  }
  return out
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(getStoredLang)

  const setLang = useCallback((next) => {
    if (!STRINGS[next] || next === lang) return
    try { localStorage.setItem(LANG_KEY, next) } catch { /* ignore */ }
    setLangState(next)
    scheduleSync()   // ride along with the synced garden blob
  }, [lang])

  const t = useCallback((key, vars) => {
    const table = STRINGS[lang] || STRINGS[DEFAULT_LANG]
    const str   = table[key] ?? STRINGS[DEFAULT_LANG][key] ?? key
    return interpolate(str, vars)
  }, [lang])

  const value = useMemo(
    () => ({ lang, setLang, t, languages: LANGUAGES }),
    [lang, setLang, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

// Hook used by components. Falls back to a no-op English translator if
// somehow used outside the provider (keeps tests / stray renders safe).
export function useT() {
  const ctx = useContext(I18nContext)
  if (ctx) return ctx
  return {
    lang: DEFAULT_LANG,
    setLang: () => {},
    t: (key, vars) => interpolate(STRINGS[DEFAULT_LANG][key] ?? key, vars),
    languages: LANGUAGES,
  }
}
