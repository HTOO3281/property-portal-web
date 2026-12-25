import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { translate, type Language, type TranslationKey } from '@/lib/i18n'

export type { Language, TranslationKey }

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string
}

const STORAGE_KEY = 'language'

const LanguageContext = createContext<LanguageContextValue | null>(null)

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'my'
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'my' || stored === 'en' || stored === 'ja') return stored
  return 'my'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = (next: Language) => {
    localStorage.setItem(STORAGE_KEY, next)
    setLanguageState(next)
  }

  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(language, key, vars)

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
