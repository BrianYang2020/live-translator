// 即時字幕翻譯＋會議彙整：可安裝 App 用的 service worker
// 策略：一律「網路優先」並要求伺服器確認最新版（cache:'no-cache'），所以推上新版後下次打開就是新版；
// 只有網路斷線或 5 秒沒回應時，才用上次存下的版本先打開畫面。
// API 呼叫（Claude、Gemini、OpenAI、Google 雲端硬碟）不經過這裡，也不會被存起來。
const CACHE = 'lt-shell-v1';
const SHELL = ['./', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // 只處理本站檔案
  if (req.headers.has('range')) return;                                      // 影音的分段請求交給瀏覽器自己處理（Safari 需要）
  const scope = new URL(self.registration.scope);
  if (!url.pathname.startsWith(scope.pathname)) return;
  const isPage = req.mode === 'navigate' || url.pathname === scope.pathname || url.pathname.endsWith('/index.html');
  if (url.search && !isPage) return;                                         // 帶參數的非頁面請求不處理
  const key = isPage ? './' : req;                                           // 頁面不論帶不帶 ?v= 都存成同一份
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(url.href, {cache: 'no-cache', credentials: 'same-origin'}).then(res => {
      if (res.ok && !url.searchParams.has('check')) cache.put(key, res.clone());
      return res;
    });
    const timeout = new Promise(r => setTimeout(r, 5000, null));
    try {
      const res = await Promise.race([net, timeout]);
      if (res) return res;
    } catch (err) {}
    const hit = await cache.match(key, {ignoreSearch: true});
    if (hit) return hit;
    return net;   // 沒有存檔就只能等網路
  })());
});
