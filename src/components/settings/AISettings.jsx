import { useAISettings } from '../../hooks/useAISettings'
import RSIcon from '../shared/RSIcon'

const PERSONALITY_OPTIONS = [
  { value: 'casual', label: 'Casual', desc: '"Hey, nice job finishing 3 tasks today!"' },
  { value: 'themed', label: 'Themed', desc: '"Your quest log shows valor in today\'s battles, adventurer."' },
  { value: 'fullrp', label: 'Full RP', desc: '"Hark! The scrolls reveal thy deeds were most legendary this fortnight."' },
]

const REBALANCING_OPTIONS = [
  { value: 'off', label: 'Off', desc: 'No rebalancing suggestions' },
  { value: 'suggest', label: 'Suggest', desc: 'Show suggestions when categories are imbalanced' },
  { value: 'auto', label: 'Auto', desc: 'Automatically promote underperforming categories' },
]

export default function AISettings() {
  const { settings, updateSettings } = useAISettings()

  return (
    <div>
      <span className="rs-gold text-sm font-bold block mb-3 font-['MedievalSharp'] flex items-center gap-1.5">
        <RSIcon name="brain" size={16} className="text-rs-gold" /> AI Settings
      </span>

      {/* Quest Master Personality */}
      <div className="mb-4">
        <div className="text-xs text-rs-parchment-dark mb-2">Quest Master Personality</div>
        <div className="space-y-1.5">
          {PERSONALITY_OPTIONS.map(opt => (
            <label
              key={opt.value}
              className={`flex items-start gap-2 px-2 py-1.5 border rounded cursor-pointer transition-colors ${
                settings.questMasterIntensity === opt.value
                  ? 'border-rs-gold/50 bg-rs-gold/5'
                  : 'border-rs-border/30 bg-rs-bg/30 hover:border-rs-border/50'
              }`}
            >
              <input
                type="radio"
                name="personality"
                value={opt.value}
                checked={settings.questMasterIntensity === opt.value}
                onChange={() => updateSettings({ questMasterIntensity: opt.value })}
                className="mt-0.5 accent-rs-gold"
              />
              <div>
                <div className="text-xs text-rs-parchment">{opt.label}</div>
                <div className="text-[9px] text-rs-text-dim italic">{opt.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Smart Rebalancing */}
      <div className="mb-4">
        <div className="text-xs text-rs-parchment-dark mb-2">Smart Rebalancing</div>
        <div className="space-y-1.5">
          {REBALANCING_OPTIONS.map(opt => (
            <label
              key={opt.value}
              className={`flex items-start gap-2 px-2 py-1.5 border rounded cursor-pointer transition-colors ${
                settings.rebalancingMode === opt.value
                  ? 'border-rs-gold/50 bg-rs-gold/5'
                  : 'border-rs-border/30 bg-rs-bg/30 hover:border-rs-border/50'
              }`}
            >
              <input
                type="radio"
                name="rebalancing"
                value={opt.value}
                checked={settings.rebalancingMode === opt.value}
                onChange={() => updateSettings({ rebalancingMode: opt.value })}
                className="mt-0.5 accent-rs-gold"
              />
              <div>
                <div className="text-xs text-rs-parchment">{opt.label}</div>
                <div className="text-[9px] text-rs-text-dim">{opt.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Reflection Time */}
      <div className="mb-4">
        <div className="text-xs text-rs-parchment-dark mb-1">Reflection Time</div>
        <input
          type="time"
          value={settings.reflectionTime}
          onChange={e => updateSettings({ reflectionTime: e.target.value })}
          className="text-xs bg-rs-bg border border-rs-border/30 rounded px-2 py-1 text-rs-parchment focus:outline-none focus:border-rs-gold/50"
        />
      </div>

      {/* Daily Simulation Limit */}
      <div className="mb-4">
        <div className="text-xs text-rs-parchment-dark mb-1">Daily Simulation Limit</div>
        <input
          type="number"
          min={1}
          max={100}
          value={settings.aiDailyLimit}
          onChange={e => updateSettings({ aiDailyLimit: parseInt(e.target.value) || 20 })}
          className="text-xs bg-rs-bg border border-rs-border/30 rounded px-2 py-1 text-rs-parchment w-20 focus:outline-none focus:border-rs-gold/50"
        />
      </div>

      {/* API Key Setup */}
      <div className="border-t border-rs-border/30 pt-3 mt-4">
        <div className="text-xs text-rs-parchment-dark mb-2">Anthropic API Key Setup</div>
        <div className="text-[9px] text-rs-text-dim space-y-1">
          <p>To enable AI features, you need an Anthropic API key.</p>
          <ol className="list-decimal list-inside space-y-0.5">
            <li>Visit console.anthropic.com</li>
            <li>Create an API key</li>
            <li>Set as Supabase secret:</li>
          </ol>
          <code className="block bg-rs-bg/50 border border-rs-border/20 rounded px-2 py-1 mt-1 text-rs-parchment/70 break-all">
            supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
          </code>
        </div>
      </div>
    </div>
  )
}
