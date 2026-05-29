import React from 'react'
import { useTranslation } from 'react-i18next'

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()

  const toggle = () => {
    const next = i18n.language === 'en' ? 'hi' : 'en'
    i18n.changeLanguage(next)
  }

  return (
    <button className="touch-target bg-accent text-white rounded px-3 py-1" onClick={toggle}>
      {i18n.language === 'en' ? 'हिंदी' : 'EN'}
    </button>
  )
}
