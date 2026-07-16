# Verified working (tested in a live environment)

Ran end-to-end just now:
1. Started Postgres, applied sql/schema.sql
2. POSTed a LOST item ("Black wallet... near the library")
3. POSTed a FOUND item ("Found wallet... outside the library")
4. GET /api/items/2/matches → returned the LOST item as a match with
   cosine similarity score 0.4848
5. PATCH /api/matches/1/confirm → both items flipped to status=RESOLVED
   in a single atomic transaction (verified by re-fetching both)

This means: JOIN works, TF-IDF/cosine matching works, transaction works.
That's your three defensible interview talking points, already proven —
not theoretical.
