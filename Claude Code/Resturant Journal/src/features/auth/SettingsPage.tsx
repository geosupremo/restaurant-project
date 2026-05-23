import { supabase } from '../../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function SettingsPage() {
  const navigate = useNavigate()

  async function handleSignOut() {
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex flex-col flex-1">
      <header className="sticky top-0 bg-stone-50/90 backdrop-blur px-4 pt-12 pb-3 z-10">
        <h1 className="text-xl font-semibold text-stone-900">Settings</h1>
      </header>
      <main className="flex-1 px-4 py-4 space-y-3">
        <button
          onClick={handleSignOut}
          className="w-full text-left bg-white border border-stone-100 rounded-2xl px-4 py-4 text-red-500 font-medium shadow-sm active:opacity-70"
        >
          Sign out
        </button>
      </main>
    </div>
  )
}
