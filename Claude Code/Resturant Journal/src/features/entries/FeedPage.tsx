import { useState } from 'react'
import QuickCaptureDrawer from '../capture/QuickCaptureDrawer'
import EntryCard from '../../components/EntryCard'
import { useEntries } from './hooks/useEntries'

export default function FeedPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { data: entries, isLoading } = useEntries()

  return (
    <div className="flex flex-col flex-1">
      <header className="sticky top-0 bg-stone-50/90 backdrop-blur px-4 pt-12 pb-3 z-10">
        <h1 className="text-xl font-semibold text-stone-900">Your Journal</h1>
      </header>

      <main className="flex-1 px-4 py-2 space-y-3">
        {isLoading && (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && entries?.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="text-5xl mb-3">🍜</div>
            <p className="text-stone-500 text-sm">No entries yet.<br />Tap + to log your first meal.</p>
          </div>
        )}

        {entries?.map(entry => (
          <EntryCard key={entry.id} entry={entry} />
        ))}
      </main>

      <button
        onClick={() => setDrawerOpen(true)}
        aria-label="Quick capture"
        className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-orange-500 text-white text-2xl shadow-lg flex items-center justify-center active:scale-95 transition-transform z-20"
      >
        +
      </button>

      <QuickCaptureDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  )
}
