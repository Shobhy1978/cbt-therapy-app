'use client'
import { useEffect, useState } from 'react'
import useStore from '@/store/useStore'
import OnboardingFlow from '@/components/OnboardingFlow'

export default function HomePage() {
  const name = useStore((s) => s.profile.name)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  if (!name) return <OnboardingFlow />

  // If profile exists, redirect to chat
  if (typeof window !== 'undefined') {
    window.location.replace('/chat')
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center">
      <div className="text-white text-center">
        <div className="text-4xl mb-4">✨</div>
        <p className="text-purple-200">Redirecting...</p>
      </div>
    </div>
  )
}
