// PLANOS TEST · Pantallas de inicio y datos generales del expediente
function vHome(){
  let h=`<button class="big" onclick="nuevoExp()">+ Expediente</button><label style="display:block;text-align:center;background:#e3e8ef;color:${VTXT};padding:13px;border-radius:8px;margin:4px 0">📥 Importar expediente desde archivo<input type="file" accept=".json,application/json" multiple hidden onchange="importarExp(this)"></label>${DIR&&S.fmt.intercambio!==false?'<button class="sec" style="width:100%;padding:13px;margin:4px 0" onclick="sincronizar()">🔄 Sincronizar con la carpeta</button>':''}<div style="height:12px"></div>`;
  if(!S.exps.length)h+='<p class="mut">Crea tu primer expediente y revisa antes los Ajustes (⚙): carpeta de guardado y estudio.</p>';
  S.exps.forEach(e=>{
    h+=`<div class="card" style="border-left:8px solid ${VERDE}"><h3>${esc(e.nombre)||'(sin nº de expediente)'}</h3><div class="mut">${esc(e.tipoElem)}${e.tipoElem&&dirLarga(e)?' · ':''}${esc(dirLarga(e))}</div><div class="mut">${esc(e.titular)}</div>
    <button onclick="go('exp','${e.id}')">Datos generales</button><button onclick="go('plantas','${e.id}')">Plantas (${e.stub?(e.nF||0):(e.plantas||[]).length})</button><button class="sec" onclick="generarPDF('${e.id}',this)">📄 PDF</button>
    ${(e.stub?(e.pl||[]):e.plantas.map(p=>({id:p.id,nombre:p.nombre,n:p.rooms.length}))).map(p=>`<div class="chk" onclick="go('planta','${e.id}','${p.id}')"><b>${esc(p.nombre)||'(sin nombre)'}</b><small>${p.n} hab.</small></div>`).join('')}</div>`});
  return h}
function vExp(){const e=C();
  return `<div class="card"><h3>Expediente</h3>${fl('nombre','Nº de expediente / nombre de la obra')}${fl('tipoElem','Tipo de elemento',{list:L.elem})}</div>
  <div class="card"><h3>Titular / promotor</h3>${fl('titular','Nombre / razón social')}<div class="grid2">${fl('ttel','Teléfono')}${fl('temail','Email')}</div></div>
  <div class="card"><h3>Elemento croquizado</h3><div class="grid2">${fl('tipoVia','Tipo de vía',{list:L.via})}${fl('numero','Número')}</div>${fl('via','Vía')}
  <div class="grid2">${fl('piso','Piso / puerta')}${fl('cp','Código postal')}</div><div class="grid2">${fl('poblacion','Población')}${fl('provincia','Provincia')}</div></div>
  <div class="card"><h3>Valores por defecto de este expediente</h3><p class="mut">Se aplican al croquizar este expediente (espesores, puertas, pilares y antepechos). Cada expediente puede tener los suyos.</p>
  <div class="grid2"><div><label>Espesor de muros (cm)</label><input type="number" step="1" min="1" max="200" value="${esc(dv('espMuro'))}" oninput="setDef('espMuro',this.value)"></div><div><label>Espesor de tabiques (cm)</label><input type="number" step="1" min="1" max="200" value="${esc(dv('espTab'))}" oninput="setDef('espTab',this.value)"></div></div>
  <div class="grid2"><div><label>Ancho de puerta (m)</label><input type="text" inputmode="decimal" value="${esc(dv('puerta'))}" oninput="setDef('puerta',this.value)"></div><div><label>Alto de puerta (m)</label><input type="text" inputmode="decimal" value="${esc(dv('pAlt'))}" oninput="setDef('pAlt',this.value)"></div></div>
  <div class="grid2"><div><label>Lado del pilar (m)</label><input type="text" inputmode="decimal" value="${esc(dv('pilar'))}" oninput="setDef('pilar',this.value)"></div><div><label>Antepecho de ventanas (m)</label><input type="text" inputmode="decimal" value="${esc(dv('antep'))}" oninput="setDef('antep',this.value)"></div></div></div>
  <div class="card"><h3>Observaciones</h3><textarea id="objeto" data-t="o" data-k="objeto" placeholder="Motivo del croquis, estado, accesos…">${esc(e.objeto)}</textarea><button class="sec" onclick="dictar('objeto')">🎤 Dictar</button></div>
  <div class="card"><h3>Logos de este expediente (cabecera del PDF, derecha)</h3>${e.logos.map((l,i)=>`<div style="display:inline-block;text-align:center;margin:4px 8px 4px 0"><img src="${l.data}" style="max-height:50px;max-width:140px;display:block;border:1px solid #ddd;padding:3px"><button class="red" onclick="delLogo(${i})">✕</button></div>`).join('')}
  <label>Añadir logos</label><input type="file" accept="image/*" multiple onchange="addLogos(this)"><p class="mut">El logo del estudio (izquierda) se configura en Ajustes.</p></div>
  <button class="sec" onclick="go('home')">Volver</button><button onclick="generarPDF('${e.id}',this)">📄 Generar PDF</button><button class="sec" onclick="exportarExp()">📤 Exportar expediente</button><button class="red" onclick="delExp()">Borrar expediente</button>`}
const m2r=x=>Math.round(x/100)/100,rd2=v=>Math.round(v*100)/100,fm2=v=>v.toFixed(2).replace('.',',');
function huecoAreas(r){const a={e:[],h:[]};(r.huecos||[]).forEach(h=>{try{const v=hueCm(h).area;(h.tipo==='e'?a.e:a.h).push({h,v})}catch(_){}});return a}
function supPlanta(p){const rooms=[],escs=[];let util=0,esc=0,hf=0,ok=0;
  p.rooms.forEach((r,i)=>{const c=compute(r),nm=r.nombre||('Habitación '+(i+1));
    if(!(c.hasScale&&c.known)){rooms.push({nm,v:null});return}
    const v=m2r(c.area);util+=v;ok++;rooms.push({nm,v});const ha=huecoAreas(r);
    ha.e.forEach(x=>{const w=m2r(x.v),tx=String(x.h.txt||'').trim();esc+=w;escs.push({nm:'Escalera'+(tx?' · '+tx:'')+' ('+nm+')',v:w})});
    ha.h.forEach(x=>{hf+=m2r(x.v)})});
  return {rooms,escs,util:rd2(util),esc:rd2(esc),hf:rd2(hf),ok}}
function supLinea(p){const q=supPlanta(p);if(!q.ok)return '';return '<div class="mut" style="margin-top:8px">Superficie útil '+fm2(q.util)+' m²'+(q.esc>0?' + escaleras '+fm2(q.esc)+' m² = <b>'+fm2(rd2(q.util+q.esc))+' m²</b>':'')+'</div>'}
function resumenPl(p){const n=p.rooms.length,q=supPlanta(p);return n?n+(n===1?' habitación':' habitaciones')+(q.ok?' · '+fm2(q.util)+' m²'+(q.esc>0?' + '+fm2(q.esc)+' m² escaleras = '+fm2(rd2(q.util+q.esc))+' m²':''):''):'Sin habitaciones todavía'}
function vPlantas(){const e=C();
  return `<div class="card"><b>${esc(e.nombre)||'(sin nº de expediente)'}</b><div class="mut">${esc(e.tipoElem)}${e.tipoElem&&dirLarga(e)?' · ':''}${esc(dirLarga(e))}</div><div class="mut">${esc(e.titular)}</div></div>
  <button class="big" onclick="nuevaPlanta()">+ Planta</button><div style="height:10px"></div>
  ${e.plantas.length>1?'<div class="mut" style="margin:0 2px 8px">Mantén pulsado ☰ y arrastra una planta para reordenarla (así saldrán en el PDF). <button class="sec" style="padding:6px 10px;font-size:14px" onclick="invPlantas()">⇅ Invertir orden</button></div>':''}<div id="plist">${e.plantas.map(p=>`<div class="card" data-pid="${p.id}" style="border-left:6px solid ${VERDE}"><div style="display:flex;align-items:center;gap:10px"><span onpointerdown="dragPlanta(event,'${p.id}')" style="font-size:28px;line-height:1;padding:6px 8px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;color:${VERDE}" title="Arrastrar para reordenar">☰</span><div style="flex:1"><b>${esc(p.nombre)||'(sin nombre)'}</b><div class="mut">${fmtF(p.fecha)} · ${resumenPl(p)}</div></div></div>
  <button onclick="go('planta','${e.id}','${p.id}')">Abrir</button><button class="sec" onclick="generarPDF('${e.id}',this,'${p.id}')">📄 PDF</button><button class="red" onclick="delPlanta('${p.id}')">✕</button></div>`).join('')}</div>
  <button class="sec" onclick="go('home')">Volver</button><button onclick="generarPDF('${e.id}',this)">📄 PDF de todo</button>`}
function dragPlanta(ev,pid){
  const list=document.getElementById('plist');if(!list)return;const card=list.querySelector('[data-pid="'+pid+'"]');if(!card)return;
  ev.preventDefault();card.style.opacity='.6';card.style.boxShadow='0 6px 18px #0006';
  let y=ev.clientY;
  const place=()=>{const others=[...list.children].filter(c=>c!==card);let before=null;
    for(const c of others){const r=c.getBoundingClientRect();if(y<r.top+r.height/2){before=c;break}}
    if(before){if(card.nextElementSibling!==before)list.insertBefore(card,before)}else if(list.lastElementChild!==card)list.appendChild(card)};
  const timer=setInterval(()=>{if(y<90)scrollBy(0,-14);else if(y>innerHeight-90)scrollBy(0,14);place()},40);
  const mv=e=>{y=e.clientY;place()};
  const fin=()=>{clearInterval(timer);document.removeEventListener('pointermove',mv,true);document.removeEventListener('pointerup',fin,true);document.removeEventListener('pointercancel',fin,true);
    const ord=[...list.children].map(c=>c.dataset.pid),E=C();E.plantas.sort((a,b)=>ord.indexOf(a.id)-ord.indexOf(b.id));save();render()};
  document.addEventListener('pointermove',mv,true);document.addEventListener('pointerup',fin,true);document.addEventListener('pointercancel',fin,true)}
function invPlantas(){const E=C();E.plantas.reverse();save();render()}

