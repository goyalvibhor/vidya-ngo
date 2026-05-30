import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Session } from '@supabase/supabase-js'
import { getCurrentVolunteerProfile, clearCachedProfile, type VolunteerProfile } from '../../lib/auth'
import { supabase } from '../../lib/supabaseClient'

interface Props {
  children: React.ReactNode
}

export default function VolunteerGate({ children }: Props) {
  const { t } = useTranslation()
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<VolunteerProfile | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'loading' | 'ready' | 'signing_in'>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) {
      setStatus('ready')
      return
    }

    let cancelled = false

    async function refresh() {
      setStatus('loading')
      const { data } = await supabase!.auth.getSession()
      if (cancelled) return
      setSession(data.session)
      if (data.session) {
        try {
          setProfile(await getCurrentVolunteerProfile())
        } catch (err) {
          setError(err instanceof Error ? err.message : t('auth.profile_error'))
        }
      } else {
        setProfile(null)
      }
      setStatus('ready')
    }

    refresh()
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) {
        setProfile(null)
        return
      }
      getCurrentVolunteerProfile()
        .then(setProfile)
        .catch(err => setError(err instanceof Error ? err.message : t('auth.profile_error')))
    })

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [t])

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setStatus('signing_in')
    setError(null)
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (signInError) {
      setError(signInError.message)
      setStatus('ready')
    }
  }

  const handleSignOut = async () => {
    if (!supabase) return
    clearCachedProfile()
    await supabase.auth.signOut()
  }

  if (!supabase) {
    return <>{children}</>
  }

  if (status === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-primary/60">
        {t('auth.loading')}
      </div>
    )
  }

  if (!session) {
    return (
      <form className="mx-auto flex min-h-[60vh] max-w-sm flex-col justify-center gap-4" onSubmit={handleSignIn}>
        <h2 className="text-2xl font-strong text-primary">{t('auth.heading')}</h2>
        <input
          type="email"
          className="border-2 border-primary rounded-xl px-4 py-3 text-lg text-primary focus:outline-none focus:border-accent"
          placeholder={t('auth.email_placeholder')}
          aria-label={t('auth.email_placeholder')}
          value={email}
          onChange={event => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
        <input
          type="password"
          className="border-2 border-primary rounded-xl px-4 py-3 text-lg text-primary focus:outline-none focus:border-accent"
          placeholder={t('auth.password_placeholder')}
          aria-label={t('auth.password_placeholder')}
          value={password}
          onChange={event => setPassword(event.target.value)}
          autoComplete="current-password"
          required
        />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button
          className="min-h-touch bg-accent text-white text-lg font-strong rounded-xl px-6 py-3 disabled:opacity-40"
          disabled={status === 'signing_in'}
        >
          {status === 'signing_in' ? t('auth.signing_in') : t('auth.sign_in')}
        </button>
      </form>
    )
  }

  if (!profile || profile.role !== 'volunteer' || !profile.site_id) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
        <p className="text-primary/70">{t('auth.volunteer_required')}</p>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="min-h-touch text-accent underline px-3" onClick={handleSignOut}>
          {t('auth.sign_out')}
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4 text-sm">
        <span className="text-primary/60 truncate">
          {t('auth.signed_in_as', { name: profile.name })}
        </span>
        <button
          className="min-h-touch shrink-0 text-accent underline px-2"
          onClick={handleSignOut}
        >
          {t('auth.sign_out')}
        </button>
      </div>
      {children}
    </div>
  )
}
