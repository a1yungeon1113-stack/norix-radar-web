"use strict";
const ROOT=self.registration.scope;
const PREFIX="norix-radar@"+ROOT+"#";
const CACHE=PREFIX+"87c174b60d2599b7";
const ASSETS={
  "apple-touch-icon.png": "d2c3c742945ef8c38e23b000f8c7598b2989043a2ca745f8a1ffa53dedcf8628",
  "data/channels.json": "30fb62ce68403bd6351192b289fdd29e1091cf7deec0e0fb53c8236a3d9c376c",
  "data/meta.json": "2b835ce46ec499a23d851b068be0ecf5793c595393af536b773a0a2435b37671",
  "data/videos-1.json": "78789d58f03d4acfdef6d5994958097dd2d1a56a1c267bb6af9ec2766092aee9",
  "data/videos-2.json": "a1966e1221d1b824b11f1524ebc5ab1e7bafd39c932486225f0a5c8aa1d03777",
  "data/videos-3.json": "91bc9d2dd4e0ea553d2b4e5c2b43e0b7d282d85fde7f59beaf1874f4ce2e9d5b",
  "icon-192.png": "6186900c4e49cd401b8e41210c05c3e2e1a22a0dc31b2b0f671e55632fc8a13a",
  "icon-512.png": "e0ceb866ba07090d3e8609ac1faae9263c8753e974482c9fe2bafc0f31e12772",
  "icon-maskable-512.png": "1c256194cbd2b8eff6421ad6102879d2cf129b0e6b0633b00ce2c5cea0f8ae3c",
  "icon.svg": "46a526192e8f491237f287aa1661a82a65186a809d7ea01838fa6fe793193e2a",
  "index.html": "87c174b60d2599b73fb36e643cfc7d6d193e920dce6d988cdcd34db8271d97bf",
  "manifest.webmanifest": "e153e014e2514563f2eec6760cde2b640e750b678860b27e9fe203f91f2cc74f"
};
const urlFor=f=>new URL(f,ROOT).href;
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try {
    for(const [file,expected] of Object.entries(ASSETS)){
      const url=urlFor(file);
      const res=await fetch(url,{cache:"no-store",redirect:"error"});
      if(!res.ok)throw Error(file);
      const buf=await res.clone().arrayBuffer();
      const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",buf));
      if(Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("")!==expected)throw Error(file);
      await cache.put(url,res);
    }
  }catch(e){await caches.delete(CACHE);throw e}
  if(self.registration.active)await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  let replaced=false;
  for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE){await caches.delete(key);replaced=true}
  await self.clients.claim();
  if(replaced)for(const c of await self.clients.matchAll({type:"window"}))if(c.navigate)c.navigate(c.url).catch(()=>{});
})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  url.search="";url.hash="";
  if(!url.href.startsWith(ROOT))return;
  const f=url.href.slice(ROOT.length)||"index.html";
  if(!Object.prototype.hasOwnProperty.call(ASSETS,f))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const saved=await cache.match(urlFor(f));
    if(saved)return saved;
    return fetch(event.request);
  })());
});
