'use client'

import { useState, useEffect, useCallback } from 'react'
import { getSupabase } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

// ─── localStorage helpers (anonymous fallback) ────────────────────────────────
function lsGet(key: string): Set<string> {
  try { const v = localStorage.getItem(key); return v ? new Set(JSON.parse(v)) : new Set() }
  catch { return new Set() }
}
function lsSet(key: string, set: Set<string>) {
  try { localStorage.setItem(key, JSON.stringify([...set])) } catch {}
}

// ─── Supabase helpers ─────────────────────────────────────────────────────────
async function fetchUserData(userId: string) {
  const sb = getSupabase()
  const [progressRes, favsRes] = await Promise.all([
    sb.from('user_progress').select('model_id').eq('user_id', userId),
    sb.from('user_favorites').select('model_id').eq('user_id', userId),
  ])
  return {
    readList:  new Set<string>((progressRes.data ?? []).map((r: { model_id: string }) => r.model_id)),
    favorites: new Set<string>((favsRes.data    ?? []).map((r: { model_id: string }) => r.model_id)),
  }
}

async function dbMarkRead(userId: string, modelId: string) {
  await getSupabase().from('user_progress')
    .upsert({ user_id: userId, model_id: modelId }, { onConflict: 'user_id,model_id', ignoreDuplicates: true })
}
async function dbUnmarkRead(userId: string, modelId: string) {
  await getSupabase().from('user_progress').delete().eq('user_id', userId).eq('model_id', modelId)
}
async function dbAddFav(userId: string, modelId: string) {
  await getSupabase().from('user_favorites')
    .upsert({ user_id: userId, model_id: modelId }, { onConflict: 'user_id,model_id', ignoreDuplicates: true })
}
async function dbRemoveFav(userId: string, modelId: string) {
  await getSupabase().from('user_favorites').delete().eq('user_id', userId).eq('model_id', modelId)
}

// ─── Main hook ────────────────────────────────────────────────────────────────
export function useProgress() {
  const [user,      setUser]      = useState<User | null>(null)
  const [readList,  setReadList]  = useState<Set<string>>(new Set())
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [hydrated,  setHydrated]  = useState(false)

  useEffect(() => {
    const sb = getSupabase()

    async function load(u: User | null) {
      if (u) {
        const remote = await fetchUserData(u.id)
        // Migrate any anonymous localStorage data on first sign-in
        const lsRead = lsGet('mmh-read')
        const lsFavs = lsGet('mmh-favs')
        const toRead = [...lsRead].filter(id => !remote.readList.has(id))
        const toFav  = [...lsFavs].filter(id => !remote.favorites.has(id))
        if (toRead.length) {
          await Promise.all(toRead.map(id => dbMarkRead(u.id, id)))
          toRead.forEach(id => remote.readList.add(id))
          localStorage.removeItem('mmh-read')
        }
        if (toFav.length) {
          await Promise.all(toFav.map(id => dbAddFav(u.id, id)))
          toFav.forEach(id => remote.favorites.add(id))
          localStorage.removeItem('mmh-favs')
        }
        setReadList(new Set(remote.readList))
        setFavorites(new Set(remote.favorites))
      } else {
        setReadList(lsGet('mmh-read'))
        setFavorites(lsGet('mmh-favs'))
      }
      setUser(u)
      setHydrated(true)
    }

    sb.auth.getSession().then(({ data }) => load(data.session?.user ?? null))
    const { data: { subscription } } = sb.auth.onAuthStateChange((_e, session) => load(session?.user ?? null))
    return () => subscription.unsubscribe()
  }, [])

  const toggleRead = useCallback((modelId: string) => {
    setReadList(prev => {
      const next = new Set(prev)
      if (next.has(modelId)) {
        next.delete(modelId)
        if (user) dbUnmarkRead(user.id, modelId); else lsSet('mmh-read', next)
      } else {
        next.add(modelId)
        if (user) dbMarkRead(user.id, modelId); else lsSet('mmh-read', next)
      }
      return next
    })
  }, [user])

  const markRead = useCallback((modelId: string) => {
    setReadList(prev => {
      if (prev.has(modelId)) return prev
      const next = new Set(prev)
      next.add(modelId)
      if (user) dbMarkRead(user.id, modelId); else lsSet('mmh-read', next)
      return next
    })
  }, [user])

  const toggleFav = useCallback((modelId: string) => {
    setFavorites(prev => {
      const next = new Set(prev)
      if (next.has(modelId)) {
        next.delete(modelId)
        if (user) dbRemoveFav(user.id, modelId); else lsSet('mmh-favs', next)
      } else {
        next.add(modelId)
        if (user) dbAddFav(user.id, modelId); else lsSet('mmh-favs', next)
      }
      return next
    })
  }, [user])

  return { user, readList, favorites, toggleRead, toggleFav, markRead, hydrated }
}
