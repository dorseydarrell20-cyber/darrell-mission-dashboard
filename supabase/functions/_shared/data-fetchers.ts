export async function getMinimalSnapshot(supabase: any, userId: string): Promise<string> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]
  const today = new Date().toISOString().split('T')[0]

  // Last 7 days of day_logs
  const { data: dayLogs } = await supabase
    .from('day_logs')
    .select('log_date, xp_earned, energy_level')
    .eq('user_id', userId)
    .gte('log_date', sevenDaysAgo)
    .order('log_date', { ascending: false })

  // Current streak: count consecutive complete days (xp_earned > 0) going backwards
  let streak = 0
  if (dayLogs) {
    for (const log of dayLogs) {
      if (log.xp_earned > 0) streak++
      else break
    }
  }

  // Active goals count
  const { count: activeGoals } = await supabase
    .from('goals')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('status', 'active')

  // Today's scheduled tasks count
  const { count: todayTasks } = await supabase
    .from('scheduled_tasks')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('scheduled_date', today)

  const lines: string[] = ['=== Quick Snapshot ===']

  if (dayLogs && dayLogs.length > 0) {
    const totalXp = dayLogs.reduce((s: number, d: any) => s + (d.xp_earned || 0), 0)
    const avgXp = Math.round(totalXp / dayLogs.length)
    const latestEnergy = dayLogs[0]?.energy_level || 'unknown'
    lines.push(`7-day XP: ${totalXp} total, ${avgXp} avg/day`)
    lines.push(`Latest energy: ${latestEnergy}`)
  } else {
    lines.push('No recent day logs.')
  }

  lines.push(`Current streak: ${streak} days`)
  lines.push(`Active goals: ${activeGoals || 0}`)
  lines.push(`Today's tasks: ${todayTasks || 0}`)

  return lines.join('\n')
}

export async function getRichContext(supabase: any, userId: string): Promise<string> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]
  const today = new Date().toISOString().split('T')[0]
  const weekStart = new Date(Date.now() - new Date().getDay() * 86400000).toISOString().split('T')[0]

  // 30-day day_logs
  const { data: dayLogs } = await supabase
    .from('day_logs')
    .select('log_date, xp_earned, xp_possible, energy_level')
    .eq('user_id', userId)
    .gte('log_date', thirtyDaysAgo)
    .order('log_date', { ascending: false })

  // XP per category via habit_completions + habits + categories
  const { data: completions } = await supabase
    .from('habit_completions')
    .select('habits(xp, categories(name, slug))')
    .eq('user_id', userId)
    .gte('completed_at', `${thirtyDaysAgo}T00:00:00Z`)

  const categoryXp: Record<string, number> = {}
  if (completions) {
    for (const c of completions) {
      const habit = c.habits as any
      if (habit?.categories) {
        const name = habit.categories.name || habit.categories.slug
        categoryXp[name] = (categoryXp[name] || 0) + (habit.xp || 0)
      }
    }
  }

  // Active goals with milestones
  const { data: goals } = await supabase
    .from('goals')
    .select('title, tier, progress_pct, category_id, milestones(title, status, is_boss_fight)')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  // This week's scheduled tasks
  const { data: weekTasks } = await supabase
    .from('scheduled_tasks')
    .select('title, status, scheduled_date, priority')
    .eq('user_id', userId)
    .gte('scheduled_date', weekStart)
    .lte('scheduled_date', today)
    .order('priority', { ascending: true })

  // Top 5 active vision board items
  const { data: visionItems } = await supabase
    .from('vision_board_items')
    .select('title, caption, media_type')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(5)

  // Pack completion rates (last 30 days)
  const lines: string[] = ['=== Rich Context (30-day) ===']

  // Day log summary
  if (dayLogs && dayLogs.length > 0) {
    const totalXp = dayLogs.reduce((s: number, d: any) => s + (d.xp_earned || 0), 0)
    const totalPossible = dayLogs.reduce((s: number, d: any) => s + (d.xp_possible || 0), 0)
    const completionRate = totalPossible > 0 ? Math.round((totalXp / totalPossible) * 100) : 0
    lines.push(`\n30-day XP: ${totalXp}/${totalPossible} (${completionRate}% completion)`)
    lines.push(`Days logged: ${dayLogs.length}`)
  }

  // Category XP breakdown
  if (Object.keys(categoryXp).length > 0) {
    lines.push('\nXP by Category:')
    for (const [name, xp] of Object.entries(categoryXp).sort((a, b) => b[1] - a[1])) {
      lines.push(`  ${name}: ${xp} XP`)
    }
  }

  // Goals
  if (goals && goals.length > 0) {
    lines.push(`\nActive Goals (${goals.length}):`)
    for (const g of goals) {
      const milestones = g.milestones as any[] || []
      const done = milestones.filter((m: any) => m.status === 'completed').length
      lines.push(`  [${g.tier}] ${g.title} - ${g.progress_pct}% (${done}/${milestones.length} milestones)`)
    }
  }

  // Week tasks
  if (weekTasks && weekTasks.length > 0) {
    const done = weekTasks.filter((t: any) => t.status === 'done').length
    lines.push(`\nThis week's tasks: ${done}/${weekTasks.length} complete`)
  }

  // Vision board
  if (visionItems && visionItems.length > 0) {
    lines.push('\nVision Board Highlights:')
    for (const v of visionItems) {
      lines.push(`  - ${v.title || v.caption || '(untitled)'}`)
    }
  }

  return lines.join('\n')
}

export async function getFullContext(supabase: any, userId: string): Promise<string> {
  const richContext = await getRichContext(supabase, userId)
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]

  // Goal hierarchy (parent/child relationships)
  const { data: allGoals } = await supabase
    .from('goals')
    .select('id, title, tier, parent_id, progress_pct, status')
    .eq('user_id', userId)
    .eq('status', 'active')

  // Last 7 days of reflections
  const { data: reflections } = await supabase
    .from('day_logs')
    .select('log_date, rating, notes_well, notes_improve')
    .eq('user_id', userId)
    .gte('log_date', sevenDaysAgo)
    .not('reflected_at', 'is', null)
    .order('log_date', { ascending: false })

  const lines: string[] = [richContext]

  // Goal hierarchy
  if (allGoals && allGoals.length > 0) {
    lines.push('\n=== Goal Hierarchy ===')
    const topLevel = allGoals.filter((g: any) => !g.parent_id)
    for (const parent of topLevel) {
      lines.push(`[${parent.tier}] ${parent.title} (${parent.progress_pct}%)`)
      const children = allGoals.filter((g: any) => g.parent_id === parent.id)
      for (const child of children) {
        lines.push(`  -> [${child.tier}] ${child.title} (${child.progress_pct}%)`)
      }
    }
  }

  // Reflections
  if (reflections && reflections.length > 0) {
    lines.push('\n=== Recent Reflections ===')
    for (const r of reflections) {
      lines.push(`${r.log_date} (Rating: ${r.rating || 'N/A'}):`)
      if (r.notes_well) lines.push(`  Went well: ${r.notes_well}`)
      if (r.notes_improve) lines.push(`  Improve: ${r.notes_improve}`)
    }
  }

  return lines.join('\n')
}
