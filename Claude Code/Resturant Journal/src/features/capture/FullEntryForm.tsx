import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useEntry } from '../entries/hooks/useEntries'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../lib/queryKeys'

const MOODS = ['😊 Casual', '🎉 Celebratory', '❤️ Romantic', '🧘 Solo', '💼 Business']
const CUISINES = ['Italian', 'Japanese', 'Mexican', 'Chinese', 'Indian', 'Thai', 'French', 'American', 'Mediterranean', 'Korean']

export default function FullEntryForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const isEdit = !!id
  const { data: existing } = useEntry(id ?? '')

  const [restaurantName, setRestaurantName] = useState('')
  const [city, setCity] = useState('')
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10))
  const [rating, setRating] = useState<number | null>(null)
  const [priceRange, setPriceRange] = useState<number | null>(null)
  const [mood, setMood] = useState<string | null>(null)
  const [occasion, setOccasion] = useState('')
  const [companions, setCompanions] = useState('')
  const [cuisine, setCuisine] = useState<string[]>([])
  const [quickNote, setQuickNote] = useState('')
  const [fullNotes, setFullNotes] = useState('')
  const [dishes, setDishes] = useState<string[]>([''])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (existing) {
      setRestaurantName(existing.restaurant_name)
      setCity(existing.city ?? '')
      setVisitDate(existing.visit_date)
      setRating(existing.rating)
      setPriceRange(existing.price_range)
      const moodMatch = MOODS.find(m => m.toLowerCase().includes(existing.mood ?? ''))
      setMood(moodMatch ?? null)
      setOccasion(existing.occasion ?? '')
      setCompanions((existing.companions ?? []).join(', '))
      setCuisine(existing.cuisine ?? [])
      setQuickNote(existing.quick_note ?? '')
      setFullNotes(existing.full_notes ?? '')
      setDishes(existing.dishes?.map(d => d.name) ?? [''])
    }
  }, [existing])

  async function handleSave(asDraft: boolean) {
    if (!restaurantName.trim()) return
    setSaving(true)

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { setSaving(false); return }

    const payload = {
      restaurant_name: restaurantName.trim(),
      city: city.trim() || null,
      visit_date: visitDate,
      rating,
      price_range: priceRange,
      mood: mood ? mood.split(' ').slice(1).join(' ').toLowerCase() : null,
      occasion: occasion.trim() || null,
      companions: companions.split(',').map(s => s.trim()).filter(Boolean),
      cuisine,
      quick_note: quickNote.slice(0, 280) || null,
      full_notes: fullNotes || null,
      is_draft: asDraft,
      user_id: session.user.id,
    }

    let entryId = id

    if (isEdit) {
      const { error } = await supabase.from('entries').update(payload).eq('id', id)
      if (error) { setSaving(false); return }
    } else {
      const { data, error } = await supabase.from('entries').insert(payload).select('id').single()
      if (error || !data) { setSaving(false); return }
      entryId = data.id
    }

    // Sync dishes
    if (entryId) {
      await supabase.from('dishes').delete().eq('entry_id', entryId)
      const validDishes = dishes.filter(d => d.trim())
      if (validDishes.length > 0) {
        await supabase.from('dishes').insert(validDishes.map(name => ({ entry_id: entryId, name: name.trim() })))
      }
    }

    qc.invalidateQueries({ queryKey: queryKeys.entries.all })
    setSaving(false)
    navigate(entryId ? `/entry/${entryId}` : '/')
  }

  return (
    <div className="flex flex-col min-h-svh bg-stone-50">
      <header className="sticky top-0 bg-stone-50/90 backdrop-blur px-4 pt-12 pb-3 z-10 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-stone-500 text-sm">← Back</button>
        <h1 className="text-lg font-semibold text-stone-900 flex-1">
          {isEdit ? 'Edit Entry' : 'New Entry'}
        </h1>
      </header>

      <div className="flex-1 px-4 py-4 space-y-5 pb-32">
        {/* Restaurant */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Restaurant *</label>
          <input value={restaurantName} onChange={e => setRestaurantName(e.target.value)}
            placeholder="Restaurant name" className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>

        {/* City + Date */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">City</label>
            <input value={city} onChange={e => setCity(e.target.value)}
              placeholder="City" className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
          <div>
            <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Date</label>
            <input type="date" value={visitDate} onChange={e => setVisitDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
        </div>

        {/* Rating */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Rating</label>
          <div className="flex gap-3 mt-2">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} onClick={() => setRating(rating === n ? null : n)}
                className={`text-2xl transition-transform active:scale-110 ${rating !== null && n <= rating ? 'opacity-100' : 'opacity-25'}`}>
                ⭐
              </button>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Price Range</label>
          <div className="flex gap-2 mt-2">
            {[['1','$'],['2','$$'],['3','$$$'],['4','$$$$']].map(([val, label]) => (
              <button key={val} onClick={() => setPriceRange(priceRange === Number(val) ? null : Number(val))}
                className={`rounded-xl px-3 py-2 text-sm border transition-colors ${priceRange === Number(val) ? 'bg-orange-500 border-orange-500 text-white' : 'border-stone-200 bg-white text-stone-700'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mood */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Mood</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {MOODS.map(m => (
              <button key={m} onClick={() => setMood(mood === m ? null : m)}
                className={`rounded-full px-3 py-1.5 text-sm border transition-colors ${mood === m ? 'bg-orange-500 border-orange-500 text-white' : 'border-stone-200 bg-white text-stone-700'}`}>
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Cuisine */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Cuisine</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {CUISINES.map(c => (
              <button key={c} onClick={() => setCuisine(cuisine.includes(c) ? cuisine.filter(x => x !== c) : [...cuisine, c])}
                className={`rounded-full px-3 py-1.5 text-sm border transition-colors ${cuisine.includes(c) ? 'bg-orange-500 border-orange-500 text-white' : 'border-stone-200 bg-white text-stone-700'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Dishes */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Dishes</label>
          <div className="space-y-2 mt-1">
            {dishes.map((dish, i) => (
              <div key={i} className="flex gap-2">
                <input value={dish} onChange={e => { const d = [...dishes]; d[i] = e.target.value; setDishes(d) }}
                  placeholder={`Dish ${i + 1}`}
                  className="flex-1 rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400" />
                {dishes.length > 1 && (
                  <button onClick={() => setDishes(dishes.filter((_, j) => j !== i))}
                    className="text-stone-400 px-2">✕</button>
                )}
              </div>
            ))}
            <button onClick={() => setDishes([...dishes, ''])}
              className="text-sm text-orange-500 font-medium">+ Add dish</button>
          </div>
        </div>

        {/* Companions */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Who were you with?</label>
          <input value={companions} onChange={e => setCompanions(e.target.value)}
            placeholder="Names, comma-separated"
            className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>

        {/* Occasion */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Occasion</label>
          <input value={occasion} onChange={e => setOccasion(e.target.value)}
            placeholder="Birthday, date night, work lunch…"
            className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400" />
        </div>

        {/* Quick note */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Quick note</label>
          <textarea value={quickNote} onChange={e => setQuickNote(e.target.value)}
            maxLength={280} rows={2} placeholder="One-liner first impression…"
            className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
          <p className="text-right text-xs text-stone-400">{quickNote.length}/280</p>
        </div>

        {/* Full notes */}
        <div>
          <label className="text-xs font-medium text-stone-500 uppercase tracking-wide">Full notes</label>
          <textarea value={fullNotes} onChange={e => setFullNotes(e.target.value)}
            rows={5} placeholder="Tell the full story…"
            className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 px-4 py-4 flex gap-3">
        <button onClick={() => handleSave(true)} disabled={!restaurantName.trim() || saving}
          className="flex-1 border border-stone-200 text-stone-700 font-medium rounded-xl py-3 disabled:opacity-50 transition-colors">
          Save draft
        </button>
        <button onClick={() => handleSave(false)} disabled={!restaurantName.trim() || saving}
          className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-medium rounded-xl py-3 transition-colors">
          {saving ? 'Saving…' : 'Post entry'}
        </button>
      </div>
    </div>
  )
}
