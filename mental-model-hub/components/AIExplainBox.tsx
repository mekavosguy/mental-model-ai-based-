'use client'

import { useState, useRef, useEffect } from 'react'
import { MODELS } from '@/lib/models'

const EXAMPLE_PROMPTS = [
  'Why do people keep checking their phone even when there are no new notifications?',
  'My startup has loyal customers but is not growing. How should I think about this?',
  'I regret selling my house before the price went up. How can I reason about this clearly?',
  'My team always agrees with my ideas. How do I know if they really believe it?',
]

export default function AIExplainBox({
  compact = false,
  initialValue = '',
}: {
  compact?: boolean
  initialValue?: string
}) {
  const [input, setInput] = useState(initialValue)
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const abortRef = useRef<AbortController | null>(null)

  // If initialValue changes (e.g. from search params), update input
  useEffect(() => { if (initialValue) setInput(initialValue) }, [initialValue])

  const modelNames = MODELS.map(m => `${m.name} (${m.cat}): ${m.tagline}`).join('\n')

  async function run() {
    const situation = input.trim()
    if (!situation || loading) return

    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setOutput('')
    setError('')

    try {
      const res = await fetch('/api/ai-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ situation, modelNames }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? `HTTP ${res.status}`)
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) throw new Error('No response body')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setOutput(prev => prev + decoder.decode(value, { stream: true }))
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
  }

  return (
    <div>
      {/* Textarea */}
      <textarea
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={handleKey}
        rows={compact ? 2 : 4}
        placeholder={
          compact
            ? 'Describe a situation — e.g. "Why do people stay in bad jobs?"'
            : 'Describe any situation, decision, or behavior you want to understand...\n\nPress ⌘ Enter to analyze'
        }
        className="w-full px-4 py-3 rounded-xl border border-stone-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 outline-none focus:border-neutral-500 dark:focus:border-neutral-400 resize-none transition-colors"
      />

      {/* Row: hint + button */}
      <div className="flex items-center justify-between mt-2 mb-4">
        <span className="text-[11px] text-neutral-400">⌘ Enter to analyze</span>
        <button
          onClick={run}
          disabled={loading || !input.trim()}
          className="flex items-center gap-2 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 px-5 py-2 rounded-full text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-85 transition-all"
        >
          {loading ? (
            <>
              <span className="flex gap-1 items-center">
                {[0, 150, 300].map(d => (
                  <span key={d} className="w-1.5 h-1.5 rounded-full bg-current dot-bounce"
                    style={{ animationDelay: `${d}ms` }} />
                ))}
              </span>
              Analyzing…
            </>
          ) : (
            'Analyze with AI ↗'
          )}
        </button>
      </div>

      {/* Example prompts (only when idle and not compact) */}
      {!output && !loading && !compact && (
        <div>
          <p className="text-[11px] font-bold tracking-widest uppercase text-neutral-400 mb-2">Try these examples</p>
          <div className="flex flex-col gap-2">
            {EXAMPLE_PROMPTS.map(p => (
              <button key={p} onClick={() => setInput(p)}
                className="text-left text-xs px-3 py-2 rounded-lg border border-stone-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                {p} ↗
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
          ⚠ {error}
        </div>
      )}

      {/* Streaming output */}
      {(output || loading) && (
        <div className="mt-4 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3 pb-3 border-b border-stone-100 dark:border-neutral-800">
            <span className="text-[11px] font-bold tracking-widest uppercase text-neutral-400">Analysis</span>
            <span className="text-[10px] bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full font-semibold">
              GPT-OSS 120B · NVIDIA
            </span>
          </div>

          {output ? (
            <>
              <div
                className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 ai-response"
                dangerouslySetInnerHTML={{ __html: output }}
              />
              {/* blinking cursor while still streaming */}
              {loading && (
                <span className="inline-block w-0.5 h-4 bg-neutral-400 animate-pulse ml-0.5 align-middle" />
              )}
            </>
          ) : (
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <span className="flex gap-1">
                {[0, 150, 300].map(d => (
                  <span key={d} className="w-1.5 h-1.5 rounded-full bg-neutral-300 dark:bg-neutral-600 dot-bounce"
                    style={{ animationDelay: `${d}ms` }} />
                ))}
              </span>
              Thinking through mental models…
            </div>
          )}
        </div>
      )}
    </div>
  )
}
