Deployment recommendation

- Backend (API + scheduled jobs): Render (recommended) or a VM. Render can run a persistent Node service and supports environment variables and cron jobs.
- Frontend: Vercel (fast static hosting + PWA support)

Steps (Render backend):
1. Create a new Web Service on Render linked to this repo's `backend` folder.
2. Set environment variables `MONGODB_URI`, `JWT_SECRET`, `WHATSAPP_API_BASE`, `WHATSAPP_API_KEY` in Render dashboard.
3. Build command: none. Start command: `npm run start` (Render will run `npm install` in `backend` folder).
4. Optionally, enable a background worker or rely on the service's internal `node-cron` scheduler.

Steps (Vercel frontend):
1. Create a project in Vercel linked to the repo root.
2. Set `VITE_API_BASE` environment variable to the deployed backend base URL (e.g., `https://api.example.com/api`).
3. Build & deploy.

Notes:
- Do NOT commit your MongoDB password to the repo; use platform secrets.
- For scheduled tasks on Vercel, prefer Vercel Cron to call the `/api/whatsapp/send` endpoint, or deploy backend to Render which supports persistent cron.
