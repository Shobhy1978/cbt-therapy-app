'use client'
import { useEffect, useState } from 'react'
import useStore from '@/store/useStore'
import { BADGES } from '@/constants/badges'

export default function BadgesPage() {
  const earned = useStore((s) => s.badges.earned)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  if (!mounted) return null

  const earnedCount = earned.length
  const totalCount = BADGES.length

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 px-4 pt-8 pb-24">
      {/* Header */}
      <div className="max-w-md mx-auto mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Your Badges</h1>
        <p className="text-purple-300 text-sm">{earnedCount} of {totalCount} unlocked</p>
        {/* Progress */}
        <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full transition-all duration-700"
            style={{ width: `${(earnedCount / totalCount) * 100}%` }}
          />
        </div>
      </div>

      {/* Badge Grid */}
      <div className="max-w-md mx-auto grid grid-cols-2 gap-4">
        {BADGES.map((badge) => {
          const isEarned = earned.includes(badge.id)
          return (
            <div
              key={badge.id}
              id={`badge-${badge.id}`}
              className={`rounded-2xl p-4 border transition-all duration-300 ${
                isEarned
                  ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-400/40 shadow-lg shadow-yellow-500/10'
                  : 'bg-white/5 border-white/10 opacity-50'
              }`}
            >
              <div className={`text-3xl mb-2 ${!isEarned ? 'grayscale' : ''}`}>
                {isEarned ? badge.icon : '🔒'}
              </div>
              <div className={`text-sm font-semibold mb-1 ${isEarned ? 'text-yellow-300' : 'text-white/50'}`}>
                {badge.label}
              </div>
              <div className={`text-xs leading-relaxed ${isEarned ? 'text-purple-200' : 'text-white/30'}`}>
                {badge.desc}
              </div>
              {isEarned && (
                <div className="mt-2 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                  <span className="text-green-400 text-xs font-medium">Earned</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
