'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import useStore from '@/store/useStore'
import { TAGS } from '@/constants/tags'

export default function OnboardingFlow() {
  const router = useRouter()
  const updateProfile = useStore((s) => s.updateProfile)
  const unlockBadge = useStore((s) => s.unlockBadge)

  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [concerns, setConcerns] = useState<string[]>([])
  const [goals, setGoals] = useState('')
  const [error, setError] = useState('')

  const toggleConcern = (tag: string) => {
    setConcerns((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const handleStep1 = () => {
    if (!name.trim()) { setError('Please enter your name'); return }
    if (!age || isNaN(Number(age)) || Number(age) < 5 || Number(age) > 120) {
      setError('Please enter a valid age'); return
    }
    setError('')
    setStep(2)
  }

  const handleStep2 = () => {
    if (concerns.length === 0) { setError('Please select at least one concern'); return }
    setError('')
    setStep(3)
  }

  const handleFinish = () => {
    if (!goals.trim()) { setError('Please share your goals'); return }
    setError('')
    updateProfile({
      name: name.trim(),
      age: Number(age),
      concerns,
      goals: goals.trim(),
      therapyStartDate: new Date().toISOString().split('T')[0]
    })
    unlockBadge('onboarding')
    router.push('/chat')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-purple-300 mb-2">
            <span>Step {step} of 3</span>
            <span>{Math.round((step / 3) * 100)}% complete</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <div className="text-4xl mb-3">👋</div>
                <h1 className="text-2xl font-bold text-white mb-1">Welcome!</h1>
                <p className="text-purple-200 text-sm">Let's get to know you a little.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-purple-200 mb-1.5">Your name</label>
                  <input
                    id="onboarding-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-400 transition"
                  />
                </div>
                <div>
                  <label className="block text-sm text-purple-200 mb-1.5">Your age</label>
                  <input
                    id="onboarding-age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 25"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-400 transition"
                  />
                </div>
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button
                id="onboarding-next-1"
                onClick={handleStep1}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 rounded-xl transition"
              >
                Continue →
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <div className="text-4xl mb-3">🧠</div>
                <h2 className="text-2xl font-bold text-white mb-1">What's on your mind?</h2>
                <p className="text-purple-200 text-sm">Select all areas you'd like to focus on.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {TAGS.map((tag) => (
                  <button
                    key={tag}
                    id={`tag-${tag}`}
                    onClick={() => toggleConcern(tag)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
                      concerns.includes(tag)
                        ? 'bg-purple-500 border-purple-400 text-white'
                        : 'bg-white/5 border-white/20 text-purple-200 hover:border-purple-400'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-3 rounded-xl transition"
                >
                  ← Back
                </button>
                <button
                  id="onboarding-next-2"
                  onClick={handleStep2}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 rounded-xl transition"
                >
                  Continue →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <div className="text-4xl mb-3">🎯</div>
                <h2 className="text-2xl font-bold text-white mb-1">Your goals</h2>
                <p className="text-purple-200 text-sm">What do you hope to achieve with this app?</p>
              </div>
              <div>
                <textarea
                  id="onboarding-goals"
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="e.g. I want to manage my anxiety better and build healthy routines..."
                  rows={4}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-400 transition resize-none"
                />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-3 rounded-xl transition"
                >
                  ← Back
                </button>
                <button
                  id="onboarding-finish"
                  onClick={handleFinish}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 rounded-xl transition"
                >
                  Let's go! 🚀
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
