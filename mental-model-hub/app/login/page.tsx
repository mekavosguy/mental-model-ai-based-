'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import AuthCard from '@/components/AuthCard'
import { getSupabase } from '@/lib/supabase/client'
import { resetGuestClickCount } from '@/lib/useGuestGate'

export default function LoginPage() {
  const router = useRouter()
  const [email,     setEmail]     = useState('')
  const [password,  setPassword]  = useState('')
  const [error,     setError]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const [resending, setResending] = useState(false)
  const [resent,    setResent]    = useState(false)

  const isUnconfirmed = error.toLowerCase().includes('email not confirmed')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setResent(false)
    setLoading(true)

    const { error } = await getSupabase().auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Clear guest click counter so logged-in user is never gated
    resetGuestClickCount()

    router.push('/')
    router.refresh()
  }

  async function resendConfirmation() {
    setResending(true)
    await getSupabase().auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    setResending(false)
    setResent(true)
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to sync your progress across devices.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 tracking-wide">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="px-3 py-2.5 rounded-lg border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-800 text-sm outline-none focus:border-neutral-400 dark:focus:border-neutral-500 transition-colors"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 tracking-wide">
              Password
            </label>
            <Link href="/forgot-password" className="text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="px-3 py-2.5 rounded-lg border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-800 text-sm outline-none focus:border-neutral-400 dark:focus:border-neutral-500 transition-colors"
          />
        </div>

        {/* Generic error */}
        {error && !isUnconfirmed && (
          <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {/* Email not confirmed — friendly message + resend */}
        {isUnconfirmed && (
          <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-3">
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1">
              ✉️ Please confirm your email first
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mb-2">
              We sent a confirmation link to <strong>{email}</strong>. Click it before signing in.
            </p>
            {resent ? (
              <p className="text-xs text-green-700 dark:text-green-400 font-medium">✓ Confirmation email resent!</p>
            ) : (
              <button
                type="button"
                onClick={resendConfirmation}
                disabled={resending}
                className="text-xs font-semibold text-amber-800 dark:text-amber-300 underline underline-offset-2 disabled:opacity-50"
              >
                {resending ? 'Sending…' : 'Resend confirmation email'}
              </button>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="py-2.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-sm font-semibold disabled:opacity-40 hover:opacity-85 transition-all mt-1"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="text-center text-xs text-neutral-400 mt-5">
        No account?{' '}
        <Link href="/signup" className="text-neutral-700 dark:text-neutral-300 font-medium hover:underline">
          Sign up free
        </Link>
      </p>
    </AuthCard>
  )
}