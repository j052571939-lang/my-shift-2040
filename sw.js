const CACHE='my-shift-2040-v820';
const CORE=['./index.html','./manifest.webmanifest','./icon.svg','./data/official_calendar.json','./version.json'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(async cache=>{await cache.add(new Request('./index.html',{cache:'reload'}));for(const url of CORE.slice(1)){try{await cache.add(new Request(url,{cache:'reload'}))}catch(e){}}}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('my-shift-2040-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  const u=new URL(req.url);
  const own=async()=>{const c=await caches.open(CACHE);return c.match(req,{ignoreSearch:true})};
  if(u.pathname.endsWith('/version.json')){event.respondWith(fetch(new Request(req,{cache:'no-store'})).catch(()=>new Response('{}',{headers:{'Content-Type':'application/json'}})));return}
  if(u.pathname.endsWith('/data/official_calendar.json')){event.respondWith(fetch(req).then(async response=>{if(response.ok){const copy=response.clone();const c=await caches.open(CACHE);await c.put(req,copy)}return response}).catch(own));return}
  if(req.mode==='navigate'){event.respondWith(fetch(req).then(async response=>{if(response.ok){const copy=response.clone();const c=await caches.open(CACHE);await c.put('./index.html',copy)}return response}).catch(async()=>await own()||await (await caches.open(CACHE)).match('./index.html')));return}
  event.respondWith(own().then(hit=>hit||fetch(req)));
});
