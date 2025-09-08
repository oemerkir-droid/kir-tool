import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'KIR Tool',
  description: 'Operatives Verwaltungs-Tool mit Echtzeit-Sync (Supabase)'
}

export default function RootLayout({ children }: { children: React.ReactNode }){
  return (
    <html lang="de">
      <body>
        <Navbar />
        <main className="container py-6">{children}</main>
      </body>
    </html>
  )
}
