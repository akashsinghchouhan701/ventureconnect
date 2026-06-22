'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient, type Startup, type Profile } from '@/lib/supabase'
import Navbar from '@/app/dashboard/Navbar'

function ScoreMeter({ score }: { score: number }) {
  const color = score >= 7 ? '#10b981' : score >= 4 ? '#f59e0b' : '#ef4444'
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Investment Score</span>
        <span style={{ fontSize: 22, fontWeight: 800, color }}>{score}/10</span>
      </div>
      <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: 4,
          background: `linear-gradient(90deg, ${color}, ${color}aa)`,
          width: `${score * 10}%`, transition: 'width 1s ease',
        }} />
      </div>
    </div>
  )
}

export default function StartupDetail() {
  const router = useRouter()
  const params = useParams()
  const [startup, setStartup] = useState<Startup | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }

      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(prof)

      const { data: s } = await supabase
        .from('startups')
        .select('*, profiles(email, role)')
        .eq('id', params.id)
        .single()
      setStartup(s)
      setLoading(false)
    }
    init()
  }, [params.id, router])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner" style={{ width: 32, height: 32, borderTopColor: 'var(--accent)', borderColor: 'var(--border-light)' }} />
    </div>
  )

  if (!startup || !profile) return null

  const analysis = startup.ai_analysis
  const founderEmail = (startup.profiles as unknown as { email: string })?.email

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar profile={profile} />
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '40px 24px' }}>

        {/* Back */}
        <button className="btn-secondary" onClick={() => router.push('/dashboard')}
          style={{ marginBottom: 28, fontSize: 13, padding: '7px 14px' }}>
          ← Back to Dashboard
        </button>

        {/* Hero */}
        <div className="card animate-fade-up" style={{ padding: 32, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <h1 style={{ fontSize: 26, fontWeight: 800 }}>{startup.startup_name}</h1>
                <span style={{
                  background: 'var(--bg)', border: '1px solid var(--border-light)',
                  borderRadius: 8, padding: '3px 10px', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500,
                }}>{startup.industry}</span>
              </div>
              <p style={{ color: '#10b981', fontSize: 18, fontWeight: 700 }}>
                ${parseInt(startup.funding_needed as unknown as string).toLocaleString()} Sought
              </p>
            </div>
            {startup.ai_score && (
              <div style={{
                background: startup.ai_score >= 7 ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                border: `1px solid ${startup.ai_score >= 7 ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                borderRadius: 12, padding: '16px 24px', textAlign: 'center',
              }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: startup.ai_score >= 7 ? '#10b981' : '#f59e0b' }}>
                  {startup.ai_score}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>AI SCORE</div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <div className="card" style={{ padding: 24 }}>
            <div className="label" style={{ marginBottom: 10 }}>🔥 The Problem</div>
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.7, fontSize: 14 }}>{startup.problem}</p>
          </div>
          <div className="card" style={{ padding: 24 }}>
            <div className="label" style={{ marginBottom: 10 }}>💡 The Solution</div>
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.7, fontSize: 14 }}>{startup.solution}</p>
          </div>
        </div>

        {/* AI Analysis */}
        {analysis && (
          <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Elevator Pitch */}
            <div className="card" style={{
              padding: 28,
              background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.05))',
              borderColor: 'rgba(99,102,241,0.3)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <span style={{ fontSize: 18 }}>✨</span>
                <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--accent-light)' }}>AI Elevator Pitch</span>
              </div>
              <p style={{ fontSize: 16, lineHeight: 1.8, color: 'var(--text-primary)', fontStyle: 'italic' }}>
                "{analysis.elevatorPitch}"
              </p>
            </div>

            {/* Investor Summary */}
            <div className="card" style={{ padding: 28 }}>
              <div className="label" style={{ marginBottom: 12 }}>📊 Investor Summary</div>
              <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text-secondary)' }}>{analysis.investorSummary}</p>
            </div>

            {/* Strengths & Risks */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div className="card" style={{ padding: 24 }}>
                <div className="label" style={{ marginBottom: 14, color: '#10b981' }}>✅ Strengths</div>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {analysis.strengths?.map((s, i) => (
                    <li key={i} style={{
                      display: 'flex', gap: 10, fontSize: 13, lineHeight: 1.5,
                      color: 'var(--text-secondary)',
                    }}>
                      <span style={{ color: '#10b981', flexShrink: 0, marginTop: 1 }}>→</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card" style={{ padding: 24 }}>
                <div className="label" style={{ marginBottom: 14, color: '#ef4444' }}>⚠️ Risks</div>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {analysis.risks?.map((r, i) => (
                    <li key={i} style={{
                      display: 'flex', gap: 10, fontSize: 13, lineHeight: 1.5,
                      color: 'var(--text-secondary)',
                    }}>
                      <span style={{ color: '#ef4444', flexShrink: 0, marginTop: 1 }}>→</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Score meter */}
            <div className="card" style={{ padding: 28 }}>
              <ScoreMeter score={analysis.investmentScore} />
            </div>
          </div>
        )}

        {/* Contact Founder */}
        <div className="card" style={{
          padding: 28, marginTop: 20,
          background: 'linear-gradient(135deg, rgba(16,185,129,0.05), rgba(6,95,70,0.05))',
          borderColor: 'rgba(16,185,129,0.2)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>📬 Contact the Founder</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Reach out directly to discuss this opportunity.</p>
            </div>
            <a href={`mailto:${founderEmail}?subject=Investment Interest: ${startup.startup_name}`}
              style={{
                background: '#10b981', color: 'white', border: 'none', borderRadius: 8,
                padding: '10px 20px', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8,
                transition: 'all 0.2s',
              }}>
              ✉️ {founderEmail || 'Contact Founder'}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
