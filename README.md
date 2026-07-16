# Campus Lost & Found Matcher

Full-stack app: React frontend, Express/PostgreSQL backend, TF-IDF + cosine
similarity to auto-suggest matches between lost and found item posts.

## Local setup

### 1. Backend
```
cd backend
npm install
cp .env.example .env      # then set DATABASE_URL to your local/Render Postgres
npx prisma migrate dev --name init
npm run dev                # runs on http://localhost:4000
```

You'll need at least one seeded user before posting items (userId is
hardcoded to 1 in the frontend form for now). Easiest way: open
`npx prisma studio` and add a row to the User table, or add a quick seed
script later.

### 2. Frontend
```
cd frontend
npm install
npm run dev                # runs on http://localhost:5173
```

If your backend isn't on localhost:4000, set `VITE_API_URL` in a
`frontend/.env` file.

## Deploying on Render

1. Create a Render Postgres instance — copy its connection string.
2. New Web Service → point at `backend/`, build command `npm install &&
   npx prisma generate`, start command `node src/index.js`. Set
   `DATABASE_URL` env var to the Render Postgres connection string. Run
   `npx prisma migrate deploy` once (Render shell or a one-off job).
3. New Static Site → point at `frontend/`, build command `npm install &&
   npm run build`, publish directory `dist`. Set `VITE_API_URL` to your
   backend's Render URL + `/api`.

## What to actually test before claiming this on your resume

- POST a LOST item and a FOUND item with overlapping description text —
  confirm a match appears with a nonzero score.
- Hit the confirm-match endpoint, then check that BOTH items flipped to
  RESOLVED (this is your transaction proof).
- Look at the SQL Prisma generates for `/items/:id/matches` (or just know
  that `include: { itemA: true, itemB: true }` is a JOIN) — be ready to
  explain it without reading from a screen.
