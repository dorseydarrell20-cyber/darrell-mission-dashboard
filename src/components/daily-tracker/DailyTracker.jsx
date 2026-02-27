import { useState, useMemo, useRef, useEffect } from 'react'
import { useHabits } from '../../hooks/useHabits'
import { useDayLog } from '../../hooks/useDayLog'
import { useStreaks } from '../../hooks/useStreaks'
import { calcXP, isMvdComplete, calcPackCompletionRates } from '../../utils/scoring'
import { formatMonthYear } from '../../utils/dates'
import { CELEBRATIONS } from '../../data/celebrations'
import { useNotionSync } from '../../hooks/useNotionSync'
import { notionTasksToHabits, getNotionCompletedIds } from '../../utils/notionTransform'

import { Panel, XPBar } from '../shared/Panel'
import RSIcon from '../shared/RSIcon'
import CharacterPanel from './CharacterPanel'
import QuestLog from './QuestLog'
import StreakPanel from './StreakPanel'
import WeeklyTracker from './WeeklyTracker'
import MonthlyCalendar from './MonthlyCalendar'
import QuestCompleteBanner from '../shared/QuestCompleteBanner'
import FocusAreasPanel from './FocusAreasPanel'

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

export default function DailyTracker() {
  const { habits } = useHabits()
  const { today, template, todayHabits, log, dayLogs, toggleHabit, setEnergyLevel } = useDayLog(habits)
  const { config: notionConfig, notionTasks, syncing, syncError } = useNotionSync()
  const notionHabits = useMemo(() => notionTasksToHabits(notionTasks), [notionTasks])
  const mergedTodayHabits = useMemo(() => [...todayHabits, ...notionHabits], [todayHabits, notionHabits])
  const notionCompletedIds = useMemo(() => getNotionCompletedIds(notionTasks), [notionTasks])
  const effectiveCompleted = useMemo(() => [...new Set([...log.completed, ...notionCompletedIds])], [log.completed, notionCompletedIds])

  const { overall, packStreaks } = useStreaks(dayLogs, habits, today)
  const xp = calcXP(mergedTodayHabits, effectiveCompleted)
  const mvdHabits = mergedTodayHabits.filter(h => h.mvd)
  const mvdComplete = isMvdComplete(mergedTodayHabits, effectiveCompleted)
  const allComplete = xp.habitsComplete === xp.habitsTotal && xp.habitsTotal > 0

  const totalXP = useMemo(() =>
    Object.values(dayLogs).reduce((sum, l) => sum + (l.xpEarned || 0), 0) + xp.xpEarned
  , [dayLogs, xp.xpEarned])
  const levelInfo = useMemo(() => getLevel(totalXP), [totalXP])
  const rebalance = useMemo(() => calcPackCompletionRates(dayLogs, habits, today), [dayLogs, habits, today])

  const [celebration, setCelebration] = useState(null)
  const prevCompleteRef = useRef(false)
  const allCompleteRef = useRef(allComplete)
  const overallRef = useRef(overall)
  allCompleteRef.current = allComplete
  overallRef.current = overall

  useEffect(() => {
    if (allComplete && !prevCompleteRef.current) {
      prevCompleteRef.current = true
      const milestones = [100, 60, 30, 14, 7]
      for (const m of milestones) {
        if (overall === m) { setCelebration(CELEBRATIONS.streak[m]); return }
      }
      setCelebration(pickRandom(CELEBRATIONS.daily))
    } else if (!allComplete) {
      prevCompleteRef.current = false
    }
  }, [allComplete, overall])

  const TEMPLATE_LABELS = { workday: 'Workday', offday: 'Offday', sunday: 'Sunday' }

  return (
    <>
      {/* Template + Sync badges */}
      <div className="flex items-center gap-2 mb-2">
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
            : 'border-rs-stone text-rs-text-dim bg-rs-bg/30'
          }`}>
            {syncing ? 'Syncing...' : syncError ? 'Sync Error' : `Synced ${notionTasks.length}`}
          </span>
        )}
      </div>

      {/* 3-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_300px] gap-2 min-h-0">
        {/* LEFT - Character / Skills Panel */}
        <Panel title="Character" icon="shield" bodyClass="overflow-y-auto" className="hidden lg:block">
          <CharacterPanel
            xp={xp} levelInfo={levelInfo} totalXP={totalXP}
            streak={overall} mvdComplete={mvdComplete}
            mvdHabits={mvdHabits} completedIds={effectiveCompleted}
            energyLevel={log.energyLevel} onEnergyLevel={setEnergyLevel}
          />
        </Panel>

        {/* CENTER - Quest Journal */}
        <Panel title="Daily Quests" icon="book" variant="parchment" bodyClass="p-0">
          {/* Mobile-only stats bar */}
          <div className="lg:hidden p-3 border-b border-rs-stone/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-['Press_Start_2P'] text-sm rs-gold-bright">Lv.{levelInfo.level}</span>
                {overall > 0 && (
                  <span className="flex items-center gap-1">
                    <RSIcon name="flame" size={16} className="text-orange-500 rs-fire" />
                    <span className="font-['Press_Start_2P'] text-[10px] rs-gold">{overall}d</span>
                  </span>
                )}
              </div>
              <span className="font-['Press_Start_2P'] text-[10px] rs-gold">{xp.habitsComplete}/{mergedTodayHabits.length}</span>
            </div>
            <XPBar current={xp.xpEarned} max={xp.xpPossibleMax} gold={xp.keystoneBonus} />
          </div>
          <QuestLog todayHabits={mergedTodayHabits} log={{ ...log, completed: effectiveCompleted }} onToggle={toggleHabit} packOrder={rebalance.reorderedPacks} laggingPacks={rebalance.lagging} />
        </Panel>

        {/* RIGHT - Progress Panels */}
        <div className="space-y-2">
          <Panel title="Streaks" icon="flame">
            <StreakPanel overall={overall} packStreaks={packStreaks} />
          </Panel>
          <Panel title="This Week" icon="calendar">
            <WeeklyTracker dayLogs={dayLogs} today={today} />
          </Panel>
          <Panel title={formatMonthYear(today)} icon="calendar">
            <MonthlyCalendar dayLogs={dayLogs} today={today} />
          </Panel>
          <Panel title="Focus Areas" icon="target">
            <FocusAreasPanel rebalance={rebalance} />
          </Panel>
        </div>
      </div>

      <QuestCompleteBanner
        show={!!celebration}
        message={celebration}
        onDismiss={() => setCelebration(null)}
      />
    </>
  )
}
