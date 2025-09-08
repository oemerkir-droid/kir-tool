'use client'
import AuthGate from '@/components/AuthGate'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabaseClient'

type Employee = { id: string, full_name: string | null, role: 'owner'|'admin'|'staff', user_id: string, created_at: string }

export default function EmployeesPage(){
  const supabase = createClient()
  const [items, setItems] = useState<Employee[]>([])

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('employees').select('*').order('created_at', { ascending: false })
      setItems((data ?? []) as Employee[])
    }
    load()
    const ch = supabase.channel('realtime:employees')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'employees' }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  return (
    <AuthGate>
      <div className="card">
        <h1 className="text-xl font-bold mb-3">Mitarbeiter</h1>
        <p className="text-sm mb-4">Die Rollen steuern Berechtigungen: owner &gt; admin &gt; staff.</p>
        <table className="table">
          <thead><tr><th>Name</th><th>Rolle</th><th>User-ID</th></tr></thead>
          <tbody>
            {items.map(e => (
              <tr key={e.id}>
                <td>{e.full_name ?? '—'}</td>
                <td>{e.role}</td>
                <td>{e.user_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AuthGate>
  )
}
