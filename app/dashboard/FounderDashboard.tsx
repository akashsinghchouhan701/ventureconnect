'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient, type Profile, type Startup } from '@/lib/supabase'
import Navbar from './Navbar'

const INDUSTRIES = ['SaaS', 'FinTech', 'HealthTech', 'EdTech', 'E-commerce', 'AI/ML', 'Climate', 'Logistics', 'Consumer', 'Other']

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 7 ? 'score-high' : score >= 4 ? 'score-mid' : 'score-low'
  return (
    <span className={cls} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
      ★ {score}/10
    </span>
  )
}

export default function FounderDashboard({ profile }: { profile: Profile }) {
  const router = useRouter()
  const [startups, setStartups] = useState<Startup[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [generatingId, setGeneratingId] = useState<string | null>(null)

  const [form, setForm] = useState({
    startup_name: '', industry: 'SaaS', problem: '', solution: '', funding_needed: ''
  })

  const supabase = createClient()

  const fetchStartups = async () => {
    const { data } = await supabase
      .from('startups')
      .select('*')
      .eq('founder_id', profile.id)
      .order('created_at', { ascending: false })
    setStartups(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchStartups() }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    const { data, error } = await supabase.from('startups').insert({
      founder_id: profile.id,
      startup_name: form.startup_name,
      industry: form.industry,
      problem: form.problem,
      solution: form.solution,
      funding_needed: parseFloat(form.funding_needed),
    }).select().single()

    if (!error && data) {
      setStartups(prev => [data, ...prev])
      setForm({ startup_name: '', industry: 'SaaS', problem: '', solution: '', funding_needed: '' })
      setShowForm(false)
    }
    setSubmitting(false)
  }

  const generatePitch = async (startup: Startup) => {
    setGeneratingId(startup.id)
    try {
      const res = await fetch('/api/generate-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startupId: startup.id, startup }),
      })
      const data = await res.json()
      if (data.success) {
        setStartups(prev => prev.map(s => s.id === startup.id ? { ...s, ...data.startup } : s))
      }
    } finally {
      setGeneratingId(null)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar profile={profile} />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 36 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>My Startups</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
              Create your startup profile and generate AI-powered investor pitches.
            </p>
          </div>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ New Startup'}
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="card animate-fade-up" style={{ padding: 28, marginBottom: 32 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Add Your Startup</h2>
            <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="label">Startup Name</label>
                <input className="input" placeholder="e.g. Acme AI" required
                  value={form.startup_name} onChange={e => setForm(p => ({ ...p, startup_name: e.target.value }))} />
              </div>
              <div>
                <label className="label">Industry</label>
                <select className="input" value={form.industry}
                  onChange={e => setForm(p => ({ ...p, industry: e.target.value }))}>
                  {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Funding Needed (USD)</label>
                <input className="input" type="number" placeholder="500000" required
                  value={form.funding_needed} onChange={e => setForm(p => ({ ...p, funding_needed: e.target.value }))} />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="label">Problem You're Solving</label>
                <textarea className="input" rows={3} placeholder="Describe the core problem..." required
                  value={form.problem} onChange={e => setForm(p => ({ ...p, problem: e.target.value }))}
                  style={{ resize: 'vertical' }} />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="label">Your Solution</label>
                <textarea className="input" rows={3} placeholder="Describe your solution..." required
                  value={form.solution} onChange={e => setForm(p => ({ ...p, solution: e.target.value }))}
                  style={{ resize: 'vertical' }} />
              </div>
              <div style={{ gridColumn: 'span 2', display: 'flex', gap: 12 }}>
                <button className="btn-primary" type="submit" disabled={submitting}>
                  {submitting ? <span className="spinner" /> : null}
                  {submitting ? 'Saving...' : 'Save Startup'}
                </button>
                <button className="btn-secondary" type="button" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Startups List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto', borderTopColor: 'var(--accent)', borderColor: 'var(--border-light)' }} />
          </div>
        ) : startups.length === 0 ? (
          <div className="card" style={{ padding: 60, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🚀</div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No startups yet</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Create your first startup to get an AI-generated pitch.</p>
            <button className="btn-primary" onClick={() => setShowForm(true)}>+ Add Startup</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {startups.map((s, i) => (
              <div key={s.id} className="card animate-fade-up" style={{
                padding: 24, animationDelay: `${i * 0.05}s`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <h3 style={{ fontSize: 18, fontWeight: 700 }}>{s.startup_name}</h3>
                      <span style={{
                        background: 'var(--bg)', border: '1px solid var(--border-light)',
                        borderRadius: 6, padding: '2px 8px', fontSize: 12, color: 'var(--text-secondary)',
                      }}>{s.industry}</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      Seeking ${parseInt(s.funding_needed as unknown as string).toLocaleString()}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    {s.ai_score && <ScoreBadge score={s.ai_score} />}
                    <button
                      className="btn-primary"
                      style={{ fontSize: 13, padding: '8px 14px' }}
                      onClick={() => generatePitch(s)}
                      disabled={generatingId === s.id}
                    >
                      {generatingId === s.id ? <><span className="spinner" /> Generating...</> : '✨ ' + (s.ai_pitch ? 'Regenerate Pitch' : 'Generate AI Pitch')}
                    </button>
                    <button className="btn-secondary" style={{ fontSize: 13, padding: '8px 14px' }}
                      onClick={() => router.push(`/startup/${s.id}`)}>
                      View →
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                  <div style={{ background: 'var(--bg)', borderRadius: 8, padding: '12px 14px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Problem</div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{s.problem}</p>
                  </div>
                  <div style={{ background: 'var(--bg)', borderRadius: 8, padding: '12px 14px', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Solution</div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{s.solution}</p>
                  </div>
                </div>

                {s.ai_pitch && (
                  <div style={{
                    background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)',
                    borderRadius: 8, padding: '14px 16px',
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
                      ✨ AI Elevator Pitch
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6 }}>{s.ai_pitch}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
