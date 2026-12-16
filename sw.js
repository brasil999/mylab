const C="hip-v33",A=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","fundo.jpg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(A.map(u=>c.add(u)))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))));self.clients.claim()});
// Rede primeiro, mas com limite de 4 s: em sinal fraco usa o cache e segue atualizando em segundo plano.
self.addEventListener("fetch",e=>{
  const q=e.request;
  if(q.method!="GET"||new URL(q.url).origin!=location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const net=fetch(q).then(r=>{if(r&&r.ok)c.put(q,r.clone());return r});
    e.waitUntil(net.catch(()=>{}));
    try{return await Promise.race([net,new Promise((_,j)=>setTimeout(j,4000))])}
    catch(x){return (await c.match(q,{ignoreSearch:true}))||(q.mode=="navigate"?await c.match("index.html"):Response.error())}
  })());
});
