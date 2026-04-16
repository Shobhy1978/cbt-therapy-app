'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import useStore from '@/store/useStore'

const NAV_ITEMS = [
  { href: '/daily-quiz', label: 'Daily', icon: DailyIcon },
  { href: '/weekly-quiz', label: 'Weekly', icon: WeeklyIcon },
  { href: '/badges', label: 'Badges', icon: BadgesIcon },
  { href: '/chat', label: 'Chat', icon: ChatIcon },
  { href: '/videos', label: 'Videos', icon: VideosIcon },
]

export default function Navbar() {
  const pathname = usePathname()
  const streak = useStore((s) => s.quizzes.daily.streak)
  const profileName = useStore((s) => s.profile.name)

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-xl border-t border-white/10 safe-bottom">
      {/* Streak badge */}
      {streak > 0 && (
        <div className="absolute -top-3 right-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-900 text-xs font-bold rounded-full px-2.5 py-0.5 shadow-lg">
          🔥 {streak}d
        </div>
      )}
      <div className="flex justify-around items-center h-16 px-2 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              id={`nav-${label.toLowerCase()}`}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl transition-all duration-200 ${
                active
                  ? 'text-white'
                  : 'text-white/40 hover:text-white/70'
              }`}
            >
              <div className={`relative w-6 h-6 flex items-center justify-center transition-transform duration-200 ${active ? 'scale-110' : ''}`}>
                <Icon active={active} />
                {active && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full" />
                )}
              </div>
              <span className={`text-[10px] font-medium transition-all ${active ? 'text-purple-300' : ''}`}>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function DailyIcon({ active }: { active: boolean }) {
  return (
    <svg className={`w-5 h-5 ${active ? 'text-purple-300' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 2.5 : 2}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function WeeklyIcon({ active }: { active: boolean }) {
  return (
    <svg className={`w-5 h-5 ${active ? 'text-purple-300' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 2.5 : 2}>
      <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  )
}

function BadgesIcon({ active }: { active: boolean }) {
  return (
    <svg className={`w-5 h-5 ${active ? 'text-purple-300' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 2.5 : 2}>
      <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  )
}

function ChatIcon({ active }: { active: boolean }) {
  return (
    <svg className={`w-5 h-5 ${active ? 'text-purple-300' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 2.5 : 2}>
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
    </svg>
  )
}

function VideosIcon({ active }: { active: boolean }) {
  return (
    <svg className={`w-5 h-5 ${active ? 'text-purple-300' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 2.5 : 2}>
      <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  )
}