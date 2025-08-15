// server.js
import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

const app = express();
app.use(cors());
app.use(express.json());

// Open SQLite DB
let db;
(async () => {
  db = await open({
    filename: "./leaderboard.db",
    driver: sqlite3.Database,
  });
  await db.exec(
    "CREATE TABLE IF NOT EXISTS scores (id INTEGER PRIMARY KEY, name TEXT, score INTEGER)"
  );
})();

// Get leaderboard
app.get("/scores", async (req, res) => {
  const scores = await db.all("SELECT * FROM scores ORDER BY score DESC LIMIT 20");
  res.json(scores);
});

// Post a new score
app.post("/scores", async (req, res) => {
  const { name, score } = req.body;
  if (!name || typeof score !== "number") {
    return res.status(400).json({ error: "Invalid input" });
  }
  await db.run("INSERT INTO scores (name, score) VALUES (?, ?)", [name, score]);
  res.json({ success: true });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
