import { useState, useRef } from 'react'
import { Panel } from './Panel'
import { PACKS, PACK_ORDER } from '../data/packs'
import { exportAllData, importAllData, clearAllData } from '../utils/storage'
import { isValidNotionDatabaseId } from '../hooks/useNotionSync'

function HabitEditor({ habit, onSave, onCancel, onDelete }) {
  const [f, setF] = useState({ ...habit })
  const SCHEDULES = ['workday', 'offday', 'both', 'sunday']
  const isValid = f.name.trim().length > 0 && f.xp >= 1
  return (
    <div className="p-3 border-2 border-rs-border rounded bg-rs-panel space-y-2">
      <input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} className="rs-input w-full text-sm" placeholder="Habit name" />
      {!f.name.trim() && <div className="text-[9px] text-red-400">Name is required</div>}
      <div className="flex gap-2 flex-wrap">
        <select value={f.pack} onChange={e => setF({ ...f, pack: e.target.value })} className="rs-select">
          {PACK_ORDER.map(p => <option key={p} value={p}>{PACKS[p].name}</option>)}
        </select>
        <select value={f.schedule} onChange={e => setF({ ...f, schedule: e.target.value })} className="rs-select">
          {SCHEDULES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="number" value={f.xp} onChange={e => setF({ ...f, xp: Math.max(1, +e.target.value || 1) })} className="rs-input w-16 text-[11px]" min={1} />
        <label className="flex items-center gap-1 text-[10px] text-rs-parchment-dark cursor-pointer">
          <input type="checkbox" checked={f.keystone} onChange={e => setF({ ...f, keystone: e.target.checked })} /> Keystone
        </label>
        <label className="flex items-center gap-1 text-[10px] text-rs-parchment-dark cursor-pointer">
          <input type="checkbox" checked={f.mvd} onChange={e => setF({ ...f, mvd: e.target.checked })} /> MVD
        </label>
        <label className="flex items-center gap-1 text-[10px] text-rs-parchment-dark cursor-pointer">
          <input type="checkbox" checked={f.active} onChange={e => setF({ ...f, active: e.target.checked })} /> Active
        </label>
      </div>
      <div className="flex gap-2">
        <button onClick={() => isValid && onSave({ ...f, name: f.name.trim() })} className="rs-btn text-[10px]" style={{ opacity: isValid ? 1 : 0.5 }}>Save</button>
        <button onClick={onCancel} className="rs-btn text-[10px]">Cancel</button>
        <button onClick={onDelete} className="rs-btn rs-btn-danger text-[10px] ml-auto">Delete</button>
      </div>
    </div>
  )
}

export default function SettingsView({ habits, onUpdate, onAdd, onDelete, onReorder, onReset, onBack, notionConfig, onNotionConfigUpdate, notionSyncing, notionSyncedAt, notionSyncError, onNotionSyncNow }) {
  const [editingId, setEditingId] = useState(null)
  const [showReset, setShowReset] = useState(false)
  const [importMsg, setImportMsg] = useState(null)
  const fileRef = useRef()

  return (
    <div className="rs-page-bg min-h-screen p-4">
      <div className="max-w-2xl mx-auto space-y-4">
        <Panel title="Settings" icon={'\u{2699}\u{FE0F}'}>
          <button onClick={onBack} className="rs-btn mb-3">&#8592; Back to Dashboard</button>

          {/* Habits */}
          <div className="flex items-center justify-between mb-3">
            <span className="rs-gold text-sm font-bold">Habit Editor</span>
            <button onClick={() => onAdd({ name: 'New habit', pack: 'builder', xp: 10, schedule: 'both', keystone: false, mvd: false, active: true })} className="rs-btn text-[10px]">+ Add Habit</button>
          </div>

          {PACK_ORDER.map(packKey => {
            const packHabits = habits.filter(h => h.pack === packKey)
            if (!packHabits.length) return null
            return (
              <div key={packKey} className="mb-3">
                <div className="text-[10px] text-rs-text-dim uppercase tracking-widest mb-1 flex items-center gap-1">
                  <span>{PACKS[packKey].emoji}</span> {PACKS[packKey].name}
                </div>
                {packHabits.map(habit => (
                  <div key={habit.id} className="mb-1">
                    {editingId === habit.id ? (
                      <HabitEditor habit={habit}
                        onSave={u => { onUpdate(habit.id, u); setEditingId(null) }}
                        onCancel={() => setEditingId(null)}
                        onDelete={() => { onDelete(habit.id); setEditingId(null) }}
                      />
                    ) : (
                      <div className="rs-quest group" onClick={() => setEditingId(habit.id)}>
                        <div className="flex gap-0.5">
                          <button onClick={e => { e.stopPropagation(); onReorder(habit.id, 'up') }} className="text-rs-text-dim hover:text-rs-gold text-xs">&uarr;</button>
                          <button onClick={e => { e.stopPropagation(); onReorder(habit.id, 'down') }} className="text-rs-text-dim hover:text-rs-gold text-xs">&darr;</button>
                        </div>
                        <span className={`flex-1 text-[12px] ${habit.active ? 'text-rs-parchment-dark' : 'text-rs-text-dim/40'}`}>{habit.name}</span>
                        {habit.keystone && <span className="rs-gold-bright text-xs">&#9733;</span>}
                        {habit.mvd && <span className="text-[8px] text-red-400">MVD</span>}
                        <span className="text-[9px] text-rs-text-dim">{habit.schedule}</span>
                        <span className="text-[9px] text-rs-text-dim opacity-0 group-hover:opacity-100">Edit</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          })}

          <div className="rs-divider my-4" />

          {/* Data */}
          <span className="rs-gold text-sm font-bold block mb-2">Data</span>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => {
              const data = exportAllData()
              const blob = new Blob([data], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url; a.download = `mission-backup-${new Date().toISOString().slice(0,10)}.json`; a.click()
              URL.revokeObjectURL(url)
            }} className="rs-btn text-[10px]">Export JSON</button>
            <button onClick={() => fileRef.current?.click()} className="rs-btn text-[10px]">Import JSON</button>
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={e => {
              const file = e.target.files?.[0]; if (!file) return
              const reader = new FileReader()
              reader.onload = ev => {
                try { importAllData(ev.target.result); setImportMsg('Imported! Reloading...'); setTimeout(() => location.reload(), 800) }
                catch { setImportMsg('Invalid file.') }
              }
              reader.readAsText(file)
              // Reset input so the same file can be re-imported
              if (fileRef.current) fileRef.current.value = ''
            }} />
          </div>
          {importMsg && <p className="text-xs text-rs-gold mt-1">{importMsg}</p>}

          <div className="rs-divider my-4" />

          {showReset ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-400">Destroy all data?</span>
              <button onClick={() => { clearAllData(); onReset(); location.reload() }} className="rs-btn rs-btn-danger text-[10px]">Confirm</button>
              <button onClick={() => setShowReset(false)} className="rs-btn text-[10px]">Cancel</button>
            </div>
          ) : (
            <button onClick={() => setShowReset(true)} className="rs-btn rs-btn-danger text-[10px]">Reset All Data</button>
          )}

          <div className="rs-divider my-4" />

          {/* Notion Sync */}
          <span className="rs-gold text-sm font-bold block mb-2">Notion Sync</span>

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
                <div className="text-[9px] text-red-400 mt-0.5">Invalid format — must be 32 hex characters</div>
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
              onClick={onNotionSyncNow}
              disabled={notionSyncing || !notionConfig?.databaseId}
              className="rs-btn text-[10px]"
              style={{ opacity: (notionSyncing || !notionConfig?.databaseId) ? 0.5 : 1 }}
            >
              {notionSyncing ? 'Syncing...' : 'Sync Now'}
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
        </Panel>
      </div>
    </div>
  )
}
