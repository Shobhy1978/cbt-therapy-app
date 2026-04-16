'use client'
import { useState, useEffect } from 'react'
import useStore from '@/store/useStore'

const PHQ9_QUESTIONS = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself — or that you are a failure',
  'Trouble concentrating on things',
  'Moving or speaking slowly, or being fidgety/restless',
  'Thoughts that you would be better off dead or of hurting yourself',
]

const GAD7_QUESTIONS = [
  'Feeling nervous, anxious, or on edge',
  'Not being able to stop or control worrying',
  'Worrying too much about different things',
  'Trouble relaxing',
  'Being so restless that it is hard to sit still',
  'Becoming easily annoyed or irritable',
  'Feeling afraid as if something awful might happen',
]

const OPTIONS = ['Not at all', 'Several days', 'More than half', 'Nearly every day']

export default function WeeklyQuizPage() {
  const completeWeeklyQuiz = useStore((s) => s.completeWeeklyQuiz)
  const quizzes = useStore((s) => s.quizzes)
  const [phq9, setPhq9] = useState<number[]>(Array(9).fill(-1))
  const [gad7, setGad7] = useState<number[]>(Array(7).fill(-1))
  const [section, setSection] = useState<'phq9' | 'gad7' | 'done'>('phq9')
  const [alreadyDone, setAlreadyDone] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const today = new Date().toISOString().split('T')[0]
    if (quizzes.weekly.lastCompleted === today) {
      setAlreadyDone(true)
    }
  }, [quizzes.weekly.lastCompleted])

  const phq9Complete = phq9.every((v) => v >= 0)
  const gad7Complete = gad7.every((v) => v >= 0)

  const handleSubmitPhq9 = () => {
    if (!phq9Complete) return
    setSection('gad7')
  }

  const handleSubmitAll = () => {
    if (!gad7Complete) return
    completeWeeklyQuiz(phq9, gad7)
    setSection('done')
  }

  const phq9Score = phq9.reduce((a, b) => a + Math.max(0, b), 0)
  const gad7Score = gad7.reduce((a, b) => a + Math.max(0, b), 0)

  const phq9Severity = phq9Score <= 4 ? 'Minimal' : phq9Score <= 9 ? 'Mild' : phq9Score <= 14 ? 'Moderate' : phq9Score <= 19 ? 'Moderately Severe' : 'Severe'
  const gad7Severity = gad7Score <= 4 ? 'Minimal' : gad7Score <= 9 ? 'Mild' : gad7Score <= 14 ? 'Moderate' : 'Severe'

  if (!mounted) return null

  if (alreadyDone) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center">
          <div className="text-6xl mb-4">📋</div>
          <h2 className="text-2xl font-bold text-white mb-2">Already completed!</h2>
          <p className="text-blue-200">You've done your weekly check-in.</p>
          <p className="text-blue-300 text-sm mt-2">Come back next week.</p>
        </div>
      </div>
    )
  }

  if (section === 'done') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center px-4 pb-24">
        <div className="max-w-sm w-full">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">🧠</div>
            <h2 className="text-2xl font-bold text-white">Weekly check-in done!</h2>
          </div>
          <div className="space-y-4">
            <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
              <p className="text-blue-200 text-sm mb-1">PHQ-9 (Depression)</p>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-white">{phq9Score}</span>
                <span className="text-blue-300 text-sm mb-0.5">/ 27</span>
              </div>
              <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                  style={{ width: `${(phq9Score / 27) * 100}%` }} />
              </div>
              <p className={`mt-2 text-sm font-medium ${phq9Score <= 4 ? 'text-green-400' : phq9Score <= 9 ? 'text-yellow-400' : 'text-red-400'}`}>
                {phq9Severity}
              </p>
            </div>
            <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
              <p className="text-blue-200 text-sm mb-1">GAD-7 (Anxiety)</p>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-white">{gad7Score}</span>
                <span className="text-blue-300 text-sm mb-0.5">/ 21</span>
              </div>
              <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-teal-500 to-blue-500 rounded-full"
                  style={{ width: `${(gad7Score / 21) * 100}%` }} />
              </div>
              <p className={`mt-2 text-sm font-medium ${gad7Score <= 4 ? 'text-green-400' : gad7Score <= 9 ? 'text-yellow-400' : 'text-red-400'}`}>
                {gad7Severity}
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const currentQuestions = section === 'phq9' ? PHQ9_QUESTIONS : GAD7_QUESTIONS
  const currentValues = section === 'phq9' ? phq9 : gad7
  const setValues = section === 'phq9' ? setPhq9 : setGad7
  const isComplete = section === 'phq9' ? phq9Complete : gad7Complete

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4 pt-8 pb-24">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Weekly Check-in</h1>
          <div className="flex gap-3 mt-3">
            {(['phq9', 'gad7'] as const).map((s) => (
              <div key={s} className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                s === section ? 'bg-blue-400' : section === 'done' ? 'bg-blue-400' : 'bg-white/20'
              }`} />
            ))}
          </div>
          <p className="text-blue-200 text-sm mt-2">
            {section === 'phq9' ? '📊 PHQ-9 — Depression Screener' : '😟 GAD-7 — Anxiety Screener'}
          </p>
          <p className="text-white/40 text-xs mt-0.5">Over the last 2 weeks, how often have you been bothered by:</p>
        </div>

        {/* Questions */}
        <div className="space-y-4 mb-6">
          {currentQuestions.map((q, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <p className="text-white text-sm mb-3">{i + 1}. {q}</p>
              <div className="grid grid-cols-2 gap-2">
                {OPTIONS.map((opt, val) => (
                  <button
                    key={val}
                    id={`${section}-q${i}-opt${val}`}
                    onClick={() => {
                      const updated = [...currentValues]
                      updated[i] = val
                      setValues(updated)
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all duration-150 ${
                      currentValues[i] === val
                        ? 'bg-blue-500 border-blue-400 text-white'
                        : 'bg-white/5 border-white/20 text-blue-200 hover:border-blue-400'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          id={`submit-${section}`}
          onClick={section === 'phq9' ? handleSubmitPhq9 : handleSubmitAll}
          disabled={!isComplete}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition"
        >
          {section === 'phq9' ? 'Next Section →' : 'Submit Results'}
        </button>
      </div>
    </div>
  )
}
