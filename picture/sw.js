/* 그림 찾기 놀이터 — 서비스 워커 (오프라인 실행용)
   앱 파일을 고친 뒤 휴대폰에 반영이 안 되면 아래 CACHE_VERSION 을 올려 주세요. (예: v1.0.0 → v1.0.1) */
const CACHE_VERSION = 'v1.0.0';
const APP_CACHE = 'pf-app-' + CACHE_VERSION;
const FONT_CACHE = 'pf-font-v1';
const APP_FILES = [
  './',
  './index.html',
  './scenes.js',
  './manifest.webmanifest',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];
const FONT_CSS = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    await cache.addAll(APP_FILES);
    // 글꼴 CSS 는 실패해도 설치는 계속 (글꼴 파일은 쓰일 때 캐시)
    try { const fc = await caches.open(FONT_CACHE); await fc.add(new Request(FONT_CSS, { mode: 'cors' })); } catch (e) { /* 오프라인이면 다음에 */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('pf-app-') && k !== APP_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 글꼴(jsDelivr): 캐시에 있으면 캐시, 없으면 받아서 저장
  if (url.hostname === 'cdn.jsdelivr.net') {
    event.respondWith((async () => {
      const cache = await caches.open(FONT_CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      try { const res = await fetch(req); if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }
      catch (e) { return new Response('', { status: 503, statusText: 'offline' }); }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  // 앱 파일: 캐시 우선, 없으면 네트워크 (페이지 이동은 index.html 로 대체)
  event.respondWith((async () => {
    const cache = await caches.open(APP_CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (e) {
      if (req.mode === 'navigate') { const idx = await cache.match('./index.html'); if (idx) return idx; }
      return new Response('오프라인이에요.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
