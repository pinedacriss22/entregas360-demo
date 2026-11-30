(() => {
  'use strict';
  const root = new URL('./', document.currentScript.src);
  const url = path => new URL(path, root).href;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let promptEvent = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEvent = e; });
  window.addEventListener('appinstalled', () => { promptEvent = null; document.querySelectorAll('[data-e360-install]').forEach(el => el.hidden = true); });
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => navigator.serviceWorker.register(url('sw.js'), {scope: root.pathname, updateViaCache:'none'}).catch(e => console.warn('Entregas360: caché offline no disponible', e)));
  }
  const paths = {
    home:'M3 10 12 3l9 7v10h-6v-6H9v6H3z',
    market:'M4 8h16l-1 13H5L4 8zm4 0V6a4 4 0 0 1 8 0v2',
    express:'M3 5h18v14H3zM3 10h18M12 5v5',
    orders:'M7 3h10v3h3v15H4V6h3zM7 10h10M7 14h10M7 18h6',
    track:'M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13zM12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    menu:'M4 6h16M4 12h16M4 18h16', install:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  function make(tag,cls,txt) { const e=document.createElement(tag); e.className=cls; if(txt)e.textContent=txt; return e; }
  function showInstallGuide() {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    const dialog = make('dialog','e360-install-dialog');
    const h=make('h2','','Instalar Entregas360');
    const p=make('p','',ios?'En Safari, toca Compartir → Añadir a pantalla de inicio. Activa «Abrir como app web» si aparece y toca Añadir.':'Abre el menú del navegador (⋮) y selecciona «Instalar aplicación» o «Añadir a pantalla de inicio». En Android recomendamos Chrome.');
    const close=make('button','btn','Entendido'); close.type='button'; close.onclick=()=>dialog.close();
    dialog.append(h,p,close); document.body.append(dialog); dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    if(typeof dialog.showModal==='function')dialog.showModal(); else {dialog.remove(); alert(p.textContent);}
  }
  async function install() {
    if (standalone()) return;
    if (promptEvent) {
      const e=promptEvent; promptEvent=null;
      try { await e.prompt(); await e.userChoice; } catch { showInstallGuide(); }
    } else showInstallGuide();
  }
  document.addEventListener('DOMContentLoaded', () => {
    const header=document.querySelector('header'), nav=header?.querySelector('nav');
    if(!header || !nav)return;
    const menu=make('button','e360-menu-toggle'); menu.type='button'; menu.innerHTML=icon('menu')+'<span>Menú</span>'; menu.setAttribute('aria-expanded','false');
    nav.id=nav.id||'e360-main-nav'; menu.setAttribute('aria-controls',nav.id); header.insertBefore(menu,nav); header.classList.add('e360-pwa-header');
    menu.onclick=()=>{const open=header.classList.toggle('e360-nav-open');menu.setAttribute('aria-expanded',String(open));};
    nav.addEventListener('click',e=>{if(e.target.closest('a')){header.classList.remove('e360-nav-open');menu.setAttribute('aria-expanded','false');}});
    const installButton=make('button','e360-install-button'); installButton.type='button'; installButton.dataset.e360Install=''; installButton.innerHTML=icon('install')+'<span>Instalar app</span>'; installButton.hidden=standalone(); installButton.onclick=install; nav.append(installButton);
    const bar=make('nav','e360-bottom-nav'); bar.setAttribute('aria-label','Navegación móvil');
    const entries=[['home','Inicio','index.html'],['market','Market','pages/market.html'],['express','Express','pages/express.html'],['orders','Pedidos','pages/pedidos.html'],['track','Rastreo','pages/rastreo.html']];
    const current=location.pathname.endsWith('/')?location.pathname+'index.html':location.pathname;
    for(const [i,label,path] of entries){const a=make('a',''); a.href=url(path); a.innerHTML=icon(i)+'<span>'+label+'</span>'; if(current===new URL(a.href).pathname)a.setAttribute('aria-current','page');bar.append(a);}
    document.body.append(bar);document.body.classList.add('e360-pwa-ready');
    if(current===new URL(url('index.html')).pathname && !standalone()){
      const panel=make('section','e360-install-panel');panel.dataset.e360Install='';
      const img=make('img','');img.src=url('icons/icon-192.png');img.alt='';img.width=52;img.height=52;
      const copy=make('div','e360-install-copy');copy.append(make('strong','','Entregas360 en tu teléfono'),make('p','','Instala la app gratis y accede desde tu pantalla de inicio.'));
      const btn=make('button','btn','Instalar app');btn.type='button';btn.onclick=install;panel.append(img,copy,btn);const hero=document.querySelector('.hero');if(hero)hero.after(panel);else document.querySelector('main')?.prepend(panel);
    }
  });
})();
