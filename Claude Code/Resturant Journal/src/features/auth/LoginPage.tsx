import { useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    })
    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
  }

  return (
    <div className="min-h-svh flex flex-col items-center justify-center p-6 bg-[#faf7f2]">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="text-4xl mb-2">💪</div>
          <h1
            className="text-2xl font-bold text-[#2c2c2c]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Restaurant Journal
          </h1>
          <p className="text-[#5a5a5a] mt-1 text-sm">Your personal dining memory</p>
        </div>

        {sent ? (
          <div className="bg-white rounded-[12px] p-6 border border-[#d0c4b0] text-center">
            <div className="text-3xl mb-3">📬</div>
            <p className="font-medium text-[#2c2c2c]">Check your email</p>
            <p className="text-[#5a5a5a] text-sm mt-1">
              We sent a magic link to <span className="font-medium text-[#2c2c2c]">{email}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-[12px] p-6 border border-[#d0c4b0]">
            <label className="block text-sm font-medium text-[#2c2c2c] mb-1.5">
              Email address
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-[8px] border border-[#d0c4b0] px-4 py-3 text-[#2c2c2c] placeholder:text-[#a0a0a0] focus:outline-none focus:ring-2 focus:ring-[#c1624f] focus:border-transparent"
            />
            {error && (
              <p className="text-red-500 text-sm mt-2">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full bg-[#c1624f] hover:bg-[#a8543d] disabled:opacity-60 text-white font-semibold rounded-[8px] py-3 transition-colors"
            >
              {loading ? 'Sending…' : 'Send magic link'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
