'use client'
import { useRouter } from 'next/navigation'
import { createClient, type Profile } from '@/lib/supabase'

export default function Navbar({ profile }: { profile: Profile }) {
  const router = useRouter()

  const logout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth')
  }

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      padding: '0 24px', height: 60,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'linear-gradient(135deg, var(--accent), #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
        }}>⚡</div>
        <span style={{ fontWeight: 700, fontSize: 16 }}>VentureConnect</span>
        <span style={{
          background: 'var(--accent-glow)', color: 'var(--accent-light)',
          border: '1px solid rgba(99,102,241,0.3)',
          borderRadius: 20, padding: '2px 8px', fontSize: 11, fontWeight: 600,
          textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>
          {profile.role}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{profile.email}</span>
        <button onClick={logout} className="btn-secondary" style={{ padding: '6px 14px', fontSize: 13 }}>
          Sign Out
        </button>
      </div>
    </nav>
  )
}
