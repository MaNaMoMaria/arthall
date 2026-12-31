/* Keeps the app usable offline. Code and texts come from the network first; photos and libraries come from the cache first. */
const C='arthall-1',slow=/\/(art|vendor|icons|data\/img)\//;
addEventListener('install',()=>skipWaiting());addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/')||u.pathname.endsWith('/admin.html'))return;const key=u.origin+u.pathname;
  const net=async()=>{const r=await fetch(e.request);if(r.ok)(await caches.open(C)).put(key,r.clone());return r},old=async()=>(await caches.open(C)).match(key);
  e.respondWith(slow.test(u.pathname)?old().then(r=>r||net()):net().catch(async x=>{const r=await old();if(r)return r;throw x}))});
