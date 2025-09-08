'use client'
import { useEffect, useState } from 'react'
import AuthGate from '@/components/AuthGate'
import { createClient } from '@/lib/supabaseClient'
import { z } from 'zod'

type Customer = {
  id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  created_at: string
}

const customerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().nullable().or(z.literal('')).transform(v=>v||null),
  phone: z.string().nullable().or(z.literal('')).transform(v=>v||null),
  address: z.string().nullable().or(z.literal('')).transform(v=>v||null),
})

export default function CustomersPage(){
  const supabase = createClient()
  const [items, setItems] = useState<Customer[]>([])
  const [form, setForm] = useState({ name:'', email:'', phone:'', address:'' })
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  // Load & subscribe
  useEffect(() => {
    load()
    const channel = supabase
      .channel('realtime:customers')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'customers' }, load)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function load(){
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .ilike('name', `%${search}%`)
      .order('created_at', { ascending: false })
    if(error){ setError(error.message); return }
    setItems(data as Customer[])
  }

  async function addCustomer(e: React.FormEvent){
    e.preventDefault()
    setError(null)
    const parsed = customerSchema.safeParse(form)
    if(!parsed.success){ setError(parsed.error.issues.map(i=>i.message).join(', ')); return }
    const { error } = await supabase.from('customers').insert(parsed.data as any)
    if(error){ setError(error.message); return }
    setForm({ name:'', email:'', phone:'', address:'' })
  }

  async function removeCustomer(id: string){
    if(!confirm('Löschen?')) return
    const { error } = await supabase.from('customers').delete().eq('id', id)
    if(error) alert(error.message)
  }

  return (
    <AuthGate>
      <div className="card mb-4">
        <h1 className="text-xl font-bold mb-3">Kunden</h1>
        <form onSubmit={addCustomer} className="grid sm:grid-cols-4 gap-3">
          <input className="input" placeholder="Name *" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required />
          <input className="input" placeholder="E-Mail" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
          <input className="input" placeholder="Telefon" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} />
          <input className="input" placeholder="Adresse" value={form.address} onChange={e=>setForm({...form, address:e.target.value})} />
          <button className="btn" type="submit">Hinzufügen</button>
        </form>
        {error ? <p className="text-red-600 text-sm mt-2">{error}</p> : null}
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-3">
          <input className="input max-w-xs" placeholder="Suche nach Name…" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=> e.key==='Enter' && load()} />
          <button className="btn" onClick={load}>Aktualisieren</button>
        </div>
        <table className="table">
          <thead>
            <tr><th>Name</th><th>E-Mail</th><th>Telefon</th><th>Adresse</th><th>Aktion</th></tr>
          </thead>
          <tbody>
            {items.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
                <td>{c.address}</td>
                <td><button className="btn" onClick={()=>removeCustomer(c.id)}>Löschen</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AuthGate>
  )
}
