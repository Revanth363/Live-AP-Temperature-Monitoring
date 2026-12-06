# Live AP Temperature Monitoring

A real-time temperature dashboard displaying live ground-station readings across Andhra Pradesh.

## Why This Exists
- **What existing portals are missing:** Raw, static tables with no search, no district-level averages, no hottest/coolest highlights, and no visual map.
- **What we built:** An automated 10-minute scraper paired with a fast, searchable dashboard, live station rankings, and an interactive Andhra Pradesh district temperature heatmap.

## Features
- **Live Station Data:** Automatically scrapes and updates station temperatures every 10 minutes.
- **Instant Search:** Filter stations by district, mandal, or location.
- **Rankings:** View hottest and coolest stations across Andhra Pradesh.
- **District Heatmap:** Interactive district-level temperature map and average temperature ranking.

## Tech Stack
- **Frontend:** React + Vite
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Scraper:** Built into the backend using `axios`, `cheerio`, and `node-cron`

## Project Structure
```text
Live AP Weather/
├── backend/     # Express API + built-in 10-min scraper (services/scraper.js)
├── frontend/    # React + Vite dashboard
└── scraper/     # Legacy Python scraper (optional)
```

## Run Locally

### 1. Backend
```bash
cd backend
npm install
```
Create a `.env` file in `backend/` with:
```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```
Start the backend (this also starts the 10-minute scraper automatically):
```bash
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deployment
- **Database:** MongoDB Atlas (Free Tier)
- **Backend:** Deploy `backend/` on **Render** (`npm start`)
- **Frontend:** Deploy `frontend/` on **Vercel** (`npm run build`, output: `dist`)
