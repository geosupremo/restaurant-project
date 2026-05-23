import { useState } from 'react'
import { Drawer } from 'vaul'
import { useQueryClient } from '@tanstack/react-query'
import { useGeolocation } from '../../hooks/useGeolocation'
import { supabase } from '../../lib/supabase'
import { queryKeys } from '../../lib/queryKeys'

const MOODS = ['😊 Casual', '🎉 Celebratory', '❤️ Romantic', '🧘 Solo', '💼 Business']

interface Props {
  open: boolean
  onClose: () => void
}

export default function QuickCaptureDrawer({ open, onClose }: Props) {
  const qc = useQueryClient()
  const geo = useGeolocation()
  const [restaurant, setRestaurant] = useState('')
  const [dish, setDish] = useState('')
  const [rating, setRating] = useState<number | null>(null)
  const [mood, setMood] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!restaurant.trim()) return
    setSaving(true)
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { setSaving(false); return }

    const today = new Date().toISOString().slice(0, 10)
    const { error } = await supabase.from('entries').insert({
      user_id: session.user.id,
      restaurant_name: restaurant.trim(),
      visit_date: today,
      rating,
      mood: mood?.split(' ')[1]?.toLowerCase() ?? null,
      quick_note: note.slice(0, 280) || null,
      latitude: geo.coords?.latitude ?? null,
      longitude: geo.coords?.longitude ?? null,
      is_draft: true,
      cuisine: [],
      companions: [],
    })

    if (!error && dish.trim()) {
      const { data: entry } = await supabase
        .from('entries')
        .select('id')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      if (entry) {
        await supabase.from('dishes').insert({ entry_id: entry.id, name: dish.trim() })
      }
    }

    setSaving(false)
    if (!error) {
      qc.invalidateQueries({ queryKey: queryKeys.entries.all })
      setRestaurant(''); setDish(''); setRating(null); setMood(null); setNote('')
      onClose()
    }
  }

  return (
    <Drawer.Root open={open} onOpenChange={v => !v && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl px-4 pb-8 pt-3 shadow-xl max-h-[90svh] overflow-y-auto">
          <div className="w-10 h-1 bg-stone-200 rounded-full mx-auto mb-5" />
          <Drawer.Title className="text-lg font-semibold text-stone-900 mb-4">
            Quick Capture
          </Drawer.Title>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Restaurant *</label>
              <input
                value={restaurant}
                onChange={e => setRestaurant(e.target.value)}
                placeholder="Where are you?"
                className="mt-1 w-full rounded-xl border border-stone-200 px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">What did you order?</label>
              <input
                value={dish}
                onChange={e => setDish(e.target.value)}
                placeholder="Dish name"
                className="mt-1 w-full rounded-xl border border-stone-200 px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Rating</label>
              <div className="flex gap-2 mt-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    onClick={() => setRating(rating === n ? null : n)}
                    className={`text-2xl transition-transform active:scale-110 ${rating !== null && n <= rating ? 'opacity-100' : 'opacity-30'}`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Mood</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {MOODS.map(m => (
                  <button
                    key={m}
                    onClick={() => setMood(mood === m ? null : m)}
                    className={`rounded-full px-3 py-1.5 text-sm border transition-colors ${
                      mood === m
                        ? 'bg-orange-500 border-orange-500 text-white'
                        : 'border-stone-200 text-stone-700 bg-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Note</label>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                maxLength={280}
                rows={3}
                placeholder="First impressions…"
                className="mt-1 w-full rounded-xl border border-stone-200 px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
              />
              <p className="text-right text-xs text-stone-400">{note.length}/280</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={geo.capture}
                disabled={geo.loading}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm border transition-colors ${
                  geo.coords
                    ? 'border-green-400 text-green-700 bg-green-50'
                    : 'border-stone-200 text-stone-600 bg-white'
                }`}
              >
                <span>📍</span>
                <span>{geo.loading ? 'Locating…' : geo.coords ? 'Location captured' : 'Capture location'}</span>
              </button>
              {geo.error && <p className="text-xs text-red-400">{geo.error}</p>}
            </div>

            <button
              onClick={handleSave}
              disabled={!restaurant.trim() || saving}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-medium rounded-xl py-3.5 transition-colors"
            >
              {saving ? 'Saving…' : 'Save draft'}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
