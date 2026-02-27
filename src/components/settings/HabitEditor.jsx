import { useState } from 'react'
import { PACKS, PACK_ORDER } from '../../data/packs'
import RSIcon from '../shared/RSIcon'

function HabitEditForm({ habit, onSave, onCancel, onDelete }) {
  const [f, setF] = useState({ ...habit })
  const SCHEDULES = ['workday', 'offday', 'both', 'sunday']
  return (
    <div className="p-3 border-2 border-rs-border rounded bg-rs-panel space-y-2">
      <input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} className="rs-input w-full text-sm" />
      <div className="flex gap-2 flex-wrap">
        <select value={f.pack} onChange={e => setF({ ...f, pack: e.target.value })} className="rs-select">
          {PACK_ORDER.map(p => <option key={p} value={p}>{PACKS[p].name}</option>)}
        </select>
        <select value={f.schedule} onChange={e => setF({ ...f, schedule: e.target.value })} className="rs-select">
          {SCHEDULES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="number" value={f.xp} onChange={e => setF({ ...f, xp: +e.target.value })} className="rs-input w-16 text-[11px]" min={1} />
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
        <button onClick={() => onSave(f)} className="rs-btn text-[10px]">Save</button>
        <button onClick={onCancel} className="rs-btn text-[10px]">Cancel</button>
        <button onClick={onDelete} className="rs-btn rs-btn-danger text-[10px] ml-auto">Delete</button>
      </div>
    </div>
  )
}

export default function HabitEditor({ habits, onUpdate, onAdd, onDelete, onReorder }) {
  const [editingId, setEditingId] = useState(null)

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="rs-gold text-sm font-bold font-['MedievalSharp']">Habit Editor</span>
        <button onClick={() => onAdd({ name: 'New habit', pack: 'builder', xp: 10, schedule: 'both', keystone: false, mvd: false, active: true })} className="rs-btn text-[10px] flex items-center gap-1">
          <RSIcon name="plus" size={10} /> Add Habit
        </button>
      </div>

      {PACK_ORDER.map(packKey => {
        const packHabits = habits.filter(h => h.pack === packKey)
        if (!packHabits.length) return null
        return (
          <div key={packKey} className="mb-3">
            <div className="text-[10px] text-rs-text-dim uppercase tracking-widest mb-1 flex items-center gap-1">
              <RSIcon name={PACKS[packKey].icon} size={12} style={{ color: `var(--color-${PACKS[packKey].color})` }} /> {PACKS[packKey].name}
            </div>
            {packHabits.map(habit => (
              <div key={habit.id} className="mb-1">
                {editingId === habit.id ? (
                  <HabitEditForm habit={habit}
                    onSave={u => { onUpdate(habit.id, u); setEditingId(null) }}
                    onCancel={() => setEditingId(null)}
                    onDelete={() => { onDelete(habit.id); setEditingId(null) }}
                  />
                ) : (
                  <div className="rs-quest group" onClick={() => setEditingId(habit.id)}>
                    <div className="flex flex-col gap-0.5">
                      <button onClick={e => { e.stopPropagation(); onReorder(habit.id, 'up') }} className="text-rs-text-dim hover:text-rs-gold"><RSIcon name="chevron-up" size={10} /></button>
                      <button onClick={e => { e.stopPropagation(); onReorder(habit.id, 'down') }} className="text-rs-text-dim hover:text-rs-gold"><RSIcon name="chevron-down" size={10} /></button>
                    </div>
                    <span className={`flex-1 text-[12px] ${habit.active ? 'text-rs-parchment-dark' : 'text-rs-text-dim/40'}`}>{habit.name}</span>
                    {habit.keystone && <RSIcon name="star" size={12} className="text-rs-gold-bright" />}
                    {habit.mvd && <span className="text-[8px] text-red-400">MVD</span>}
                    <span className="text-[9px] text-rs-text-dim">{habit.schedule}</span>
                    <span className="text-[9px] text-rs-text-dim opacity-0 group-hover:opacity-100 flex items-center gap-0.5"><RSIcon name="pencil" size={9} /> Edit</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}
