import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Mental Model Hub — Think clearly. Decide better.',
  description: 'A structured library of mental models powered by AI. Understand WHAT is happening, WHY it happens, and HOW it plays out.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased bg-stone-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 min-h-screen">
        {children}
      </body>
    </html>
  )
}
