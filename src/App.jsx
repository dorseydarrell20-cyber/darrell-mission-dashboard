import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import ErrorBoundary from './ErrorBoundary'

const CommandCenter = lazy(() => import('./components/command-center/CommandCenter'))
const SchedulerPage = lazy(() => import('./components/scheduler/SchedulerPage'))
const GoalTrackerPage = lazy(() => import('./components/goals/GoalTrackerPage'))
const VisionBoardPage = lazy(() => import('./components/vision/VisionBoardPage'))
const SettingsPage = lazy(() => import('./components/settings/SettingsPage'))
const StrategyLabPage = lazy(() => import('./components/strategy/StrategyLabPage'))

function LazyRoute({ children }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh] text-rs-text-dim text-sm">Loading...</div>}>
        {children}
      </Suspense>
    </ErrorBoundary>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<LazyRoute><CommandCenter /></LazyRoute>} />
        <Route path="scheduler" element={<LazyRoute><SchedulerPage /></LazyRoute>} />
        <Route path="goals" element={<LazyRoute><GoalTrackerPage /></LazyRoute>} />
        <Route path="vision" element={<LazyRoute><VisionBoardPage /></LazyRoute>} />
        <Route path="settings" element={<LazyRoute><SettingsPage /></LazyRoute>} />
        <Route path="strategy" element={<LazyRoute><StrategyLabPage /></LazyRoute>} />
      </Route>
    </Routes>
  )
}
