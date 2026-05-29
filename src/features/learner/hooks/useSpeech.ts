import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

export function useSpeech() {
  const { i18n } = useTranslation()

  const speak = useCallback(
    (text: string) => {
      if (!window.speechSynthesis) return
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = i18n.language === 'hi' ? 'hi-IN' : 'en-US'
      utterance.rate = 0.8
      window.speechSynthesis.speak(utterance)
    },
    [i18n.language]
  )

  return { speak }
}
