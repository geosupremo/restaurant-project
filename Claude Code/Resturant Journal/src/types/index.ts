export interface Profile {
  id: string
  display_name: string | null
  avatar_url: string | null
  created_at: string
}

export interface Entry {
  id: string
  user_id: string
  restaurant_name: string
  city: string | null
  latitude: number | null
  longitude: number | null
  cuisine: string[]
  price_range: 1 | 2 | 3 | 4 | null
  visit_date: string
  rating: 1 | 2 | 3 | 4 | 5 | null
  mood: string | null
  occasion: string | null
  companions: string[]
  quick_note: string | null
  full_notes: string | null
  is_draft: boolean
  created_at: string
  updated_at: string
  dishes?: Dish[]
  photos?: EntryPhoto[]
}

export interface Dish {
  id: string
  entry_id: string
  name: string
  rating: 1 | 2 | 3 | 4 | 5 | null
  notes: string | null
}

export interface EntryPhoto {
  id: string
  entry_id: string
  storage_path: string
  caption: string | null
  sort_order: number
  created_at: string
}

export interface Tag {
  id: string
  user_id: string
  label: string
}

export type Mood = 'celebratory' | 'casual' | 'romantic' | 'solo' | 'business'
export type PriceRange = 1 | 2 | 3 | 4

export interface EntryFilters {
  search?: string
  cuisine?: string
  city?: string
  rating?: number
  price_range?: PriceRange
  is_draft?: boolean
}
