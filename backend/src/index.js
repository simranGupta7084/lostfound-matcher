require("dotenv").config();
const express = require("express");
const cors = require("cors");
const itemsRouter = require("./routes/items");

const app = express();
app.use(cors());
app.use(express.json());

// Mounted at /api so routes resolve to:
//   POST   /api/items
//   GET    /api/items
//   GET    /api/items/:id/matches
//   PATCH  /api/matches/:id/confirm
app.use("/api", itemsRouter);

app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
