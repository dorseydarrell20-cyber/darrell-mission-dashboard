import { useState, useRef, useEffect } from 'react'
import ChatMessage from './ChatMessage'
import QuickPrompts from './QuickPrompts'
import RSIcon from '../shared/RSIcon'

export default function ChatTab({ messages, loading, error, onSend, onSaveInsight }) {
  const [input, setInput] = useState('')
  const inputRef = useRef(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100
    if (isNearBottom) {
      el.scrollTop = el.scrollHeight
    }
  }, [messages, loading])

  function handleSubmit(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading) return
    onSend(text)
    setInput('')
  }

  function handleQuickPrompt(label, type) {
    onSend(label, type)
  }

  // Find the last user message before a given AI message for save context
  function getQuestionForAiMessage(index) {
    for (let i = index - 1; i >= 0; i--) {
      if (messages[i].role === 'user') return messages[i].content
    }
    return ''
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 220px)', minHeight: '300px' }}>
      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 pr-1 mb-3">
        {messages.length === 0 && !loading && (
          <QuickPrompts
            onSelect={handleQuickPrompt}
            onFocusInput={() => inputRef.current?.focus()}
          />
        )}

        {messages.map((msg, i) => (
          <ChatMessage
            key={i}
            message={msg}
            onSave={msg.role === 'assistant' ? () => onSaveInsight({
              question: getQuestionForAiMessage(i),
              response: msg.content,
            }) : undefined}
          />
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex justify-start">
            <div className="rs-npc-dialogue px-3 py-2">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-rs-text-dim rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-rs-text-dim rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-rs-text-dim rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="text-[10px] text-red-400 mb-2 px-1">{error}</div>
      )}

      {/* Input bar */}
      <form onSubmit={handleSubmit} className="flex gap-2 items-end">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSubmit(e)
            }
          }}
          placeholder="Ask your strategist..."
          rows={1}
          className="flex-1 bg-rs-bg/60 border border-rs-border/40 rounded px-3 py-2 text-xs text-rs-parchment placeholder:text-rs-text-dim/50 resize-none focus:border-rs-gold/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rs-btn text-[10px] py-2 px-4 disabled:opacity-30 flex items-center gap-1"
        >
          <RSIcon name="send" size={12} />
          Send
        </button>
      </form>
    </div>
  )
}
