import Link from 'next/link'

export default function Home(){
  return (
    <div className="card">
      <h1 className="text-2xl font-bold mb-2">Willkommen</h1>
      <p className="mb-4">Dieses Tool bietet Benutzerverwaltung, Kunden-CRM und Echtzeit-Synchronisierung über mehrere Geräte.</p>
      <div className="flex gap-3">
        <Link className="btn" href="/login">Einloggen</Link>
        <Link className="btn" href="/dashboard">Zum Dashboard</Link>
      </div>
    </div>
  )
}
