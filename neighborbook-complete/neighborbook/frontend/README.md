# NeighborBook — Frontend

Community service booking platform built with React.js.

## Features
- Auth flow: register, login, logout, forgot/reset password (JWT, persistent)
- Dark / Light mode toggle (saved to localStorage)
- Browse & search services with category and price filters
- Book a time slot with date picker
- Dashboard with bar + donut charts (Recharts)
- Export bookings to CSV
- Provider listings management (create, edit, delete)
- Leave reviews on completed bookings
- File upload for avatar and service images
- Fully responsive (mobile + desktop)

## Setup

```bash
cp .env.example .env
# Set REACT_APP_API_URL to your backend URL
npm install
npm start
```

## Deploy (Vercel)
1. Push to GitHub
2. Import repo on vercel.com
3. Set env var: `REACT_APP_API_URL=https://your-backend.onrender.com/api`
4. Deploy

## Live demo
_Add your Vercel URL here after deployment_
