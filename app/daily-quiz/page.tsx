'use client'
import { useState, useEffect } from 'react'
import useStore from '@/store/useStore'

const DAILY_QUESTIONS = [
  { id: 'mood', label: 'How is your mood today?', low: 'Very low', high: 'Great' },
  { id: 'energy', label: 'How is your energy level?', low: 'Exhausted', high: 'Energised' },
  { id: 'anxiety', label: 'How anxious are you feeling?', low: 'Not at all', high: 'Very anxious' },
  { id: 'sleep', label: 'How well did you sleep?', low: 'Very poor', high: 'Excellent' },
  { id: 'thoughts', label: 'How positive are your thoughts?', low: 'Mostly negative', high: 'Mostly positive' },
]

export default function DailyQuizPage() {
  const completeDailyQuiz = useStore((s) => s.completeDailyQuiz)
  const quizzes = useStore((s) => s.quizzes)
  const [scores, setScores] = useState<Record<string, number>>({})
  const [currentQ, setCurrentQ] = useState(0)
  const [done, setDone] = useState(false)
  const [alreadyDone, setAlreadyDone] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const today = new Date().toISOString().split('T')[0]
    if (quizzes.daily.lastCompleted === today) {
      setAlreadyDone(true)
    }
  }, [quizzes.daily.lastCompleted])

  const handleRate = (score: number) => {
    const q = DAILY_QUESTIONS[currentQ]
    const newScores = { ...scores, [q.id]: score }
    setScores(newScores)

    if (currentQ < DAILY_QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1)
    } else {
      completeDailyQuiz(newScores)
      setDone(true)
    }
  }

  if (!mounted) return null

  if (alreadyDone) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-white mb-2">Already done today!</h2>
          <p className="text-purple-200 mb-2">You've completed today's quiz.</p>
          <p className="text-yellow-300 font-semibold">🔥 Streak: {quizzes.daily.streak} days</p>
        </div>
      </div>
    )
  }

  if (done) {
    const avg = Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center px-4 pb-24">
        <div className="max-w-sm w-full">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">🎉</div>
            <h2 className="text-2xl font-bold text-white">Check-in complete!</h2>
            <p className="text-purple-200 text-sm mt-1">Average score: {avg.toFixed(1)} / 5</p>
            {quizzes.daily.streak > 1 && (
              <p className="text-yellow-300 font-semibold mt-2">🔥 {quizzes.daily.streak} day streak!</p>
            )}
          </div>
          {/* Score bars */}
          <div className="bg-white/5 rounded-2xl p-5 space-y-4 border border-white/10">
            {DAILY_QUESTIONS.map((q) => (
              <div key={q.id}>
                <div className="flex justify-between text-xs text-purple-200 mb-1">
                  <span>{q.label.replace('How is your ', '').replace('How ', '').replace('?', '')}</span>
                  <span className="text-white font-medium">{scores[q.id]}/5</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                    style={{ width: `${(scores[q.id] / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const q = DAILY_QUESTIONS[currentQ]
  const progress = ((currentQ) / DAILY_QUESTIONS.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center px-4 pb-24">
      <div className="max-w-sm w-full">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-purple-300 mb-2">
            <span>Question {currentQ + 1} of {DAILY_QUESTIONS.length}</span>
            <span>Daily Check-in</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
          <h2 className="text-xl font-semibold text-white text-center mb-8">{q.label}</h2>

          {/* 1-5 scale */}
          <div className="flex justify-between gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                id={`rate-${q.id}-${n}`}
                onClick={() => handleRate(n)}
                className={`flex-1 flex flex-col items-center py-4 rounded-xl border border-white/20 bg-white/5 hover:bg-purple-500/30 hover:border-purple-400 active:scale-95 transition-all duration-150 group`}
              >
                <span className="text-xl font-bold text-white group-hover:text-purple-200">{n}</span>
              </button>
            ))}
          </div>
          <div className="flex justify-between text-xs text-purple-300">
            <span>{q.low}</span>
            <span>{q.high}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
