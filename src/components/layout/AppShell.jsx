import { Suspense, useState, useEffect, useRef } from 'react'
import { Outlet, Link } from 'react-router-dom'
import NavBar from './NavBar'
import OfflineBanner from './OfflineBanner'
import PageSkeleton from '../shared/PageSkeleton'
import { formatDateShort } from '../../utils/dates'
import { toDateStr } from '../../utils/dates'

export default function AppShell() {
  const today = toDateStr()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    if (!menuOpen) return
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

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

          {/* Menu button */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-rs-text-dim hover:text-rs-parchment text-base leading-none px-1 py-0.5"
              aria-label="More options"
            >
              {'\u22EE'}
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-1 bg-rs-panel border border-rs-border rounded shadow-lg z-30 min-w-[120px]">
                <Link
                  to="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-rs-parchment-dark hover:text-rs-parchment hover:bg-rs-panel-light/50 transition-colors"
                >
                  <span>{'\u2699\uFE0F'}</span>
                  <span>Settings</span>
                </Link>
              </div>
            )}
          </div>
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
