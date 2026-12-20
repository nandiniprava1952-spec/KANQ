/* KANQ service worker: precache app shell, work fully offline. Bump VERSION on every release. */
const VERSION='kanq-v78';
const SHELL=['./','index.html','app.js','data.js','i18n.js','live.js','lib/qrcode.js','import.js','manifest.webmanifest',
  'icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png',
  'icons/apple-touch-icon.png','icons/favicon-48.png','icons/cover-icon.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;   // result submission (POST, other origin) untouched
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put('index.html',cp));return res})
      .catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res}).catch(()=>hit);
    return hit||net;                                       // cache first, refresh in background
  }));
});
