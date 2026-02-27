import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { corsHeaders } from '../_shared/cors.ts'
import { createSupabaseClient } from '../_shared/supabase-client.ts'
import { callClaude, trackUsage, getPersonaPrompt } from '../_shared/ai-core.ts'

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
    const goalId = body.goalId

    if (!goalId) {
      return new Response(JSON.stringify({ error: 'goalId is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createSupabaseClient()

    // Fetch goal details with category and existing milestones
    const { data: goal, error: goalError } = await supabase
      .from('goals')
      .select('*, categories(name, slug), milestones(title, status, is_boss_fight, sort_order)')
      .eq('id', goalId)
      .eq('user_id', userId)
      .single()

    if (goalError || !goal) {
      return new Response(JSON.stringify({ error: 'Goal not found' }), {
        status: 404,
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

    const existingMilestones = (goal.milestones as any[] || [])
      .map((m: any) => `- ${m.title} (${m.status}${m.is_boss_fight ? ', BOSS FIGHT' : ''})`)
      .join('\n')

    const categoryName = goal.categories?.name || 'General'

    const systemPrompt = `${personaPrompt}

You are helping break down a goal into actionable sub-goals. Return a JSON array of 3-5 suggested sub-goals, each with milestones and XP rewards.

IMPORTANT: Return ONLY valid JSON in this exact format, no other text:
{
  "suggestions": [
    {
      "title": "Sub-goal title",
      "description": "Brief description",
      "milestones": [
        { "title": "Milestone title", "xp_reward": 50, "is_boss_fight": false },
        { "title": "Boss milestone", "xp_reward": 150, "is_boss_fight": true }
      ]
    }
  ]
}

Guidelines:
- Each sub-goal should have 2-4 milestones
- XP rewards: 25-50 for small tasks, 50-100 for medium, 100-200 for boss fights
- Mark the hardest/most impactful milestone in each sub-goal as is_boss_fight: true
- Make milestones specific and measurable`

    const userMessage = `Break down this goal:

Title: ${goal.title}
Description: ${goal.description || 'No description'}
Tier: ${goal.tier}
Category: ${categoryName}
Current progress: ${goal.progress_pct}%

Existing milestones:
${existingMilestones || 'None yet'}`

    const result = await callClaude(MODEL, systemPrompt, [
      { role: 'user', content: userMessage },
    ], 1000)

    await trackUsage(supabase, userId, 'ai-goal-breakdown', MODEL, result.usage.input_tokens, result.usage.output_tokens)

    // Parse JSON response
    let suggestions
    try {
      const parsed = JSON.parse(result.content)
      suggestions = parsed.suggestions || parsed
    } catch {
      // If Claude returned markdown-wrapped JSON, try extracting it
      const jsonMatch = result.content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        suggestions = parsed.suggestions || parsed
      } else {
        throw new Error('Failed to parse AI response as JSON')
      }
    }

    return new Response(JSON.stringify({ suggestions }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
