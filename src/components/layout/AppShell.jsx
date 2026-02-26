import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import NavBar from './NavBar'
import OfflineBanner from './OfflineBanner'
import PageSkeleton from '../shared/PageSkeleton'
import { formatDateShort } from '../../utils/dates'
import { toDateStr } from '../../utils/dates'

export default function AppShell() {
  const today = toDateStr()

  return (
    <div className="rs-page-bg min-h-screen flex flex-col">
      {/* Header */}
      <header className="rs-panel m-2 mb-0" style={{ borderRadius: '4px 4px 0 0' }}>
        <div className="flex items-center gap-4 px-4 py-2.5">
          <h1 className="font-['MedievalSharp'] text-xl rs-gold-bright tracking-wide flex-shrink-0">
            Quest Log
          </h1>
          <div className="rs-divider flex-1 my-0" style={{ height: '1px' }} />
          <span className="text-xs text-rs-parchment-dark">{formatDateShort(today)}</span>
        </div>
      </header>

      {/* Navigation */}
      <NavBar />

      {/* Offline Banner */}
      <OfflineBanner />

      {/* Page Content */}
      <main className="flex-1 p-2 min-h-0">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
