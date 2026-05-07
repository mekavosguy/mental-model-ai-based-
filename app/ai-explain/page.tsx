'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, Suspense } from 'react'
import Navbar from '@/components/Navbar'
import AIExplainBox from '@/components/AIExplainBox'

function AIContent() {
  const params = useSearchParams()
  const q = params.get('q') ?? ''
  return <AIExplainBox compact={false} initialValue={q} />
}

export default function AIExplainPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 pb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-stone-100 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-full px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-neutral-400 mb-4">
            GPT-OSS 120B via NVIDIA
          </div>
          <h1 className="font-serif text-3xl font-semibold mb-2">AI Explain</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md">
            Describe any situation, decision, or behavior. The AI will identify which mental models apply and explain exactly how.
          </p>
        </div>
        <Suspense fallback={<AIExplainBox compact={false} />}>
          <AIContent />
        </Suspense>
      </div>
    </div>
  )
}
