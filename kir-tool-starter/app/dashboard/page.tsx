'use client'
import AuthGate from '@/components/AuthGate'
import Link from 'next/link'
import { createClient } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'

export default function Dashboard(){
  const [counts, setCounts] = useState<{customers:number, employees:number}>({customers:0, employees:0})
  const supabase = createClient()
  useEffect(() => {
    Promise.all([
      supabase.from('customers').select('id', { count: 'exact', head: true }),
      supabase.from('employees').select('id', { count: 'exact', head: true })
    ]).then(([c,e]) => {
      setCounts({ customers: c.count ?? 0, employees: e.count ?? 0 })
    })
  }, [])

  return (
    <AuthGate>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-bold mb-1">Kunden</h2>
          <p className="text-sm mb-3">Verwalten Sie Kundenstammdaten mit Echtzeit-Sync.</p>
          <p className="text-3xl font-bold mb-3">{counts.customers}</p>
          <Link className="btn" href="/customers">Öffnen</Link>
        </div>
        <div className="card">
          <h2 className="font-bold mb-1">Mitarbeiter</h2>
          <p className="text-sm mb-3">Verwalten Sie Mitarbeiter und Berechtigungen.</p>
          <p className="text-3xl font-bold mb-3">{counts.employees}</p>
          <Link className="btn" href="/employees">Öffnen</Link>
        </div>
      </div>
    </AuthGate>
  )
}
