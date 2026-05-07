import Link from 'next/link'

interface Props {
  title: string
  subtitle?: string
  children: React.ReactNode
}

export default function AuthCard({ title, subtitle, children }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-stone-50 dark:bg-neutral-950">
      <Link href="/" className="flex items-center gap-2 font-serif text-lg font-semibold mb-8 text-neutral-900 dark:text-neutral-100">
        <span>◈</span> Mental Model Hub
      </Link>

      <div className="w-full max-w-sm bg-white dark:bg-neutral-900 rounded-2xl border border-stone-200 dark:border-neutral-800 p-8 shadow-sm">
        <h1 className="font-serif text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-1">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">{subtitle}</p>
        )}
        {children}
      </div>
    </div>
  )
}
