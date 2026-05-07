'use client'

import { use, useEffect } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import ModelDiagram from '@/components/ModelDiagram'
import { MODELS, CAT_COLORS } from '@/lib/models'
import { useProgress } from '@/lib/useProgress'

const EX_STYLE = {
  business: { border: 'border-l-green-500',  tag: 'text-green-700 dark:text-green-400' },
  life:     { border: 'border-l-purple-400', tag: 'text-purple-700 dark:text-purple-400' },
  decision: { border: 'border-l-red-400',    tag: 'text-red-700 dark:text-red-400' },
}

export default function ModelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const model = MODELS.find(m => m.id === id)
  if (!model) notFound()

  const { favorites, readList, toggleFav, toggleRead, markRead, hydrated } = useProgress()
  const isFaved = hydrated && favorites.has(model.id)
  const isRead  = hydrated && readList.has(model.id)
  const colors  = CAT_COLORS[model.cat]

  useEffect(() => { markRead(model.id) }, [model.id, markRead])

  const actionBtn = (active: boolean, onClick: () => void, labels: [string, string]) => (
    <button onClick={onClick}
      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
        active
          ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400'
          : 'border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-900 text-neutral-500 hover:bg-stone-100 dark:hover:bg-neutral-800'
      }`}>
      {active ? labels[0] : labels[1]}
    </button>
  )

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-20">

        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 mb-8 transition-colors">
          ← Back to models
        </Link>

        {/* Header */}
        <div className="mb-10 pb-8 border-b border-stone-200 dark:border-neutral-800">
          <div className={`inline-block text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full mb-4 ${colors.bg} ${colors.text}`}>
            {model.cat}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight mb-3">
            {model.name}
          </h1>
          <p className="text-base text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-xl">{model.tagline}</p>

          <div className="flex items-center gap-2 mt-5 flex-wrap">
            {actionBtn(isRead,  () => toggleRead(model.id),  ['✓ Marked as read', '○ Mark as read'])}
            <button onClick={() => toggleFav(model.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                isFaved
                  ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400'
                  : 'border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-900 text-neutral-500 hover:bg-stone-100 dark:hover:bg-neutral-800'
              }`}>
              {isFaved ? '♥ Saved' : '♡ Save model'}
            </button>
            <Link href={`/ai-explain?q=${encodeURIComponent(`Explain the ${model.name} mental model and how I can apply it`)}`}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-900 text-neutral-500 hover:bg-stone-100 transition-all">
              Ask AI about this ↗
            </Link>
          </div>
        </div>

        {/* Sections */}
        <div className="flex flex-col gap-5">

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-stone-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center text-[10px] font-bold">W</span>
              <span className="text-[11px] font-bold tracking-widest uppercase text-purple-700 dark:text-purple-400">What it is</span>
            </div>
            <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{model.what}</p>
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-stone-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center text-[10px] font-bold">W</span>
              <span className="text-[11px] font-bold tracking-widest uppercase text-amber-700 dark:text-amber-400">Why it happens</span>
            </div>
            <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{model.why}</p>
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-stone-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-md bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300 flex items-center justify-center text-[10px] font-bold">H</span>
              <span className="text-[11px] font-bold tracking-widest uppercase text-green-700 dark:text-green-400">How it plays out</span>
            </div>
            <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{model.how}</p>
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-stone-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-md bg-stone-100 dark:bg-neutral-800 text-stone-600 dark:text-neutral-400 flex items-center justify-center text-[10px] font-bold">E</span>
              <span className="text-[11px] font-bold tracking-widest uppercase text-neutral-500">Real-world examples</span>
            </div>
            <div className="flex flex-col gap-3">
              {model.examples.map((ex, i) => {
                const s = EX_STYLE[ex.type] ?? EX_STYLE.business
                return (
                  <div key={i} className={`pl-4 border-l-2 ${s.border}`}>
                    <div className={`text-[10px] font-bold tracking-widest uppercase mb-1 ${s.tag}`}>{ex.tag}</div>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">{ex.text}</p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-stone-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-md bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300 flex items-center justify-center text-[10px] font-bold">A</span>
              <span className="text-[11px] font-bold tracking-widest uppercase text-green-700 dark:text-green-400">How to apply it</span>
            </div>
            <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{model.application}</p>
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-stone-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-md bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 flex items-center justify-center text-[10px] font-bold">!</span>
              <span className="text-[11px] font-bold tracking-widest uppercase text-red-600 dark:text-red-400">When it fails</span>
            </div>
            <div className="bg-red-50 dark:bg-red-950/60 rounded-xl p-4">
              <p className="text-sm leading-relaxed text-red-800 dark:text-red-300">{model.failure}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-stone-200 dark:border-neutral-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-md bg-stone-100 dark:bg-neutral-800 text-stone-500 dark:text-neutral-400 flex items-center justify-center text-[10px] font-bold">◈</span>
              <span className="text-[11px] font-bold tracking-widest uppercase text-neutral-500">Visual overview</span>
            </div>
            <div className="bg-stone-50 dark:bg-neutral-800/50 rounded-xl p-4 overflow-x-auto">
              <ModelDiagram model={model} />
            </div>
          </div>
        </div>

        {/* More models */}
        <div className="mt-10 pt-8 border-t border-stone-200 dark:border-neutral-800">
          <p className="text-[11px] font-bold tracking-widest uppercase text-neutral-400 mb-4">More models</p>
          <div className="flex gap-2 flex-wrap">
            {MODELS.filter(m => m.id !== model.id).slice(0, 6).map(m => (
              <Link key={m.id} href={`/model/${m.id}`}
                className="text-xs px-3 py-1.5 border border-stone-200 dark:border-neutral-700 rounded-lg text-neutral-500 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-neutral-800 transition-colors">
                {m.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
