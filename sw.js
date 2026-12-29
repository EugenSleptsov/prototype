// Офлайн для PWA: сначала сеть (свежая версия, если есть интернет), без сети — из кэша.
// Из кэша — сперва тот же ?v=NNN, и только потом любой: без сети отдавалась копия с установки, и игра шла старой версии (урок 359).
// Новый набор файлов — поменяй CACHE (старый кэш удалится при активации).
const CACHE = 'proto-type-v173';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
  ...['i18n', 'i18n_en', 'util', 'gestures', 'audio', 'core', 'universe', 'codex', 'sling', 'hadron', 's0_thread', 's0_tangle', 's_particles', 's1_nuclei', 's1_evo', 's_stars', 's_star2', 's2_atoms', 'chem', 's3_table', 's4_organics', 's5_rna', 'online', 'telemetry', 'lore', 'main'].map(f => `./js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match(r, { ignoreSearch: true })).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
