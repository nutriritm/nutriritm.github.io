'use strict';
// Limit offline storage to this installation path and this app's own assets.
const base=self.registration.scope, prefix='ritm-v1:'+encodeURIComponent(new URL(base).pathname)+':', cacheName=prefix+'ff9bac11c1bb6062';
const assets=["index.html", "manifest.webmanifest", "icons/ritm.svg", "icons/apple-180.png", "icons/ritm-192.png", "icons/ritm-512.png", "icons/ritm-maskable-512.png"], index=new URL('index.html',base).href;
const allowed=new Set(assets.map(p=>new URL(p,base).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 for(const path of assets){const url=new URL(path,base).href;const r=await fetch(url,{cache:'reload',credentials:'same-origin'});if(!r.ok||r.redirected||r.url!==url)throw new Error('Asset unavailable');if(url===index&&!(await r.clone().text()).includes('<meta name="application-name" content="Ритм">'))throw new Error('Unexpected index');await c.put(url,r)}
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);if(u.origin!==self.location.origin)return;let key=u.href;
 if(req.mode==='navigate'&&(u.pathname===new URL(base).pathname||u.pathname===new URL(index).pathname))key=index;
 if(!allowed.has(key))return;
 e.respondWith((async()=>{const c=await caches.open(cacheName);return await c.match(key)||fetch(req)})());
});
