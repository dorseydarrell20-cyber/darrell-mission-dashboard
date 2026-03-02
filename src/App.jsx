import { useState, useMemo, useCallback, lazy, Suspense } from 'react'
import { useHabits } from './hooks/useHabits'
import { useDayLog } from './hooks/useDayLog'
import { useStreaks } from './hooks/useStreaks'
import { calcXP, isMvdComplete, calcPackCompletionRates } from './utils/scoring'
import { formatDateShort, formatMonthYear } from './utils/dates'
import { CELEBRATIONS } from './data/celebrations'
import { useNotionSync } from './hooks/useNotionSync'
import { notionTasksToHabits, getNotionCompletedIds } from './utils/notionTransform'

import { Panel } from './components/Panel'
import { XPBar } from './components/Panel'
import CharacterPanel from './components/CharacterPanel'
import QuestLog from './components/QuestLog'
import StreakPanel from './components/StreakPanel'
import WeeklyTracker from './components/WeeklyTracker'
import MonthlyCalendar from './components/MonthlyCalendar'
import QuestCompleteBanner from './components/QuestCompleteBanner'
import FocusAreasPanel from './components/FocusAreasPanel'
const SettingsView = lazy(() => import('./components/SettingsView'))

// ═══════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════

function getLevel(totalXP) {
  let level = 1, xpNeeded = 150, xpAccum = 0
  while (xpAccum + xpNeeded <= totalXP && level < 99) {
    xpAccum += xpNeeded
    level++
    xpNeeded = Math.floor(xpNeeded * 1.08)
  }
  return { level, xpInLevel: totalXP - xpAccum, xpForNext: xpNeeded }
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

const TEMPLATE_LABELS = { workday: 'Workday', offday: 'Offday', sunday: 'Sunday' }

// ═══════════════════════════════════════════
//  MAIN APP
// ═══════════════════════════════════════════

export default function App() {
  const [page, setPage] = useState('dashboard')
  const { habits, addHabit, updateHabit, deleteHabit, reorderHabit, resetHabits } = useHabits()
  const { today, template, todayHabits, log, dayLogs, toggleHabit, setStateTag } = useDayLog(habits)
  const { config: notionConfig, updateConfig: updateNotionConfig, notionTasks, syncedAt, syncError, syncing, syncNow } = useNotionSync()
  const notionHabits = useMemo(() => notionTasksToHabits(notionTasks), [notionTasks])
  const mergedTodayHabits = useMemo(() => [...todayHabits, ...notionHabits], [todayHabits, notionHabits])
  const notionCompletedIds = useMemo(() => getNotionCompletedIds(notionTasks), [notionTasks])
  const effectiveCompleted = useMemo(() => [...new Set([...log.completed, ...notionCompletedIds])], [log.completed, notionCompletedIds])

  // Wrap toggleHabit to include Notion habits in XP calculation
  const handleToggle = useCallback((id) => toggleHabit(id, mergedTodayHabits), [toggleHabit, mergedTodayHabits])

  const { overall, packStreaks } = useStreaks(dayLogs, habits, today)
  const xp = calcXP(mergedTodayHabits, effectiveCompleted)
  const mvdHabits = mergedTodayHabits.filter(h => h.mvd)
  const mvdComplete = isMvdComplete(mergedTodayHabits, effectiveCompleted)
  const allComplete = xp.habitsComplete === xp.habitsTotal && xp.habitsTotal > 0

  const totalXP = useMemo(() => {
    // Sum all past days, then add today's live XP (which may not be persisted yet)
    let sum = 0
    for (const [date, l] of Object.entries(dayLogs)) {
      if (date !== today) sum += l.xpEarned || 0
    }
    return sum + xp.xpEarned
  }, [dayLogs, today, xp.xpEarned])
  const levelInfo = useMemo(() => getLevel(totalXP), [totalXP])
  const rebalance = useMemo(() => calcPackCompletionRates(dayLogs, habits, today), [dayLogs, habits, today])

  // Celebration — detect allComplete transition (false→true)
  const [celebration, setCelebration] = useState(null)
  const [prevAllComplete, setPrevAllComplete] = useState(false)

  if (allComplete !== prevAllComplete) {
    setPrevAllComplete(allComplete)
    if (allComplete && !prevAllComplete) {
      // Check streak milestones
      const milestones = [100, 60, 30, 14, 7]
      let msg = null
      for (const m of milestones) {
        if (overall === m) {
          if (m === 7) { msg = pickRandom(CELEBRATIONS.weeklyPerfect); break }
          if (m === 30) { msg = pickRandom(CELEBRATIONS.monthly); break }
          msg = CELEBRATIONS.streak[m]; break
        }
      }
      setCelebration(msg || pickRandom(CELEBRATIONS.daily))
    }
  }

  // Settings page
  if (page === 'settings') {
    return (
      <Suspense fallback={<div className="rs-page-bg min-h-screen flex items-center justify-center"><span className="rs-gold text-sm">Loading settings...</span></div>}>
        <SettingsView
          habits={habits} onUpdate={updateHabit} onAdd={addHabit}
          onDelete={deleteHabit} onReorder={reorderHabit} onReset={resetHabits}
          onBack={() => setPage('dashboard')}
          notionConfig={notionConfig} onNotionConfigUpdate={updateNotionConfig}
          notionSyncing={syncing} notionSyncedAt={syncedAt} notionSyncError={syncError}
          onNotionSyncNow={syncNow}
        />
      </Suspense>
    )
  }

  return (
    <div className="rs-page-bg min-h-screen flex flex-col">
      {/* ── HEADER BAR ── */}
      <header className="rs-panel m-2 mb-0" style={{ borderRadius: '4px 4px 0 0' }}>
        <div className="flex items-center gap-4 px-4 py-2.5">
          <h1 className="font-['MedievalSharp'] text-xl rs-gold-bright tracking-wide flex-shrink-0">
            Mission Dashboard
          </h1>
          <div className="rs-divider flex-1 my-0" style={{ height: '1px' }} />
          <span className="text-xs text-rs-parchment-dark">{formatDateShort(today)}</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-sm border font-bold ${
            template === 'workday' ? 'border-blue-800 text-blue-300 bg-blue-900/30'
            : template === 'sunday' ? 'border-rs-gold/40 text-rs-gold bg-rs-gold/10'
            : 'border-purple-800 text-purple-300 bg-purple-900/30'
          }`}>
            {TEMPLATE_LABELS[template]}
          </span>
          {notionConfig.enabled && (
            <span className={`text-[9px] px-2 py-0.5 rounded-sm border font-bold ${
              syncing ? 'border-blue-700 text-blue-300 bg-blue-900/30'
              : syncError ? 'border-rs-red text-red-400 bg-rs-red/20'
              : 'border-rs-border text-rs-text-dim bg-rs-bg/30'
            }`}>
              {syncing ? 'Syncing...' : syncError ? 'Sync Error' : `Synced ${notionTasks.length}`}
            </span>
          )}
          <button onClick={() => setPage('settings')} className="rs-btn text-[10px] py-1 px-3" title="Settings">
            &#9881; Settings
          </button>
        </div>
      </header>

      {/* ── MAIN 3-COLUMN GRID ── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[280px_1fr_300px] gap-2 p-2 min-h-0">

        {/* LEFT — Character Stats */}
        <Panel title="Character" icon="&#9876;" bodyClass="overflow-y-auto" className="hidden lg:block">
          <CharacterPanel
            xp={xp} levelInfo={levelInfo} totalXP={totalXP}
            streak={overall} mvdComplete={mvdComplete}
            mvdHabits={mvdHabits} completedIds={effectiveCompleted}
            stateTag={log.stateTag} onStateTag={setStateTag}
          />
        </Panel>

        {/* CENTER — Quest Log */}
        <Panel title="Daily Quests" icon="&#128220;" bodyClass="p-0">
          {/* Mobile-only stats bar */}
          <div className="lg:hidden p-3 border-b border-rs-border/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-['Press_Start_2P'] text-sm rs-gold-bright">Lv.{levelInfo.level}</span>
                <span className={`text-lg ${overall > 0 ? 'rs-fire' : ''}`}>
                  {overall > 0 ? '\u{1F525}' : '\u{1F9CA}'}
                </span>
                <span className="font-['Press_Start_2P'] text-[10px] rs-gold">{overall}d</span>
              </div>
              <span className="font-['Press_Start_2P'] text-[10px] rs-gold">{xp.habitsComplete}/{mergedTodayHabits.length}</span>
            </div>
            <XPBar current={xp.xpEarned} max={xp.xpPossibleMax} gold={xp.keystoneBonus} />
          </div>
          <QuestLog todayHabits={mergedTodayHabits} log={{ ...log, completed: effectiveCompleted }} onToggle={handleToggle} packOrder={rebalance.reorderedPacks} laggingPacks={rebalance.lagging} />
        </Panel>

        {/* RIGHT — Progress */}
        <div className="space-y-2">
          <Panel title="Streaks" icon="&#128293;">
            <StreakPanel overall={overall} packStreaks={packStreaks} />
          </Panel>
          <Panel title="This Week" icon="&#128197;">
            <WeeklyTracker dayLogs={dayLogs} today={today} />
          </Panel>
          <Panel title={formatMonthYear(today)} icon="&#128467;">
            <MonthlyCalendar dayLogs={dayLogs} today={today} />
          </Panel>
          <Panel title="Focus Areas" icon="&#127919;">
            <FocusAreasPanel rebalance={rebalance} />
          </Panel>
        </div>
      </div>

      {/* ── QUEST COMPLETE OVERLAY ── */}
      <QuestCompleteBanner
        show={!!celebration}
        message={celebration}
        onDismiss={() => setCelebration(null)}
      />
    </div>
  )
}
