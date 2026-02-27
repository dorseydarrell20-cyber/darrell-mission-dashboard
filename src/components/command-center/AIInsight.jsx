import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Panel } from '../shared/Panel'
import PageSkeleton from '../shared/PageSkeleton'
import { useAIBriefing } from '../../hooks/useAIBriefing'

export default function AIInsight() {
  const { dailyBriefing, weeklyBriefing, loading, error, regenerate, regenerationsLeft } = useAIBriefing()
  const [weeklyExpanded, setWeeklyExpanded] = useState(false)

  if (loading) return <PageSkeleton />

  if (error) {
    const isApiKeyError = error.includes('API') || error.includes('key') || error.includes('401') || error.includes('not configured')
    if (isApiKeyError) {
      return (
        <Panel title="Quest Master" icon={'\u{1F9D9}'}>
          <div className="text-center py-3 text-xs text-rs-text-dim">
            <div className="text-lg mb-1">{'\u{1F9D9}'}</div>
            <div className="mb-2">AI features need an API key to work.</div>
            <Link to="/settings" className="rs-btn text-[9px] px-3 py-1">
              Configure in Settings
            </Link>
          </div>
        </Panel>
      )
    }

    return (
      <Panel title="Quest Master" icon={'\u{1F9D9}'}>
        <div className="text-center py-3 text-xs text-rs-text-dim">
          <div className="mb-2">Failed to load briefing</div>
          <button onClick={() => regenerate()} className="rs-btn text-[9px] px-3 py-1">
            Retry
          </button>
        </div>
      </Panel>
    )
  }

  return (
    <Panel title="Quest Master" icon={'\u{1F9D9}'}>
      {dailyBriefing ? (
        <div>
          <p className="text-xs text-rs-parchment italic font-['MedievalSharp'] leading-relaxed">
            {dailyBriefing}
          </p>

          <div className="flex items-center justify-between mt-2">
            <button
              onClick={regenerate}
              disabled={regenerationsLeft === 0}
              className="rs-btn text-[9px] px-2 py-0.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Regenerate ({regenerationsLeft})
            </button>
            <Link to="/strategy" className="text-[9px] text-rs-gold hover:text-rs-gold-bright transition-colors">
              Explore deeper {'\u2192'}
            </Link>
          </div>

          {weeklyBriefing && (
            <div className="mt-3 border-t border-rs-border/30 pt-2">
              <button
                onClick={() => setWeeklyExpanded(!weeklyExpanded)}
                className="text-[10px] text-rs-parchment-dark hover:text-rs-parchment flex items-center gap-1 w-full text-left"
              >
                <span className="text-[8px]">{weeklyExpanded ? '\u25BC' : '\u25B6'}</span>
                Weekly Strategy
              </button>
              {weeklyExpanded && (
                <div className="mt-2 text-xs text-rs-parchment/80 whitespace-pre-line leading-relaxed">
                  {weeklyBriefing}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-3 text-rs-text-dim text-xs">
          <div className="text-lg mb-1">{'\u{1F9D9}'}</div>
          <div>Your daily quest strategy will appear here</div>
        </div>
      )}
    </Panel>
  )
}
