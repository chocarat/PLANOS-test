// PLANOS TEST · Pantalla de planta
function nuevaPlanta(){const e=C(),p={id:uid(),nombre:'',fecha:hoy(),obs:'',rooms:[]};e.plantas.push(p);save();go('planta',e.id,p.id)}
function delPlanta(id){const e=C(),p=e.plantas.find(x=>x.id===id);if(p&&confirm('¿Borrar la planta «'+(p.nombre||'sin nombre')+'» y sus habitaciones?')){e.plantas=e.plantas.filter(x=>x.id!==id);save();render()}}
function vPlanta(){const e=C(),p=PL();
  return `${avisoPendF()}<div class="card"><b>${esc(e.nombre)||'(sin nº de expediente)'}</b>
  ${fl('nombre','Nombre (Planta baja, Planta 1, Cubierta…)',{t:'k'})}
  <div><label>Fecha</label><input type="date" data-t="k" data-k="fecha" value="${esc(p.fecha)}"></div></div>
  <div class="card"><h3>Habitaciones</h3><button class="big" onclick="croquizar()">✏ + Habitación (croquizar)</button>${p.rooms.length?`<button class="big" style="margin-top:6px" onclick="nuevaContigua()">＋ Habitación contigua</button><button class="sec big" style="margin-top:6px" onclick="verPlanta()">🗺 Ver planta completa</button>`:''}
  ${supLinea(p)}
  ${p.rooms.map((r,i)=>{const c=compute(r);const t=c.hasScale?(c.known?(c.area/1e4).toFixed(2).replace('.',',')+' m² · cierre '+c.err.toFixed(1).replace('.',',')+' cm':'medidas incompletas'):'sin medir';
    return `<div class="card" style="margin:8px 0;border-left:4px solid ${VERDE}"><b>${esc(r.nombre)||'Habitación '+(i+1)}</b><div class="mut">${r.edges.length} lados · ${t}${cntAll(r,opLabelMap(p.rooms))?' · '+cntAll(r,opLabelMap(p.rooms)):''}</div>
    <button onclick="croquizar('${r.id}')">Editar</button><button class="sec" onclick="rafaga('${r.id}')" title="Fotos">📷</button>${(r.fotos||[]).length?`<button class="sec" onclick="galeria('${r.id}')">🖼 ${r.fotos.length}</button>`:''}<button class="sec" onclick="abrirEnlace('${r.id}')">🔗</button><button class="sec" onclick="moveHab(${i},-1)">↑</button><button class="sec" onclick="moveHab(${i},1)">↓</button><button class="red" onclick="delHab('${r.id}')">✕</button></div>`}).join('')}</div>
  ${fichasCard(p)}
  <div class="card"><h3>Planta conjunta</h3>${huecosPlanta(p)?`<div class="mut">Huecos de la planta (los compartidos cuentan una vez): ${huecosPlanta(p)}</div>`:''}<button class="big" style="margin-top:6px" onclick="fundirUI(PL())">🧩 Fundir planta</button>${(p.conjs||[]).map(cj=>`<div class="card" style="margin:8px 0;border-left:4px solid ${VERDE}"><b>${esc(cj.nombre)}</b><div class="mut">${fmtF(cj.fecha)} · ${cj.rooms.length} hab. · ${cj.pdf===false?'no va':'va'} en el PDF</div><button onclick="verConj('${cj.id}')">Abrir</button><button class="sec" onclick="rehacerConj('${cj.id}')">Rehacer</button><button class="sec" onclick="dxfConj('${cj.id}')">📐 DXF</button><button class="sec" onclick="pdfConj('${cj.id}')">PDF ${cj.pdf===false?'✗':'✓'}</button><button class="sec" onclick="cotasConj('${cj.id}')">📏 ${cj.cotas==='hab'?'Cotas: hab.':(cj.cotas==='ambas'?'Cotas: ambas':'Cotas: generales')}</button><button class="sec" onclick="renConj('${cj.id}')">✎</button><button class="red" onclick="delConj('${cj.id}')">✕</button></div>`).join('')}</div>
  <div class="card"><h3>Observaciones</h3><textarea id="obsl" data-t="k" data-k="obs">${esc(p.obs)}</textarea><button class="sec" onclick="dictar('obsl')">🎤 Dictar</button></div>
  <div class="card"><button class="sec" onclick="generarPDF('${e.id}',this,'${p.id}')">📄 PDF de esta planta</button></div>
  <div class="bar"><button class="big" onclick="go('plantas','${e.id}')">✔ Hecho</button></div>`}
function delHab(id){const p=PL(),r=p.rooms.find(x=>x.id===id);if(r&&confirm('¿Borrar la habitación «'+(r.nombre||'sin nombre')+'»?')){p.rooms=p.rooms.filter(x=>x.id!==id);save();render()}}
function moveHab(i,d){const a=PL().rooms,j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();render()}

