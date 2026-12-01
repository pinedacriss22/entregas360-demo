(()=>{
const key='e360demo-v1-';
// Shared storage prefix for every module. Keep existing accounts and orders.
window.E360StorePrefix=key;
const read=(k,d)=>JSON.parse(localStorage.getItem(key+k)||JSON.stringify(d)), save=(k,v)=>localStorage.setItem(key+k,JSON.stringify(v));
const categories=['Restaurantes','Supermercados','Farmacias'].map((nombre,i)=>({id:i+1,nombre}));
const shops=['Cocina 360','Market Central','Farmacia Demo'].map((nombre,i)=>({id:i+1,nombre,categoria_id:i+1,descripcion:'Comercio ficticio de demostración',costo_envio:45}));
const products=['Hamburguesa','Pizza personal','Canasta básica','Jugo natural','Vitaminas','Botiquín'].map((nombre,i)=>({id:i+1,nombre,descripcion:'Producto de demostración',comercio_id:Math.floor(i/2)+1,comercio:shops[Math.floor(i/2)].nombre,precio:[120,150,280,35,95,180][i],stock:20}));
const original=window.fetch.bind(window), response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}}), error=(msg,status=400)=>response({error:msg},status);
const digest=async p=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p)))).map(x=>x.toString(16).padStart(2,'0')).join('');
const norm=v=>String(v??'').trim().toLowerCase();
const questions=['¿Cuál es tu palabra clave ficticia número 1?','¿Cuál es tu palabra clave ficticia número 2?','¿Qué nombre inventado le darías a una mascota?','¿Qué nombre inventado le darías a una ciudad?'];
const validPhone=v=>/^\+?[0-9 ()-]{8,20}$/.test(String(v||'')) && String(v).replace(/\D/g,'').length>=8 && String(v).replace(/\D/g,'').length<=15;
const validPass=v=>typeof v==='string' && v.length>=8 && v.length<=128;
const newSalt=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
const secureHash=async (value,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(value),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:210000,hash:'SHA-256'},k,256);return Array.from(new Uint8Array(bits),x=>x.toString(16).padStart(2,'0')).join('')};
const setPass=async(u,p)=>{u.salt=newSalt();u.hash=await secureHash(p,u.salt)};
const matches=async(u,p)=>u.hash===(u.salt?await secureHash(p,u.salt):await digest(p));
const lookup=(users,email)=>users.find(u=>norm(u.correo)===norm(email));
const isVerified=u=>u && u.verified!==false;
const newCode=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
function issueCode(u,purpose){const code=newCode();u[purpose]={code,expires:Date.now()+10*60*1000,attempts:0};return code;}
function checkCode(u,purpose,code){const x=u?.[purpose];if(!x||x.expires<Date.now()||x.attempts>=5)return false;x.attempts++;return x.code===String(code).trim()}
const publicUser=x=>({id:x.id,nombre:x.nombre,apellido:x.apellido,correo:x.correo,telefono:x.telefono||'',rol:'cliente',verified:isVerified(x)});
window.E360Questions=questions;
window.fetch=async (url,opt={})=>{if(typeof url!=='string'||!url.startsWith('/api/'))return original(url,opt);const path=url.slice(5), method=opt.method||'GET', b=JSON.parse(opt.body||'{}'); let users=read('users',[]), uid=read('session',null), u=users.find(x=>x.id===uid);
if(path==='categorias')return response(categories);if(path==='comercios')return response(shops);if(path==='productos')return response(products);
if(path==='registro'){
 if(!norm(b.nombre)||!norm(b.apellido)||!/^\S+@\S+\.\S+$/.test(norm(b.correo))||!validPhone(b.telefono)||!validPass(b.password))return error('Completa todos los datos, incluyendo un teléfono válido y contraseña de al menos 8 caracteres.');
 if(!Array.isArray(b.questions)||b.questions.length!==2||b.questions[0]===b.questions[1]||!b.questions.every(q=>questions.includes(q))||!Array.isArray(b.answers)||b.answers.length!==2||!b.answers.every(a=>norm(a).length>=3))return error('Selecciona dos preguntas diferentes y completa sus respuestas ficticias.');
 if(lookup(users,b.correo))return error('Correo ya registrado. Si está pendiente, solicita otro código.');
 let x={id:Date.now(),nombre:b.nombre.trim(),apellido:b.apellido.trim(),correo:norm(b.correo),telefono:b.telefono.trim(),rol:'cliente',verified:false,questions:b.questions,answerSalt:newSalt()};await setPass(x,b.password);x.answerHashes=await Promise.all(b.answers.map(a=>secureHash(norm(a),x.answerSalt)));const code=issueCode(x,'verify');users.push(x);save('users',users);return response({mensaje:'Cuenta pendiente de confirmación',demoCode:code},201);
}
if(path==='auth/resend'){const x=lookup(users,b.correo);if(!x||x.verified!==false)return error('No hay una cuenta pendiente con ese correo.');const code=issueCode(x,'verify');save('users',users);return response({demoCode:code});}
if(path==='auth/verify'){const x=lookup(users,b.correo);if(!x||x.verified!==false)return error('No hay una cuenta pendiente.');const ok=checkCode(x,'verify',b.code);if(ok){x.verified=true;delete x.verify;}save('users',users);return ok?response({mensaje:'Cuenta confirmada'}):error('Código incorrecto, vencido o sin intentos. Solicita otro.');}
if(path==='login'){const x=lookup(users,b.correo);if(!x||!await matches(x,b.password))return error('Credenciales incorrectas',401);if(!isVerified(x))return error('Confirma tu cuenta antes de iniciar sesión.',403);save('session',x.id);return response({usuario:publicUser(x),autenticado:true});}
if(path==='auth/reset-request'){const x=lookup(users,b.correo);if(!isVerified(x))return error('Cuenta de demostración no encontrada o sin confirmar.');const code=issueCode(x,'reset');save('users',users);return response({demoCode:code});}
if(path==='auth/reset-email'){const x=lookup(users,b.correo);if(!validPass(b.password))return error('La contraseña debe tener entre 8 y 128 caracteres.');const ok=isVerified(x)&&checkCode(x,'reset',b.code);if(ok){await setPass(x,b.password);delete x.reset;if(uid===x.id)save('session',null);}save('users',users);return ok?response({mensaje:'Contraseña restablecida'}):error('Código incorrecto, vencido o sin intentos.');}
if(path==='auth/questions'){const x=lookup(users,b.correo);if(!isVerified(x)||!x.questions)return error('Esta cuenta no tiene preguntas configuradas. Usa el correo de demostración.');return response({questions:x.questions});}
if(path==='auth/reset-questions'){const x=lookup(users,b.correo);if(!isVerified(x)||!x.answerHashes||!validPass(b.password)||!Array.isArray(b.answers)||b.answers.length!==2)return error('Completa los datos requeridos.');if(x.questionLock>Date.now())return error('Demasiados intentos. Vuelve a intentarlo en 10 minutos.');const hashes=await Promise.all(b.answers.map(a=>secureHash(norm(a),x.answerSalt)));if(!hashes.every((h,i)=>h===x.answerHashes[i])){x.questionAttempts=(x.questionAttempts||0)+1;if(x.questionAttempts>=5){x.questionLock=Date.now()+600000;x.questionAttempts=0;}save('users',users);return error('Las respuestas no coinciden.');}await setPass(x,b.password);delete x.reset;delete x.questionAttempts;delete x.questionLock;save('users',users);if(uid===x.id)save('session',null);return response({mensaje:'Contraseña restablecida'});}
if(path==='logout'){save('session',null);return response({mensaje:'Sesión cerrada'})}if(!isVerified(u))return error('Inicia sesión',401);
if(path==='sesion')return response({autenticado:true,usuario:publicUser(u)});
if(path==='perfil'){if(!validPhone(b.telefono))return error('Ingresa un teléfono válido.');if(norm(b.correo)!==norm(u.correo))return error('El correo confirmado no se puede cambiar desde este formulario.');for(const k of ['nombre','apellido','telefono'])u[k]=b[k];save('users',users);return response({usuario:publicUser(u)})}
if(path==='seguridad/password'){if(!await matches(u,b.passwordActual))return error('Contraseña actual incorrecta');if(!validPass(b.passwordNueva))return error('Contraseña inválida.');await setPass(u,b.passwordNueva);save('users',users);return response({mensaje:'Contraseña actualizada'})}
if(path==='auth/enroll-questions'){if(!await matches(u,b.passwordActual)||!Array.isArray(b.questions)||b.questions.length!==2||b.questions[0]===b.questions[1]||!b.questions.every(q=>questions.includes(q))||!Array.isArray(b.answers)||b.answers.length!==2||!b.answers.every(a=>norm(a).length>=3))return error('Verifica tu contraseña y completa dos preguntas distintas.');u.questions=b.questions;u.answerSalt=newSalt();u.answerHashes=await Promise.all(b.answers.map(a=>secureHash(norm(a),u.answerSalt)));save('users',users);return response({mensaje:'Preguntas guardadas'});}
if(path==='pedidos' && method==='POST'){
 const addresses=read('addresses-'+uid,[]), address=addresses.find(v=>String(v.id)===String(b.addressId)&&['alias','ciudad','colonia','direccion'].every(k=>norm(v[k])));
 if(!address)return error('Registra y selecciona una dirección válida antes de confirmar.');
 const type=b.type; if(!['Market','Express','Business'].includes(type))return error('Servicio inválido.');
 let total=0,detail='',origin='';
 if(type==='Market'){
  const items=read('cart-'+uid,[]); if(!items.length||items.some(id=>!products.some(p=>p.id===id)))return error('Revisa los productos de tu carrito.');
  total=items.reduce((s,id)=>s+products.find(p=>p.id===id).precio,0)+45;
  detail=[...new Set(items)].map(id=>items.filter(x=>x===id).length+' × '+products.find(p=>p.id===id).nombre).join(', ');
  origin='Comercios Market (simulado)';
 }else if(type==='Express'){
  if(!norm(b.origin)||!norm(b.recipient)||!norm(b.packageType))return error('Completa los datos de recogida y del paquete.');
  total=80;origin=String(b.origin).trim();detail='Envío '+b.packageType+' · Destinatario: '+b.recipient;
 }else{if(!norm(b.company))return error('Completa los datos del negocio.');detail='Solicitud de cotización · '+b.company;}
 const snapshot=Object.fromEntries(['id','alias','ciudad','colonia','direccion','referencia'].map(k=>[k,address[k]??'']));
 const orders=read('orders-'+uid,[]), id='E360-'+Date.now().toString(36).toUpperCase()+'-'+newSalt().slice(0,4).toUpperCase();
 const order={id,type,total,detail,paid:false,address:snapshot,origin};orders.push(order);save('orders-'+uid,orders);if(type==='Market')save('cart-'+uid,[]);return response({pedido:order},201);
}
if(path.startsWith('direcciones')){let a=read('addresses-'+uid,[]), id=Number(path.split('/')[1]), x=a.find(v=>v.id===id);if(method==='GET')return response(a);if(['POST','PUT'].includes(method)&&!['alias','ciudad','colonia','direccion'].every(k=>norm(b[k])))return error('Completa alias, ciudad, colonia y dirección.');if(method==='POST'){a.push({...b,id:Date.now(),principal:a.length?Number(b.principal||0):1});if(a.at(-1).principal)a.forEach(v=>v.principal=Number(v===a.at(-1)))}else if(!x)return error('Dirección no encontrada',404);else if(method==='DELETE'){a=a.filter(v=>v!==x);if(a.length&&!a.some(v=>v.principal))a[0].principal=1}else if(method==='PATCH'){a.forEach(v=>v.principal=Number(v===x))}else if(method==='PUT'){Object.assign(x,b);if(x.principal)a.forEach(v=>v.principal=Number(v===x))}save('addresses-'+uid,a);return response({mensaje:'Dirección actualizada'})}return error('Función no disponible',404)};
const base=new URL('./',document.currentScript.src).href;
window.demoAdd=id=>{const uid=read('session',null);if(!uid){location.href=base+'login/';return;}if(!products.some(p=>p.id===id))return;const a=read('cart-'+uid,[]);a.push(id);save('cart-'+uid,a);alert('Producto agregado al carrito');};
})();
