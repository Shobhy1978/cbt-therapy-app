const STORE_KEY = "cbt_app_store"

const DEFAULT_STORE = {
    profile: {
        name: "",
        age: 0,
        concerns: [],
        goals: "",
        therapyStartDate: ""
    },
    behaviouralSummary: {
        dominantPatterns: [],
        moodTrend: "stable",
        lastUpdated: "",
        summaryText: "",
        suggestedTags: []
    },
    quizzes: {
        daily: {
            lastCompleted: "",
            streak: 0,
            history: []
        },
        weekly: {
            lastCompleted: "",
            streak: 0,
            history: []
        }
    },
    badges: {
        earned: [],
        lastChecked: ""
    },
    videoCache: {
        lastFetched: "",
        tags: [],
        videos: []
    },
    chatCount: 0,
    videosWatched: 0
}

export function getStore() {
    if (typeof window === "undefined") return DEFAULT_STORE  // SSR safety
    try {
        const raw = localStorage.getItem(STORE_KEY)
        return raw ? JSON.parse(raw) : DEFAULT_STORE
    } catch {
        return DEFAULT_STORE
    }
}

export function setStore(data: object) {
    if (typeof window === "undefined") return
    localStorage.setItem(STORE_KEY, JSON.stringify(data))
}

export function resetStore() {
    if (typeof window === "undefined") return
    localStorage.removeItem(STORE_KEY)
}