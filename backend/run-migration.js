require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, "sql", "schema.sql"), "utf8");
  await pool.query(sql);
  console.log("Migration applied successfully.");

  await pool.query(
    `INSERT INTO users (name, email) VALUES ('Simran', 'simran@example.com')
     ON CONFLICT (email) DO NOTHING`
  );
  console.log("Default user ensured.");

  await pool.end();
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});