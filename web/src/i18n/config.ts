/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import i18n, { type BackendModule, type ReadCallback } from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

import { convertDetectedLanguage } from './languages'

const localeLoaders: Record<
  string,
  () => Promise<{ default: { translation: Record<string, string> } }>
> = {
  en: () => import(/* webpackChunkName: "locale-en" */ './locales/en.json'),
  fr: () => import(/* webpackChunkName: "locale-fr" */ './locales/fr.json'),
  ja: () => import(/* webpackChunkName: "locale-ja" */ './locales/ja.json'),
  ru: () => import(/* webpackChunkName: "locale-ru" */ './locales/ru.json'),
  vi: () => import(/* webpackChunkName: "locale-vi" */ './locales/vi.json'),
  zhCN: () => import(/* webpackChunkName: "locale-zhCN" */ './locales/zh.json'),
  zhTW: () =>
    import(/* webpackChunkName: "locale-zhTW" */ './locales/zh-TW.json'),
}

// Development and tests keep live language files and the standard fallback.
const fallbacks =
  typeof __LOCALE_FALLBACKS__ === 'undefined' ? {} : __LOCALE_FALLBACKS__

const localeBackend: BackendModule = {
  type: 'backend',
  init: () => undefined,
  read: (language, namespace, callback) => {
    if (namespace !== 'translation') {
      callback(null, {})
      return
    }
    const loadLocale = localeLoaders[language] ?? localeLoaders.en
    const done: ReadCallback = callback
    const doneWithError = (error: unknown) =>
      done(error instanceof Error ? error : new Error(String(error)), false)
    void loadLocale()
      .then(({ default: resource }) => {
        const defaults = fallbacks[language]
        return defaults && Object.keys(defaults).length
          ? { ...defaults, ...resource.translation }
          : resource.translation
      })
      .then(done.bind(null, null), doneWithError)
  },
}

i18n
  .use(LanguageDetector)
  .use(localeBackend)
  .use(initReactI18next)
  .init({
    fallbackLng: {
      default: ['en'],
      ...Object.fromEntries(Object.keys(fallbacks).map((code) => [code, []])),
    },
    supportedLngs: ['en', 'zhCN', 'fr', 'ru', 'ja', 'vi', 'zhTW'],
    load: 'currentOnly',
    nsSeparator: false, // Allow literal colons in keys (e.g., URLs, labels)
    debug: import.meta.env.DEV,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      // Browsers report `zh-CN`/`zh-TW`/`zh`; map them onto our `zhCN`/`zhTW`
      // codes (non-Chinese codes pass through for normal supportedLngs matching).
      convertDetectedLanguage,
    },
  })

export default i18n
