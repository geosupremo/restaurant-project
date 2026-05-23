import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../../lib/supabase'
import { queryKeys } from '../../../lib/queryKeys'
import type { Entry, EntryFilters } from '../../../types'

export function useEntries(filters?: EntryFilters) {
  return useQuery({
    queryKey: queryKeys.entries.list(filters),
    queryFn: async () => {
      let query = supabase
        .from('entries')
        .select('*, dishes(*), entry_photos(*)')
        .order('created_at', { ascending: false })

      if (filters?.search) {
        query = query.or(`restaurant_name.ilike.%${filters.search}%,quick_note.ilike.%${filters.search}%,full_notes.ilike.%${filters.search}%`)
      }
      if (filters?.cuisine) {
        query = query.contains('cuisine', [filters.cuisine])
      }
      if (filters?.city) {
        query = query.ilike('city', `%${filters.city}%`)
      }
      if (filters?.rating) {
        query = query.eq('rating', filters.rating)
      }
      if (filters?.price_range) {
        query = query.eq('price_range', filters.price_range)
      }
      if (filters?.is_draft !== undefined) {
        query = query.eq('is_draft', filters.is_draft)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Entry[]
    },
  })
}

export function useEntry(id: string) {
  return useQuery({
    queryKey: queryKeys.entries.detail(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('entries')
        .select('*, dishes(*), entry_photos(*)')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as Entry
    },
    enabled: !!id,
  })
}

export function useDeleteEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('entries').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.entries.all })
    },
  })
}

export function useUpdateEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Entry> }) => {
      const { error } = await supabase.from('entries').update(data).eq('id', id)
      if (error) throw error
    },
    onSuccess: (_,{ id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.entries.all })
      qc.invalidateQueries({ queryKey: queryKeys.entries.detail(id) })
    },
  })
}
