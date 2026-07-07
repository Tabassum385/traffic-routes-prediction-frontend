# Traffic Prediction Frontend

React/Vite frontend for the traffic route finder, dashboard, notifications, and settings pages.

## Tech Stack

- React
- Vite
- Tailwind CSS
- Google Maps via `@react-google-maps/api`

## Environment

Create `frontend/.env` from `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

For production, `VITE_API_BASE_URL` must be your Railway backend URL.

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Default local URL:

```text
http://localhost:5173
```

## Demo Accounts

Use these seeded accounts to test login, role-based navigation, notifications, and settings

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@tmaps.com` | `Admin123@#` |
| User | `jarin@tmaps.com` | `User123@#` |
| User | `nadia@tmaps.com` | `User123@#` |
| User | `tanvir@tmaps.com` | `User123@#` |
| User | `ayesha@tmaps.com` | `User123@#` |

The admin account can open `/admin`. Guest and normal user accounts cannot see or access the admin dashboard.

## Build

```bash
npm run build
```

## Preview Production Build

```bash
npm run preview
```

## Vercel Deployment

1. Push only the `frontend/` folder to its own GitHub repository.
2. Import the repository in Vercel.
3. Use these project settings:

```text
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

4. Add Vercel environment variables:

```env
VITE_API_BASE_URL=https://traffic-prediction-backend-production.up.railway.app
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

5. Deploy.

If the Railway backend URL changes, update `VITE_API_BASE_URL` in Vercel and redeploy.

## Routes

- `/` landing page
- `/login` login page
- `/signup` signup page
- `/help` help center
- `/map` route planner
- `/admin` admin-only dashboard
- `/notifications` account notifications for users, emergency alerts for admin
- `/settings` profile settings

## Notes

The app uses `vercel.json` to rewrite all routes to `index.html`, so direct page refreshes work for React Router.
