import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { corsHeaders } from '../_shared/cors.ts'
import { createSupabaseClient } from '../_shared/supabase-client.ts'
import { callClaude, trackUsage, getPersonaPrompt } from '../_shared/ai-core.ts'
import { getFullContext } from '../_shared/data-fetchers.ts'

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'
const MODEL = 'claude-sonnet-4-6'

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
    const forceRegenerate = body.regenerate || false

    const supabase = createSupabaseClient()

    // Determine current week boundary (Monday 00:00 UTC)
    const now = new Date()
    const dayOfWeek = now.getUTCDay()
    const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1
    const monday = new Date(now)
    monday.setUTCDate(monday.getUTCDate() - mondayOffset)
    monday.setUTCHours(0, 0, 0, 0)
    const weekStart = monday.toISOString()

    // Check for cached weekly briefing this week
    const { data: existing } = await supabase
      .from('ai_briefings')
      .select('*')
      .eq('user_id', userId)
      .eq('briefing_type', 'weekly')
      .gte('generated_at', weekStart)
      .order('generated_at', { ascending: false })
      .limit(1)
      .single()

    if (existing && !forceRegenerate) {
      return new Response(JSON.stringify({
        strategy: existing.content,
        cached: true,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get persona intensity from user settings
    const { data: settings } = await supabase
      .from('user_settings')
      .select('settings')
      .eq('user_id', userId)
      .single()

    const intensity = settings?.settings?.persona_intensity || 'themed'
    const personaPrompt = getPersonaPrompt(intensity)

    // Gather full context
    const context = await getFullContext(supabase, userId)

    const systemPrompt = `${personaPrompt}

You are the Grand Strategist. Generate a comprehensive weekly strategy report. Structure your response with these sections:

## Week in Review
Summarize last week's performance, highlights, and patterns.

## Strategic Adjustments
Identify 2-3 specific adjustments based on data trends.

## Boss Fight Focus
Identify the single most impactful goal or milestone to prioritize this week.

## XP Forecast
Project realistic XP targets for the week based on recent trends.

Keep the total response under 800 words. Be specific and data-driven.

Context:
${context}`

    const result = await callClaude(MODEL, systemPrompt, [
      { role: 'user', content: 'Generate my weekly strategy report.' },
    ], 1000)

    // Insert new weekly briefing
    if (existing) {
      await supabase
        .from('ai_briefings')
        .update({
          content: result.content,
          context_snapshot: { context },
          generated_at: new Date().toISOString(),
          regeneration_count: (existing.regeneration_count || 0) + 1,
        })
        .eq('id', existing.id)
    } else {
      await supabase.from('ai_briefings').insert({
        user_id: userId,
        briefing_type: 'weekly',
        content: result.content,
        context_snapshot: { context },
        regeneration_count: 0,
      })
    }

    await trackUsage(supabase, userId, 'ai-weekly-strategy', MODEL, result.usage.input_tokens, result.usage.output_tokens)

    return new Response(JSON.stringify({
      strategy: result.content,
      cached: false,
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
