import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import AppShell from './components/layout/AppShell'

const CommandCenter = lazy(() => import('./components/command-center/CommandCenter'))
const SchedulerPage = lazy(() => import('./components/scheduler/SchedulerPage'))
const GoalTrackerPage = lazy(() => import('./components/goals/GoalTrackerPage'))
const VisionBoardPage = lazy(() => import('./components/vision/VisionBoardPage'))
const SettingsPage = lazy(() => import('./components/settings/SettingsPage'))
const StrategyLabPage = lazy(() => import('./components/strategy/StrategyLabPage'))

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<CommandCenter />} />
        <Route path="scheduler" element={<SchedulerPage />} />
        <Route path="goals" element={<GoalTrackerPage />} />
        <Route path="vision" element={<VisionBoardPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="strategy" element={<StrategyLabPage />} />
      </Route>
    </Routes>
  )
}
