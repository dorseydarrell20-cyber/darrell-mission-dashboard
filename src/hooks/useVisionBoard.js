import { useState, useEffect, useCallback, useRef } from 'react'
import { loadVisionItems, saveVisionItems } from '../utils/storage'
import { supabase } from '../lib/supabase'
import { DEFAULT_USER_ID } from './useSupabase'

export function useVisionBoard() {
  const [items, setItems] = useState(() => loadVisionItems())
  const [surfacedItem, setSurfacedItem] = useState(null)
  const didFetch = useRef(false)

  // Persist to localStorage
  useEffect(() => {
    saveVisionItems(items)
  }, [items])

  // Fetch from Supabase on mount
  useEffect(() => {
    if (!supabase || didFetch.current) return
    didFetch.current = true
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('vision_board_items')
          .select('*')
          .eq('user_id', DEFAULT_USER_ID)
          .eq('is_active', true)
          .order('sort_order')

        if (error || !data || data.length === 0) return

        const mapped = data.map(row => ({
          id: row.id,
          mediaType: row.media_type,
          url: row.url,
          storagePath: row.storage_path,
          title: row.title,
          caption: row.caption,
          category: row.category_id,
          tags: row.tags || [],
          isActive: row.is_active,
          lastSurfacedAt: row.last_surfaced_at,
          surfaceCount: row.surface_count,
          sortOrder: row.sort_order,
          createdAt: row.created_at,
        }))
        setItems(mapped)
      } catch {
        // Silently fall back to localStorage
      }
    })()
  }, [])

  const addItem = useCallback((item) => {
    const newItem = {
      id: crypto.randomUUID(),
      mediaType: item.mediaType || 'quote',
      url: item.url || '',
      storagePath: item.storagePath || '',
      title: item.title || '',
      caption: item.caption || '',
      category: item.category || null,
      tags: item.tags || [],
      isActive: true,
      lastSurfacedAt: null,
      surfaceCount: 0,
      sortOrder: 0,
      createdAt: new Date().toISOString(),
    }
    setItems(prev => {
      const next = [...prev, { ...newItem, sortOrder: prev.length }]
      return next
    })
    return newItem
  }, [])

  const updateItem = useCallback((id, updates) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, ...updates } : item
    ))
  }, [])

  const deleteItem = useCallback((id) => {
    setItems(prev => prev.filter(item => item.id !== id))
  }, [])

  const reorderItems = useCallback((reorderedItems) => {
    setItems(reorderedItems.map((item, i) => ({ ...item, sortOrder: i })))
  }, [])

  const getItemsByCategory = useCallback((categorySlug) => {
    if (!categorySlug) return items.filter(i => i.isActive)
    return items.filter(i => i.isActive && i.category === categorySlug)
  }, [items])

  const surfaceItem = useCallback(() => {
    const active = items.filter(i => i.isActive)
    if (active.length === 0) {
      setSurfacedItem(null)
      return null
    }

    // Sort by last_surfaced_at (null first = never surfaced), then by surface_count ascending
    const sorted = [...active].sort((a, b) => {
      if (!a.lastSurfacedAt && b.lastSurfacedAt) return -1
      if (a.lastSurfacedAt && !b.lastSurfacedAt) return 1
      if (!a.lastSurfacedAt && !b.lastSurfacedAt) return a.surfaceCount - b.surfaceCount
      return new Date(a.lastSurfacedAt) - new Date(b.lastSurfacedAt)
    })

    const picked = sorted[0]
    const now = new Date().toISOString()

    setItems(prev => prev.map(item =>
      item.id === picked.id
        ? { ...item, lastSurfacedAt: now, surfaceCount: item.surfaceCount + 1 }
        : item
    ))

    const updated = { ...picked, lastSurfacedAt: now, surfaceCount: picked.surfaceCount + 1 }
    setSurfacedItem(updated)
    return updated
  }, [items])

  return {
    items: items.filter(i => i.isActive),
    addItem,
    updateItem,
    deleteItem,
    reorderItems,
    getItemsByCategory,
    surfaceItem,
    surfacedItem,
  }
}
