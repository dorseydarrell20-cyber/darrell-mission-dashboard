import { useState, useCallback } from 'react'
import { DEFAULT_USER_ID } from './useSupabase'

const EDGE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-strategy-chat`
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export function useStrategyChat() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [remaining, setRemaining] = useState(null)

  const sendMessage = useCallback(async (content, simType) => {
    const userMsg = { role: 'user', content, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(EDGE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${ANON_KEY}`,
        },
        body: JSON.stringify({
          userId: DEFAULT_USER_ID,
          messages: [...messages, { role: 'user', content }].map(m => ({
            role: m.role,
            content: m.content,
          })),
          simType: simType || undefined,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }))
        throw new Error(err.error || `Request failed (${res.status})`)
      }

      const data = await res.json()
      const aiMsg = { role: 'assistant', content: data.reply, timestamp: new Date() }
      setMessages(prev => [...prev, aiMsg])
      if (data.remaining !== undefined) setRemaining(data.remaining)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [messages])

  const clearChat = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  return { messages, loading, error, sendMessage, clearChat, remaining }
}
