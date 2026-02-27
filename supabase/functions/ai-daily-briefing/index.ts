import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { corsHeaders } from '../_shared/cors.ts'
import { createSupabaseClient } from '../_shared/supabase-client.ts'
import { callClaude, trackUsage, getPersonaPrompt } from '../_shared/ai-core.ts'
import { getMinimalSnapshot } from '../_shared/data-fetchers.ts'

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'
const MODEL = 'claude-haiku-4-5-20251001'
const MAX_REGENERATIONS = 5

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
    const regenerate = body.regenerate || false

    const supabase = createSupabaseClient()
    const today = new Date().toISOString().split('T')[0]

    // Check for existing briefing today
    const { data: existing } = await supabase
      .from('ai_briefings')
      .select('*')
      .eq('user_id', userId)
      .eq('briefing_type', 'daily')
      .gte('generated_at', `${today}T00:00:00Z`)
      .order('generated_at', { ascending: false })
      .limit(1)
      .single()

    // Return cached if not regenerating
    if (existing && !regenerate) {
      return new Response(JSON.stringify({
        briefing: existing.content,
        cached: true,
        regenerationsLeft: MAX_REGENERATIONS - (existing.regeneration_count || 0),
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Check regeneration limit
    if (existing && existing.regeneration_count >= MAX_REGENERATIONS) {
      return new Response(JSON.stringify({
        error: 'Daily regeneration limit reached',
        briefing: existing.content,
        cached: true,
        regenerationsLeft: 0,
      }), {
        status: 429,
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

    // Gather context
    const snapshot = await getMinimalSnapshot(supabase, userId)

    // Get yesterday's reflection
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const { data: reflection } = await supabase
      .from('day_logs')
      .select('rating, notes_well, notes_improve')
      .eq('user_id', userId)
      .eq('log_date', yesterday)
      .single()

    let reflectionContext = ''
    if (reflection) {
      const parts = [`Yesterday's rating: ${reflection.rating || 'N/A'}`]
      if (reflection.notes_well) parts.push(`Went well: ${reflection.notes_well}`)
      if (reflection.notes_improve) parts.push(`To improve: ${reflection.notes_improve}`)
      reflectionContext = '\n\n' + parts.join('\n')
    }

    const systemPrompt = `${personaPrompt}

Generate a daily briefing for the user. Keep it under 150 words. Include:
- A motivating opener based on their recent performance
- 1-2 key focus areas for today
- A quick acknowledgment of their streak or progress

Context:
${snapshot}${reflectionContext}`

    const result = await callClaude(MODEL, systemPrompt, [
      { role: 'user', content: 'Generate my daily briefing.' },
    ], 300)

    // Upsert briefing
    if (existing) {
      await supabase
        .from('ai_briefings')
        .update({
          content: result.content,
          context_snapshot: { snapshot, reflection: reflectionContext },
          generated_at: new Date().toISOString(),
          regeneration_count: (existing.regeneration_count || 0) + 1,
        })
        .eq('id', existing.id)
    } else {
      await supabase.from('ai_briefings').insert({
        user_id: userId,
        briefing_type: 'daily',
        content: result.content,
        context_snapshot: { snapshot, reflection: reflectionContext },
        regeneration_count: 0,
      })
    }

    await trackUsage(supabase, userId, 'ai-daily-briefing', MODEL, result.usage.input_tokens, result.usage.output_tokens)

    const regenCount = existing ? (existing.regeneration_count || 0) + 1 : 0

    return new Response(JSON.stringify({
      briefing: result.content,
      cached: false,
      regenerationsLeft: MAX_REGENERATIONS - regenCount,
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
