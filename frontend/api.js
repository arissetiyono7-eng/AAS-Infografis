// Sinkronisasi progres belajar (Bintang Belajar + skor kuis terbaik) ke backend,
// dengan fallback ke localStorage bila backend tidak terjangkau (mis. di GitHub Pages).
// File ini dimuat SETELAH script utama aplikasi, jadi window.addStar,
// window.removeStar, window.renderStars dan window.starSources sudah ada.
(function () {
  var LS_KEY = 'aas-progress-v1';
  var DEVICE_KEY = 'aas-device-id';
  var API_BASE = ''; // origin yang sama saat disajikan backend; '' = relatif

  function getDeviceId() {
    var id = null;
    try { id = window.localStorage.getItem(DEVICE_KEY); } catch (e) {}
    if (!id) {
      id = 'd-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
      try { window.localStorage.setItem(DEVICE_KEY, id); } catch (e) {}
    }
    return id;
  }

  var deviceId = getDeviceId();
  var bestQuizScore = 0;

  // Penanda migrasi Senin-Selasa (7-8 Des 2026): true bila state sudah melewati
  // migrasi satu-kali. Disimpan di state (bukan key terpisah) agar atomik dan
  // idempotent; readState() ikut menyertakannya supaya sync() tidak menghapus flag.
  var migratedMonTue = false;

  // Penanda migrasi Rabu-Jumat (9-11 Des 2026): sama seperti di atas, untuk
  // penghapusan 6 mapel yang ujiannya sudah lewat (Praktek Ibadah, PJOK,
  // Bahasa Inggris, Wow English, PPKN, Seni Budaya).
  var migratedWedFri = false;

  function readState() {
    var sources = {};
    try { sources = window.starSources || {}; } catch (e) {}
    var stars = 0;
    try { stars = window.stars || 0; } catch (e) {}
    if (window.quizDone && typeof window.qScore === 'number') {
      bestQuizScore = Math.max(bestQuizScore, window.qScore);
    }
    return {
      deviceId: deviceId,
      stars: stars,
      starSources: sources,
      bestQuizScore: bestQuizScore,
      migratedMonTue: migratedMonTue,
      migratedWedFri: migratedWedFri,
      updatedAt: new Date().toISOString(),
    };
  }

  function saveLocal(state) {
    try { window.localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function loadLocal() {
    try {
      var raw = window.localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function applyState(state) {
    if (!state) return;
    // Migrasi satu-kali (konten Senin-Selasa 7-8 Des 2026 sudah dihapus dari app):
    // buang 15 kunci bintang Senin-Selasa, petakan ulang hafal6-9 -> hafal0-3,
    // hitung ulang stars dari kunci tersisa (maks 20). Idempotent via flag
    // state.migratedMonTue; flag + state termigrasi disimpan atomik via saveLocal.
    if (!state.migratedMonTue) {
      var sources = state.starSources || {};
      var dropKeys = ['hafal0', 'hafal1', 'hafal2', 'hafal3', 'hafal4', 'hafal5',
        'game', 'cards', 'cards2',
        'quiz1', 'quiz2', 'quiz3', 'quiz1b', 'quiz2b', 'quiz3b'];
      var remap = { hafal6: 'hafal0', hafal7: 'hafal1', hafal8: 'hafal2', hafal9: 'hafal3' };
      var kept = {};
      var oldKey;
      for (oldKey in remap) {
        if (sources[oldKey]) kept[remap[oldKey]] = true;
      }
      dropKeys.forEach(function (k) { delete sources[k]; });
      // Hapus kunci asal hafal6-9 (nilainya sudah dipetakan ke hafal0-3 di atas).
      for (oldKey in remap) { delete sources[oldKey]; }
      var newKey;
      for (newKey in kept) sources[newKey] = true;
      state.starSources = sources;
      var count = 0;
      var k;
      for (k in sources) { if (sources[k]) count++; }
      state.stars = Math.min(20, count);
      state.updatedAt = new Date().toISOString();
      state.migratedMonTue = true;
      migratedMonTue = true;
      saveLocal(state);
    } else {
      migratedMonTue = true;
    }
    // Migrasi satu-kali (konten Rabu-Jumat 9-11 Des 2026 sudah dihapus dari app):
    // buang kunci bintang 6 mapel selesai, petakan ulang hafal Matematika /
    // Bahasa Indonesia / IPAS ke hafal0-2 mengikuti urutan kronologis baru,
    // hitung ulang stars dari kunci tersisa (maks 15). Idempotent via flag
    // state.migratedWedFri; flag + state termigrasi disimpan atomik via saveLocal.
    if (!state.migratedWedFri) {
      var sources2 = state.starSources || {};
      // Baca dulu sebelum menghapus apa pun: 'hafal2'/'hafal3' adalah kunci lama
      // Bahasa Indonesia/IPAS sekaligus kunci baru IPAS/Bahasa Indonesia.
      var hadMatematikaHafal = !!sources2['hafal8'];
      var hadBIndoHafal = !!sources2['hafal2'];
      var hadIPASHafal = !!sources2['hafal3'];
      var dropKeys2 = ['cards3', 'cards4', 'cards7', 'cards8', 'cards9', 'cards10',
        'quiz1c', 'quiz2c', 'quiz3c', 'quiz1d', 'quiz2d', 'quiz3d',
        'quiz1g', 'quiz2g', 'quiz3g', 'quiz1h', 'quiz2h', 'quiz3h',
        'quiz1i', 'quiz2i', 'quiz3i', 'quiz1j', 'quiz2j', 'quiz3j',
        'hafal0', 'hafal1', 'hafal2', 'hafal3', 'hafal4',
        'hafal5', 'hafal6', 'hafal7', 'hafal8'];
      dropKeys2.forEach(function (k) { delete sources2[k]; });
      if (hadMatematikaHafal) sources2['hafal0'] = true;
      if (hadBIndoHafal) sources2['hafal1'] = true;
      if (hadIPASHafal) sources2['hafal2'] = true;
      state.starSources = sources2;
      var count2 = 0;
      var k2;
      for (k2 in sources2) { if (sources2[k2]) count2++; }
      state.stars = Math.min(15, count2);
      state.updatedAt = new Date().toISOString();
      state.migratedWedFri = true;
      migratedWedFri = true;
      saveLocal(state);
    } else {
      migratedWedFri = true;
    }
    try {
      window.starSources = state.starSources || {};
      window.stars = state.stars || 0;
      bestQuizScore = state.bestQuizScore || 0;
      // Pulihkan tombol "Sudah Hafal" sesuai starSources.
      var btns = document.querySelectorAll('.hafal-btn');
      btns.forEach(function (btn, idx) {
        var on = !!window.starSources['hafal' + idx];
        btn.classList.toggle('done', on);
        btn.classList.toggle('ghost', !on);
        btn.textContent = on ? 'Hebat! Sudah Hafal ★' : 'Sudah Hafal ★';
      });
      if (typeof window.renderStars === 'function') window.renderStars();
    } catch (e) {}
  }

  function syncToServer(state) {
    if (!window.fetch) return;
    fetch(API_BASE + '/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    }).catch(function () { /* offline: localStorage sudah menyimpan */ });
  }

  function sync() {
    var state = readState();
    saveLocal(state);
    syncToServer(state);
  }

  // 1) Pulihkan dari localStorage dulu (cepat, offline).
  applyState(loadLocal());

  // 2) Coba ambil progres dari backend; bila lebih baru, pakai itu.
  //    Bila lokal lebih baru, dorong lokal ke backend.
  if (window.fetch) {
    fetch(API_BASE + '/api/progress?deviceId=' + encodeURIComponent(deviceId))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (server) {
        if (!server) return;
        var local = loadLocal();
        if (server.updatedAt && (!local || !local.updatedAt || server.updatedAt > local.updatedAt)) {
          applyState(server);
          saveLocal(server);
        } else if (local && local.updatedAt) {
          syncToServer(local);
        }
      })
      .catch(function () { /* backend tidak ada: tetap pakai localStorage */ });
  }

  // 3) Setiap bintang berubah, simpan.
  if (typeof window.addStar === 'function') {
    var origAdd = window.addStar;
    window.addStar = function (key) { origAdd(key); sync(); };
  }
  if (typeof window.removeStar === 'function') {
    var origRemove = window.removeStar;
    window.removeStar = function (key) { origRemove(key); sync(); };
  }
})();
