"use strict";
const ROOT=self.registration.scope;
const PREFIX="norix-radar@"+ROOT+"#";
const CACHE=PREFIX+"a9d7335f00d30167";
const ASSETS={
  "apple-touch-icon.png": "d2c3c742945ef8c38e23b000f8c7598b2989043a2ca745f8a1ffa53dedcf8628",
  "data/channels.json": "65e60a6c1bc7be1d6901d7ff535d90da7366e815dca44aadd943590243a123f0",
  "data/meta.json": "b0798e901b2b58aaf8df7b726d92806384c251388d21827db286f70aae8e56da",
  "data/videos-1.json": "7d9017c1c14ec404c666a3e1f70f0cc4f043e61bfec756e301fa141e7cad859e",
  "data/videos-2.json": "9e1192275d7cc91533f080f88c8af4633de2f6dc37ccc03896e1a50a6dfbd196",
  "data/videos-3.json": "350f747738b41670d9c754fc43c7483da8f4bec7e7b4dabb2a9e031de506bde9",
  "icon-192.png": "6186900c4e49cd401b8e41210c05c3e2e1a22a0dc31b2b0f671e55632fc8a13a",
  "icon-512.png": "e0ceb866ba07090d3e8609ac1faae9263c8753e974482c9fe2bafc0f31e12772",
  "icon-maskable-512.png": "1c256194cbd2b8eff6421ad6102879d2cf129b0e6b0633b00ce2c5cea0f8ae3c",
  "icon.svg": "46a526192e8f491237f287aa1661a82a65186a809d7ea01838fa6fe793193e2a",
  "index.html": "0f634c759b6e39c20e16e24283472ed783019971c193bfe8fb168cc3aaf21a62",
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
  for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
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
