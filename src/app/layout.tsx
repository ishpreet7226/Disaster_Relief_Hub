import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import PWAHead from '@/components/PWAHead'
import Navbar from '@/components/Navbar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Disaster Relief Hub',
  description: 'A comprehensive disaster relief management app for alerts, shelter finding, and missing persons tracking',
  manifest: '/manifest.json',
  formatDetection: {
    telephone: false,
  },
  appleWebApp: {
    title: 'ReliefHub',
    statusBarStyle: 'default',
  },
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <PWAHead />
      </head>
      <body className={inter.className}>
        <div className="min-h-screen">
          <Navbar />
          <main>
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
