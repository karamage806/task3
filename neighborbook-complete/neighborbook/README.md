# NeighborBook 🏡

> A community service booking platform where neighbours can offer and book local services — from tutoring to gardening, all within your local area.

**Live Demo:** _Add your Vercel URL here after deployment_  
**Backend API:** _Add your Render URL here after deployment_

---

## Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Screenshots](#screenshots)

---

## About the Project

NeighborBook solves a real community problem: skilled people live all around us, but there is no easy way to find and book them. This platform lets residents list services they offer and lets neighbours browse, book, and review those services — all in one place.

**User roles:**
- **Client** — browse services, book sessions, leave reviews
- **Provider** — list services, manage bookings, receive reviews

---

## Features

### Backend
- JWT authentication (register, login, logout)
- Forgot password → email link → reset password flow
- Full CRUD for 3 resource types: **Services**, **Bookings**, **Reviews**
- File upload for profile avatars and service images (Multer, max 5 MB)
- Server-side validation on every endpoint (express-validator)
- All secrets stored in `.env` — no hardcoded credentials
- Role-based access control (client / provider / admin)
- Booking conflict detection (no double-booking a time slot)
- Dashboard stats endpoint (totals + 6-month monthly chart data)

### Frontend
- Protected routes with redirect on logout
- Persistent login (JWT saved in localStorage)
- Dark / Light mode toggle (preference saved to localStorage)
- Dashboard with bar chart and donut chart (Recharts)
- Export bookings to CSV
- Search and filter services (keyword, category, min/max price)
- Client-side form validation with clear error messages
- File upload for avatar and service images
- Fully responsive — works on mobile and desktop
- Toast notifications for all user actions

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18, React Router 6, Recharts |
| Styling | Plain CSS with CSS custom properties (no framework) |
| Backend | Node.js, Express.js |
| Database | MySQL 8 |
| Auth | JSON Web Tokens (JWT) + bcryptjs |
| File upload | Multer |
| Email | Nodemailer |
| Validation | express-validator |
| Deployment | Vercel (frontend) + Render (backend) + Railway (database) |

---

## Project Structure

```
neighborbook/
├── neighborbook-backend/
│   ├── config/
│   │   ├── db.js               # MySQL connection pool
│   │   └── schema.sql          # Database schema (run once)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── servicesController.js
│   │   ├── bookingsController.js
│   │   └── reviewsController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT protect + requireRole
│   │   ├── upload.js           # Multer configuration
│   │   └── validate.js         # express-validator error handler
│   ├── routes/
│   │   ├── auth.js
│   │   ├── services.js
│   │   ├── bookings.js
│   │   └── reviews.js
│   ├── uploads/                # Uploaded files (gitignored)
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
└── neighborbook-frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── layout/         # Navbar, Footer, Layout
    │   │   └── ui/             # ServiceCard, FormField
    │   ├── context/
    │   │   ├── AuthContext.js  # Login, register, logout state
    │   │   └── ThemeContext.js # Dark/light mode
    │   ├── pages/
    │   │   ├── auth/           # Login, Register, Forgot/Reset password
    │   │   ├── dashboard/      # Dashboard with charts
    │   │   ├── services/       # Browse, detail, create, edit
    │   │   ├── bookings/       # Bookings list + review modal
    │   │   ├── HomePage.js
    │   │   └── ProfilePage.js
    │   ├── utils/
    │   │   ├── api.js          # Axios instance with JWT interceptor
    │   │   └── export.js       # CSV export utility
    │   ├── App.js              # Routes + protected route wrapper
    │   └── index.css           # Global CSS + CSS variables (dark/light)
    ├── .env.example
    └── package.json
```

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- MySQL 8 (local) or a hosted MySQL instance

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/neighborbook.git
cd neighborbook
```

### 2. Set up the database
```bash
mysql -u root -p < neighborbook-backend/config/schema.sql
```
This creates the `neighborbook` database and all 4 tables.

### 3. Set up the backend
```bash
cd neighborbook-backend
cp .env.example .env
# Edit .env with your DB credentials, JWT secret, and email settings
npm install
npm run dev
# API running at http://localhost:5000
```

### 4. Set up the frontend
```bash
cd ../neighborbook-frontend
cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000/api
npm install
npm start
# App running at http://localhost:3000
```

---

## Environment Variables

### Backend `.env`
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=neighborbook

JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d

EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_mailtrap_user
EMAIL_PASS=your_mailtrap_pass
EMAIL_FROM=noreply@neighborbook.com

CLIENT_URL=http://localhost:3000
```

> **Email for development:** Sign up at [Mailtrap.io](https://mailtrap.io) (free) to catch emails locally without sending real ones.

### Frontend `.env`
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| POST | `/api/auth/forgot-password` | — | Send reset email |
| POST | `/api/auth/reset-password/:token` | — | Set new password |
| PUT | `/api/auth/profile` | ✅ | Update profile + avatar |

### Services
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/services` | — | List all (search, filter, paginate) |
| GET | `/api/services/:id` | — | Single service with reviews |
| GET | `/api/services/my` | Provider | My own listings |
| POST | `/api/services` | Provider | Create service |
| PUT | `/api/services/:id` | Owner | Update service |
| DELETE | `/api/services/:id` | Owner | Delete service |

### Bookings
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/bookings` | ✅ | My bookings (filter by status) |
| GET | `/api/bookings/stats` | ✅ | Dashboard stats + monthly chart |
| GET | `/api/bookings/:id` | ✅ | Single booking |
| POST | `/api/bookings` | Client | Create booking |
| PATCH | `/api/bookings/:id/status` | ✅ | Update status |
| DELETE | `/api/bookings/:id` | Client | Delete pending booking |

### Reviews
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/reviews/service/:id` | — | Reviews for a service |
| GET | `/api/reviews/my` | ✅ | Reviews I've written |
| POST | `/api/reviews` | Client | Create review (completed bookings) |
| PUT | `/api/reviews/:id` | Owner | Update review |
| DELETE | `/api/reviews/:id` | Owner | Delete review |

---

## Deployment

### Step 1 — Database on Railway

1. Go to [railway.app](https://railway.app) → New Project → **MySQL**
2. Copy the connection details (host, port, user, password, database)
3. Connect via a MySQL client and run:
   ```bash
   mysql -h HOST -P PORT -u USER -p < config/schema.sql
   ```

### Step 2 — Backend on Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New → **Web Service**
3. Connect your GitHub repo, select the `neighborbook-backend` folder
4. Set build command: `npm install`
5. Set start command: `node server.js`
6. Add all environment variables from `.env` (use Railway DB credentials)
7. Deploy — note your Render URL: `https://neighborbook-api.onrender.com`

### Step 3 — Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo, set **Root Directory** to `neighborbook-frontend`
3. Add environment variable:
   ```
   REACT_APP_API_URL=https://neighborbook-api.onrender.com/api
   ```
4. Deploy — note your Vercel URL: `https://neighborbook.vercel.app`

### Step 4 — Update CORS on Render

Go back to Render → your backend service → Environment → update:
```
CLIENT_URL=https://neighborbook.vercel.app
```
Redeploy the backend.

---

## Database Schema

```
users           services          bookings          reviews
────────        ────────          ────────          ────────
id (PK)         id (PK)           id (PK)           id (PK)
name            provider_id (FK)  service_id (FK)   booking_id (FK)
email           title             client_id (FK)    service_id (FK)
password        description       provider_id (FK)  reviewer_id (FK)
role            category          scheduled_at      rating
avatar          price             status            comment
bio             duration_minutes  notes             created_at
location        image             created_at
reset_token     is_active         updated_at
created_at      created_at
updated_at      updated_at
```

---

## Author

Built by **[Your Name]** as part of the 2-week internship project.

- GitHub: [@your-username](https://github.com/your-username)
- LinkedIn: [your-profile](https://linkedin.com/in/your-profile)
