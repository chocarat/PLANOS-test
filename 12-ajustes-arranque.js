// PLANOS TEST · Ajustes, expediente, carpeta, copias y arranque
function vAjustes(){const s=S.studio,t=s.tec,f=S.fmt;
  const ft=(k,l,ph)=>`<label>${l}</label><input type="text" data-t="t" data-k="${k}" value="${esc(t[k])}" ${ph?`placeholder="${esc(ph)}"`:''}>`;
  return `
  <div class="card"><h3>Estudio</h3><label>Nombre (cabecera del PDF)</label><input type="text" data-t="s" data-k="nombre" value="${esc(s.nombre)}">
  <label>Líneas de contacto (dirección, teléfono, email…; van en el pie)</label><textarea data-t="s" data-k="lineas">${esc(s.lineas)}</textarea>
  <label>Firmante (cargo y nombre)</label><input type="text" data-t="s" data-k="firmante" value="${esc(s.firmante)}" placeholder="El Arquitecto, Nombre Apellidos">
  <label>Logo del estudio (cabecera, izquierda)</label>${s.logo?`<img src="${s.logo}" style="max-height:60px;display:block;margin:6px 0">`:''}<input type="file" accept="image/*" onchange="setLogo(this)"></div>
  <div class="card"><h3>Croquis y PDF</h3>
  <label>Error de cierre admitido (cm)</label><input type="number" step="1" min="1" max="50" data-t="f" data-k="tol" value="${esc(f.tol)}">
  <label>Tolerancia al fundir la planta (cm)</label><input type="number" step="1" min="1" max="30" data-t="f" data-k="tolF" value="${esc(f.tolF)}">
  <label>Escala del PDF</label><select data-t="f" data-k="escala">${['auto',20,25,50,75,100].map(x=>`<option value="${x}" ${String(f.escala)===String(x)?'selected':''}>${x==='auto'?'Automática':'1:'+x}</option>`).join('')}</select>
  <p class="mut">Los valores por defecto de espesores, puertas, pilares y antepechos se definen en cada expediente (Datos generales). Con escala fija, si la habitación no cabe en el A4 se usa la automática. La rectificación ajusta los lados a 0°, 90° y 45°.</p></div>
  <div class="card"><h3>Técnico</h3>${ft('nombre','Técnico')}${ft('titulacion','Titulación','Arquitecto')}${ft('colegio','Colegio oficial')}${ft('colegiado','Nº de colegiado')}${ft('tel','Teléfono')}${ft('email','Email')}</div>
  <div class="card"><h3>Carpeta de guardado</h3>${hasDir?`<p class="mut">${DIR?'Carpeta actual: <b>'+esc(DIR.name)+'</b>. Los PDF se guardan aquí automáticamente.':'Sin carpeta elegida: los PDF se descargan.'}</p>
  <button onclick="elegirCarpeta()">📁 ${DIR?'Cambiar carpeta':'Elegir o crear carpeta'}</button>${DIR?'<button class="sec" onclick="quitarCarpeta()">Quitar</button>':''}
  <label class="chk" style="border:0"><input type="checkbox" data-t="f" data-k="subcarpeta" ${f.subcarpeta?'checked':''}>Crear una subcarpeta por expediente (recomendado)</label>
  <label class="chk" style="border:0"><input type="checkbox" data-t="f" data-k="intercambio" ${f.intercambio!==false?'checked':''}>Intercambio de expedientes con la carpeta (subcarpeta «Intercambio») para compartirlos con otros dispositivos</label>`:'<p class="mut">Este navegador no permite elegir una carpeta. Los PDF se descargan.</p>'}</div>
  <div class="card"><h3>Copia de seguridad</h3><p class="mut">${DIR?'Con carpeta elegida, la copia se guarda en ella. «planostest-autocopia.json» se actualiza sola al generar cada PDF y cada 10 min de uso; guarda los ajustes y la lista de expedientes (los datos de cada expediente están en su archivo de la subcarpeta Intercambio). Última: '+esc(localStorage.getItem('planostest_ultimaCopia')||'ninguna'):'Elige una carpeta de guardado para activar la copia automática.'}</p><button onclick="exportar()">Exportar JSON</button><label style="display:inline-block;background:#e3e8ef;color:${VTXT};padding:11px 14px;border-radius:8px">Importar<input type="file" accept=".json" hidden onchange="importar(this)"></label></div>
  <div class="card"><button class="sec" onclick="go('acerca')">Acerca de · versión ${VERSION}</button></div>`}
function vAcerca(){return `<div class="card" style="text-align:center"><img src="icon-192.png" style="width:96px;border-radius:18px"><h3>PLANOS · Croquis de plantas</h3><div class="mut">Versión ${VERSION} · ${FECHA_V}</div></div>
  <div class="card"><h3>Ayuda</h3><p>Guía de uso de la aplicación: instalación, ajustes, expedientes, plantas, croquizador, medidas, PDF y problemas frecuentes.</p><a href="guia.pdf" target="_blank" rel="noopener" style="display:block;text-align:center;background:${VERDE};color:#fff;padding:13px;border-radius:8px;text-decoration:none;font-size:16px">📖 Abrir la guía de uso (PDF)</a></div>
  <div class="card"><h3>Información</h3><p>Aplicación web para croquizar plantas en campo: dibujo a mano alzada con rectificado automático, medidas con láser, cierre del polígono y un PDF a escala para redibujar después en AutoCAD.</p>
  <p class="mut">Los datos se guardan únicamente en este dispositivo (navegador). No se envían a ningún servidor. Haz copias con Exportar JSON en Ajustes.</p></div>
  <div class="card"><h3>Aviso</h3><p>Esta aplicación se ha creado para uso personal de su autor y se publica tal cual, sin garantía de ningún tipo. Quien la utilice lo hace bajo su exclusiva responsabilidad. El autor no responde de los daños, pérdidas de datos o perjuicios derivados de su uso, ni de la exactitud de los documentos que genera, que debe revisar y firmar el técnico competente. No sustituye al criterio profesional ni a la normativa aplicable.</p></div>
  <div class="card"><h3>Autor</h3><p>${esc(AUTOR)}</p><h3>Licencia</h3><p>© 2026 Javier Peña Alcalde. Licencia MIT: puedes usar, copiar, modificar y compartir esta aplicación, incluso con compañeros, conservando el aviso de copyright y de licencia. Se ofrece «tal cual», sin garantía.</p>
  <h3>Componentes de terceros</h3><p class="mut">Sin librerías externas. Los logos que añada cada usuario son propiedad de sus titulares y no quedan cubiertos por esta licencia.</p>
  <h3>Sitio</h3><p class="mut">https://chocarat.github.io/PLANOS/</p></div>
  <button class="sec" onclick="go('ajustes')">Volver</button>`}
async function reduce(file,max,type,qual){const b=await createImageBitmap(file);const k=Math.min(1,max/Math.max(b.width,b.height));const w=Math.round(b.width*k),h=Math.round(b.height*k);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(b,0,0,w,h);return{data:c.toDataURL(type,qual||.8),j:c.toDataURL('image/jpeg',.9),w,h}}
async function setLogo(inp){const f=inp.files[0];if(!f)return;try{const r=await reduce(f,500,'image/png');S.studio.logo=r.data;S.studio.logoJ=r.j;S.studio.lw=r.w;S.studio.lh=r.h;save();render()}catch(e){alert('Error con la imagen: '+e.message)}inp.value=''}
async function addLogos(inp){try{for(const f of inp.files){const r=await reduce(f,500,'image/png');C().logos.push(r)}}catch(e){alert('Error con el logo: '+e.message)}inp.value='';save();render()}
function delLogo(i){C().logos.splice(i,1);save();render()}
function nuevoExp(){const e={id:uid(),nombre:'',logos:[],plantas:[],mod:Date.now()};normE(e);S.exps.push(e);DIRTY.add(e.id);save();go('exp',e.id)}
function delExp(){if(confirm('¿Borrar este expediente y todos sus datos?\n\nSe borrará también su archivo de la carpeta Intercambio. Si lo tienes en otro dispositivo, bórralo allí también para que no vuelva a aparecer.')){const id=view.id;S.exps=S.exps.filter(o=>o.id!==id);xBorrar(id);kvDel('e:'+id);DIRTY.delete(id);save();go('home')}}
function exportarExp(){const o=C();dl(new Blob([JSON.stringify({tipo:'plan',version:1,plan:o})],{type:'application/json'}),'plantest-'+(o.nombre||'sin-nombre').replace(/[^\w.-]+/g,'_')+'.json')}
async function importarExp(inp){let n=0,u=0;try{for(const f of inp.files){const d=JSON.parse(await f.text());const lista=d.tipo==='plan'?[d.plan]:null;
  if(!lista){alert('«'+f.name+'» no es un archivo de PLANOS. Cada app importa sus propios archivos.');continue}
  for(const ob of lista){let ex=S.exps.find(x=>x.id===ob.id);if(ex&&ex.stub){const fx=await fullOf(ex.id);if(fx){S.exps[S.exps.indexOf(ex)]=fx;ex=fx}}DIRTY.add(ob.id);
    if(ex){if(!confirm('El expediente «'+(ex.nombre||dirCorta(ex))+'» ya existe. ¿Sustituirlo por el del archivo?'))continue;Object.assign(ex,ob);u++}else{S.exps.push(ob);n++}}}}
  catch(e){alert('Archivo no válido: '+e.message)}
  inp.value='';norm();save();render();if(n||u)alert('Expedientes añadidos: '+n+' · actualizados: '+u)}
async function elegirCarpeta(){if(!hasDir){alert('Este navegador no permite elegir una carpeta.');return}
  try{const h=await window.showDirectoryPicker({mode:'readwrite',id:'planos',startIn:'documents'});DIR=h;await kvSet('dir',h);render()}catch(e){if(e.name!=='AbortError')alert('No se pudo elegir la carpeta: '+(e.message||e))}}
async function quitarCarpeta(){if(confirm('¿Dejar de guardar en carpeta? Los PDF se descargarán.')){DIR=null;await kvSet('dir',null);render()}}
async function permisoDir(){if(!DIR)return false;try{const o={mode:'readwrite'};if(await DIR.queryPermission(o)==='granted')return true;return (await DIR.requestPermission(o))==='granted'}catch(e){return false}}
async function guardarEnCarpeta(blob,name,e){let d=DIR;const sub=S.fmt.subcarpeta&&(e.nombre||'').trim();
  if(sub)d=await DIR.getDirectoryHandle(e.nombre.trim().replace(/[\\/:*?"<>|]+/g,'_'),{create:true});
  const fh=await d.getFileHandle(name,{create:true});const w=await fh.createWritable();await w.write(blob);await w.close();return DIR.name+(sub?'/'+d.name:'')+'/'+name}
function dl(blob,name){const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),10000)}
async function copiaEnCarpeta(nombre,obj){if(!DIR)return null;const fh=await DIR.getFileHandle(nombre,{create:true});const w=await fh.createWritable();
  await w.write(new Blob([JSON.stringify(obj||idxState())],{type:'application/json'}));await w.close();localStorage.setItem('planostest_ultimaCopia',new Date().toLocaleString('es-ES'));return DIR.name+'/'+nombre}
async function autoCopia(forzar){if(!DIR)return;const ult=+localStorage.getItem('planostest_ultimaCopiaMs')||0;if(!forzar&&Date.now()-ult<600000)return;
  try{if(await DIR.queryPermission({mode:'readwrite'})!=='granted')return;await copiaEnCarpeta('planostest-autocopia.json');localStorage.setItem('planostest_ultimaCopiaMs',Date.now())}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoCopia()});
async function exportar(){const full=[];for(const e of S.exps){const f=await fullOf(e.id);if(f)full.push(f)}const obj={...idxState(),exps:full};
  const n='planostest-backup-'+new Date().toISOString().slice(0,10)+'.json';
  if(DIR&&await permisoDir()){try{const r=await copiaEnCarpeta(n,obj);alert('✔ Copia guardada en: '+r);return}catch(e){alert('No se pudo guardar en la carpeta ('+(e.message||e)+'). Se descargará.')}}
  dl(new Blob([JSON.stringify(obj)],{type:'application/json'}),n)}
async function importar(inp){const f=inp.files[0];if(f){const t=await f.text();if(/^\s*\{\s*"tipo"\s*:\s*"plan"/.test(t)){alert('Este archivo es de un expediente. Impórtalo desde Inicio › Importar expediente.');inp.value='';return}
  let o;try{o=JSON.parse(t)}catch(_){alert('Archivo no válido');return}if(!o||!Array.isArray(o.exps)){alert('Este archivo no es una copia de seguridad de PLANOS.');inp.value='';return}
  if(confirm('Esto reemplaza los datos actuales. ¿Continuar?')){S=o;await adoptar();norm();await persist();go('home')}}}
window.addEventListener('unhandledrejection',e=>alert('Error: '+(e.reason&&e.reason.message||e.reason)));
(async()=>{try{DIR=await kvGet('dir')||null}catch(_){DIR=null}S=await kvGet('state')||{studio:{nombre:'',lineas:'',firmante:'',tec:{}},exps:[]};norm();await migrar();render();sincronizar(true);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')})();

