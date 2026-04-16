'use client'
import { useState, useEffect } from 'react'
import useStore from '@/store/useStore'
import { TAGS } from '@/constants/tags'

interface Video {
  id: string
  title: string
  channelTitle: string
  thumbnail: string
  duration?: string
  category?: string
  publishedAt?: string
}

const CATEGORY_COLORS: Record<string, string> = {
  anxiety: 'text-blue-300 bg-blue-500/20',
  depression: 'text-purple-300 bg-purple-500/20',
  stress: 'text-orange-300 bg-orange-500/20',
  sleep: 'text-indigo-300 bg-indigo-500/20',
  meditation: 'text-teal-300 bg-teal-500/20',
  mindfulness: 'text-green-300 bg-green-500/20',
  default: 'text-pink-300 bg-pink-500/20',
}

export default function VideosPage() {
  const videoCache = useStore((s) => s.videoCache)
  const updateVideoCache = useStore((s) => s.updateVideoCache)
  const incrementVideosWatched = useStore((s) => s.incrementVideosWatched)
  const suggestedTags = useStore((s) => s.behaviouralSummary.suggestedTags || [])
  const profileConcerns = useStore((s) => s.profile.concerns)
  const videosWatched = useStore((s) => s.videosWatched)

  const [videos, setVideos] = useState<Video[]>([])
  const [activeTag, setActiveTag] = useState<string>('All')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [openVideo, setOpenVideo] = useState<Video | null>(null)

  const relevantTags = [...new Set([...suggestedTags, ...profileConcerns])].filter(Boolean)
  const displayTags = ['All', ...(relevantTags.length > 0 ? relevantTags : ['meditation', 'mindfulness', 'stress'])]

  useEffect(() => {
    setMounted(true)
    // Check cache (fresh if <1hr old)
    if (videoCache.videos.length > 0 && videoCache.lastFetched) {
      const age = Date.now() - new Date(videoCache.lastFetched).getTime()
      if (age < 3600000) {
        setVideos(videoCache.videos as Video[])
        return
      }
    }
    fetchVideos()
  }, [])

  const fetchVideos = async (tag?: string) => {
    setLoading(true)
    const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY
    const searchTag = tag || relevantTags[0] || 'CBT therapy mindfulness'
    const query = `${searchTag} mental health therapy`

    if (apiKey) {
      try {
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=10&videoDuration=medium&key=${apiKey}`
        )
        const data = await res.json()
        const items: Video[] = (data.items || []).map((item: any) => ({
          id: item.id.videoId,
          title: item.snippet.title,
          channelTitle: item.snippet.channelTitle,
          thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
          category: searchTag,
          publishedAt: item.snippet.publishedAt,
        }))
        setVideos(items)
        updateVideoCache(items as any[], [searchTag])
      } catch {
        setVideos(getFallbackVideos())
      }
    } else {
      // Offline fallback
      await new Promise((r) => setTimeout(r, 600))
      const fallback = getFallbackVideos()
      setVideos(fallback)
      updateVideoCache(fallback as any[], ['mindfulness'])
    }
    setLoading(false)
  }

  const filteredVideos = activeTag === 'All' ? videos : videos.filter((v) => v.category === activeTag)

  const handleOpenVideo = (video: Video) => {
    setOpenVideo(video)
    incrementVideosWatched()
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      {/* Video Player Modal */}
      {openVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center px-4">
          <div className="w-full max-w-lg">
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${openVideo.id}?autoplay=1`}
                className="w-full h-full"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>
            <div className="mt-3 flex justify-between items-start">
              <div>
                <p className="text-white font-semibold text-sm leading-snug">{openVideo.title}</p>
                <p className="text-white/50 text-xs mt-0.5">{openVideo.channelTitle}</p>
              </div>
              <button
                id="close-video-btn"
                onClick={() => setOpenVideo(null)}
                className="ml-4 flex-none text-white/50 hover:text-white transition text-2xl"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="px-4 pt-8 pb-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-1">
            <h1 className="text-2xl font-bold text-white">Videos</h1>
            <span className="text-xs text-purple-300">🎬 {videosWatched} watched</span>
          </div>
          <p className="text-purple-300 text-sm">Curated for your wellbeing</p>
        </div>
      </div>

      {/* Featured */}
      {!loading && videos.length > 0 && (
        <div className="px-4 mb-6">
          <div className="max-w-md mx-auto">
            <button
              id="featured-video-btn"
              onClick={() => handleOpenVideo(videos[0])}
              className="w-full relative rounded-2xl overflow-hidden aspect-video"
            >
              <img
                src={videos[0].thumbnail}
                alt={videos[0].title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-white/60 text-xs uppercase tracking-wider mb-1">Featured Today</p>
                <p className="text-white font-bold text-lg leading-tight">{videos[0].title.slice(0, 50)}{videos[0].title.length > 50 ? '…' : ''}</p>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <div className="w-0 h-0 border-l-[18px] border-l-white border-t-[11px] border-t-transparent border-b-[11px] border-b-transparent ml-1" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Tag filters */}
      <div className="px-4 mb-4">
        <div className="max-w-md mx-auto flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {displayTags.map((tag) => (
            <button
              key={tag}
              id={`video-tag-${tag}`}
              onClick={() => {
                setActiveTag(tag)
                if (tag !== 'All') fetchVideos(tag)
              }}
              className={`flex-none px-4 py-1.5 rounded-full text-sm font-medium border transition ${
                activeTag === tag
                  ? 'bg-white text-slate-900 border-white'
                  : 'bg-white/5 border-white/20 text-white/60 hover:border-white/40'
              }`}
            >
              {tag.charAt(0).toUpperCase() + tag.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Video List */}
      <div className="px-4">
        <div className="max-w-md mx-auto space-y-4">
          {loading && (
            <>
              {[0, 1, 2].map((i) => (
                <div key={i} className="animate-pulse flex gap-3">
                  <div className="w-28 h-20 rounded-xl bg-white/10 flex-none" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3 bg-white/10 rounded w-full" />
                    <div className="h-3 bg-white/10 rounded w-3/4" />
                    <div className="h-2 bg-white/10 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </>
          )}
          {!loading && filteredVideos.slice(1).map((video, i) => {
            const colorClass = CATEGORY_COLORS[video.category || 'default'] || CATEGORY_COLORS.default
            return (
              <button
                key={video.id}
                id={`video-item-${video.id}`}
                onClick={() => handleOpenVideo(video)}
                className="w-full flex gap-3 text-left group"
              >
                <div className="w-28 h-20 rounded-xl overflow-hidden flex-none relative">
                  <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full ${colorClass} inline-block mb-1`}>
                    {video.category || 'Wellness'}
                  </span>
                  <p className="text-white text-sm font-medium leading-snug line-clamp-2 group-hover:text-purple-200 transition">
                    {video.title}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    <svg className="w-3 h-3 text-white/30" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                    </svg>
                    <p className="text-white/40 text-xs">{video.channelTitle}</p>
                  </div>
                </div>
              </button>
            )
          })}
          {!loading && filteredVideos.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">🎬</div>
              <p className="text-white/50">No videos for this topic yet.</p>
              <button onClick={() => fetchVideos()} className="mt-3 text-purple-300 text-sm underline">
                Refresh
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function getFallbackVideos(): Video[] {
  return [
    { id: 'ZidGozye4oA', title: 'Beginner Meditation for Anxiety & Stress Relief', channelTitle: 'Headspace', thumbnail: 'https://i.ytimg.com/vi/ZidGozye4oA/hqdefault.jpg', category: 'meditation' },
    { id: 'inpok4MKVLM', title: '5-Minute Meditation You Can Do Anywhere', channelTitle: 'Goodful', thumbnail: 'https://i.ytimg.com/vi/inpok4MKVLM/hqdefault.jpg', category: 'mindfulness' },
    { id: 'z6X5oEIg6Ak', title: 'Mindfulness Meditation for Beginners', channelTitle: 'The Honest Guys', thumbnail: 'https://i.ytimg.com/vi/z6X5oEIg6Ak/hqdefault.jpg', category: 'mindfulness' },
    { id: 'O-6f5wQXSu8', title: 'Cognitive Behavioral Therapy (CBT) Explained', channelTitle: 'Psych Hub', thumbnail: 'https://i.ytimg.com/vi/O-6f5wQXSu8/hqdefault.jpg', category: 'stress' },
    { id: 'MIr3RsUWrdo', title: 'Guided Sleep Meditation for Deep Rest', channelTitle: 'Jason Stephenson', thumbnail: 'https://i.ytimg.com/vi/MIr3RsUWrdo/hqdefault.jpg', category: 'sleep' },
  ]
}
