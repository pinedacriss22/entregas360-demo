/* Entregas360 PWA: solo recursos estáticos propios. */
const CACHE = 'e360-pwa-static-v10';
const SCOPE = self.registration.scope;
const FILES = [
  "./",
  "alertas.js",
  "alertas.js?v=2",
  "demo-api.js",
  "demo-api.js?v=8",
  "demo-api.js?v=9",
  "delivery.js",
  "delivery.js?v=9",
  "delivery.css",
  "delivery.css?v=9",
  "auth-ui.js?v=8",
  "direcciones.js",
  "direcciones.js?v=8",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "images/business.jpg",
  "images/comercio-1.jpg",
  "images/comercio-2.jpg",
  "images/comercio-3.jpg",
  "images/express.jpg",
  "images/market.jpg",
  "images/producto-1.jpg",
  "images/producto-2.jpg",
  "images/producto-3.jpg",
  "images/producto-4.jpg",
  "images/producto-5.jpg",
  "images/producto-6.jpg",
  "icono.png",
  "icono.png?v=2",
  "index.html",
  "manifest.json",
  "manifest.json?v=8",
  "pages/business.html",
  "business/",
  "business/index.html",
  "pages/direcciones.html",
  "direcciones/",
  "direcciones/index.html",
  "pages/express.html",
  "express/",
  "express/index.html",
  "pages/login.html",
  "login/",
  "login/index.html",
  "pages/market.html",
  "market/",
  "market/index.html",
  "pages/pagos.html",
  "pagos/",
  "pagos/index.html",
  "pages/pedidos.html",
  "pedidos/",
  "pedidos/index.html",
  "pages/perfil.html",
  "perfil/",
  "perfil/index.html",
  "pages/rastreo.html",
  "rastreo/",
  "rastreo/index.html",
  "pages/registro.html",
  "registro/",
  "registro/index.html",
  "pages/confirmar.html",
  "confirmar/",
  "confirmar/index.html",
  "pages/recuperar.html",
  "recuperar/",
  "recuperar/index.html",
  "pages/seguridad.html",
  "seguridad/",
  "seguridad/index.html",
  "pwa.css",
  "pwa.css?v=2",
  "pwa.css?v=4",
  "icons/apple-touch-icon.png?v=2",
  "videos/portada-promocional.jpg",
  "videos/portada-tutorial-app.jpg",
  "pwa.js",
  "pwa.js?v=8",
  "sesion.js",
  "sesion.js?v=8",
  "styles.css"
];
const allowed = new Set(FILES.map(p => new URL(p,SCOPE).pathname));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(p => new Request(new URL(p,SCOPE),{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('e360-pwa-static-') && key!==CACHE)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener('fetch', event => {
  const req=event.request, u=new URL(req.url);
  if(req.headers.has('range')||req.method!=='GET'||u.origin!==self.location.origin||!allowed.has(u.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try {
      const res=await fetch(req,{cache:'no-cache'});
      if(res.ok && res.type==='basic' && !res.redirected){try{await cache.put(new Request(u.origin+u.pathname+u.search),res.clone());}catch{}}
      return res;
    }catch{
      const saved=await cache.match(req,{ignoreSearch:true});
      if(saved)return saved;
      return new Response('Sin conexión. Abre Entregas360 con Internet para actualizar sus archivos.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
