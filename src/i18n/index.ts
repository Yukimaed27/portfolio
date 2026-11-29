import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import es from './es'
import en from './en'
import de from './de'

export const LANGS = ['es', 'en', 'de'] as const
export const LANG_NAMES: Record<(typeof LANGS)[number], string> = { es: 'Español', en: 'English', de: 'Deutsch' }
export type Lang = (typeof LANGS)[number]

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { es: { translation: es }, en: { translation: en }, de: { translation: de } },
    supportedLngs: LANGS as unknown as string[],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    fallbackLng: 'en',
    detection: { order: ['localStorage', 'navigator'], lookupLocalStorage: 'lang', caches: ['localStorage'] },
    interpolation: { escapeValue: false },
  })

export default i18n
