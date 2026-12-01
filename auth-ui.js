(()=>{
 const $=id=>document.getElementById(id), page=document.querySelector('[data-auth-page]')?.dataset.authPage;
 const form=$('auth-form'), val=id=>$(id)?.value||'', message=(text,error=false)=>{if($('auth-message')){$('auth-message').textContent=text;$('auth-message').dataset.error=String(error);}}, clearMail=()=>{if($('demo-mail')){$('demo-mail').hidden=true;$('demo-mail').replaceChildren();}};
 function mail(code,kind){if(!code)return;const x=$('demo-mail');if(!x)return;x.hidden=false;const t=document.createElement('p');t.textContent='Buzón simulado · '+kind+' (no se ha enviado un correo real)';const c=document.createElement('strong');c.textContent=code;const desc=document.createElement('p');desc.textContent='Copia el código. Vence en 10 minutos.';x.replaceChildren(t,c,desc);}
 async function api(route,body){const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||'No se pudo completar la operación');return d;}
 function bind(element,event,fn){if(!element)return;element.addEventListener(event,async e=>{e.preventDefault();const buttons=[...((element.closest('form')||element).querySelectorAll?.('button')||[])];if(element.tagName==='BUTTON'&&!buttons.includes(element))buttons.push(element);buttons.forEach(b=>b.disabled=true);message('Procesando…');try{await fn(e)}catch(err){message(err.message,true)}finally{buttons.forEach(b=>b.disabled=false)}});}
 function fillQuestions(){for(const id of ['q1','q2']){const x=$(id);if(!x)continue;for(const q of window.E360Questions||[]){const opt=document.createElement('option');opt.value=q;opt.textContent=q;x.append(opt)}if(id==='q2')x.selectedIndex=1;}}
 const questions=()=>[val('q1'),val('q2')], answers=()=>[val('a1'),val('a2')];
 function password(){if(val('password')!==val('confirmar'))throw Error('Las contraseñas no coinciden.');if(val('password').length<8||val('password').length>128)throw Error('La contraseña debe tener entre 8 y 128 caracteres.');return val('password');}
 function email(){if(!$('correo').reportValidity())throw Error('Ingresa un correo válido.');return val('correo').trim();}
 function go(url){location.href=url;}
 fillQuestions();if($('auth-mode'))$('auth-mode').textContent='Modo demostración: las cuentas se guardan en este navegador. Los códigos aparecen en un buzón simulado; no se envían correos reales. Usa únicamente datos ficticios.';
 if(page==='registro'){
  bind(form,'submit',async()=>{const correo=email();const d=await api('registro',{nombre:val('nombre'),apellido:val('apellido'),correo,telefono:val('telefono'),password:password(),questions:questions(),answers:answers()});sessionStorage.setItem('e360-confirm-email',correo);if(d.demoCode)sessionStorage.setItem('e360-confirm-code',d.demoCode);go('confirmar.html');});
 }
 if(page==='login'){
  bind(form,'submit',async()=>{await api('login',{correo:email(),password:val('password')});go('../index.html');});
 }
 if(page==='confirmar'){
  $('correo').value=sessionStorage.getItem('e360-confirm-email')||'';const code=sessionStorage.getItem('e360-confirm-code');if(code){mail(code,'Confirmación de cuenta');sessionStorage.removeItem('e360-confirm-code');}
  bind($('resend'),'click',async()=>{clearMail();const d=await api('auth/resend',{correo:email()});mail(d.demoCode,'Confirmación de cuenta');message(d.mensaje||'Nuevo código de demostración generado.');});
  bind(form,'submit',async()=>{await api('auth/verify',{correo:email(),code:val('code')});sessionStorage.removeItem('e360-confirm-email');clearMail();message('¡Cuenta confirmada! Ya puedes iniciar sesión.');form.hidden=true;});
 }
 if(page==='recuperar'){
  let method='email', requested='';const fields=$('recovery-fields');const resetFields=()=>{fields.hidden=true;fields.querySelectorAll('input').forEach(x=>{x.disabled=true;x.value=''});requested='';clearMail();};resetFields();
  function select(m){method=m;resetFields();$('method-email').setAttribute('aria-pressed',String(m==='email'));$('method-questions').setAttribute('aria-pressed',String(m==='questions'));$('request').textContent=m==='email'?'Solicitar código':'Cargar preguntas';message('');}
  $('method-email').onclick=()=>select('email');$('method-questions').onclick=()=>select('questions');select('email');$('correo').addEventListener('input',resetFields);
  bind($('request'),'click',async()=>{resetFields();const correo=email();if(method==='email'){const d=await api('auth/reset-request',{correo});mail(d.demoCode,'Recuperación de contraseña');}else{const d=await api('auth/questions',{correo});$('question1').textContent=d.questions[0];$('question2').textContent=d.questions[1];}requested=correo;fields.hidden=false;$('recovery-code').hidden=method!=='email';$('recovery-questions').hidden=method!=='questions';fields.querySelectorAll('input').forEach(x=>{x.disabled=!!x.closest('[hidden]');x.required=!x.disabled});message('Completa los datos y establece tu nueva contraseña.');});
  bind(form,'submit',async()=>{if(fields.hidden||requested!==email())throw Error('Solicita primero la recuperación.');await api(method==='email'?'auth/reset-email':'auth/reset-questions',{correo:requested,code:val('code'),answers:answers(),password:password()});clearMail();form.hidden=true;message('Contraseña actualizada. Ya puedes iniciar sesión.');});
 }
 if($('enroll-form')){bind($('enroll-form'),'submit',async()=>{await api('auth/enroll-questions',{questions:questions(),answers:answers(),passwordActual:val('enroll-password')});$('enroll-form').reset();message('Preguntas guardadas correctamente.');});}
})();
