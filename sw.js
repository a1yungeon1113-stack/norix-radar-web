"use strict";
const ROOT=self.registration.scope;
const PREFIX="norix-radar@"+ROOT+"#";
const CACHE=PREFIX+"aed52cd59a968144";
const ASSETS={
  "apple-touch-icon.png": "d2c3c742945ef8c38e23b000f8c7598b2989043a2ca745f8a1ffa53dedcf8628",
  "data/channels.json": "521581057669510949ab82ed90f3cce31d07f6d70143307d27180bca49f125e2",
  "data/meta.json": "befc25b6a1d5942534540783ddcc51f51236bc661e216df115737fdfd99947cf",
  "data/videos-1.json": "77cbba0b0bd2d68ca2da41eb68ea9e3af914b9ad44c4cb8445194f70017750be",
  "data/videos-2.json": "5ef869b98a126afaf3c600da3cf2fed335e88255c60cff6712efb24e343a3a0c",
  "data/videos-3.json": "7a3f8ec7a3cbfb3c0b68b4654d6849cfb8692c1e8ccd658489d0750beeddecf5",
  "icon-192.png": "6186900c4e49cd401b8e41210c05c3e2e1a22a0dc31b2b0f671e55632fc8a13a",
  "icon-512.png": "e0ceb866ba07090d3e8609ac1faae9263c8753e974482c9fe2bafc0f31e12772",
  "icon-maskable-512.png": "1c256194cbd2b8eff6421ad6102879d2cf129b0e6b0633b00ce2c5cea0f8ae3c",
  "icon.svg": "46a526192e8f491237f287aa1661a82a65186a809d7ea01838fa6fe793193e2a",
  "index.html": "aed52cd59a96814440ba9671d8e74ce140aa2425c0d38131c5f5fd20b96dddb4",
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
