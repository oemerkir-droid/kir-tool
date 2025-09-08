'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabaseClient'

export default function AuthGate({ children }: { children: React.ReactNode }){
  const [ready, setReady] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if(!data.session) router.replace('/login')
      else setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, sess) => {
      if(!sess) router.replace('/login')
    })
    return () => { sub.subscription.unsubscribe() }
  }, [])

  if(!ready) return <div className="card">Lade…</div>
  return <>{children}</>
}
