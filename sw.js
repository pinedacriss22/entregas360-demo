/* Entregas360 PWA: solo recursos estáticos propios. */
const CACHE = 'e360-pwa-static-v5';
const SCOPE = self.registration.scope;
const FILES = [
  "./",
  "alertas.js",
  "alertas.js?v=2",
  "demo-api.js",
  "demo-api.js?v=6",
  "auth-ui.js?v=2",
  "direcciones.js",
  "direcciones.js?v=4",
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
  "manifest.json?v=2",
  "pages/business.html",
  "pages/direcciones.html",
  "pages/express.html",
  "pages/login.html",
  "pages/market.html",
  "pages/pagos.html",
  "pages/pedidos.html",
  "pages/perfil.html",
  "pages/rastreo.html",
  "pages/registro.html",
  "pages/confirmar.html",
  "pages/recuperar.html",
  "pages/seguridad.html",
  "pwa.css",
  "pwa.css?v=2",
  "pwa.css?v=4",
  "videos/portada-bienvenida.jpg",
  "videos/bienvenida-es.vtt",
  "videos/portada-1.jpg",
  "videos/portada-2.jpg",
  "icons/apple-touch-icon.png?v=2",
  "pwa.js",
  "pwa.js?v=2",
  "sesion.js",
  "sesion.js?v=4",
  "styles.css"
];
const allowed = new Set(FILES.map(p => new URL(p,SCOPE).pathname));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(p => new Request(new URL(p,SCOPE),{cache:'reload'})))));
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
