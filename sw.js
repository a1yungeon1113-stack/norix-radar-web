"use strict";
const ROOT=self.registration.scope;
const PREFIX="norix-radar@"+ROOT+"#";
const CACHE=PREFIX+"4e76e7e6af7f4da8";
const ASSETS={
  "apple-touch-icon.png": "d2c3c742945ef8c38e23b000f8c7598b2989043a2ca745f8a1ffa53dedcf8628",
  "data/channels.json": "1b4c4a963d6837f689fff177b9a055237aaaedd279bcc36c0d914c35d58a56d7",
  "data/meta.json": "519aab4b32092d04886024ed991131b2bd37e6ecac7576e7fa8e158b6940e4d4",
  "data/videos-1.json": "77717ccdbae4a6d7d241d6e998e6ef2cc9f1fef632613e678505d2ca90c4d8fb",
  "data/videos-2.json": "b9a7b880c70a2aeead74d51bdb9ab722c1bfab426d8c05b9a7fbeb62ab74901f",
  "data/videos-3.json": "f3897eecaf306bae1ef610be42990b59e72b3fcf7b99a86f7a6c80608a9f6240",
  "icon-192.png": "6186900c4e49cd401b8e41210c05c3e2e1a22a0dc31b2b0f671e55632fc8a13a",
  "icon-512.png": "e0ceb866ba07090d3e8609ac1faae9263c8753e974482c9fe2bafc0f31e12772",
  "icon-maskable-512.png": "1c256194cbd2b8eff6421ad6102879d2cf129b0e6b0633b00ce2c5cea0f8ae3c",
  "icon.svg": "46a526192e8f491237f287aa1661a82a65186a809d7ea01838fa6fe793193e2a",
  "index.html": "4e76e7e6af7f4da8953c25ed8047c26bf1fb7212afc6d24793717d32e4184eca",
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
