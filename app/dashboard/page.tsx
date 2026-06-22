'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient, type Profile, type Startup } from '@/lib/supabase'
import FounderDashboard from './FounderDashboard'
import InvestorDashboard from './InvestorDashboard'

export default function DashboardPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      setProfile(prof)
      setLoading(false)
    }
    init()
  }, [router])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3, borderTopColor: 'var(--accent)', borderColor: 'var(--border-light)' }} />
    </div>
  )

  if (!profile) return null

  return profile.role === 'founder'
    ? <FounderDashboard profile={profile} />
    : <InvestorDashboard profile={profile} />
}
