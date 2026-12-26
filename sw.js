/* Keeps a copy of the app so it opens without internet. Fetches the newest page when online. */
const C='reading-steps-1';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('reading-steps-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(u.origin!==location.origin&&!font)return;
 e.respondWith((async()=>{
  const c=await caches.open(C);
  if(r.mode==='navigate'){
   try{const n=await fetch(r,{cache:'no-cache'});if(n.ok)c.put('./',n.clone());return n}
   catch(x){return (await c.match('./'))||Response.error()}
  }
  const hit=await c.match(r);if(hit)return hit;
  const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n;
 })());
});
