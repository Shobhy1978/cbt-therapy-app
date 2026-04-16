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
  const initStore = useStore((state: any) => state.initStore)

  useEffect(() => {
    initStore()
  }, [])

  return (
    <html lang="en">
      <body className={geist.className}>
        <main className="pb-16">
          {children}
        </main>
        <Navbar />
      </body>
    </html>
  )
}