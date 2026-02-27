import { useHabits } from '../../hooks/useHabits'
import { useNotionSync } from '../../hooks/useNotionSync'
import { Panel } from '../shared/Panel'
import HabitEditor from './HabitEditor'
import CategoryManager from './CategoryManager'
import EnergySettings from './EnergySettings'
import AISettings from './AISettings'
import DataSection from './DataSection'
import NotionSection from './NotionSection'

export default function SettingsPage() {
  const { habits, addHabit, updateHabit, deleteHabit, reorderHabit, resetHabits } = useHabits()
  const { config: notionConfig, updateConfig: updateNotionConfig, syncing, syncedAt, syncError, syncNow } = useNotionSync()

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Panel title="Settings" icon={'\u{2699}\u{FE0F}'}>
        <HabitEditor
          habits={habits}
          onUpdate={updateHabit}
          onAdd={addHabit}
          onDelete={deleteHabit}
          onReorder={reorderHabit}
        />

        <div className="rs-divider my-4" />
        <CategoryManager />

        <div className="rs-divider my-4" />
        <EnergySettings />

        <div className="rs-divider my-4" />
        <AISettings />

        <div className="rs-divider my-4" />
        <DataSection onReset={resetHabits} />

        <div className="rs-divider my-4" />
        <NotionSection
          notionConfig={notionConfig}
          onNotionConfigUpdate={updateNotionConfig}
          notionSyncing={syncing}
          notionSyncedAt={syncedAt}
          notionSyncError={syncError}
          onNotionSyncNow={syncNow}
        />
      </Panel>
    </div>
  )
}
