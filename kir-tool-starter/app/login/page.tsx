'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabaseClient'

export default function LoginPage(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  async function onSubmit(e: React.FormEvent){
    e.preventDefault()
    setError(null)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if(error){ setError(error.message); return }
    window.location.href = '/dashboard'
  }

  async function onSignUp(){
    setError(null)
    const { error } = await supabase.auth.signUp({ email, password })
    if(error){ setError(error.message); return }
    alert('Registrierung erfolgreich. Prüfen Sie ggf. Ihre E-Mail.')
  }

  return (
    <div className="max-w-md mx-auto card">
      <h1 className="text-xl font-bold mb-4">Login</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="label">E-Mail</label>
          <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="label">Passwort</label>
          <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        </div>
        {error ? <p className="text-red-600 text-sm">{error}</p> : null}
        <div className="flex gap-3">
          <button className="btn" type="submit">Login</button>
          <button className="btn" type="button" onClick={onSignUp}>Registrieren</button>
        </div>
      </form>
    </div>
  )
}
