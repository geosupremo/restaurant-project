export default function MapPage() {
  return (
    <div className="flex flex-col flex-1">
      <header className="sticky top-0 bg-stone-50/90 backdrop-blur px-4 pt-12 pb-3 z-10">
        <h1 className="text-xl font-semibold text-stone-900">Map</h1>
      </header>
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-3">🗺️</div>
          <p className="text-stone-400 text-sm">Map view coming soon.<br />Log entries with location to see them here.</p>
        </div>
      </main>
    </div>
  )
}
