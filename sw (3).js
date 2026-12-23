/* Sudarshan: internet ho to hamesha nayi file, na ho to phone wali */
const C="sudarshan-v2";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k!==C);
  await Promise.all(old.map(k=>caches.delete(k)));
  await self.clients.claim();
  /* purani file khuli ho to ek baar nayi khol do */
  if(old.length)for(const c of await self.clients.matchAll({type:"window"}))try{await c.navigate(c.url)}catch(x){}
})()));
const LIB=/^https:\/\/(www\.gstatic\.com\/firebasejs|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)\//;
const keep=async(r,x)=>{if(x&&(x.ok||x.type==="opaque")){const c=await caches.open(C);await c.put(r,x.clone())}return x};
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    const page=r.mode==="navigate",key=page?u.origin+u.pathname:r;
    e.respondWith((async()=>{
      const net=fetch(page?key:r,{cache:"no-cache"}).then(x=>keep(key,x));net.catch(()=>{});
      const old=await caches.match(key);
      if(!old)return net;
      /* net dheema ho to 5 second baad phone wali file; nayi peeche se save ho jati hai */
      return Promise.race([net.catch(()=>old),new Promise(f=>setTimeout(()=>f(old),5000))]);
    })());
  }else if(LIB.test(r.url)){
    e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>keep(r,y))));
  }
});

/* notification dabane par app khole */
self.addEventListener("notificationclick",e=>{e.notification.close();const h=(e.notification.data||{}).h||"";e.waitUntil((async()=>{const L=await self.clients.matchAll({type:"window",includeUncontrolled:true});for(const c of L){try{await c.focus();if(h)c.postMessage({ntf:h});return}catch(x){}}await self.clients.openWindow("./"+h)})())});
