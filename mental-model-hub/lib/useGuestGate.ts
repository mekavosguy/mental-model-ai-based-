'use client'

import { useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

const STORAGE_KEY = 'mmh-guest-clicks'
const FREE_CLICKS = 1

function getClickCount(): number {
  try { return parseInt(localStorage.getItem(STORAGE_KEY) ?? '0', 10) } catch { return 0 }
}

function incrementClickCount(): number {
  try {
    const next = getClickCount() + 1
    localStorage.setItem(STORAGE_KEY, String(next))
    return next
  } catch { return 1 }
}

// Call this after login so the counter doesn't carry over
export function resetGuestClickCount() {
  try { localStorage.removeItem(STORAGE_KEY) } catch {}
}

export function useGuestGate(user: User | null, hydrated: boolean) {
  const router = useRouter()
  const redirecting = useRef(false)

  const gate = useCallback(
    (action: () => void) => {
      // Wait until auth state is known — never block while still loading
      if (!hydrated) {
        action()
        return
      }

      // Logged in — always allow, reset the guest counter so it's fresh if they log out
      if (user) {
        resetGuestClickCount()
        action()
        return
      }

      // Anonymous — check click count
      const count = incrementClickCount()
      if (count <= FREE_CLICKS) {
        action()
      } else {
        if (!redirecting.current) {
          redirecting.current = true
          router.push('/signup?reason=continue')
        }
      }
    },
    [user, hydrated, router]
  )

  return gate
}