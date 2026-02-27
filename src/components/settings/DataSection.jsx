import { useState, useRef } from 'react'
import { exportAllData, importAllData, clearAllData } from '../../utils/storage'
import RSIcon from '../shared/RSIcon'

export default function DataSection({ onReset }) {
  const [showReset, setShowReset] = useState(false)
  const [importMsg, setImportMsg] = useState(null)
  const fileRef = useRef()

  return (
    <div>
      <span className="rs-gold text-sm font-bold block mb-2 font-['MedievalSharp']">Data</span>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => {
          const data = exportAllData()
          const blob = new Blob([data], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url; a.download = `mission-backup-${new Date().toISOString().slice(0,10)}.json`; a.click()
          URL.revokeObjectURL(url)
        }} className="rs-btn text-[10px] flex items-center gap-1"><RSIcon name="download" size={10} /> Export JSON</button>
        <button onClick={() => fileRef.current?.click()} className="rs-btn text-[10px] flex items-center gap-1"><RSIcon name="upload" size={10} /> Import JSON</button>
        <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={e => {
          const file = e.target.files?.[0]; if (!file) return
          const reader = new FileReader()
          reader.onload = ev => { try { importAllData(ev.target.result); setImportMsg('Imported! Reloading...'); setTimeout(() => location.reload(), 800) } catch { setImportMsg('Invalid file.') } }
          reader.readAsText(file)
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
    </div>
  )
}
