import { useNavigate, useParams } from 'react-router-dom'
import { useEntry, useDeleteEntry } from './hooks/useEntries'
import { getPhotoUrl } from '../../lib/storage'

const PRICE = ['', '$', '$$', '$$$', '$$$$']

export default function EntryDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: entry, isLoading } = useEntry(id ?? '')
  const deleteEntry = useDeleteEntry()

  async function handleDelete() {
    if (!confirm('Delete this entry?')) return
    await deleteEntry.mutateAsync(id!)
    navigate('/', { replace: true })
  }

  if (isLoading) {
    return (
      <div className="min-h-svh flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!entry) return null

  const stars = entry.rating ? '⭐'.repeat(entry.rating) : null

  return (
    <div className="flex flex-col min-h-svh bg-stone-50 pb-24">
      {/* Photos */}
      {entry.photos && entry.photos.length > 0 && (
        <div className="relative">
          <img src={getPhotoUrl(entry.photos[0].storage_path)}
            alt={entry.restaurant_name}
            className="w-full h-56 object-cover" />
          <button onClick={() => navigate(-1)}
            className="absolute top-12 left-4 bg-black/40 text-white rounded-full w-9 h-9 flex items-center justify-center text-sm backdrop-blur">
            ←
          </button>
        </div>
      )}

      {!entry.photos?.length && (
        <header className="sticky top-0 bg-stone-50/90 backdrop-blur px-4 pt-12 pb-3 z-10 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-stone-500 text-sm">← Back</button>
        </header>
      )}

      <div className="px-4 pt-5 space-y-5">
        {/* Title row */}
        <div>
          <div className="flex items-start gap-2">
            <h1 className="text-2xl font-bold text-stone-900 flex-1">{entry.restaurant_name}</h1>
            {entry.is_draft && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium shrink-0 mt-1">Draft</span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            {entry.city && <span className="text-stone-500 text-sm">📍 {entry.city}</span>}
            {stars && <span className="text-sm">{stars}</span>}
            {entry.price_range && <span className="text-stone-500 text-sm">{PRICE[entry.price_range]}</span>}
            <span className="text-stone-400 text-sm">
              {new Date(entry.visit_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>

        {/* Meta chips */}
        {(entry.mood || entry.occasion || (entry.cuisine?.length ?? 0) > 0) && (
          <div className="flex flex-wrap gap-2">
            {entry.mood && <span className="bg-stone-100 text-stone-600 rounded-full px-3 py-1 text-sm">{entry.mood}</span>}
            {entry.occasion && <span className="bg-stone-100 text-stone-600 rounded-full px-3 py-1 text-sm">{entry.occasion}</span>}
            {entry.cuisine?.map(c => (
              <span key={c} className="bg-orange-50 text-orange-700 rounded-full px-3 py-1 text-sm">{c}</span>
            ))}
          </div>
        )}

        {/* Companions */}
        {entry.companions?.length > 0 && (
          <div>
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-1">With</p>
            <p className="text-stone-700">{entry.companions.join(', ')}</p>
          </div>
        )}

        {/* Dishes */}
        {entry.dishes && entry.dishes.length > 0 && (
          <div>
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-2">Dishes</p>
            <div className="space-y-1">
              {entry.dishes.map(dish => (
                <div key={dish.id} className="flex items-center gap-2">
                  <span className="text-stone-700">🍽 {dish.name}</span>
                  {dish.rating && <span className="text-sm">{'⭐'.repeat(dish.rating)}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {entry.quick_note && (
          <div>
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-1">First impression</p>
            <p className="text-stone-700 italic">"{entry.quick_note}"</p>
          </div>
        )}

        {entry.full_notes && (
          <div>
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-1">Notes</p>
            <p className="text-stone-700 whitespace-pre-wrap">{entry.full_notes}</p>
          </div>
        )}

        {/* Extra photos */}
        {entry.photos && entry.photos.length > 1 && (
          <div className="grid grid-cols-3 gap-1.5">
            {entry.photos.slice(1).map(photo => (
              <img key={photo.id} src={getPhotoUrl(photo.storage_path)}
                alt="" className="w-full aspect-square object-cover rounded-xl" />
            ))}
          </div>
        )}
      </div>

      {/* Action bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 px-4 py-4 flex gap-3">
        {entry.is_draft && (
          <button onClick={() => navigate(`/entry/${entry.id}/edit`)}
            className="flex-1 bg-orange-500 text-white font-medium rounded-xl py-3">
            Flesh out entry
          </button>
        )}
        <button onClick={() => navigate(`/entry/${entry.id}/edit`)}
          className={`${entry.is_draft ? '' : 'flex-1'} border border-stone-200 text-stone-700 font-medium rounded-xl py-3 px-4`}>
          Edit
        </button>
        <button onClick={handleDelete}
          className="border border-red-100 text-red-500 font-medium rounded-xl py-3 px-4">
          Delete
        </button>
      </div>
    </div>
  )
}
