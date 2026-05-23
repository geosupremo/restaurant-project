import { useNavigate } from 'react-router-dom'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col min-h-svh bg-[#faf7f2]">
      {/* Navbar */}
      <nav className="bg-white border-b border-[#d0c4b0] h-16 flex items-center justify-between px-10 shrink-0">
        <span className="font-bold text-[#2c2c2c] text-[18px]" style={{ fontFamily: "'Playfair Display', serif" }}>
          Restaurant Journal
        </span>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 rounded-[6px] text-[#c1624f] text-sm font-medium"
          >
            Log In
          </button>
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 rounded-[6px] bg-[#c1624f] text-white text-sm font-medium"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center gap-5 px-10 pt-24 pb-20 bg-[#faf7f2]">
        <div className="w-[60px] h-[60px] rounded-[12px] bg-[#e8dfd0]" />
        <h1
          className="text-[56px] font-bold text-[#2c2c2c] text-center leading-[1.15]"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Your dining story<br />starts here
        </h1>
        <p className="text-[18px] text-[#5a5a5a] text-center leading-relaxed">
          Keep track of every memorable meal, rate restaurants,<br />
          and build your personal culinary story.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="mt-1 px-7 py-3.5 bg-[#c1624f] text-white text-base font-semibold rounded-[8px]"
        >
          Log In To Get Started
        </button>
      </section>

      {/* Photo Strip */}
      <section className="flex gap-2.5 px-10 bg-[#faf7f2] shrink-0 overflow-hidden">
        {[140, 120, 155, 130, 145, 125, 135].map((w, i) => (
          <div
            key={i}
            className="h-[180px] rounded-[8px] bg-[#d0c4b0] shrink-0"
            style={{ width: w }}
          />
        ))}
      </section>

      {/* Features */}
      <section className="bg-[#faf7f2] px-[60px] py-[72px]">
        <div className="grid grid-cols-3 gap-6">
          {[
            {
              icon: '★',
              title: 'Rate & Review',
              desc: 'Give every restaurant a star rating and write detailed notes about your experience and each dish.',
            },
            {
              icon: '📅',
              title: 'Track Visits',
              desc: "Log each visit with the date, what you ordered, and whether you'd return. Never forget a meal.",
            },
            {
              icon: '🗺️',
              title: 'Build Your Food Map',
              desc: "Build a personal archive of every restaurant you've ever visited — a lifelong culinary record.",
            },
          ].map(({ icon, title, desc }) => (
            <div
              key={title}
              className="bg-white border border-[#d0c4b0] rounded-[12px] p-7 flex flex-col gap-3"
            >
              <span className="text-[28px] text-[#2c2c2c] leading-none">{icon}</span>
              <h3
                className="text-[20px] font-bold text-[#2c2c2c]"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {title}
              </h3>
              <p className="text-sm text-[#5a5a5a] leading-[1.55]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#e8dfd0] flex items-center justify-center px-10 py-7 mt-auto">
        <p className="text-[13px] text-[#5a5a5a] text-center">
          © 2025 Restaurant Journal. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
