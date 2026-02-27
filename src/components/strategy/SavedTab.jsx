import { useState } from 'react'
import RSIcon from '../shared/RSIcon'

const TYPE_COLORS = {
  goal: 'text-green-400 bg-green-400/10 border-green-400/30',
  schedule: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
  rebalancing: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  goal_timeline: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
  general: 'text-rs-text-dim bg-rs-panel-light/20 border-rs-border/30',
}

export default function SavedTab({ insights, onDelete, onRerun, loading }) {
  const [expandedId, setExpandedId] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  if (loading) {
    return <div className="text-center text-xs text-rs-text-dim py-6">Loading...</div>
  }

  if (!insights.length) {
    return (
      <div className="text-center text-xs text-rs-text-dim py-6">
        No saved insights yet. Chat with the strategist and save useful responses.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {insights.map(insight => {
        const isExpanded = expandedId === insight.id
        const colors = TYPE_COLORS[insight.sim_type] || TYPE_COLORS.general

        return (
          <div
            key={insight.id}
            className="border border-rs-border/30 rounded bg-rs-panel/30 transition-all"
          >
            <button
              onClick={() => setExpandedId(isExpanded ? null : insight.id)}
              className="w-full text-left p-3"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[8px] font-['Press_Start_2P'] px-1.5 py-0.5 rounded border ${colors}`}>
                  {insight.sim_type?.toUpperCase() || 'GENERAL'}
                </span>
                <span className="text-[9px] text-rs-text-dim ml-auto">
                  {new Date(insight.created_at).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric',
                  })}
                </span>
              </div>
              <div className="text-xs text-rs-parchment-dark truncate mb-1">
                {insight.question}
              </div>
              {!isExpanded && (
                <div className="text-[10px] text-rs-text-dim line-clamp-3">
                  {insight.response}
                </div>
              )}
            </button>

            {isExpanded && (
              <div className="px-3 pb-3 border-t border-rs-border/20 pt-2">
                <div className="text-xs text-rs-parchment leading-relaxed whitespace-pre-wrap mb-3">
                  {insight.response}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onRerun(insight)}
                    className="rs-btn text-[9px] py-1 px-2 flex items-center gap-1"
                  >
                    <RSIcon name="play" size={10} />
                    Re-run
                  </button>
                  {confirmDeleteId === insight.id ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() => { onDelete(insight.id); setConfirmDeleteId(null) }}
                        className="rs-btn rs-btn-danger text-[9px] py-1 px-2"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="rs-btn text-[9px] py-1 px-2 opacity-60"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(insight.id)}
                      className="rs-btn rs-btn-danger text-[9px] py-1 px-2"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
