/* 오프라인에서도 열리도록 게임 파일을 기기에 저장.
   게임 화면(index.html)은 항상 새 버전을 먼저 받아 오고, 인터넷이 없을 때만 저장본을 씀 */
const CACHE='tidy-v19';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys(),old=ks.filter(k=>k!==CACHE);await Promise.all(old.map(k=>caches.delete(k)));
  await self.clients.claim();
  /* 예전 버전이 화면에 떠 있으면 한 번 새로고침해서 새 버전으로 */
  if(old.length){const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.navigate(c.url).catch(()=>{}))}
})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const page=r.mode==='navigate'||r.url.endsWith('/')||r.url.endsWith('index.html');
  if(page){e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy));return res}).catch(()=>caches.match(r).then(h=>h||caches.match('./index.html'))));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy));return res})))});
