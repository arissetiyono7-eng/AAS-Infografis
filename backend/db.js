// Lapisan database SQLite (node:sqlite, bawaan Node.js >= 22.5 — tanpa dependensi native).
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

const DB_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DB_DIR, 'app.db');

function openDb() {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS progress (
      deviceId TEXT PRIMARY KEY,
      stars INTEGER NOT NULL DEFAULT 0,
      starSources TEXT NOT NULL DEFAULT '{}',
      bestQuizScore INTEGER NOT NULL DEFAULT 0,
      updatedAt TEXT NOT NULL
    );
  `);
  return db;
}

const db = openDb();

function getProgress(deviceId) {
  const row = db.prepare('SELECT * FROM progress WHERE deviceId = ?').get(deviceId);
  if (!row) return null;
  let starSources = {};
  try { starSources = JSON.parse(row.starSources || '{}'); } catch (e) { starSources = {}; }
  return {
    deviceId: row.deviceId,
    stars: row.stars,
    starSources,
    bestQuizScore: row.bestQuizScore,
    updatedAt: row.updatedAt,
  };
}

function saveProgress({ deviceId, stars, starSources, bestQuizScore, updatedAt }) {
  db.prepare(`
    INSERT INTO progress (deviceId, stars, starSources, bestQuizScore, updatedAt)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(deviceId) DO UPDATE SET
      stars = excluded.stars,
      starSources = excluded.starSources,
      bestQuizScore = excluded.bestQuizScore,
      updatedAt = excluded.updatedAt
  `).run(
    deviceId,
    Number.isFinite(stars) ? stars : 0,
    JSON.stringify(starSources || {}),
    Number.isFinite(bestQuizScore) ? bestQuizScore : 0,
    updatedAt,
  );
  return getProgress(deviceId);
}

module.exports = { db, getProgress, saveProgress, DB_PATH };
