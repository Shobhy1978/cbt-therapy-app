'use client'
import { useState, useRef, useEffect } from 'react'
import useStore from '@/store/useStore'

interface Message {
  role: 'user' | 'assistant'
  content: string
  ts: number
}

const CBT_STARTERS = [
  "What's on your mind today?",
  "Tell me something that's been weighing on you.",
  "What's one thing you'd like to work through today?",
]

const CBT_QUICK_REPLIES = [
  "I'm feeling anxious",
  "I'm struggling with sleep",
  "I need to vent",
  "Help me reframe a thought",
  "I'm feeling better today ✨",
]

export default function ChatPage() {
  const profile = useStore((s) => s.profile)
  const chatCount = useStore((s) => s.chatCount)
  const incrementChatCount = useStore((s) => s.incrementChatCount)
  const behaviouralSummary = useStore((s) => s.behaviouralSummary)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
    // Add welcome message
    const starter = CBT_STARTERS[Math.floor(Math.random() * CBT_STARTERS.length)]
    setMessages([{
      role: 'assistant',
      content: `Hi ${profile.name || 'there'}! 👋 I'm your CBT companion. ${starter}`,
      ts: Date.now()
    }])
  }, [profile.name])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: Message = { role: 'user', content: text.trim(), ts: Date.now() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)
    incrementChatCount()

    // Build context for the AI
    const systemContext = [
      `You are a compassionate CBT (Cognitive Behavioural Therapy) companion app assistant.`,
      `User profile: Name=${profile.name || 'Unknown'}, Age=${profile.age || 'Unknown'}, Concerns=${profile.concerns?.join(', ') || 'Not specified'}.`,
      `User goals: ${profile.goals || 'Not specified'}.`,
      `Mood trend: ${behaviouralSummary.moodTrend || 'stable'}.`,
      `Behavioural summary: ${behaviouralSummary.summaryText || 'No summary yet'}.`,
      `Keep responses concise (2-4 sentences), empathetic, and grounded in CBT techniques.`,
      `Ask one follow-up question to encourage reflection. Never give medical advice.`,
    ].join(' ')

    try {
      const ragUrl = process.env.NEXT_PUBLIC_RAG_SERVICE_URL
      if (ragUrl) {
        const res = await fetch(`${ragUrl}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text.trim(),
            system: systemContext,
            history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content }))
          })
        })
        const data = await res.json()
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply || data.message || 'I hear you. Can you tell me more?', ts: Date.now() }])
      } else {
        // Offline fallback — local CBT responses
        const reply = getLocalReply(text.trim(), profile.name)
        await new Promise((r) => setTimeout(r, 900))
        setMessages((prev) => [...prev, { role: 'assistant', content: reply, ts: Date.now() }])
      }
    } catch {
      const reply = getLocalReply(text.trim(), profile.name)
      setMessages((prev) => [...prev, { role: 'assistant', content: reply, ts: Date.now() }])
    }
    setLoading(false)
  }

  if (!mounted) return null

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900">
      {/* Header */}
      <div className="flex-none px-4 pt-8 pb-4 border-b border-white/10">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg">
            🧠
          </div>
          <div>
            <h1 className="text-white font-semibold">CBT Companion</h1>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              <p className="text-green-400 text-xs">Active</p>
            </div>
          </div>
          <div className="ml-auto text-xs text-purple-300">
            💬 {chatCount} messages
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="max-w-md mx-auto space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm mr-2 flex-none mt-0.5">
                  🧠
                </div>
              )}
              <div className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-br-md'
                  : 'bg-white/10 text-white border border-white/10 rounded-bl-md'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm mr-2 flex-none mt-0.5">
                🧠
              </div>
              <div className="bg-white/10 border border-white/10 rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Quick replies */}
      {messages.length <= 2 && (
        <div className="flex-none px-4 py-2">
          <div className="max-w-md mx-auto flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CBT_QUICK_REPLIES.map((r) => (
              <button
                key={r}
                id={`quick-reply-${r.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => sendMessage(r)}
                className="flex-none text-xs bg-white/10 border border-white/20 text-purple-200 rounded-full px-3 py-1.5 hover:bg-purple-500/30 hover:border-purple-400 transition whitespace-nowrap"
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex-none px-4 py-3 pb-20 border-t border-white/10 bg-slate-900/50 backdrop-blur-md">
        <div className="max-w-md mx-auto flex gap-2">
          <input
            id="chat-input"
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
            placeholder="Type a message..."
            className="flex-1 bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-purple-400 transition"
          />
          <button
            id="chat-send-btn"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-40 rounded-2xl flex items-center justify-center transition"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

function getLocalReply(input: string, name?: string): string {
  const lower = input.toLowerCase()
  const n = name ? `, ${name}` : ''

  if (lower.includes('anxious') || lower.includes('anxiety') || lower.includes('panic')) {
    return `It sounds like anxiety is really present for you right now${n}. Try box breathing: inhale for 4 counts, hold for 4, exhale for 4, hold for 4. What's triggering the anxiety most right now?`
  }
  if (lower.includes('sad') || lower.includes('depress') || lower.includes('low') || lower.includes('hopeless')) {
    return `I hear you${n} — it takes courage to name those feelings. In CBT, we often look at what thoughts are fuelling how we feel. What's the most persistent thought you're having?`
  }
  if (lower.includes('sleep') || lower.includes('tired') || lower.includes('insomnia')) {
    return `Sleep struggles can really affect everything else. One technique is stimulus control — only using bed for sleep. What's typically on your mind when you try to sleep?`
  }
  if (lower.includes('angry') || lower.includes('frustrated') || lower.includes('irritable')) {
    return `Anger often signals an unmet need or a perceived injustice. That's completely valid. Before reacting, what would it look like to pause and name the feeling? What need might be underneath the anger?`
  }
  if (lower.includes('better') || lower.includes('good') || lower.includes('great') || lower.includes('happy')) {
    return `That's wonderful to hear${n}! 🌟 Noticing positive moments is actually a core CBT skill. What do you think contributed to feeling better today?`
  }
  if (lower.includes('reframe') || lower.includes('thought')) {
    return `Let's try a thought record${n}. What's the automatic thought you're having? Rate how strongly you believe it from 0–100%, then we'll look for evidence for and against it.`
  }
  if (lower.includes('vent') || lower.includes('talk')) {
    return `I'm here to listen${n}. Go ahead — take as much space as you need. What's been on your mind?`
  }
  return `Thank you for sharing that${n}. In CBT, we often explore the connection between thoughts, feelings, and behaviours. Which of those feels most present for you right now?`
}
