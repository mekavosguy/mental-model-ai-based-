'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import ModelCard from '@/components/ModelCard'
import ProgressBanner from '@/components/ProgressBanner'
import AIExplainBox from '@/components/AIExplainBox'
import { MODELS, CATEGORIES, Category } from '@/lib/models'
import { useProgress } from '@/lib/useProgress'
import { useGuestGate } from '@/lib/useGuestGate'
import Link from 'next/link'

export default function HomePage() {
  const [search, setSearch] = useState('')
  const [activeCat, setActiveCat] = useState<Category | 'all'>('all')
  const { favorites, readList, toggleFav, toggleRead, hydrated, user } = useProgress()
  const router = useRouter()
  const gate = useGuestGate(user, hydrated)

  const filtered = MODELS.filter(m => {
    const matchCat = activeCat === 'all' || m.cat === activeCat
    const q = search.toLowerCase()
    const matchSearch = !q ||
      m.name.toLowerCase().includes(q) ||
      m.cat.toLowerCase().includes(q) ||
      m.tagline.toLowerCase().includes(q) ||
      m.what.toLowerCase().includes(q)
    return matchCat && matchSearch
  })

  const catBtn = (cat: Category | 'all') => {
    const base = 'px-4 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer'
    return cat === activeCat
      ? `${base} bg-neutral-900 text-white border-neutral-900 dark:bg-neutral-100 dark:text-neutral-900`
      : `${base} text-neutral-500 dark:text-neutral-400 border-stone-200 dark:border-neutral-700 hover:bg-stone-100 dark:hover:bg-neutral-800`
  }

  // Gated handlers — 1st interaction free, 2nd redirects to signup if not logged in
  function handleCardClick(modelId: string) {
    gate(() => router.push(`/model/${modelId}`))
  }

  function handleToggleFav(modelId: string) {
    gate(() => toggleFav(modelId))
  }

  function handleToggleRead(modelId: string) {
    gate(() => toggleRead(modelId))
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 pb-10 text-center">
        <div className="inline-flex items-center gap-2 bg-stone-100 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-full px-4 py-1.5 text-[11px] font-bold tracking-widest uppercase text-neutral-400 mb-6">
          ◈ {MODELS.length} mental models
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight mb-4">
          Think clearly.<br />
          <em className="text-neutral-400 dark:text-neutral-500">Decide better.</em>
        </h1>
        <p className="text-neutral-500 dark:text-neutral-400 text-base max-w-md mx-auto mb-8 leading-relaxed">
          Mental models explain <strong className="text-neutral-700 dark:text-neutral-300">what</strong> is happening,{' '}
          <strong className="text-neutral-700 dark:text-neutral-300">why</strong> it happens, and{' '}
          <strong className="text-neutral-700 dark:text-neutral-300">how</strong> it plays out.
        </p>
        <div className="relative max-w-lg mx-auto">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none">⌕</span>
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setActiveCat('all') }}
            placeholder="Search models, e.g. 'confirmation bias'…"
            className="w-full pl-10 pr-4 py-3 rounded-full border border-stone-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm placeholder:text-neutral-400 outline-none focus:border-neutral-500 shadow-sm transition-colors"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
        {hydrated && <ProgressBanner readList={readList} />}

        <div className="flex gap-2 flex-wrap mb-6">
          <button className={catBtn('all')} onClick={() => { setActiveCat('all'); setSearch('') }}>All models</button>
          {CATEGORIES.map(cat => (
            <button key={cat} className={catBtn(cat)} onClick={() => { setActiveCat(cat); setSearch('') }}>{cat}</button>
          ))}
        </div>

        <p className="text-[11px] font-bold tracking-widest uppercase text-neutral-400 dark:text-neutral-600 mb-4">
          {search ? `${filtered.length} result${filtered.length !== 1 ? 's' : ''}` : activeCat === 'all' ? 'All models' : `${activeCat} models`}
        </p>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-neutral-400">
            <div className="text-3xl mb-3">◌</div>
            <p className="text-sm">No models found. Try a different search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((model, i) => (
              <ModelCard
                key={model.id}
                model={model}
                isFaved={hydrated && favorites.has(model.id)}
                isRead={hydrated && readList.has(model.id)}
                onCardClick={handleCardClick}
                onToggleFav={handleToggleFav}
                onToggleRead={handleToggleRead}
                animDelay={i * 40}
              />
            ))}
          </div>
        )}
      </div>

      {/* AI section */}
      <div className="bg-stone-100 dark:bg-neutral-900 border-t border-stone-200 dark:border-neutral-800 py-16 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-white dark:bg-neutral-800 border border-stone-200 dark:border-neutral-700 rounded-full px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-neutral-400 mb-4">
              Powered by GPT-OSS 120B via NVIDIA
            </div>
            <h2 className="font-serif text-2xl font-semibold mb-2">Explain with mental models</h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Describe any situation — the AI will analyze it through relevant mental models.
            </p>
          </div>
          <AIExplainBox compact={false} />
          <div className="text-center mt-6">
            <Link href="/ai-explain" className="text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors">
              Open full AI Explain page →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}