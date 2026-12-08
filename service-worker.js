'use strict';
const CACHE_NAME = 'zereos-shell-v39';
const BASE = new URL('./', self.location.href);
const SHELL = [
  BASE.href,
  new URL('index.html', BASE).href,
  new URL('studio.css?v=20261208-utf8fix1', BASE).href,
  new URL('studio.js?v=20261208-utf8fix1', BASE).href,
  new URL('manifest.webmanifest', BASE).href,
  new URL('assets/zereos-icon.svg', BASE).href,
  new URL('assets/generated-backgrounds/royal.png', BASE).href,
  new URL('assets/generated-backgrounds/noir.png', BASE).href,
  new URL('assets/generated-backgrounds/ivory.png', BASE).href,
  new URL('assets/generated-backgrounds/nebula.png', BASE).href,
  new URL('assets/generated-backgrounds/cyber.png', BASE).href,
  new URL('assets/generated-backgrounds/ember.png', BASE).href,
  new URL('assets/generated-backgrounds/ocean.png', BASE).href,
  new URL('assets/generated-backgrounds/emerald.png', BASE).href,
  new URL('assets/generated-backgrounds/manuscript.png', BASE).href,
  new URL('assets/generated-backgrounds/minimal.png', BASE).href,
  new URL('assets/generated-backgrounds/aurora.png', BASE).href,
  new URL('assets/generated-backgrounds/crystal.png', BASE).href
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('zereos-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const isShell = SHELL.includes(url.href);
  if (request.mode !== 'navigate' && !isShell) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const fresh = await fetch(request, {cache:'no-cache'});
      if (fresh.ok && (request.mode === 'navigate' || isShell)) cache.put(request, fresh.clone()).catch(() => {});
      return fresh;
    } catch (_) {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') return (await cache.match(BASE.href)) || (await cache.match(new URL('index.html', BASE).href));
      throw new Error('ZEREOS app shell is not available offline.');
    }
  })());
});

