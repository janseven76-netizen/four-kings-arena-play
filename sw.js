const CACHE = 'fka-play-23faa400';
const CORE = ['./', './index.html'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const key = url.pathname.endsWith('/') ? './' : './index.html';
  // 网络优先（带超时回退缓存）：确保每次更新立刻看到最新版，断网/弱网秒退本地缓存
  e.respondWith(
    Promise.race([
      fetch(e.request, { cache: 'no-cache' }).then(res => {
        if (res && res.ok) {
          const cp = res.clone();
          caches.open(CACHE).then(c => c.put(key, cp));
        }
        return res;
      }),
      new Promise((resolve, reject) => setTimeout(() => reject('timeout'), 1800))
    ]).catch(() => caches.match(key).then(c => c || fetch(e.request)))
  );
});
