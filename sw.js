const SHELL='noor-shell-v12';
const RUNTIME='noor-runtime-v11';
const CORE=['./','./index.html','./styles.css','./app.js','./manifest.webmanifest','./assets/logo.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(SHELL).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>!['noor-shell-v12','noor-runtime-v11','noor-audio-v1'].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin===location.origin){event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{const copy=res.clone();caches.open(SHELL).then(c=>c.put(req,copy));return res}).catch(()=>caches.match('./index.html'))));return;}
 if(url.hostname==='api.alquran.cloud'||url.hostname==='www.mp3quran.net'||url.hostname==='api.aladhan.com')event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{if(res.ok)caches.open(RUNTIME).then(c=>c.put(req,res.clone()));return res}).catch(()=>hit)));
});
