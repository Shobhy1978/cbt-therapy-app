"use client"
import { useEffect } from 'react'
import { Geist } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import useStore from '@/store/useStore'

const geist = Geist({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const initStore = useStore((state) => state.initStore)

  useEffect(() => {
    initStore()
  }, [])

  return (
    <html lang="en">
      <head>
        <title>MindPath — CBT Therapy Companion</title>
        <meta name="description" content="Your personal CBT therapy companion. Daily check-ins, mood tracking, and AI-powered support for your mental health journey." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className={geist.className}>
        <main className="pb-16 min-h-screen">
          {children}
        </main>
        <Navbar />
      </body>
    </html>
  )
}
