import React from 'react'
import { useTranslation } from 'react-i18next'

const LANG_KEY = 'vidya_lang'

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation()

  const toggle = () => {
    const next = i18n.language === 'en' ? 'hi' : 'en'
    localStorage.setItem(LANG_KEY, next)
    i18n.changeLanguage(next)
  }

  return (
    <button
      className="min-h-touch bg-accent text-white rounded px-3 py-1 text-sm font-strong"
      onClick={toggle}
      aria-label={t('nav.lang_switch')}
    >
      {i18n.language === 'en' ? 'हिंदी' : 'EN'}
    </button>
  )
}
