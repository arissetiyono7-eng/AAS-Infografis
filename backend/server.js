// Server REST API Infografis Belajar AAS.
// Menjalankan: npm start  (port default 3000, bisa diubah lewat env PORT)
// Menyajikan frontend statis dari ../frontend dan API di bawah /api.
// Tanpa login dan tanpa data pribadi: progres diidentifikasi hanya oleh
// deviceId acak yang dibuat frontend di localStorage.
const express = require('express');
const path = require('node:path');
const { getProgress, saveProgress, DB_PATH } = require('./db');

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.json({ limit: '64kb' }));

const nowIso = () => new Date().toISOString();
const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

function cleanStarSources(input) {
  const out = {};
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    for (const key of Object.keys(input)) {
      if (typeof key === 'string' && key.length <= 40 && input[key]) out[key] = true;
    }
  }
  return out;
}

// ---- Health ----
app.get('/api/health', (req, res) => res.json({ ok: true, db: DB_PATH }));

// ---- Progres belajar ----
// GET /api/progress?deviceId=xxx  -> progres tersimpan, atau { deviceId, stars: 0, ... } bila belum ada.
app.get('/api/progress', (req, res) => {
  const deviceId = String(req.query.deviceId || '').trim();
  if (!deviceId || deviceId.length > 100) {
    return res.status(400).json({ error: 'deviceId wajib diisi.' });
  }
  const found = getProgress(deviceId);
  if (!found) {
    return res.json({ deviceId, stars: 0, starSources: {}, bestQuizScore: 0, updatedAt: null });
  }
  res.json(found);
});

// POST /api/progress { deviceId, stars, starSources, bestQuizScore }
app.post('/api/progress', (req, res) => {
  const { deviceId, stars, starSources, bestQuizScore } = req.body || {};
  const id = String(deviceId || '').trim();
  if (!id || id.length > 100) {
    return res.status(400).json({ error: 'deviceId wajib diisi.' });
  }
  const saved = saveProgress({
    deviceId: id,
    stars: Math.max(0, Math.min(8, num(stars, 0))),
    starSources: cleanStarSources(starSources),
    bestQuizScore: Math.max(0, Math.min(14, num(bestQuizScore, 0))),
    updatedAt: nowIso(),
  });
  res.json(saved);
});

// ---- Frontend statis ----
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Infografis Belajar AAS berjalan di http://localhost:${PORT}`);
  console.log(`Database: ${DB_PATH}`);
});
