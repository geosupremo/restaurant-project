export default function SearchPage() {
  return (
    <div className="flex flex-col flex-1">
      <header className="sticky top-0 bg-stone-50/90 backdrop-blur px-4 pt-12 pb-3 z-10">
        <h1 className="text-xl font-semibold text-stone-900">Search</h1>
      </header>
      <main className="flex-1 px-4 py-4">
        <input
          placeholder="Search restaurants or notes…"
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        <p className="text-stone-400 text-sm text-center mt-12">Start typing to search your journal.</p>
      </main>
    </div>
  )
}
