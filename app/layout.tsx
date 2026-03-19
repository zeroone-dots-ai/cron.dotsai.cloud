import type { Metadata } from 'next'
import '../styles/globals.css'

export const metadata: Metadata = {
  title: 'cron.dotsai.cloud | Dashboard',
  description: 'Real-time cron job dashboard for prawn/seafood operations',
  viewport: 'width=device-width, initial-scale=1',
  robots: 'noindex, nofollow'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-background text-text-primary">
        {children}
      </body>
    </html>
  )
}
