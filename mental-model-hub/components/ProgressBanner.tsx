'use client'

import { MODELS, CATEGORIES, CAT_COLORS } from '@/lib/models'

export default function ProgressBanner({ readList }: { readList: Set<string> }) {
  if (readList.size === 0) return null
  const pct = Math.round((readList.size / MODELS.length) * 100)

  return (
    <div className="bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-2xl p-4 mb-6 shadow-sm">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Your progress</span>
        <span className="text-xs text-neutral-400">{readList.size} of {MODELS.length} read</span>
      </div>
      <div className="h-2 bg-stone-100 dark:bg-neutral-800 rounded-full overflow-hidden mb-3">
        <div className="h-full bg-green-600 rounded-full progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(cat => {
          const catModels = MODELS.filter(m => m.cat === cat)
          const done = catModels.filter(m => readList.has(m.id)).length
          const { bg, text } = CAT_COLORS[cat]
          return (
            <span key={cat} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${bg} ${text}`}>
              {cat}: {done}/{catModels.length}
            </span>
          )
        })}
      </div>
    </div>
  )
}
