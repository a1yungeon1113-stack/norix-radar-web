"use strict";
const ROOT=self.registration.scope;
const PREFIX="norix-radar@"+ROOT+"#";
const CACHE=PREFIX+"db1140d9d5099599";
const ASSETS={
  "apple-touch-icon.png": "d2c3c742945ef8c38e23b000f8c7598b2989043a2ca745f8a1ffa53dedcf8628",
  "data/channels.json": "a1c428277a4699b1463d624ef072fb2170bfb6e9db56373c1e5e964e95dfd1ea",
  "data/meta.json": "89d11c856e6713f02ded0c89e21565fb3d9d85b13a1ccfc6b8e960f94cff4026",
  "data/videos-1.json": "ed4e8b7e3103ad6d6a56010321de661146a0356c1aaddedcf2a72f96859944ba",
  "data/videos-2.json": "b17e6c91749f0f12a560b8344d860cda366147ced3dda828b0de62ebe1bd6b52",
  "data/videos-3.json": "e0f2c6259a6a2654b124527c030ba0934c5a4cd46ac2cbd3d4010068a539d6c1",
  "icon-192.png": "6186900c4e49cd401b8e41210c05c3e2e1a22a0dc31b2b0f671e55632fc8a13a",
  "icon-512.png": "e0ceb866ba07090d3e8609ac1faae9263c8753e974482c9fe2bafc0f31e12772",
  "icon-maskable-512.png": "1c256194cbd2b8eff6421ad6102879d2cf129b0e6b0633b00ce2c5cea0f8ae3c",
  "icon.svg": "46a526192e8f491237f287aa1661a82a65186a809d7ea01838fa6fe793193e2a",
  "index.html": "db1140d9d50995999cc34c74ea907707a23142b2e9128e6709daadedebea430a",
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
