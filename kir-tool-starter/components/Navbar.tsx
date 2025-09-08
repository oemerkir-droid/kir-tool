'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function Navbar(){
  const pathname = usePathname()
  const [email, setEmail] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(r => setEmail(r.data.user?.email ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null)
    })
    return () => { sub.subscription.unsubscribe() }
  }, [])

  async function signOut(){
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const link = (href: string, label: string) => (
    <Link prefetch className={`px-3 py-2 rounded-xl ${pathname===href?'bg-gray-900 text-white':'hover:bg-gray-100'}`} href={href}>{label}</Link>
  )

  return (
    <nav className="border-b">
      <div className="container flex items-center justify-between py-3">
        <div className="flex items-center gap-2">
          <Link className="font-bold text-xl" href="/dashboard">KIR Tool</Link>
          <div className="hidden sm:flex gap-1">
            {link('/dashboard','Übersicht')}
            {link('/customers','Kunden')}
            {link('/employees','Mitarbeiter')}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {email ? <span className="text-sm text-gray-600">{email}</span> : null}
          {email ? (
            <button className="btn" onClick={signOut}>Logout</button>
          ) : (
            <Link className="btn" href="/login">Login</Link>
          )}
        </div>
      </div>
    </nav>
  )
}
