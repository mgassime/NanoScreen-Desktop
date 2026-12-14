/* Cache only this app's own files. Project data lives in IndexedDB. */
'use strict';
const version='nanoscreen-pwa-1.0.0';
const paths=['./','./app.css','./app.js','./formats.js','./zip.js','./project.js',
  './store.js','./match.js','./flow.js','./manifest.webmanifest','./icon-192.png',
  './icon-512.png','./maskable-512.png'];
const shell=new Set(paths.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    await cache.addAll([...shell].map(url=>new Request(url,{cache:'reload'})));
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('nanoscreen-pwa-')&&k!==version).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';url.hash='';
  const key=url.href===self.registration.scope+'index.html'?self.registration.scope:url.href;
  if(!shell.has(key))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    const stored=await cache.match(key);
    if(stored)return stored;
    const response=await fetch(key);
    if(response.ok)await cache.put(key,response.clone());
    return response;
  })());
});
