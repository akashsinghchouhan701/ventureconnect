'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient, type Profile, type Startup } from '@/lib/supabase'
import Navbar from './Navbar'

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 7 ? 'score-high' : score >= 4 ? 'score-mid' : 'score-low'
  const label = score >= 7 ? '🔥 Hot' : score >= 4 ? '👀 Watch' : '⚠️ Early'
  return (
    <span className={cls} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
      {label} · {score}/10
    </span>
  )
}

export default function InvestorDashboard({ profile }: { profile: Profile }) {
  const router = useRouter()
  const [startups, setStartups] = useState<Startup[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'score' | 'date'>('score')

  const INDUSTRIES = ['All', 'SaaS', 'FinTech', 'HealthTech', 'EdTech', 'E-commerce', 'AI/ML', 'Climate', 'Logistics', 'Consumer', 'Other']

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('startups')
        .select('*, profiles(email)')
        .order(sortBy === 'score' ? 'ai_score' : 'created_at', { ascending: false })
      setStartups(data || [])
      setLoading(false)
    }
    fetch()
  }, [sortBy])

  const filtered = filter === 'All' ? startups : startups.filter(s => s.industry === filter)
  const scored = [...filtered.filter(s => s.ai_score !== null), ...filtered.filter(s => s.ai_score === null)]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar profile={profile} />
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Deal Flow</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
            AI-scored startups sorted by investment attractiveness.
          </p>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total Startups', value: startups.length, icon: '🏢' },
            { label: 'AI Analyzed', value: startups.filter(s => s.ai_score !== null).length, icon: '✨' },
            { label: 'High Score (7+)', value: startups.filter(s => s.ai_score !== null && s.ai_score >= 7).length, icon: '🔥' },
          ].map(stat => (
            <div key={stat.label} className="card" style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{stat.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 2 }}>{stat.value}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {INDUSTRIES.map(ind => (
              <button key={ind} onClick={() => setFilter(ind)} style={{
                padding: '5px 12px', borderRadius: 20, fontSize: 13, cursor: 'pointer',
                border: filter === ind ? '1px solid var(--accent)' : '1px solid var(--border-light)',
                background: filter === ind ? 'var(--accent-glow)' : 'transparent',
                color: filter === ind ? 'var(--accent-light)' : 'var(--text-secondary)',
                transition: 'all 0.2s', fontWeight: filter === ind ? 600 : 400,
              }}>{ind}</button>
            ))}
          </div>
          <select className="input" style={{ width: 'auto', padding: '6px 12px', fontSize: 13 }}
            value={sortBy} onChange={e => setSortBy(e.target.value as 'score' | 'date')}>
            <option value="score">Sort: AI Score</option>
            <option value="date">Sort: Newest</option>
          </select>
        </div>

        {/* Startups Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto', borderTopColor: 'var(--accent)', borderColor: 'var(--border-light)' }} />
          </div>
        ) : scored.length === 0 ? (
          <div className="card" style={{ padding: 60, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <p style={{ color: 'var(--text-secondary)' }}>No startups in this category yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: 16 }}>
            {scored.map((s, i) => (
              <div key={s.id} className="card animate-fade-up" style={{
                padding: 24, cursor: 'pointer', animationDelay: `${i * 0.04}s`,
              }} onClick={() => router.push(`/startup/${s.id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div>
                    <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{s.startup_name}</h3>
                    <span style={{
                      background: 'var(--bg)', border: '1px solid var(--border)',
                      borderRadius: 6, padding: '2px 8px', fontSize: 12, color: 'var(--text-secondary)',
                    }}>{s.industry}</span>
                  </div>
                  {s.ai_score !== null ? <ScoreBadge score={s.ai_score} /> : (
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Not analyzed</span>
                  )}
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 14, lineHeight: 1.5 }}>
                  {s.problem.length > 100 ? s.problem.slice(0, 100) + '...' : s.problem}
                </p>

                {s.ai_pitch && (
                  <div style={{
                    background: 'rgba(99,102,241,0.05)', borderRadius: 8, padding: '10px 12px',
                    border: '1px solid rgba(99,102,241,0.15)', marginBottom: 14,
                  }}>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, fontStyle: 'italic' }}>
                      "{s.ai_pitch.length > 120 ? s.ai_pitch.slice(0, 120) + '...' : s.ai_pitch}"
                    </p>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--green)' }}>
                    ${parseInt(s.funding_needed as unknown as string).toLocaleString()} sought
                  </span>
                  <span style={{ color: 'var(--accent-light)', fontSize: 13, fontWeight: 500 }}>
                    View details →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
