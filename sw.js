const NAME = 'dalto-6a846d04e1', FILES = ["./","index.html","manifest.webmanifest","app.bin","icon-180.png","icon-192.png","icon-512.png","voice/bright.json"];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))))); // 새 판은 받아만 두고 기다린다. 업데이트를 누르거나 앱을 닫았다 열면 바뀐다
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dalto-') && n !== NAME && n !== 'dalto-fonts').map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  if (/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(caches.open('dalto-fonts').then(async c => { const old = await c.match(q); if (old) return old; const r = await fetch(q); if (r.ok || r.type === 'opaque') c.put(q, r.clone()); return r; }));
  if (u.origin !== location.origin) return;
  // 한 판의 파일끼리만 섞이도록 언제나 같은 묶음에서 준다. 새 판은 sw.js 가 바뀔 때 통째로 받는다
  e.respondWith(caches.open(NAME).then(async c => (await c.match(q, { ignoreSearch: true })) || (q.mode === 'navigate' && await c.match('./')) || fetch(q)));
});
