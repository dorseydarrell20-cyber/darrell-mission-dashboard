const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

// Cost per million tokens (USD)
const MODEL_COSTS: Record<string, { input: number; output: number }> = {
  'claude-haiku-4-5-20251001': { input: 0.25, output: 1.25 },
  'claude-sonnet-4-6': { input: 3, output: 15 },
}

interface ClaudeMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ClaudeResponse {
  content: string
  usage: { input_tokens: number; output_tokens: number }
}

export async function callClaude(
  model: string,
  systemPrompt: string,
  messages: ClaudeMessage[],
  maxTokens: number
): Promise<ClaudeResponse> {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY')
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not configured')

  const res = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Anthropic API error ${res.status}: ${err}`)
  }

  const data = await res.json()
  return {
    content: data.content[0]?.text || '',
    usage: {
      input_tokens: data.usage?.input_tokens || 0,
      output_tokens: data.usage?.output_tokens || 0,
    },
  }
}

export async function trackUsage(
  supabase: any,
  userId: string,
  functionName: string,
  model: string,
  inputTokens: number,
  outputTokens: number
) {
  const costs = MODEL_COSTS[model] || { input: 3, output: 15 }
  const costUsd = (inputTokens * costs.input + outputTokens * costs.output) / 1_000_000

  await supabase.from('ai_usage_log').insert({
    user_id: userId,
    function_name: functionName,
    model,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cost_usd: costUsd,
  })
}

export async function checkRateLimit(
  supabase: any,
  userId: string,
  dailyLimit: number
): Promise<{ allowed: boolean; remaining: number }> {
  const today = new Date().toISOString().split('T')[0]

  const { count } = await supabase
    .from('ai_usage_log')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', `${today}T00:00:00Z`)

  const used = count || 0
  return {
    allowed: used < dailyLimit,
    remaining: Math.max(0, dailyLimit - used),
  }
}

export function getPersonaPrompt(intensity: string): string {
  switch (intensity) {
    case 'casual':
      return 'You are a life strategy advisor. Be direct and practical. No RPG theming.'
    case 'full_rp':
      return "You are the Quest Master, ancient guardian of the realm! Speak in full RuneScape RPG style. Use medieval language, reference guilds, quests, skill levels, and the realm. Address the user as 'Adventurer' always. Make every insight feel like an epic quest briefing."
    case 'themed':
    default:
      return "You are the Quest Master, a wise advisor in a RuneScape-inspired life operating system. Use light RPG flavor while remaining practical and actionable. Address the user as 'Adventurer' occasionally."
  }
}
