import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { corsHeaders } from '../_shared/cors.ts'
import { createSupabaseClient } from '../_shared/supabase-client.ts'
import { callClaude, trackUsage, checkRateLimit, getPersonaPrompt } from '../_shared/ai-core.ts'
import { getRichContext } from '../_shared/data-fetchers.ts'

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'
const MODEL = 'claude-haiku-4-5-20251001'
const DAILY_LIMIT = 20

const SIM_TYPE_INSTRUCTIONS: Record<string, string> = {
  rebalancing: 'The user wants advice on rebalancing their time/energy across life categories. Analyze their category XP distribution and suggest adjustments.',
  schedule: 'The user wants help optimizing their schedule. Look at their task patterns, energy levels, and time blocks to suggest improvements.',
  goal_timeline: 'The user wants to explore goal timelines. Help them think through realistic timelines and dependencies for their goals.',
  custom: 'The user has a custom strategy question. Answer based on their full context.',
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  try {
    const body = await req.json()
    const userId = body.userId || DEFAULT_USER_ID
    const messages = body.messages || []
    const simType = body.simType || 'custom'

    if (!messages.length) {
      return new Response(JSON.stringify({ error: 'messages array is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createSupabaseClient()

    // Check rate limit
    const rateLimit = await checkRateLimit(supabase, userId, DAILY_LIMIT)
    if (!rateLimit.allowed) {
      return new Response(JSON.stringify({
        error: 'Daily chat limit reached',
        usage: { remaining: 0 },
      }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get persona intensity
    const { data: settings } = await supabase
      .from('user_settings')
      .select('settings')
      .eq('user_id', userId)
      .single()

    const intensity = settings?.settings?.persona_intensity || 'themed'
    const personaPrompt = getPersonaPrompt(intensity)

    // Gather context
    const context = await getRichContext(supabase, userId)

    const simInstructions = SIM_TYPE_INSTRUCTIONS[simType] || SIM_TYPE_INSTRUCTIONS.custom

    const systemPrompt = `${personaPrompt}

${simInstructions}

Use the following context about the user's life operating system to give specific, data-informed advice. Reference actual numbers, goals, and patterns from their data.

${context}`

    const result = await callClaude(MODEL, systemPrompt, messages, 800)

    await trackUsage(supabase, userId, 'ai-strategy-chat', MODEL, result.usage.input_tokens, result.usage.output_tokens)

    return new Response(JSON.stringify({
      response: result.content,
      usage: { remaining: rateLimit.remaining - 1 },
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
