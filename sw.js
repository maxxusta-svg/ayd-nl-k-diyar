const root=self.registration.scope;
const prefix='ayd-'+root+'-';
const version=prefix+'2';
const files=['index.html','textures.js','icon.png','icon192.png','manifest.json','game-policy.js','game-policy.css','model-source.txt','privacy-policy.html','terms.html','contact.html','delete-data.html','delete-data.js','policy-style.css'].map(f=>new URL(f,root).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 url.search='';
 const key=url.href===root?files[0]:url.href;
 if(!files.includes(key))return;
 e.respondWith(caches.open(version).then(async c=>(await c.match(key))||fetch(e.request)));
});
