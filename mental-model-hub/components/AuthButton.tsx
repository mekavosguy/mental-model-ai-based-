'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'

// AuthButton renders the sign-in dropdown or signed-in user pill in the Navbar.
// Logout navigates to /logout (a server component) — never calls signOut() client-side.
export default function AuthButton({ user }: { user: User | null }) {
  const [open, setOpen] = useState(false)

  if (user) {
    return (
      <div className="relative">
        <button
          onClick={() => setOpen(o => !o)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:bg-stone-100 transition-all"
        >
          {/* Avatar initial */}
          <span className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center text-white text-[8px] font-bold shrink-0">
            {user.email?.[0]?.toUpperCase() ?? '?'}
          </span>
          <span className="hidden sm:inline max-w-[90px] truncate">
            {user.email?.split('@')[0]}
          </span>
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="absolute right-0 top-9 z-50 w-52 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl shadow-lg p-3">
              <p className="text-[11px] text-neutral-400 truncate mb-1">{user.email}</p>
              <div className="flex items-center gap-1 text-[11px] text-green-600 dark:text-green-400 font-medium mb-3">
                <span>✓</span><span>Syncing to Supabase</span>
              </div>
              <div className="border-t border-stone-100 dark:border-neutral-800 pt-2">
                {/* Navigate to server component — avoids client-side signOut infinite spinner */}
                <Link
                  href="/logout"
                  onClick={() => setOpen(false)}
                  className="block w-full text-left text-xs text-red-600 dark:text-red-400 hover:text-red-700 py-1 transition-colors"
                >
                  Sign out
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  // Signed out — show sign in / sign up links
  return (
    <div className="flex items-center gap-1.5">
      <Link
        href="/login"
        className="px-3 py-1.5 rounded-full text-xs font-medium border border-stone-200 dark:border-neutral-700 text-neutral-500 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-neutral-800 transition-all"
      >
        Sign in
      </Link>
      <Link
        href="/signup"
        className="px-3 py-1.5 rounded-full text-xs font-medium bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:opacity-85 transition-all"
      >
        Sign up
      </Link>
    </div>
  )
}
