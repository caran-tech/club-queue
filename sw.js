/* 태전테크민턴 동호인 대기판 PWA 서비스 워커
   - 화면(index.html)은 네트워크 우선: 배포한 새 화면이 바로 반영되고, 끊겼을 때만 마지막 캐시를 보여 준다.
   - 글꼴·아이콘·매니페스트는 캐시 우선: 비행기 모드에서도 앱이 뜬다.
   - same-origin GET 만 처리한다(Firebase SDK·RTDB 등 다른 도메인 요청은 건드리지 않는다).
   - 캐시 이름은 `club-queue-` 접두사로만 지운다(다른 앱 캐시와 분리). */
const VERSION = 'club-queue-v2.4.15';
const CACHE_PREFIX = 'club-queue-';
const SHELL = [
  './',
  './index.html',
  './logo-tm-v13.png',
  './logo-tm-symbol.png',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './fonts/NotoSansKR-VF.woff',
  './fonts/fredoka.woff'
];
const SHELL_SET = new Set(SHELL.map((p) => new URL(p, self.location).pathname));
const NET_FIRST = new Set(['/', '/index.html']);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) =>
      Promise.all(SHELL.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.indexOf(CACHE_PREFIX) === 0 && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname.replace(/\/+$/, '') || '/';
  const isNav = req.mode === 'navigate' || NET_FIRST.has(path) || path.endsWith('/index.html');

  if (isNav) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  /* 그 밖의 같은 주소 정적 파일: 캐시 우선 → 없으면 네트워크 → 받은 것은 캐시 */
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      });
    })
  );
});
