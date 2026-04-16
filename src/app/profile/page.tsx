'use client'
import { useState, useEffect } from 'react'
import useStore from '@/store/useStore'
import { TAGS } from '@/constants/tags'

export default function ProfilePage() {
  const profile = useStore((s) => s.profile)
  const badges = useStore((s) => s.badges)
  const updateProfile = useStore((s) => s.updateProfile)
  const quizzes = useStore((s) => s.quizzes)

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [goals, setGoals] = useState('')
  const [concerns, setConcerns] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setName(profile.name)
    setAge(String(profile.age || ''))
    setGoals(profile.goals)
    setConcerns(profile.concerns)
  }, [profile])

  const toggleConcern = (tag: string) => {
    setConcerns((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const handleSave = () => {
    updateProfile({
      name: name.trim(),
      age: Number(age),
      goals: goals.trim(),
      concerns
    })
    setEditing(false)
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 px-4 pt-8 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        {/* Avatar + stats */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {profile.name ? profile.name[0].toUpperCase() : '?'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">{profile.name || 'Your Name'}</h1>
            <p className="text-purple-300 text-sm">Age {profile.age || '—'}</p>
            <div className="flex gap-3 mt-1 text-xs text-purple-200">
              <span>🔥 {quizzes.daily.streak}d streak</span>
              <span>🏆 {badges.earned.length} badges</span>
            </div>
          </div>
          <button
            id="profile-edit-btn"
            onClick={() => setEditing(!editing)}
            className="ml-auto text-xs text-purple-300 border border-purple-400/50 rounded-xl px-3 py-1.5 hover:bg-purple-500/20 transition"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editing ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
            <h2 className="text-white font-semibold">Edit Profile</h2>
            <div>
              <label className="text-xs text-purple-200 mb-1 block">Name</label>
              <input
                id="profile-name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-purple-400"
              />
            </div>
            <div>
              <label className="text-xs text-purple-200 mb-1 block">Age</label>
              <input
                id="profile-age-input"
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-purple-400"
              />
            </div>
            <div>
              <label className="text-xs text-purple-200 mb-2 block">Concerns</label>
              <div className="flex flex-wrap gap-2">
                {TAGS.map((tag) => (
                  <button
                    key={tag}
                    id={`profile-tag-${tag}`}
                    onClick={() => toggleConcern(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                      concerns.includes(tag)
                        ? 'bg-purple-500 border-purple-400 text-white'
                        : 'bg-white/5 border-white/20 text-purple-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-purple-200 mb-1 block">Goals</label>
              <textarea
                id="profile-goals-input"
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                rows={3}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-purple-400 resize-none"
              />
            </div>
            <button
              id="profile-save-btn"
              onClick={handleSave}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 rounded-xl transition"
            >
              Save Changes
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h2 className="text-white font-semibold mb-3">About Me</h2>
              {profile.concerns.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-purple-300 mb-2">Concerns</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.concerns.map((c) => (
                      <span key={c} className="px-3 py-1 rounded-full text-xs bg-purple-500/30 text-purple-200 border border-purple-400/30">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {profile.goals && (
                <div>
                  <p className="text-xs text-purple-300 mb-1">Goals</p>
                  <p className="text-sm text-white/80 leading-relaxed">{profile.goals}</p>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                <div className="text-2xl font-bold text-yellow-300">{quizzes.daily.streak}</div>
                <div className="text-xs text-purple-200 mt-1">Day streak</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                <div className="text-2xl font-bold text-green-300">{quizzes.weekly.history.length}</div>
                <div className="text-xs text-purple-200 mt-1">Weekly done</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                <div className="text-2xl font-bold text-pink-300">{badges.earned.length}</div>
                <div className="text-xs text-purple-200 mt-1">Badges</div>
              </div>
            </div>

            {profile.therapyStartDate && (
              <p className="text-center text-xs text-purple-400">
                Journey started {new Date(profile.therapyStartDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
