'use client'
import { create } from 'zustand'
import { getStore, setStore } from '../lib/localStorage'

interface StoreState {
  profile: {
    name: string
    age: number
    concerns: string[]
    goals: string
    therapyStartDate: string
  }
  behaviouralSummary: {
    dominantPatterns: string[]
    moodTrend: string
    lastUpdated: string
    summaryText: string
    suggestedTags: string[]
  }
  quizzes: {
    daily: {
      lastCompleted: string
      streak: number
      history: Array<{ date: string; scores: Record<string, number> }>
    }
    weekly: {
      lastCompleted: string
      streak: number
      history: Array<{ date: string; phq9: number[]; gad7: number[] }>
    }
  }
  badges: {
    earned: string[]
    lastChecked: string
  }
  videoCache: {
    lastFetched: string
    tags: string[]
    videos: Array<Record<string, unknown>>
  }
  chatCount: number
  videosWatched: number
  // Actions
  initStore: () => void
  updateProfile: (data: Partial<StoreState['profile']>) => void
  completeDailyQuiz: (scores: Record<string, number>) => void
  completeWeeklyQuiz: (phq9: number[], gad7: number[]) => void
  updateBehaviouralSummary: (summary: string, tags: string[]) => void
  incrementChatCount: () => void
  incrementVideosWatched: () => void
  updateVideoCache: (videos: Array<Record<string, unknown>>, tags: string[]) => void
  unlockBadge: (id: string) => void
  checkAllBadges: () => void
}

const useStore = create<StoreState>((set, get) => ({
  ...getStore(),

  initStore: () => set(getStore()),

  updateProfile: (data) => {
    set((state) => ({
      profile: { ...state.profile, ...data }
    }))
    setTimeout(() => {
      setStore(get())
      get().checkAllBadges()
    }, 0)
  },

  completeDailyQuiz: (scores) => {
    const today = new Date().toISOString().split('T')[0]
    const state = get()
    const { lastCompleted, streak } = state.quizzes.daily

    let newStreak = streak
    if (lastCompleted === today) {
      // Already done today — guard
      return
    } else if (lastCompleted) {
      const last = new Date(lastCompleted)
      const diff = Math.floor((new Date(today).getTime() - last.getTime()) / 86400000)
      newStreak = diff === 1 ? streak + 1 : 1
    } else {
      newStreak = 1
    }

    set((state) => ({
      quizzes: {
        ...state.quizzes,
        daily: {
          lastCompleted: today,
          streak: newStreak,
          history: [
            { date: today, scores },
            ...state.quizzes.daily.history.slice(0, 49)
          ]
        }
      }
    }))
    setTimeout(() => {
      setStore(get())
      get().checkAllBadges()
    }, 0)
  },

  completeWeeklyQuiz: (phq9, gad7) => {
    const today = new Date().toISOString().split('T')[0]
    const state = get()
    const { lastCompleted, streak } = state.quizzes.weekly

    let newStreak = streak
    if (lastCompleted) {
      const last = new Date(lastCompleted)
      const diffWeeks = Math.floor((new Date(today).getTime() - last.getTime()) / (86400000 * 7))
      newStreak = diffWeeks <= 1 ? streak + 1 : 1
    } else {
      newStreak = 1
    }

    // Detect mood trend from PHQ-9 vs previous
    let moodTrend = get().behaviouralSummary.moodTrend
    if (state.quizzes.weekly.history.length > 0) {
      const prevPhq9Sum = state.quizzes.weekly.history[0].phq9.reduce((a, b) => a + b, 0)
      const currPhq9Sum = phq9.reduce((a, b) => a + b, 0)
      moodTrend = currPhq9Sum < prevPhq9Sum ? 'improving' : currPhq9Sum > prevPhq9Sum ? 'declining' : 'stable'
    }

    set((state) => ({
      quizzes: {
        ...state.quizzes,
        weekly: {
          lastCompleted: today,
          streak: newStreak,
          history: [
            { date: today, phq9, gad7 },
            ...state.quizzes.weekly.history.slice(0, 19)
          ]
        }
      },
      behaviouralSummary: {
        ...state.behaviouralSummary,
        moodTrend,
        lastUpdated: today
      }
    }))
    setTimeout(() => {
      setStore(get())
      get().checkAllBadges()
    }, 0)
  },

  updateBehaviouralSummary: (summary, tags) => {
    set((state) => ({
      behaviouralSummary: {
        ...state.behaviouralSummary,
        summaryText: summary,
        suggestedTags: tags,
        lastUpdated: new Date().toISOString().split('T')[0]
      }
    }))
    setTimeout(() => setStore(get()), 0)
  },

  incrementChatCount: () => {
    set((state) => ({ chatCount: state.chatCount + 1 }))
    setTimeout(() => {
      setStore(get())
      get().checkAllBadges()
    }, 0)
  },

  incrementVideosWatched: () => {
    set((state) => ({ videosWatched: state.videosWatched + 1 }))
    setTimeout(() => {
      setStore(get())
      get().checkAllBadges()
    }, 0)
  },

  updateVideoCache: (videos, tags) => {
    set({
      videoCache: {
        lastFetched: new Date().toISOString(),
        tags,
        videos
      }
    })
    setTimeout(() => setStore(get()), 0)
  },

  unlockBadge: (id) => {
    const { earned } = get().badges
    if (earned.includes(id)) return
    set((state) => ({
      badges: {
        ...state.badges,
        earned: [...state.badges.earned, id],
        lastChecked: new Date().toISOString()
      }
    }))
    setTimeout(() => setStore(get()), 0)
  },

  checkAllBadges: () => {
    const state = get()
    const { profile, quizzes, chatCount, videosWatched, behaviouralSummary } = state

    // onboarding — completed profile with name
    if (profile.name) get().unlockBadge('onboarding')

    // profile_complete — name + age + concerns + goals all filled
    if (profile.name && profile.age > 0 && profile.concerns.length > 0 && profile.goals)
      get().unlockBadge('profile_complete')

    // streak_3
    if (quizzes.daily.streak >= 3) get().unlockBadge('streak_3')

    // streak_7
    if (quizzes.daily.streak >= 7) get().unlockBadge('streak_7')

    // weekly_1 — completed at least 1 weekly quiz
    if (quizzes.weekly.history.length >= 1) get().unlockBadge('weekly_1')

    // weekly_4 — completed at least 4 weekly quizzes
    if (quizzes.weekly.history.length >= 4) get().unlockBadge('weekly_4')

    // chat_10 — sent 10 or more messages
    if (chatCount >= 10) get().unlockBadge('chat_10')

    // videos_watched — watched 5 or more videos
    if (videosWatched >= 5) get().unlockBadge('videos_watched')

    // mood_improve
    if (behaviouralSummary.moodTrend === 'improving') get().unlockBadge('mood_improve')

    // first_chat
    if (chatCount >= 1) get().unlockBadge('first_chat')
  }
}))

export default useStore