const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// PATCH /matches/:id/confirm
// Confirms a match and marks BOTH linked items as RESOLVED atomically.
// This is the transaction bullet on the resume -- if either update fails,
// neither should commit, so both writes go inside prisma.$transaction.
router.patch("/:id/confirm", async (req, res) => {
  const matchId = Number(req.params.id);

  try {
    const match = await prisma.match.findUnique({ where: { id: matchId } });
    if (!match) return res.status(404).json({ error: "Match not found" });

    const result = await prisma.$transaction([
      prisma.match.update({
        where: { id: matchId },
        data: { status: "CONFIRMED" },
      }),
      prisma.item.update({
        where: { id: match.itemAId },
        data: { status: "RESOLVED" },
      }),
      prisma.item.update({
        where: { id: match.itemBId },
        data: { status: "RESOLVED" },
      }),
    ]);

    res.json({ confirmedMatch: result[0], itemA: result[1], itemB: result[2] });
  } catch (err) {
    console.error(err);
    // If any step failed, prisma.$transaction rolls back all of them automatically.
    res.status(500).json({ error: "Failed to confirm match, no changes were saved" });
  }
});

// PATCH /matches/:id/reject
router.patch("/:id/reject", async (req, res) => {
  const matchId = Number(req.params.id);
  try {
    const updated = await prisma.match.update({
      where: { id: matchId },
      data: { status: "REJECTED" },
    });
    res.json(updated);
  } catch (err) {
    res.status(404).json({ error: "Match not found" });
  }
});

module.exports = router;
