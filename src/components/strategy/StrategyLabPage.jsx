import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Panel } from '../shared/Panel'
import ChatTab from './ChatTab'
import SavedTab from './SavedTab'
import { useStrategyChat } from '../../hooks/useStrategyChat'
import { useSavedInsights } from '../../hooks/useSavedInsights'

const TABS = [
  { id: 'chat', label: 'Chat' },
  { id: 'saved', label: 'Saved' },
]

const STARTER_PROMPTS = {
  goal: (id) => `Analyze my progress on goal ${id} and suggest the best strategy to reach it faster.`,
  schedule: () => 'Look at my schedule and suggest how I can optimize my time blocks for better results.',
  rebalancing: () => 'Analyze my focus area completion rates and suggest how to rebalance for maximum growth.',
}

export default function StrategyLabPage() {
  const [activeTab, setActiveTab] = useState('chat')
  const [searchParams] = useSearchParams()
  const { messages, loading, error, sendMessage, clearChat, remaining } = useStrategyChat()
  const { insights, saveInsight, deleteInsight, loading: insightsLoading } = useSavedInsights()
  const [autoSent, setAutoSent] = useState(false)

  // Auto-generate starter prompt from URL params
  useEffect(() => {
    if (autoSent) return
    const type = searchParams.get('type')
    const id = searchParams.get('id')
    if (type && STARTER_PROMPTS[type]) {
      setAutoSent(true)
      const prompt = STARTER_PROMPTS[type](id)
      sendMessage(prompt, type)
    }
  }, [searchParams, autoSent, sendMessage])

  function handleSaveInsight({ question, response }) {
    const type = searchParams.get('type')
    saveInsight({ simType: type || 'general', question, response })
  }

  function handleRerun(insight) {
    setActiveTab('chat')
    clearChat()
    sendMessage(insight.question, insight.sim_type)
  }

  return (
    <div className="space-y-3">
      <Panel title="Strategy Lab" icon="&#129504;">
        <div className="space-y-3">
          {/* Tab bar */}
          <div className="flex gap-1 items-center">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rs-btn text-[10px] px-4 py-1.5 ${
                  activeTab === tab.id
                    ? 'border-rs-gold text-rs-gold-bright'
                    : 'opacity-60'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {remaining !== null && (
              <div className="ml-auto text-[9px] text-rs-text-dim">
                {remaining} uses left today
              </div>
            )}
          </div>

          {/* Tab content */}
          {activeTab === 'chat' && (
            <ChatTab
              messages={messages}
              loading={loading}
              error={error}
              onSend={sendMessage}
              onSaveInsight={handleSaveInsight}
            />
          )}

          {activeTab === 'saved' && (
            <SavedTab
              insights={insights}
              onDelete={deleteInsight}
              onRerun={handleRerun}
              loading={insightsLoading}
            />
          )}
        </div>
      </Panel>
    </div>
  )
}
