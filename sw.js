"use strict";
const ROOT=self.registration.scope;
const PREFIX="norix-radar@"+ROOT+"#";
const CACHE=PREFIX+"0b984b178a71152e";
const ASSETS={
  "apple-touch-icon.png": "d2c3c742945ef8c38e23b000f8c7598b2989043a2ca745f8a1ffa53dedcf8628",
  "data/channels.json": "d668f372a15f4f08fd3d767b7920ab5efcff2bd7ccd578063a3f086547c3eaf9",
  "data/meta.json": "4715a00a0a4272494e2223512ba475318004a813a39477c5670c3a940ff2e083",
  "data/videos-1.json": "01a37498145355731785b3fcb3ebeda0bceed8d5e7a22afbb3e17913b87238eb",
  "data/videos-2.json": "2d1efd159e7165e6a779f6560de4a178d1be6db7f113b81743631fc9cc0b0baa",
  "data/videos-3.json": "aae0e089b5a79485d682081c8e90661b374ff5ef347304e1b9a2b47fb7cd7bf6",
  "icon-192.png": "6186900c4e49cd401b8e41210c05c3e2e1a22a0dc31b2b0f671e55632fc8a13a",
  "icon-512.png": "e0ceb866ba07090d3e8609ac1faae9263c8753e974482c9fe2bafc0f31e12772",
  "icon-maskable-512.png": "1c256194cbd2b8eff6421ad6102879d2cf129b0e6b0633b00ce2c5cea0f8ae3c",
  "icon.svg": "46a526192e8f491237f287aa1661a82a65186a809d7ea01838fa6fe793193e2a",
  "index.html": "0b984b178a71152e6ff4090d9eb3f94e318209be5f54f8b5b642a9abb11e3e3f",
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
