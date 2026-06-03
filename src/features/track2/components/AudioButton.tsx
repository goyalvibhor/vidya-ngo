/**
 * Audio-first play button for Track 2.
 * Tries the pre-recorded audio_url first; falls back to Web Speech API
 * so content works during development before real audio is recorded.
 */

import React, { useRef } from 'react'
import { useSpeech } from '../../learner/hooks/useSpeech'

interface Props {
  /** Pre-recorded audio asset URL.  Null = speech-synthesis only. */
  audioUrl: string | null
  /** Human-readable label — used as aria-label AND as speech fallback text. */
  label: string
  className?: string
}

export default function AudioButton({ audioUrl, label, className = '' }: Props) {
  const { speak } = useSpeech()
  const audioRef = useRef<HTMLAudioElement | null>(null)

  function play() {
    if (audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl)
        // Placeholder URLs that 404 → fall back to speech synthesis
        audioRef.current.onerror = () => speak(label)
      }
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => speak(label))
    } else {
      speak(label)
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={play}
      className={`min-h-touch min-w-touch flex items-center justify-center rounded-full bg-accent/10 active:bg-accent/20 transition-colors shrink-0 ${className}`}
    >
      {/* Speaker icon */}
      <svg className="w-7 h-7 text-accent" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
      </svg>
    </button>
  )
}
