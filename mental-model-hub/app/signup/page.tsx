'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import AuthCard from '@/components/AuthCard'
import { getSupabase } from '@/lib/supabase/client'

function SignupForm() {
  const params = useSearchParams()
  const fromGate = params.get('reason') === 'continue'

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const [sent,     setSent]     = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirm) { setError('Passwords do not match.'); return }
    if (password.length < 6)  { setError('Password must be at least 6 characters.'); return }

    setLoading(true)
    const { error } = await getSupabase().auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) { setError(error.message); setLoading(false); return }
    setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <AuthCard title="Check your email">
        <div className="text-center py-4">
          <div className="text-4xl mb-4">✉️</div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            We sent a confirmation link to{' '}
            <strong className="text-neutral-900 dark:text-neutral-100">{email}</strong>.
          </p>
          <p className="text-xs text-neutral-400 mt-3">
            Click the link in the email to activate your account, then come back to sign in.
          </p>
          <Link href="/login" className="inline-block mt-6 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:underline">
            Back to sign in →
          </Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title={fromGate ? 'Keep your progress 🔒' : 'Create account'}
      subtitle={
        fromGate
          ? 'Sign up free to save your progress, favorites, and reading history across all devices.'
          : 'Free forever. No credit card required.'
      }
    >
      {/* Guest gate banner */}
      {fromGate && (
        <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-3 mb-5">
          <span className="text-lg leading-none mt-0.5">💡</span>
          <div>
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              You've used your free preview
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
              Create a free account to unlock all 12 mental models, track your progress, and save favorites.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 tracking-wide">Email</label>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            required autoComplete="email" placeholder="you@example.com"
            className="px-3 py-2.5 rounded-lg border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-800 text-sm outline-none focus:border-neutral-400 dark:focus:border-neutral-500 transition-colors"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 tracking-wide">Password</label>
          <input
            type="password" value={password} onChange={e => setPassword(e.target.value)}
            required autoComplete="new-password" placeholder="Min. 6 characters"
            className="px-3 py-2.5 rounded-lg border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-800 text-sm outline-none focus:border-neutral-400 dark:focus:border-neutral-500 transition-colors"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 tracking-wide">Confirm password</label>
          <input
            type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
            required autoComplete="new-password" placeholder="••••••••"
            className="px-3 py-2.5 rounded-lg border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-800 text-sm outline-none focus:border-neutral-400 dark:focus:border-neutral-500 transition-colors"
          />
        </div>

        {error && (
          <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <button
          type="submit" disabled={loading}
          className="py-2.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-sm font-semibold disabled:opacity-40 hover:opacity-85 transition-all mt-1"
        >
          {loading ? 'Creating account…' : 'Create free account'}
        </button>
      </form>

      <p className="text-center text-xs text-neutral-400 mt-5">
        Already have an account?{' '}
        <Link href="/login" className="text-neutral-700 dark:text-neutral-300 font-medium hover:underline">Sign in</Link>
      </p>
    </AuthCard>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={<AuthCard title="Create account"><div className="h-48" /></AuthCard>}>
      <SignupForm />
    </Suspense>
  )
}
