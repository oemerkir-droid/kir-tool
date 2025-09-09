# KIR Tool – Mehrbenutzer-CRM mit Echtzeit-Sync

Produktionsfähiges Starter-Projekt für ein internes Tool, das Sie an Kunden verkaufen können.
- Next.js 14 (App Router), TypeScript, Tailwind
- Supabase (Postgres, Auth, Realtime, RLS)
- E-Mail/Passwort-Login
- Kunden-CRUD mit Live-Synchronisierung
- Mitarbeiterliste und Rollenmodell (owner, admin, staff) – inkl. RLS-Vorlagen

## 1) Schnellstart (lokal)

1. **Supabase-Projekt anlegen** unter https://supabase.com/  
   Notieren: `Project URL` und `anon` Key sowie `service_role` Key.
2. `.env` erstellen:
   ```bash
   cp .env.example .env
   # Tragen Sie die drei Werte ein
   ```
3. Datenbank-Schema & Policies anwenden: Kopieren Sie den Inhalt aus [`supabase/schema.sql`](./supabase/schema.sql) in die SQL-Konsole Ihres Supabase-Projekts und ausführen.
4. Abhängigkeiten installieren und starten:
   ```bash
   npm i
   npm run dev
   ```
5. Registrieren Sie den ersten Nutzer unter `/login`. Setzen Sie ihn in der `employees`-Tabelle auf Rolle `owner`.

## 2) Deployment (Produktion)

- **Vercel** oder **Netlify** für die Next.js-App.
- **Supabase** als gemanagte Datenbank.
- In den Projekt-Umgebungsvariablen setzen:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Optional serverseitig: `SUPABASE_SERVICE_ROLE` (nie im Client ausliefern!).

DNS & Auth-Domains in Supabase **Auth → URL Configuration** eintragen (Produktionsdomain + lokale Dev-URL).

## 3) Rollen & Berechtigungen (RLS)

Die Policies erzwingen: Nutzer sehen nur Daten ihres Mandanten (`tenant_id`) und gemäß Rolle.

- `owner`: Vollzugriff
- `admin`: Vollzugriff auf Kunden + Mitarbeiter lesen
- `staff`: Kunden lesen/erstellen, aber keine Löschungen (anpassbar)

Passen Sie die Policies in `supabase/schema.sql` an Ihr Geschäftsmodell an.

## 4) Erweiterungen (Empfehlungen)

- **Mandantenfähigkeit (Multi-tenant)** pro Kunde: Bereits im Schema vorhanden (`tenant_id`).  
- **Aktivitätsprotokoll** (Audit-Log) via DB-Triggers.
- **Dateiuploads** (Angebote, Verträge) über Supabase Storage.
- **Feingranularer RBAC** über zusätzliche Tabellen/Policies.
- **Backups & Monitoring**: Supabase Point-in-Time Recovery, pgbouncer, Log Drains.

---

## Lizenz & Verkauf
Sie dürfen dieses Projekt frei anpassen und an Endkunden verkaufen. Prüfen Sie ggf. Datenschutz (DSGVO), AV-Verträge und Auftragsverarbeitung mit Supabase/Vercel.

