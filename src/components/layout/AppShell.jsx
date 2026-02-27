import { Suspense } from 'react'
import { Outlet, Link } from 'react-router-dom'
import NavBar from './NavBar'
import OfflineBanner from './OfflineBanner'
import PageSkeleton from '../shared/PageSkeleton'
import RSIcon from '../shared/RSIcon'
import { formatDateShort } from '../../utils/dates'
import { toDateStr } from '../../utils/dates'

export default function AppShell() {
  const today = toDateStr()

  return (
    <div className="rs-page-bg min-h-screen flex flex-col">
      {/* Header + Nav fused panel */}
      <header className="rs-panel-stone m-2 rs-stone-bg">
        <div className="flex items-center gap-4 px-4 py-2.5 border-b border-rs-stone/50">
          <h1 className="font-['MedievalSharp'] text-xl rs-gold-bright tracking-wide flex-shrink-0">
            Quest Log
          </h1>
          <div className="rs-divider flex-1 my-0" style={{ height: '1px' }} />
          <span className="text-xs text-rs-parchment-dark">{formatDateShort(today)}</span>
          <Link
            to="/settings"
            className="text-rs-text-dim hover:text-rs-gold transition-colors p-1"
            aria-label="Settings"
          >
            <RSIcon name="settings" size={16} />
          </Link>
        </div>

        {/* Desktop nav inside header */}
        <div className="hidden lg:block">
          <NavBar />
        </div>
      </header>

      {/* Mobile bottom nav */}
      <div className="lg:hidden">
        <NavBar />
      </div>

      {/* Offline Banner */}
      <OfflineBanner />

      {/* Page Content */}
      <main className="flex-1 p-2 min-h-0 rs-main-with-bottom-nav lg:!pb-2">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
