# KemistPOS

KemistPOS is a progressive web application built for Kenyan chemists to manage sales, stock, staff, and daily reporting. It supports offline mode, installable PWA behavior, role-based access, and a WhatsApp reporting workflow.

## Features
- React + Vite + Tailwind CSS PWA
- Supabase-ready authentication and role-based access
- Cashier and admin workflows
- Offline sales queue with Dexie IndexedDB
- Inventory management with expiry and low stock alerts
- Daily WhatsApp reports support
- Kenyan Shillings currency formatting

## Folder structure
- `src/` - React application source
- `src/pages/` - route pages for auth, admin, cashier
- `src/components/` - reusable UI components
- `src/db/` - Dexie offline database and sync helpers
- `src/lib/` - Supabase client, auth helpers, formatting utilities
- `supabase/` - SQL schema, policies, seeds
- `public/` - PWA manifest and icon assets

## Setup
1. Install dependencies
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_WHATSAPP_API_BASE=https://your-whatsapp-provider.example.com
   VITE_WHATSAPP_API_KEY=your_whatsapp_api_key
   ```
3. Run the app
   ```bash
   npm run dev
   ```

## Supabase Setup
1. Create tables using `supabase/schema.sql`
2. Apply row-level security policies from `supabase/policies.sql`
3. Seed sample data with `supabase/seed.sql`
4. Configure Supabase Auth with email/password sign up disabled for staff via admin only.

## Deployment
- Build for production: `npm run build`
- Deploy the `dist/` directory to any static host supporting HTTPS.
- Use Supabase to host backend tables and API functions.

## PWA
- App manifest: `public/manifest.webmanifest`
- Service worker via Vite PWA plugin
- Installable on Android and desktop browsers

## WhatsApp Reporting
- Admin can verify a Kenyan WhatsApp number
- Daily reports are scheduled Monday to Friday at 7:00 PM EAT
- Report settings saved in Supabase and logs are tracked

## Development Notes
- Use `KSh` currency display functions in `src/lib/currency.ts`
- `src/db/chemist-db.ts` handles offline queue and sync state
- Extend the Supabase schema to add custom business constraints as needed
