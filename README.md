# Campus Lost & Found Matcher

A full-stack web app that automatically suggests matches between lost and
found item posts using text similarity — instead of relying on someone
manually reading every post to spot a connection.

**Live app:** https://lostfound-matcher-1.onrender.com
**Live API:** https://lostfound-matcher.onrender.com/api/items

> Note: both are on Render's free tier and spin down after ~15 minutes of
> inactivity. The first request after idle time can take up to 50 seconds
> to respond while the service wakes up.

---

## The problem

Physical lost-and-found boards and manual noticeboards depend on someone
happening to read both a "lost" post and its matching "found" post.
Nothing actively connects them, so items go unclaimed even when both
posts exist.

## The approach

Every time a new item is posted, the backend compares its description
against all open items of the opposite type using **TF-IDF + cosine
similarity** (hand-rolled, no ML library), and surfaces the closest
matches automatically. Users can confirm a match, which atomically
resolves both linked items in a single database transaction.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Vite |
| Backend | Node.js, Express |
| Database | PostgreSQL (raw parameterized SQL via `pg`, no ORM) |
| Matching | Hand-rolled TF-IDF + cosine similarity (pure JS) |
| Hosting | Render (Web Service + Static Site + managed Postgres) |

## Why raw SQL instead of an ORM

Used the `pg` driver directly rather than Prisma/Sequelize, so the JOIN
and transaction logic is explicit and inspectable rather than hidden
behind generated queries — worth understanding directly rather than
trusting a black box.

---

## Features

- Post a LOST or FOUND item with a title, description, and category
- Automatic match suggestion on every new post, scored by text similarity
- View an item's suggested matches with their similarity score
- Confirm a match — atomically marks both linked items as resolved via a
  SQL transaction (`BEGIN` / `COMMIT` / `ROLLBACK` on failure)
- REST API with parameterized queries (SQL-injection safe)

## What the transaction actually protects against

Confirming a match requires **three** writes: mark the match confirmed,
resolve item A, resolve item B. Running these as three separate queries
risks a partial failure — e.g. the match gets confirmed but only one item
resolves if the second write fails mid-way. Wrapping all three in a
transaction guarantees they succeed or fail together.

---

## API endpoints

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/items` | Create an item; computes and stores top matches against opposite-type open items |
| `GET` | `/api/items` | List items (optional `?type=` / `?status=` filters) |
| `GET` | `/api/items/:id/matches` | Get an item's suggested matches (JOIN query) |
| `PATCH` | `/api/matches/:id/confirm` | Confirm a match; atomically resolves both items |

---

## Local setup

### Backend

```bash
cd backend
npm install
cp .env.example .env      # set DATABASE_URL to your Postgres instance
npm run migrate            # creates tables + seeds a default user
npm run dev                 # http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

If your backend isn't on `localhost:4000`, set `VITE_API_URL` in a
`frontend/.env` file.

---

## Deployment (Render)

- **Backend** — Web Service, root directory `backend`, build command
  `npm install && node run-migration.js`, start command
  `node src/index.js`, `DATABASE_URL` env var pointing at a Render
  Postgres instance.
- **Frontend** — Static Site, root directory `frontend`, build command
  `npm install && npm run build`, publish directory `dist`,
  `VITE_API_URL` env var pointing at the deployed backend's `/api`.

---

## Known limitations

- No authentication — `userId` is currently hardcoded on the frontend
- No image upload — text description only
- No pagination on the item list
- Free-tier hosting means occasional cold-start delay

## What's next

- Add basic auth so items are tied to real user accounts
- Add pagination and search/filter on the item feed
- Add image upload for item photos
