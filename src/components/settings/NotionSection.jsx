import { useState, useCallback } from 'react'
import { isValidNotionDatabaseId } from '../../hooks/useNotionSync'
import RSIcon from '../shared/RSIcon'

export default function NotionSection({ notionConfig, onNotionConfigUpdate, notionSyncing, notionSyncedAt, notionSyncError, onNotionSyncNow }) {
  const [cooldown, setCooldown] = useState(false)

  const handleSyncNow = useCallback(() => {
    if (cooldown) return
    onNotionSyncNow()
    setCooldown(true)
    setTimeout(() => setCooldown(false), 10000)
  }, [cooldown, onNotionSyncNow])

  return (
    <div>
      <span className="rs-gold text-sm font-bold block mb-2 font-['MedievalSharp'] flex items-center gap-1.5">
        <RSIcon name="external-link" size={14} className="text-rs-gold" /> Notion Sync
      </span>

      <label className="flex items-center gap-2 text-[11px] text-rs-parchment-dark cursor-pointer mb-3">
        <input
          type="checkbox"
          checked={notionConfig?.enabled || false}
          onChange={e => onNotionConfigUpdate({ enabled: e.target.checked })}
        />
        Enable Notion Sync
      </label>

      <div className="space-y-2 mb-3">
        <div>
          <div className="text-[10px] text-rs-text-dim mb-1">Database ID</div>
          <input
            value={notionConfig?.databaseId || ''}
            onChange={e => onNotionConfigUpdate({ databaseId: e.target.value.trim() })}
            className="rs-input w-full text-[11px]"
            placeholder="32-char hex from Notion URL"
          />
          {notionConfig?.databaseId && !isValidNotionDatabaseId(notionConfig.databaseId) && (
            <div className="text-[9px] text-red-400 mt-0.5">Invalid format -- must be 32 hex characters</div>
          )}
          <div className="text-[9px] text-rs-text-dim mt-0.5">The 32-character ID from your Notion database URL</div>
        </div>
        <div>
          <div className="text-[10px] text-rs-text-dim mb-1">Poll Interval</div>
          <select
            value={notionConfig?.pollInterval || 300000}
            onChange={e => onNotionConfigUpdate({ pollInterval: Number(e.target.value) })}
            className="rs-select"
          >
            <option value={60000}>1 minute</option>
            <option value={180000}>3 minutes</option>
            <option value={300000}>5 minutes</option>
            <option value={600000}>10 minutes</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={handleSyncNow}
          disabled={notionSyncing || cooldown || !notionConfig?.databaseId}
          className="rs-btn text-[10px]"
          style={{ opacity: (notionSyncing || cooldown || !notionConfig?.databaseId) ? 0.5 : 1 }}
        >
          {notionSyncing ? 'Syncing...' : cooldown ? 'Wait...' : 'Sync Now'}
        </button>
        {notionSyncedAt && (
          <span className="text-[9px] text-rs-text-dim">
            Last synced: {new Date(notionSyncedAt).toLocaleTimeString()}
          </span>
        )}
      </div>

      {notionSyncError && (
        <div className="mt-2 text-[10px] text-red-400 p-2 border border-rs-red/30 rounded bg-rs-red/10">
          {notionSyncError}
        </div>
      )}
    </div>
  )
}
