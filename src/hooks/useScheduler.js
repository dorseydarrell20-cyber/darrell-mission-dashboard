import { useState, useEffect, useCallback } from 'react'
import { loadScheduledTasks, saveScheduledTasks } from '../utils/storage'
import { supabase } from '../lib/supabase'
import { DEFAULT_USER_ID } from './useSupabase'
import { toDateStr } from '../utils/dates'
import { calcTaskXP } from '../utils/scheduler'

function generateId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(36).slice(2, 9)
}

export function useScheduler() {
  const [tasks, setTasks] = useState(() => loadScheduledTasks() || [])
  const [xpLog, setXpLog] = useState([])
  const [error, setError] = useState(null)

  const today = toDateStr()

  // Persist to localStorage on change
  useEffect(() => {
    saveScheduledTasks(tasks)
  }, [tasks])

  // Fetch from Supabase on mount
  useEffect(() => {
    if (!supabase) return
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('scheduled_tasks')
          .select('*')
          .eq('user_id', DEFAULT_USER_ID)
          .order('sort_order')

        if (error) {
          setError(error.message || 'Failed to fetch scheduled tasks')
          return
        }
        if (!data || data.length === 0) return

        const mapped = data.map(t => ({
          id: t.id,
          title: t.title,
          description: t.description,
          categoryId: t.category_id,
          scheduledDate: t.scheduled_date,
          timeBlockId: t.time_block_id,
          estimatedMinutes: t.estimated_minutes,
          priority: t.priority,
          status: t.status,
          source: t.source,
          sortOrder: t.sort_order,
        }))
        setTasks(mapped)
      } catch (err) {
        setError(err.message || 'Failed to fetch scheduled tasks')
        // Fall back to localStorage
      }
    })()
  }, [])

  const todayTasks = tasks.filter(t => t.scheduledDate === today && t.status !== 'deferred')
  const overflow = tasks.filter(t => !t.scheduledDate || t.status === 'deferred')

  const addTask = useCallback((task) => {
    const newTask = {
      id: generateId(),
      title: task.title || 'New Task',
      description: task.description || '',
      categoryId: task.categoryId || null,
      scheduledDate: task.scheduledDate || today,
      timeBlockId: task.timeBlockId || null,
      estimatedMinutes: task.estimatedMinutes || 30,
      priority: task.priority || 3,
      status: 'pending',
      source: task.source || 'manual',
      sortOrder: task.sortOrder ?? tasks.length,
    }
    setTasks(prev => [...prev, newTask])
    return newTask
  }, [today, tasks.length])

  const updateTask = useCallback((id, updates) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }, [])

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }, [])

  const completeTask = useCallback((taskId, energyLevel = 'active') => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t
      return { ...t, status: 'done' }
    }))
    const task = tasks.find(t => t.id === taskId)
    if (task) {
      const xp = calcTaskXP(task, energyLevel)
      setXpLog(prev => [...prev, { taskId, xp, timestamp: Date.now() }])
    }
  }, [tasks])

  const deferTask = useCallback((taskId) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t
      return { ...t, status: 'deferred', scheduledDate: null, timeBlockId: null }
    }))
  }, [])

  const reorderTask = useCallback((taskId, newBlockId, newIndex) => {
    setTasks(prev => {
      const task = prev.find(t => t.id === taskId)
      if (!task) return prev

      // Update the task's block assignment
      const updated = prev.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            timeBlockId: newBlockId,
            sortOrder: newIndex,
            // If assigning to a block, make sure it's scheduled for today
            scheduledDate: newBlockId ? (t.scheduledDate || today) : t.scheduledDate,
            status: newBlockId ? (t.status === 'deferred' ? 'pending' : t.status) : t.status,
          }
        }
        return t
      })

      return updated
    })
  }, [today])

  const scheduleFromOverflow = useCallback((taskId, blockId) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t
      return { ...t, timeBlockId: blockId, scheduledDate: today, status: 'pending' }
    }))
  }, [today])

  const totalXpToday = xpLog.reduce((sum, e) => sum + e.xp, 0)

  return {
    tasks,
    todayTasks,
    overflow,
    xpLog,
    totalXpToday,
    error,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    deferTask,
    reorderTask,
    scheduleFromOverflow,
  }
}
