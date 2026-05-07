'use client'

import { useState } from 'react'
import Link from 'next/link'
import AuthCard from '@/components/AuthCard'
import { getSupabase } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState('')
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [sent,    setSent]    = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <AuthCard title="Email sent">
        <div className="text-center py-4">
          <div className="text-4xl mb-4">📬</div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            We sent a password reset link to{' '}
            <strong className="text-neutral-900 dark:text-neutral-100">{email}</strong>.
          </p>
          <p className="text-xs text-neutral-400 mt-3">
            Check your inbox and click the link to choose a new password.
          </p>
          <Link
            href="/login"
            className="inline-block mt-6 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:underline"
          >
            Back to sign in →
          </Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Reset password"
      subtitle="Enter your email and we'll send you a reset link."
    >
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

        {error && (
          <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="py-2.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-sm font-semibold disabled:opacity-40 hover:opacity-85 transition-all mt-1"
        >
          {loading ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <p className="text-center text-xs text-neutral-400 mt-5">
        Remembered it?{' '}
        <Link href="/login" className="text-neutral-700 dark:text-neutral-300 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  )
}
