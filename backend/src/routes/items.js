const express = require("express");
const router = express.Router();
const pool = require("../db");
const { rankMatches } = require("../matching");

// POST /items — create an item, then compute + store top matches
// against opposite-type OPEN items.
router.post("/items", async (req, res) => {
  try {
    const { type, title, description, category, userId } = req.body;
    if (!type || !title || !description || !userId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const insertResult = await pool.query(
      `INSERT INTO items (type, title, description, category, user_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [type, title, description, category || null, userId]
    );
    const item = insertResult.rows[0];

    const oppositeType = type === "LOST" ? "FOUND" : "LOST";
    const candidatesResult = await pool.query(
      `SELECT id, title, description FROM items WHERE type = $1 AND status = 'OPEN'`,
      [oppositeType]
    );
    const candidates = candidatesResult.rows;

    if (candidates.length > 0) {
      const ranked = rankMatches(
        `${title} ${description}`,
        candidates.map((c) => ({ id: c.id, text: `${c.title} ${c.description}` }))
      );

      const topMatches = ranked.filter((m) => m.score > 0).slice(0, 3);

      for (const m of topMatches) {
        const [itemAId, itemBId] = [item.id, m.id].sort((a, b) => a - b);
        await pool.query(
          `INSERT INTO matches (item_a_id, item_b_id, score)
           VALUES ($1, $2, $3)
           ON CONFLICT (item_a_id, item_b_id) DO UPDATE SET score = EXCLUDED.score`,
          [itemAId, itemBId, m.score]
        );
      }
    }

    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create item" });
  }
});

// GET /items — list items (optionally filter by type/status)
router.get("/items", async (req, res) => {
  const { type, status } = req.query;
  const conditions = [];
  const values = [];

  if (type) {
    values.push(type);
    conditions.push(`type = $${values.length}`);
  }
  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT * FROM items ${where} ORDER BY created_at DESC`,
    values
  );
  res.json(result.rows);
});

// GET /items/:id/matches — JOIN: pull matches for an item along with the
// matched item's own details, in one query.
router.get("/items/:id/matches", async (req, res) => {
  const id = Number(req.params.id);

  const result = await pool.query(
    `SELECT
       m.id AS match_id,
       m.score,
       m.confirmed,
       CASE WHEN m.item_a_id = $1 THEN m.item_b_id ELSE m.item_a_id END AS matched_item_id,
       i.title AS matched_title,
       i.type AS matched_type,
       i.status AS matched_status
     FROM matches m
     JOIN items i ON i.id = CASE WHEN m.item_a_id = $1 THEN m.item_b_id ELSE m.item_a_id END
     WHERE m.item_a_id = $1 OR m.item_b_id = $1
     ORDER BY m.score DESC`,
    [id]
  );

  const matches = result.rows.map((r) => ({
    matchId: r.match_id,
    score: r.score,
    confirmed: r.confirmed,
    matchedItem: { id: r.matched_item_id, title: r.matched_title, type: r.matched_type, status: r.matched_status },
  }));

  res.json(matches);
});

// PATCH /matches/:id/confirm — transactional: confirming a match must
// atomically flip BOTH linked items to RESOLVED. If any write fails,
// none of it commits (BEGIN/COMMIT/ROLLBACK).
router.patch("/matches/:id/confirm", async (req, res) => {
  const matchId = Number(req.params.id);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const matchResult = await client.query(
      `UPDATE matches SET confirmed = true WHERE id = $1 RETURNING *`,
      [matchId]
    );
    if (matchResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Match not found" });
    }
    const match = matchResult.rows[0];

    await client.query(`UPDATE items SET status = 'RESOLVED' WHERE id = $1`, [match.item_a_id]);
    await client.query(`UPDATE items SET status = 'RESOLVED' WHERE id = $1`, [match.item_b_id]);

    await client.query("COMMIT");
    res.json(match);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ error: "Failed to confirm match" });
  } finally {
    client.release();
  }
});

module.exports = router;
