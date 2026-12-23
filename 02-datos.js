// PLANOS TEST · Datos, almacenamiento, intercambio, navegación y bloqueo de giro
function fmtM(cm){return (cm/100).toFixed(2).replace('.',',')+' m'}
function parseVal(txt,unit){const v=parseFloat(String(txt).trim().replace(',','.'));if(!isFinite(v)||v<=0)return null;return unit==='m'?v*100:v}

let DIR=null;
const hasDir=typeof window.showDirectoryPicker==='function';
const FMT0={subcarpeta:true,intercambio:true,tol:5,escala:'auto',espMuro:30,espTab:10,puerta:'0,72',pAlt:'2,03',pilar:'0,30',tolF:5};
const TOL=()=>+S.fmt.tol||5;
const L={via:['CL','AV','PZ','PS','CM','CR','UR','TR','RD','Otra'],elem:['Vivienda','Local','Oficina','Edificio','Nave','Terreno / solar','Otro']};
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hoy=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const fmtF=f=>f?f.split('-').reverse().join('/'):'';
let S,view={name:'home'},T;
const dbp=new Promise((res,rej)=>{const r=indexedDB.open('planostest',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const kvGet=async k=>{const db=await dbp;return new Promise(r=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result)})};
const kvSet=async(k,v)=>{const db=await dbp;return new Promise(r=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>r()})};
const kvDel=async k=>{const db=await dbp;return new Promise(r=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=()=>r()})};
const DIRTY=new Set();
const save=()=>{xTouch();if(view.id)DIRTY.add(view.id);clearTimeout(T);T=setTimeout(persist,300);xSoon()};
const STUBK=['id','nombre','tipoElem','titular','tipoVia','via','numero','piso','cp','poblacion','provincia','mod'];
function stubOf(e){if(e.stub)return e;const s={stub:true,nF:(e.plantas||[]).length,pl:(e.plantas||[]).map(p=>({id:p.id,nombre:p.nombre,n:(p.rooms||[]).length}))};STUBK.forEach(k=>{if(e[k]!==undefined)s[k]=e[k]});return s}
const idxState=()=>({...S,exps:S.exps.map(stubOf)});
let persBusy=Promise.resolve();
function persist(){persBusy=persBusy.then(async()=>{for(const id of [...DIRTY]){const e=S.exps.find(x=>x.id===id);if(e&&!e.stub)await kvSet('e:'+id,e);DIRTY.delete(id)}await kvSet('state',idxState());autoCopia()}).catch(er=>console.error(er));return persBusy}
async function fullOf(id){const e=S.exps.find(x=>x.id===id);if(e&&!e.stub)return e;const r=await kvGet('e:'+id);if(r){normE(r);return r}return null}
async function cargar(id){const i=S.exps.findIndex(x=>x.id===id);if(i<0)return false;if(!S.exps[i].stub)return true;let r=await kvGet('e:'+id);
  if(!r&&DIR){try{if(await xPerm()){const d=await xDir();const fh=await d.getFileHandle('plantest-'+id+'.json');const o=JSON.parse(await(await fh.getFile()).text());r=o.plan}}catch(_){}}
  if(!r){alert('No se encuentran en este dispositivo los datos de este expediente. Pulsa «Sincronizar con la carpeta» en Inicio para traerlos desde Intercambio.');return false}
  normE(r);S.exps[i]=r;return true}
async function descargar(){await persist();S.exps=S.exps.map(e=>(e.stub||e.id===view.id)?e:stubOf(e))}
async function migrar(){let ch=false;for(let i=0;i<S.exps.length;i++){const e=S.exps[i];if(!e.stub){await kvSet('e:'+e.id,e);S.exps[i]=stubOf(e);ch=true}}if(ch)await kvSet('state',idxState())}
async function adoptar(){const keep=[];let falta=0;for(const e of S.exps){if(!e.stub){await kvSet('e:'+e.id,e);keep.push(stubOf(e))}else if(await kvGet('e:'+e.id))keep.push(e);else falta++}S.exps=keep;DIRTY.clear();if(falta)alert(falta+' expediente(s) de esa copia no traen sus datos (es una copia automática). Pulsa «Sincronizar con la carpeta» para traerlos desde Intercambio.')}
const C=()=>S.exps.find(x=>x.id===view.id);
const PL=()=>C().plantas.find(p=>p.id===view.hid);
const target=t=>t==='k'?PL():t==='s'?S.studio:t==='t'?S.studio.tec:t==='f'?S.fmt:C();
function normE(e){e.logos=e.logos||[];e.plantas=e.plantas||[];e.plantas.forEach(p=>{p.rooms=p.rooms||[];p.conjs=p.conjs||[];p.fichas=p.fichas||[];p.fichas.forEach(f=>{f.items=f.items||[];f.cotas=f.cotas||[];f.notes=f.notes||[];if(f.foto)f.fc=f.fc||[]})});e.mod=e.mod||0}
function norm(){S.fmt=Object.assign({},FMT0,S.fmt||{});S.studio=S.studio||{};S.studio.tec=S.studio.tec||{};S.exps=S.exps||[];S.exps.forEach(e=>{if(!e.stub)normE(e)})}

const XDIR='Intercambio-TEST';let XT=null,xBusy=false;
const xName=e=>'plantest-'+e.id+'.json';
const xDir=()=>DIR.getDirectoryHandle(XDIR,{create:true});
const xOn=()=>!!DIR&&S.fmt.intercambio!==false;
const xPerm=async()=>{try{return (await DIR.queryPermission({mode:'readwrite'}))==='granted'}catch(_){return false}};
function xTouch(){if(!['exp','plantas','planta'].includes(view.name))return;const e=S.exps.find(x=>x.id===view.id);if(e)e.mod=Date.now()}
async function xWriteObra(e){if(!e.mod)e.mod=Date.now();const d=await xDir();const fh=await d.getFileHandle(xName(e),{create:true});const w=await fh.createWritable();await w.write(JSON.stringify({tipo:'plan',version:1,plan:e}));await w.close()}
async function xWriteCur(){if(!xOn()||xBusy)return;try{if(!await xPerm())return;const e=S.exps.find(x=>x.id===view.id);if(e&&e.mod&&['exp','plantas','planta'].includes(view.name))await xWriteObra(e)}catch(_){}}
function xSoon(){clearTimeout(XT);XT=setTimeout(xWriteCur,5000)}
async function sincronizar(silent){
  if(!DIR){if(!silent)alert('Elige primero la carpeta de guardado en Ajustes.');return}
  if(xBusy)return;
  if(silent){if(!await xPerm())return}else if(!await permisoDir()){alert('No se pudo obtener permiso para la carpeta.');return}
  xBusy=true;let nu=0,ac=0,su=0,ig=0;
  try{const d=await xDir();const seen=new Set();
    for await(const [n,h] of d.entries()){if(h.kind!=='file'||!/^plantest-.+\.json$/.test(n))continue;
      try{const o=JSON.parse(await(await h.getFile()).text());const r=o.plan;if(!r||!r.id)continue;seen.add(r.id);
        const i=S.exps.findIndex(x=>x.id===r.id);
        if(i<0){await kvSet('e:'+r.id,r);S.exps.push(stubOf(r));nu++}
        else{const l=S.exps[i],rm=r.mod||0,lm=l.mod||0;const falta=l.stub&&!(await kvGet('e:'+l.id));
          if(rm>lm||falta){if(view.id===r.id){normE(r);S.exps[i]=r;DIRTY.add(r.id)}else{await kvSet('e:'+r.id,r);S.exps[i]=stubOf(r)}ac++}
          else if(rm<lm){const fl=await fullOf(l.id);if(fl){await xWriteObra(fl);su++}}
          else ig++}}catch(_){}}
    for(const e of [...S.exps])if(!seen.has(e.id)){const fl=await fullOf(e.id);if(fl){await xWriteObra(fl);su++}}
    norm();await persist();
    if(nu||ac||!silent){render();toast('🔄 Sincronizado · nuevos: '+nu+' · actualizados desde la carpeta: '+ac+' · enviados a la carpeta: '+su+' · sin cambios: '+ig)}}
  catch(e){if(!silent)alert('Error al sincronizar: '+(e.message||e))}
  xBusy=false}
async function xBorrar(id){if(!xOn())return;try{if(!await xPerm())return;const d=await xDir();await d.removeEntry('plantest-'+id+'.json')}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(XT);xWriteCur();persist()}else sincronizar(true)});
function abrirGuia(){window.open('guia.pdf?v='+VERSION,'_blank')}
function go(name,id,hid){
  if(id&&name!=='home'){const e=S.exps.find(x=>x.id===id);if(e&&e.stub){cargar(id).then(ok=>{if(ok){view={name,id,hid};render();scrollTo(0,0)}});return}}
  view={name,id,hid};render();scrollTo(0,0);if(name==='home')descargar()}
function render(){
  $('#app').innerHTML=tabsHtml()+({home:vHome,exp:vExp,plantas:vPlantas,huecos:vHuecos,planta:vPlanta,ajustes:vAjustes,acerca:vAcerca})[view.name]();$('#app').style.maxWidth=view.name==='huecos'?'none':'';
  $('#tt').textContent=({home:'PLANOS TEST',exp:'Expediente · Datos generales',plantas:'Expediente · Plantas',huecos:'Expediente · Huecos',planta:'Planta',ajustes:'Ajustes',acerca:'Acerca de'})[view.name];
  document.querySelectorAll('[data-k]').forEach(el=>{const h=()=>{const o=target(el.dataset.t);o[el.dataset.k]=el.type==='checkbox'?el.checked:el.value;save()};el.oninput=h;el.onchange=()=>{h();if(el.dataset.rr)render()}});
}
const dirCorta=e=>[[e.tipoVia,e.via].filter(Boolean).join(' '),e.numero].filter(Boolean).join(', ');
const dirLarga=e=>{const a=dirCorta(e)+(e.piso?' ('+e.piso+')':'');const b=[e.cp,e.poblacion].filter(Boolean).join(' ')+(e.provincia?' ('+e.provincia+')':'');return [a,b].filter(Boolean).join(' - ')};
function tabsHtml(){if(view.name!=='exp'&&view.name!=='plantas'&&view.name!=='huecos')return '';const e=C();if(!e)return '';
  const b=(n,t)=>`<button class="${view.name===n?'':'sec'}" onclick="go('${n}','${e.id}')">${t}</button>`;
  return `<div style="display:flex;gap:6px;margin-bottom:10px">${b('exp','Datos generales')}${b('plantas','Plantas ('+(e.plantas||[]).length+')')}${b('huecos','Huecos ('+hRows(e.plantas||[]).length+')')}</div>`}
const fl=(k,l,x={})=>{const t=x.t||'o',e=target(t),id=x.list?'dl_'+t+k:'';return `<div><label>${l}</label><input type="${x.type||'text'}" data-t="${t}" data-k="${k}" value="${esc(e[k])}" ${id?`list="${id}"`:''} ${x.ph?`placeholder="${esc(x.ph)}"`:''}>${id?`<datalist id="${id}">${x.list.map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`:''}</div>`};
const ROT={n:0,locked:false,fs:false};
async function rotLock(manual){const o=screen.orientation;
  if(!o||!o.lock){if(manual)toast('Este navegador no permite bloquear el giro. Usa el bloqueo de rotación del sistema.');return false}
  try{await o.lock(o.type)}catch(_){
    try{if(!document.fullscreenElement){await document.documentElement.requestFullscreen();ROT.fs=true}await o.lock(o.type)}
    catch(__){try{if(ROT.fs&&document.fullscreenElement)document.exitFullscreen()}catch(_){}ROT.fs=false;if(manual)toast('No se puede bloquear desde la web en este dispositivo. Usa el bloqueo de rotación del sistema.');return false}}
  ROT.locked=true;return true}
function rotUnlock(){try{screen.orientation.unlock()}catch(_){}try{if(ROT.fs&&document.fullscreenElement)document.exitFullscreen()}catch(_){}ROT.locked=false;ROT.fs=false}
function rotUI(){document.querySelectorAll('.rotk').forEach(b=>{b.textContent=ROT.locked?'🔒':'🔓';b.classList.toggle('on',ROT.locked)})}
function rotOpen(ov){ROT.n++;const tb=ov.querySelector('.tb');
  if(tb){const b=document.createElement('button');b.className='sec rotk';b.title='Bloquear giro de pantalla';b.setAttribute('aria-label','Bloquear giro de pantalla');b.textContent=ROT.locked?'🔒':'🔓';
    b.onclick=async()=>{if(ROT.locked){rotUnlock();rotUI();toast('Giro desbloqueado')}else if(await rotLock(true)){rotUI();toast('Giro bloqueado')}};tb.appendChild(b)}
  if(!ROT.locked)rotLock(false).then(rotUI);else rotUI()}
function rotClose(){ROT.n=Math.max(0,ROT.n-1);if(ROT.n===0&&ROT.locked)rotUnlock();rotUI()}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&ROT.fs){ROT.fs=false;ROT.locked=false;try{screen.orientation.unlock()}catch(_){}rotUI()}});
(function(){const ids=['cz','fz','fcov'],go=()=>new MutationObserver(ms=>ms.forEach(m=>{m.addedNodes.forEach(n=>{if(n.nodeType===1&&ids.includes(n.id))rotOpen(n)});m.removedNodes.forEach(n=>{if(n.nodeType===1&&ids.includes(n.id))rotClose()})})).observe(document.body,{childList:true});
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go)})();
function toast(t){let d=document.getElementById('toast');if(!d){d=document.createElement('div');d.id='toast';d.style.cssText='position:fixed;left:12px;right:12px;bottom:84px;background:#222;color:#fff;padding:10px 14px;border-radius:8px;z-index:90;text-align:center;font-size:15px';document.body.appendChild(d)}d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(()=>{d.style.display='none'},3800)}
function dictar(id){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){alert('Usa el micrófono del teclado del móvil.');return}
  const r=new R();r.lang='es-ES';r.onresult=e=>{let t=e.results[0][0].transcript.trim();t=t.charAt(0).toUpperCase()+t.slice(1);const el=document.getElementById(id),pv=el.value.trim();el.value=pv?(/[.!?:]$/.test(pv)?pv+' ':pv+'. ')+t:t;el.dispatchEvent(new Event('input'))};r.start()}

