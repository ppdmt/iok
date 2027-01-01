/* Menyimpan halaman supaya aplikasi boleh dibuka tanpa internet. Data rekod tidak disimpan di sini. */
const SIMPANAN = 'iok-v4';
const HALAMAN = ['./', 'tetapan.js', 'babak.js', 'laporan.js', 'latar-kecil.webp', 'latar-lebar.webp', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-apple.png'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(SIMPANAN).then(c => c.addAll(HALAMAN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  // Simpanan laman lain pada domain yang sama tidak disentuh.
  ev.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('iok-') && n !== SIMPANAN).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  const u = new URL(ev.request.url);
  const fon = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (ev.request.method !== 'GET' || (u.origin !== location.origin && !fon)) return;
  ev.respondWith((async () => {
    const c = await caches.open(SIMPANAN);
    const lama = await c.match(ev.request, { ignoreSearch: !fon });
    const baharu = fetch(ev.request).then(j => { if (j.ok || j.type === 'opaque') c.put(ev.request, j.clone()); return j; });
    if (!lama) return baharu;
    ev.waitUntil(baharu.catch(() => {}));
    if (fon) return lama;
    // Versi terkini didahulukan; selepas 3 saat atau tanpa talian, versi yang disimpan digunakan.
    return Promise.race([baharu.catch(() => lama), new Promise(r => setTimeout(() => r(lama), 3000))]);
  })());
});
