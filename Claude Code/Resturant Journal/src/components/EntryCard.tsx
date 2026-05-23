import { useNavigate } from 'react-router-dom'
import type { Entry } from '../types'
import { getPhotoUrl } from '../lib/storage'

const PRICE = ['', '$', '$$', '$$$', '$$$$']

interface Props {
  entry: Entry
}

export default function EntryCard({ entry }: Props) {
  const navigate = useNavigate()
  const photo = entry.photos?.[0]
  const stars = entry.rating ? '⭐'.repeat(entry.rating) : null

  return (
    <button
      onClick={() => navigate(`/entry/${entry.id}`)}
      className="w-full text-left bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden active:scale-[0.98] transition-transform"
    >
      {photo && (
        <img
          src={getPhotoUrl(photo.storage_path)}
          alt={entry.restaurant_name}
          className="w-full h-36 object-cover"
        />
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-stone-900 truncate">{entry.restaurant_name}</h3>
              {entry.is_draft && (
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium shrink-0">
                  Draft
                </span>
              )}
            </div>
            {entry.city && (
              <p className="text-xs text-stone-400 mt-0.5">{entry.city}</p>
            )}
          </div>
          <div className="text-right shrink-0">
            {stars && <div className="text-sm">{stars}</div>}
            {entry.price_range && (
              <div className="text-xs text-stone-400">{PRICE[entry.price_range]}</div>
            )}
          </div>
        </div>

        {entry.dishes && entry.dishes.length > 0 && (
          <p className="text-sm text-stone-500 mt-2">
            {entry.dishes.map(d => d.name).join(', ')}
          </p>
        )}

        {(entry.quick_note || entry.full_notes) && (
          <p className="text-sm text-stone-600 mt-2 line-clamp-2">
            {entry.quick_note || entry.full_notes}
          </p>
        )}

        <p className="text-xs text-stone-400 mt-3">
          {new Date(entry.visit_date).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
          })}
        </p>
      </div>
    </button>
  )
}
