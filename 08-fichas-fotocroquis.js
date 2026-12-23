// PLANOS TEST · Croquis, alzados, detalles y fotocroquis
// ===== Fichas: croquis, alzados, secciones y detalles =====
const FTIPOS={croquis:'Croquis',alzado:'Alzado',seccion:'Sección',detalle:'Detalle'};
const TAU=Math.PI*2,mod2=a=>((a%TAU)+TAU)%TAU;
function fichasCard(p){const fs=p.fichas||[];
  return `<div class="card"><h3>Croquis, alzados y detalles</h3><div class="mut">Dibujos acotados con líneas, rectángulos, polígonos y círculos. No se funden ni suman superficies. El tipo (alzado, sección, detalle…) se elige dentro de la ficha.</div>
  <div style="margin-top:6px"><button onclick="nuevaFicha('croquis')">＋ Croquis</button><button onclick="nuevoFotocroquis()">📷 Fotocroquis</button></div>
  ${fs.map(f=>{const tp=FTIPOS[f.tipo]||'Croquis',nc=(f.fc||[]).filter(a=>a.k==='c').length,na=(f.fc||[]).length-nc;
    return `<div class="card" style="margin:8px 0;border-left:4px solid #1565c0"><b>${esc(f.nombre)||tp}</b><div class="mut">${f.foto?`${tp} · fotocroquis · ${nc} cota${nc===1?'':'s'}${na?' · '+na+(na===1?' anotación':' anotaciones'):''}`:`${tp} · ${f.items.length} elemento${f.items.length===1?'':'s'} · ${f.cotas.length} cota${f.cotas.length===1?'':'s'}${f.K?' · a escala':''}${(f.notes||[]).length?' · notas a mano':''}`}</div><button onclick="abrirFicha('${f.id}')">Editar</button><button class="red" onclick="delFicha('${f.id}')">✕</button></div>`}).join('')}</div>`}
function nuevaFicha(tipo){const p=PL();p.fichas=p.fichas||[];const f={id:uid(),tipo,nombre:'',items:[],cotas:[],notes:[]};p.fichas.push(f);save();fichaEd(f.id)}
function delFicha(id){const p=PL(),f=(p.fichas||[]).find(x=>x.id===id);if(f&&confirm('¿Borrar «'+(f.nombre||FTIPOS[f.tipo])+'»?'+(f.foto?' También se borra la foto.':''))){if(f.foto)fotoBorrar(C(),f.foto.f);p.fichas=p.fichas.filter(x=>x.id!==id);save();render()}}
// ===== Fotocroquis (v2.10): foto de lienzo con cotas, texto, flechas y globos =====
const FCCOL=[['#ffe600','#000000','Amarillo'],['#ffffff','#000000','Blanco'],['#ff3b30','#ffffff','Rojo'],['#111111','#ffffff','Negro']];
const FCIM=new WeakMap();
const fcBase=f=>Math.max(f.foto.w,f.foto.h)/30*(f.fcs||1);
function fcFmt(cm){return (cm/100).toFixed(3).replace(/0$/,'').replace('.',',')+' m'}
const fcMeas=(()=>{const c=document.createElement('canvas').getContext('2d');return(s,fs)=>{c.font='bold '+fs+'px system-ui,sans-serif';return c.measureText(String(s)).width}})();
function fcTxt(ctx,s,x,y,ang,fs,ci){const C=FCCOL[ci||0]||FCCOL[0];ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.font='bold '+fs+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,fs*.26);ctx.strokeStyle=C[1];ctx.strokeText(s,0,0);ctx.fillStyle=C[0];ctx.fillText(s,0,0);ctx.restore()}
function fcLine(ctx,pts,lw,ci){const C=FCCOL[ci||0]||FCCOL[0];ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=C[1];ctx.lineWidth=lw*2.4;ctx.stroke();ctx.strokeStyle=C[0];ctx.lineWidth=lw;ctx.stroke()}
function fcRR(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function fcAng(a,b){let g=Math.atan2(b.y-a.y,b.x-a.x);if(g>Math.PI/2+1e-6)g-=Math.PI;if(g<=-Math.PI/2+1e-6)g+=Math.PI;return g}
function fcDraw(ctx,f,o){o=o||{};const fs=fcBase(f),lw=Math.max(2,fs/10);let n=0;
  f.fc.forEach(a=>{const ci=a.c||0,C=FCCOL[ci]||FCCOL[0];
    if(a.k==='c'){n++;const dx=a.b.x-a.a.x,dy=a.b.y-a.a.y,L=Math.hypot(dx,dy)||1,tx=-dy/L,ty=dx/L,tl=fs*.45;
      if(o.hl===a.id){ctx.save();ctx.globalAlpha=.55;ctx.lineCap='round';ctx.strokeStyle='#00e5ff';ctx.lineWidth=lw*6;ctx.beginPath();ctx.moveTo(a.a.x,a.a.y);ctx.lineTo(a.b.x,a.b.y);ctx.stroke();ctx.restore()}
      fcLine(ctx,[a.a,a.b],lw,ci);
      [a.a,a.b].forEach(p=>fcLine(ctx,[{x:p.x-tx*tl,y:p.y-ty*tl},{x:p.x+tx*tl,y:p.y+ty*tl}],lw,ci));
      const ang=fcAng(a.a,a.b),mx=(a.a.x+a.b.x)/2,my=(a.a.y+a.b.y)/2;
      if(a.v==null){ctx.beginPath();ctx.arc(mx,my,fs*.6,0,TAU);ctx.fillStyle='#ff9800';ctx.fill();ctx.lineWidth=lw*.8;ctx.strokeStyle='#000';ctx.stroke();ctx.font='bold '+(fs*.8)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#000';ctx.fillText(String(n),mx,my+fs*.04)}
      else fcTxt(ctx,fcFmt(a.v),mx+Math.sin(ang)*fs*.8,my-Math.cos(ang)*fs*.8,ang,fs,ci)}
    else if(a.k==='f'){const ang=Math.atan2(a.b.y-a.a.y,a.b.x-a.a.x),hl=fs*.9,sp=.45;fcLine(ctx,[a.a,a.b],lw*1.2,ci);
      fcLine(ctx,[{x:a.b.x-Math.cos(ang-sp)*hl,y:a.b.y-Math.sin(ang-sp)*hl},a.b,{x:a.b.x-Math.cos(ang+sp)*hl,y:a.b.y-Math.sin(ang+sp)*hl}],lw*1.2,ci)}
    else if(a.k==='t'){fcTxt(ctx,a.s,a.p.x,a.p.y,0,fs,ci)}
    else if(a.k==='g'){const w=fcMeas(a.s,fs)+fs*.9,h=fs*1.5;fcLine(ctx,[a.p,a.q],lw*.8,ci);
      ctx.beginPath();ctx.arc(a.p.x,a.p.y,lw*1.6,0,TAU);ctx.fillStyle=C[0];ctx.fill();ctx.lineWidth=lw*.5;ctx.strokeStyle=C[1];ctx.stroke();
      fcRR(ctx,a.q.x-w/2,a.q.y-h/2,w,h,h/2);ctx.fillStyle=C[0];ctx.fill();ctx.lineWidth=lw*.9;ctx.strokeStyle=C[1];ctx.stroke();
      ctx.font='bold '+fs+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=C[1];ctx.fillText(a.s,a.q.x,a.q.y+fs*.04)}})}
function fcHit(f,m,r){const fs=fcBase(f);
  for(let i=f.fc.length-1;i>=0;i--){const a=f.fc[i];
    if(a.k==='c'||a.k==='f'){if(dist(m,a.a)<r)return{a,p:'a'};if(dist(m,a.b)<r)return{a,p:'b'}}
    else if(a.k==='g'&&dist(m,a.p)<r)return{a,p:'p'}}
  for(let i=f.fc.length-1;i>=0;i--){const a=f.fc[i];
    if(a.k==='c'){const ang=fcAng(a.a,a.b),lx=(a.a.x+a.b.x)/2+Math.sin(ang)*fs*.8,ly=(a.a.y+a.b.y)/2-Math.cos(ang)*fs*.8;if(ptSegDist(m,a.a,a.b)<r*.8||dist(m,{x:lx,y:ly})<fs*.9)return{a,p:'body'}}
    else if(a.k==='f'){if(ptSegDist(m,a.a,a.b)<r*.8)return{a,p:'body'}}
    else if(a.k==='t'){const w=fcMeas(a.s,fs);if(Math.abs(m.x-a.p.x)<w/2+r*.3&&Math.abs(m.y-a.p.y)<fs*.7+r*.3)return{a,p:'body'}}
    else if(a.k==='g'){const w=fcMeas(a.s,fs)+fs*.9,h=fs*1.5;if(Math.abs(m.x-a.q.x)<w/2&&Math.abs(m.y-a.q.y)<h/2)return{a,p:'q'};if(ptSegDist(m,a.p,a.q)<r*.6)return{a,p:'body'}}}
  return null}
const fcPts=a=>a.k==='c'||a.k==='f'?[a.a,a.b]:a.k==='g'?[a.p,a.q]:[a.p];
function fcArchivo(){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.setAttribute('capture','environment');
  i.onchange=async()=>{const fl=i.files[0];if(!fl){res(null);return}try{const bm=await createImageBitmap(fl),s=Math.min(1,1600/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);c.toBlob(b=>res(b),'image/jpeg',.85)}catch(_){res(null)}};i.click()})}
async function nuevoFotocroquis(){const e=C(),p=PL();
  const b=(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)?await capturaUna('Fotocroquis · '+(p.nombre||'Planta')):await fcArchivo();if(!b)return;
  let w,h;try{const bm=await createImageBitmap(b);w=bm.width;h=bm.height;if(bm.close)bm.close()}catch(_){alert('No se pudo leer la foto.');return}
  const okDir=DIR?await permisoDir():false;if(!okDir)toast('Sin carpeta con permiso: la foto quedará pendiente en este dispositivo hasta que guardes en la carpeta');
  const pi=e.plantas.indexOf(p),pl=tokF(p.nombre)||('Planta'+(pi+1)),used=new Set();e.plantas.forEach(pp=>(pp.fichas||[]).forEach(x=>{if(x.foto)used.add(x.foto.f)}));
  let k=p.nfc||0,name;do{k++;name=pl+'_Fotocroquis_'+String(k).padStart(3,'0')+'.jpg'}while(used.has(name));p.nfc=k;
  await fotoGuardar(e,b,name,okDir);
  p.fichas=p.fichas||[];const f={id:uid(),tipo:'detalle',nombre:'',items:[],cotas:[],notes:[],foto:{f:name,w,h},fc:[]};p.fichas.push(f);save();fcEd(f.id)}
function abrirFicha(id){const f=(PL().fichas||[]).find(x=>x.id===id);if(!f)return;if(f.foto)fcEd(id);else fichaEd(id)}
async function fcPdfImg(e,f,imgs,n){const b=await fotoBlob(e,f.foto);if(!b)return null;
  try{const bm=await createImageBitmap(b),w=bm.width,h=bm.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(bm,0,0,w,h);if(bm.close)bm.close();
    const g=Object.assign({},f,{foto:{f:f.foto.f,w,h}});fcDraw(x,g,{});
    const jb=await new Promise(r=>c.toBlob(r,'image/jpeg',.85)),ab=new Uint8Array(await jb.arrayBuffer());let bin='';for(let i=0;i<ab.length;i+=8192)bin+=String.fromCharCode.apply(null,ab.subarray(i,i+8192));
    const im={name:'Fc'+n,bin,w,h,side:'P'};imgs.push(im);return im}catch(_){return null}}
function fcPage(e,p,f,idx,tot,imgs,ph){
  const W=595,H=842;let o='';
  const T=(txt,x,y,size,bold,center)=>{const w=center?txt.length*size*0.5/2:0;o+=`BT /${bold?'F2':'F1'} ${size} Tf ${(x-w).toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const st=S.studio||{};const lh=28;let xl=40,xr=555;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 802 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 802 cm /${im.name} Do Q\n`;xr-=10});
  const nc=(f.fc||[]).filter(a=>a.k==='c').length;
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,786,14,true);
  T((p.nombre||'Planta')+' · '+(FTIPOS[f.tipo]||'Croquis')+(f.nombre?': '+f.nombre:'')+' · Fotocroquis',40,770,12,true);
  o+='0.79 0.28 0.5 RG 1 w 40 746 m 555 746 l S\n';
  T('Fecha: '+(p.fecha?fmtF(p.fecha):new Date().toLocaleDateString('es-ES'))+'    '+nc+' cota'+(nc===1?'':'s')+' anotada'+(nc===1?'':'s')+' sobre fotografía',40,756,10,false);
  const aw=495,ah=620;
  if(ph){const s=Math.min(aw/ph.w,ah/ph.h),iw=ph.w*s,ih=ph.h*s,x=(W-iw)/2,y=100+(ah-ih)/2;
    o+=`q ${iw.toFixed(1)} 0 0 ${ih.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)} cm /${ph.name} Do Q\n`;o+=`0.85 G 0.5 w ${x.toFixed(1)} ${y.toFixed(1)} ${iw.toFixed(1)} ${ih.toFixed(1)} re S\n`}
  else{o+='0.4 g\n';T('Foto no disponible en este dispositivo',W/2,420,10,false,true)}
  o+='0 g\n';T('Fotocroquis: cotas anotadas sobre la fotografía; no está a escala ni corrige la perspectiva.',40,88,8,false);T('Prevalecen las medidas indicadas sobre las dimensiones que puedan medirse en la imagen.',40,76,8,false);
  if(st.firmante)T(st.firmante,40,64,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,52,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,40,7,false);
  return o}
async function fcEd(fid){
  const e=C(),p=PL(),f=(p.fichas||[]).find(x=>x.id===fid);if(!f||!f.foto)return;f.fc=f.fc||[];
  if(DIR)await permisoDir();let img=null;const bl=await fotoBlob(e,f.foto);if(bl){try{img=await createImageBitmap(bl)}catch(_){}}
  const st={tool:'c',undo:[],view:{z:1,x:0,y:0},ptrs:new Map(),g:null,sheet:null,hl:null,seq:null,col:f.fcc||0,moved:false};
  const ov=document.createElement('div');ov.className='ann';ov.id='fcov';
  const TB=[['c','↔','Cota'],['t','T','Texto'],['f','➜','Flecha'],['g','💬','Globo'],['m','✥','Mover'],['x','⌫','Borrar']];
  ov.innerHTML=`<div class="tb"><input id="fzn" type="text" style="flex:1;min-width:90px;padding:8px;font-size:16px" placeholder="Nombre (Puerta cocina, mueble…)" value="${esc(f.nombre)}"><select id="fzty" style="padding:8px;font-size:16px">${Object.keys(FTIPOS).map(k=>`<option value="${k}" ${f.tipo===k?'selected':''}>${FTIPOS[k]}</option>`).join('')}</select><button id="fzok">✔ Hecho</button></div>
  <div class="tb" id="fzT" style="padding-top:0">${TB.map(t=>`<button class="sec" data-t="${t[0]}" title="${t[2]}" aria-label="${t[2]}">${t[1]}</button>`).join('')}<button class="sec" id="fcU">↶</button><button class="sec" id="fcF">⌖</button><button class="sec" id="fcQ" title="Dar medidas en orden">⏩</button></div>
  <div class="tb" id="fzX" style="padding-top:0">${FCCOL.map((c,i)=>`<button data-cc="${i}" style="background:${c[0]};color:${c[1]};font-weight:bold" aria-label="${c[2]}">Aa</button>`).join('')}<button class="sec" id="fcA1">A−</button><button class="sec" id="fcA2">A+</button></div>
  <div id="fzi"></div><div id="fzw"><canvas id="fzc"></canvas></div>
  <div id="fzs"><h3 id="fzst">Cota</h3><div class="mut" id="fzsm" style="margin-bottom:6px"></div><form id="fzf" autocomplete="off"><div class="row"><input id="fzv" type="text" inputmode="decimal" enterkeyhint="done"></div>
  <div class="row" style="flex-wrap:wrap"><button type="submit">Aceptar</button><button type="button" class="sec" id="fzsn">Medir después</button><button type="button" class="sec" id="fzss">Saltar</button><button type="button" class="red" id="fzse">Eliminar</button><button type="button" class="sec" id="fzsk">Cancelar</button></div></form></div>`;
  document.body.appendChild(ov);
  const q=s=>ov.querySelector(s),cv=q('#fzc'),ctx=cv.getContext('2d'),rect=()=>cv.getBoundingClientRect(),V=()=>st.view;
  const IW=f.foto.w,IH=f.foto.h;
  const M2=(sx,sy)=>({x:(sx-V().x)/V().z,y:(sy-V().y)/V().z}),evM=ev=>{const r=rect();return M2(ev.clientX-r.left,ev.clientY-r.top)},R=()=>16/V().z;
  const HINT={c:'Cota: arrastra de un punto a otro y sigue trazando líneas. Las medidas se dan después: toca una cota o usa ⏩ para ir en orden.',t:'Texto: toca donde quieras escribir. Toca un texto para editarlo.',f:'Flecha: arrastra desde la cola hasta la punta.',g:'Globo: toca el punto señalado y escribe el texto; el globo se mueve con ✥.',m:'Mover: arrastra extremos o elementos; toca uno para editarlo. Arrastra el fondo para desplazar la foto.',x:'Borrar: toca un elemento.'};
  const pushU=()=>{st.undo.push(JSON.stringify(f.fc));if(st.undo.length>60)st.undo.shift();ubtn()};
  const ubtn=()=>{q('#fcU').textContent='↶'+(st.undo.length?' '+st.undo.length:'');const n=f.fc.filter(a=>a.k==='c'&&a.v==null).length;q('#fcQ').textContent='⏩'+(n?' '+n:'')};
  const chg=()=>{ubtn();save()};
  function doUndo(){if(!st.undo.length){toast('Nada que deshacer');return}f.fc=JSON.parse(st.undo.pop());st.seq=null;st.hl=null;closeSheet();chg();draw()}
  function setTool(t){st.tool=t;st.g=null;closeSheet();ov.querySelectorAll('#fzT [data-t]').forEach(b=>{b.style.outline=b.dataset.t===t?'2px solid #fff':'';b.style.outlineOffset='-2px'});q('#fzi').textContent=HINT[t];draw()}
  function colBar(){ov.querySelectorAll('[data-cc]').forEach(b=>{b.style.outline=+b.dataset.cc===st.col?'3px solid #00e5ff':''})}
  function resize(){const r=rect(),k=window.devicePixelRatio||1;cv.width=r.width*k;cv.height=r.height*k;draw()}
  function fit(){const r=rect(),m=8,z=Math.min((r.width-2*m)/IW,(r.height-2*m)/IH);V().z=z;V().x=(r.width-IW*z)/2;V().y=(r.height-IH*z)/2;draw()}
  function openSheet(o){st.sheet=o;q('#fzst').textContent=o.title;q('#fzsm').textContent=o.msg||'';const v=q('#fzv');v.value=o.val||'';v.setAttribute('inputmode',o.num?'decimal':'text');v.placeholder=o.ph||'';
    q('#fzsn').style.display=o.later?'':'none';q('#fzse').style.display=o.del?'':'none';q('#fzss').style.display=o.skip?'':'none';q('#fzs').style.display='block';setTimeout(()=>{v.focus();v.select()},60);draw()}
  function closeSheet(){st.sheet=null;q('#fzs').style.display='none';q('#fzv').blur();draw()}
  q('#fzf').onsubmit=ev=>{ev.preventDefault();const o=st.sheet;if(o)o.ok(q('#fzv').value.trim())};
  q('#fzsn').onclick=()=>{const o=st.sheet;if(o&&o.later)o.later()};q('#fzss').onclick=()=>{const o=st.sheet;if(o&&o.skip)o.skip()};
  q('#fzse').onclick=()=>{const o=st.sheet;if(o&&o.del)o.del()};q('#fzsk').onclick=()=>{const o=st.sheet;if(o&&o.cancel)o.cancel();else closeSheet()};
  const mTxt=a=>a.v==null?'':String(Math.round(a.v*10)/1000).replace('.',',');
  function setVal(a,t){if(!t){a.v=null;return true}const v=parseVal(t,'m');if(v==null){toast('Medida no válida');return false}a.v=Math.round(v*10)/10;return true}
  function cotaSheet(a,isNew){openSheet({title:'Cota',msg:'Lectura del láser en metros (coma o punto).',val:mTxt(a),num:1,
    ok:t=>{if(!setVal(a,t))return;chg();closeSheet()},later:isNew?()=>{chg();closeSheet()}:null,
    del:!isNew?()=>{pushU();f.fc=f.fc.filter(x=>x!==a);chg();closeSheet()}:null,
    cancel:()=>{if(isNew){f.fc=f.fc.filter(x=>x!==a);st.undo.pop();ubtn()}closeSheet()}})}
  function textSheet(a,isNew,tit){openSheet({title:tit,msg:'Escribe el texto.',val:a.s||'',ph:'Texto',
    ok:t=>{if(!t){toast('Escribe algún texto');return}if(!isNew)pushU();a.s=t;if(isNew)f.fc.push(a);chg();closeSheet()},
    del:!isNew?()=>{pushU();f.fc=f.fc.filter(x=>x!==a);chg();closeSheet()}:null,cancel:()=>{if(isNew){st.undo.pop();ubtn()}closeSheet()}})}
  function focusOn(a){const r=rect(),mx=(a.a.x+a.b.x)/2,my=(a.a.y+a.b.y)/2,sx=mx*V().z+V().x,sy=my*V().z+V().y,top=(r.height-240)/2;
    if(sy>r.height-240||sy<20||sx<20||sx>r.width-20){V().x+=r.width/2-sx;V().y+=top-sy}}
  function startSeq(){const ids=f.fc.filter(a=>a.k==='c'&&a.v==null).map(a=>a.id);if(!ids.length){toast('No hay cotas pendientes de medida');return}st.seq={ids,i:0};stepSeq()}
  function endSeq(){st.seq=null;st.hl=null;closeSheet()}
  function stepSeq(){const sq=st.seq;if(!sq)return;
    while(sq.i<sq.ids.length&&!f.fc.find(a=>a.id===sq.ids[sq.i]))sq.i++;
    if(sq.i>=sq.ids.length){endSeq();toast('✔ Fin de las medidas pendientes');return}
    const a=f.fc.find(x=>x.id===sq.ids[sq.i]);st.hl=a.id;focusOn(a);
    openSheet({title:'Cota '+(sq.i+1)+' de '+sq.ids.length,msg:'Lectura del láser en metros. «Aceptar» pasa a la siguiente.',val:mTxt(a),num:1,
      ok:t=>{if(!t){sq.i++;stepSeq();return}pushU();if(!setVal(a,t))return;chg();sq.i++;stepSeq()},skip:()=>{sq.i++;stepSeq()},cancel:()=>endSeq()})}
  function onDown(ev){cv.setPointerCapture(ev.pointerId);st.ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(st.ptrs.size===2){st.g=null;const a=[...st.ptrs.values()];st.pz={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,v:{...V()}};return}
    if(st.ptrs.size>2||st.sheet)return;
    const m=evM(ev),t=st.tool,r=rect();st.moved=false;st.sx=ev.clientX;st.sy=ev.clientY;const sc={x:ev.clientX-r.left,y:ev.clientY-r.top};
    if(t==='c'||t==='f')st.g={t,a:m,b:m,sc};
    else if(t==='m'){const h=fcHit(f,m,R());if(h)st.g={t:'mv',h,last:m,undone:false,sc};else st.g={t:'pan',sx:ev.clientX,sy:ev.clientY,vx:V().x,vy:V().y}}
    else st.g={t:'tap',sx:ev.clientX,sy:ev.clientY,vx:V().x,vy:V().y};
    draw()}
  function onMove(ev){if(!st.ptrs.has(ev.pointerId))return;st.ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(st.ptrs.size===2&&st.pz){const a=[...st.ptrs.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),cx=(a[0].x+a[1].x)/2,cy=(a[0].y+a[1].y)/2,r=rect(),z0=st.pz.v.z,z=Math.max(.05,Math.min(40,z0*d/(st.pz.d||1)));
      const mx=(st.pz.cx-r.left-st.pz.v.x)/z0,my=(st.pz.cy-r.top-st.pz.v.y)/z0;V().z=z;V().x=cx-r.left-mx*z;V().y=cy-r.top-my*z;draw();return}
    const g=st.g;if(!g)return;const m=evM(ev),r=rect();if(Math.hypot(ev.clientX-st.sx,ev.clientY-st.sy)>6)st.moved=true;g.sc={x:ev.clientX-r.left,y:ev.clientY-r.top};
    if(g.t==='c'||g.t==='f'){g.b=m}
    else if(g.t==='pan'||(g.t==='tap'&&st.moved)){V().x=g.vx+ev.clientX-g.sx;V().y=g.vy+ev.clientY-g.sy}
    else if(g.t==='mv'){if(!st.moved)return;if(!g.undone){pushU();g.undone=true}const h=g.h,a=h.a,dx=m.x-g.last.x,dy=m.y-g.last.y;
      if(h.p==='a')a.a={x:a.a.x+dx,y:a.a.y+dy};else if(h.p==='b')a.b={x:a.b.x+dx,y:a.b.y+dy};else if(h.p==='p'){a.p={x:a.p.x+dx,y:a.p.y+dy}}else if(h.p==='q'){a.q={x:a.q.x+dx,y:a.q.y+dy}}
      else{fcPts(a).forEach(z=>{z.x+=dx;z.y+=dy})}g.last=m}
    draw()}
  function onUp(ev){const had=st.ptrs.has(ev.pointerId);st.ptrs.delete(ev.pointerId);if(st.ptrs.size<2)st.pz=null;if(!had)return;
    const g=st.g;if(!g)return;if(st.ptrs.size>0){st.g=null;return}st.g=null;const m=evM(ev),t=st.tool,fs=fcBase(f);
    if(g.t==='c'){if(dist(g.a,g.b)*V().z>14){pushU();const a={id:uid(),k:'c',a:g.a,b:g.b,v:null,c:st.col};f.fc.push(a);chg()}
      else{const h=fcHit(f,m,R());if(h&&h.a.k==='c'){cotaSheet(h.a,false)}}}
    else if(g.t==='f'){if(dist(g.a,g.b)*V().z>14){pushU();f.fc.push({id:uid(),k:'f',a:g.a,b:g.b,c:st.col});chg()}}
    else if(g.t==='mv'){if(!st.moved){const a=g.h.a;if(a.k==='c')cotaSheet(a,false);else if(a.k==='t'||a.k==='g')textSheet(a,false,a.k==='t'?'Texto':'Globo')}else chg()}
    else if(g.t==='tap'&&!st.moved){
      if(t==='t'){const h=fcHit(f,m,R());if(h&&h.a.k==='t')textSheet(h.a,false,'Texto');else{pushU();textSheet({id:uid(),k:'t',p:m,s:'',c:st.col},true,'Texto')}}
      else if(t==='g'){const h=fcHit(f,m,R());if(h&&h.a.k==='g')textSheet(h.a,false,'Globo');else{pushU();const q2={x:Math.min(IW-fs*2,Math.max(fs*2,m.x+fs*2.5)),y:Math.min(IH-fs,Math.max(fs,m.y-fs*2.5))};textSheet({id:uid(),k:'g',p:m,q:q2,s:'',c:st.col},true,'Globo')}}
      else if(t==='x'){const h=fcHit(f,m,R());if(h){pushU();f.fc=f.fc.filter(x=>x!==h.a);chg()}}}
    draw()}
  cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',ev=>{st.ptrs.delete(ev.pointerId);st.g=null;st.pz=null});
  cv.addEventListener('wheel',ev=>{ev.preventDefault();const r=rect(),mx=(ev.clientX-r.left-V().x)/V().z,my=(ev.clientY-r.top-V().y)/V().z,z=Math.max(.05,Math.min(40,V().z*(ev.deltaY<0?1.15:1/1.15)));V().z=z;V().x=ev.clientX-r.left-mx*z;V().y=ev.clientY-r.top-my*z;draw()},{passive:false});
  function draw(){if(!ov.isConnected)return;const r=rect(),k=window.devicePixelRatio||1,z=V().z,u=1/z;ctx.setTransform(k,0,0,k,0,0);ctx.fillStyle='#2b2b2b';ctx.fillRect(0,0,r.width,r.height);
    ctx.save();ctx.setTransform(k*z,0,0,k*z,k*V().x,k*V().y);
    if(img)ctx.drawImage(img,0,0,IW,IH);else{ctx.fillStyle='#555';ctx.fillRect(0,0,IW,IH);ctx.fillStyle='#ddd';ctx.font=(IW/22)+'px system-ui';ctx.textAlign='center';ctx.fillText('Foto no disponible: concede permiso a la carpeta',IW/2,IH/2)}
    fcDraw(ctx,f,{hl:st.hl});
    if(st.tool==='m'||st.tool==='x'){f.fc.forEach(a=>fcPts(a).forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,7*u,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5*u;ctx.strokeStyle='#c9487f';ctx.stroke()}))}
    const g=st.g;if(g&&(g.t==='c'||g.t==='f')){ctx.save();ctx.strokeStyle='#00e5ff';ctx.lineWidth=3*u;ctx.setLineDash([8*u,6*u]);ctx.beginPath();ctx.moveTo(g.a.x,g.a.y);ctx.lineTo(g.b.x,g.b.y);ctx.stroke();ctx.restore();
      [g.a,g.b].forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,6*u,0,TAU);ctx.fillStyle='#00e5ff';ctx.fill()})}
    ctx.restore();ctx.setTransform(k,0,0,k,0,0);
    if(g&&img&&g.sc&&(g.t==='c'||g.t==='f'||(g.t==='mv'&&st.moved&&g.h.p!=='body'))){const S0=110,zz=3,cur=g.t==='mv'?g.last:g.b,sw=S0/(zz*z),lx=(g.sc.x<S0+30&&g.sc.y<S0+90)?r.width-S0-10:10,ly=10;
      ctx.save();ctx.beginPath();ctx.arc(lx+S0/2,ly+S0/2,S0/2,0,TAU);ctx.clip();ctx.fillStyle='#000';ctx.fillRect(lx,ly,S0,S0);ctx.drawImage(img,cur.x-sw/2,cur.y-sw/2,sw,sw,lx,ly,S0,S0);ctx.restore();
      ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(lx+S0/2,ly+S0/2,S0/2,0,TAU);ctx.stroke();ctx.strokeStyle='#ff1744';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(lx+S0/2-12,ly+S0/2);ctx.lineTo(lx+S0/2+12,ly+S0/2);ctx.moveTo(lx+S0/2,ly+S0/2-12);ctx.lineTo(lx+S0/2,ly+S0/2+12);ctx.stroke()}
    if(!f.fc.length&&!g){ctx.fillStyle='#fff';ctx.font='16px system-ui';ctx.textAlign='center';ctx.fillText('Elige «↔ Cota» y arrastra sobre la foto.',r.width/2,r.height-24)}}
  ov.querySelectorAll('#fzT [data-t]').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
  ov.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{st.col=+b.dataset.cc;f.fcc=st.col;save();colBar()});
  q('#fcA1').onclick=()=>{f.fcs=Math.max(.5,Math.round((f.fcs||1)/1.2*100)/100);save();draw()};q('#fcA2').onclick=()=>{f.fcs=Math.min(3,Math.round((f.fcs||1)*1.2*100)/100);save();draw()};
  q('#fcU').onclick=doUndo;q('#fcF').onclick=fit;q('#fcQ').onclick=startSeq;
  q('#fzn').oninput=()=>{f.nombre=q('#fzn').value;save()};q('#fzty').onchange=()=>{f.tipo=q('#fzty').value;save()};
  q('#fzok').onclick=()=>{if(st.ro)st.ro.disconnect();ov.remove();save();render()};
  if(window.ResizeObserver){st.ro=new ResizeObserver(()=>{if(document.body.contains(ov))resize()});st.ro.observe(q('#fzw'))}
  colBar();ubtn();setTool('c');setTimeout(()=>{resize();fit()},60)}
const fzV=it=>it.k==='l'?[it.a,it.b]:it.k==='p'?it.pts:[];
function fzSides(it){if(it.k==='l')return[[it.a,it.b]];if(it.k!=='p')return[];const n=it.pts.length,m=it.closed?n:n-1,o=[];for(let i=0;i<m;i++)o.push([it.pts[i],it.pts[(i+1)%n]]);return o}
function fzQuad(it){if(it.k!=='c'&&it.k!=='a')return[];const c=it.c,r=it.r,o=[{n:'o',x:c.x,y:c.y}];
  [['E',0],['S',Math.PI/2],['W',Math.PI],['N',3*Math.PI/2]].forEach(([n,a])=>{if(it.k==='c'||mod2(a-it.a0)<=it.sw)o.push({n,x:c.x+r*Math.cos(a),y:c.y+r*Math.sin(a)})});
  if(it.k==='a'){o.push({n:'s',x:c.x+r*Math.cos(it.a0),y:c.y+r*Math.sin(it.a0)});const a1=it.a0+it.sw;o.push({n:'e',x:c.x+r*Math.cos(a1),y:c.y+r*Math.sin(a1)})}
  return o}
const fzInArc=(it,m)=>it.k==='c'||mod2(Math.atan2(m.y-it.c.y,m.x-it.c.x)-it.a0)<=it.sw;
function fzAnc(f,a){if(a.t==='p')return{p:{x:a.x,y:a.y}};const it=f.items.find(i=>i.id===a.id);if(!it)return null;
  if(a.t==='v'){const v=fzV(it)[a.n];return v?{p:v}:null}
  if(a.t==='q'){const q=fzQuad(it).find(z=>z.n===a.n);return q?{p:{x:q.x,y:q.y}}:null}
  if(a.t==='s'){const s=fzSides(it)[a.n];return s?{ln:s}:null}return null}
const fzFoot=(p,s)=>{const dx=s[1].x-s[0].x,dy=s[1].y-s[0].y,l2=dx*dx+dy*dy||1,t=((p.x-s[0].x)*dx+(p.y-s[0].y)*dy)/l2;return{x:s[0].x+t*dx,y:s[0].y+t*dy}};
function fzTxt(c){const v=c.v==null?'?':fmtM(c.v);return c.k==='r'?(c.dia?'Ø ':'R ')+v:v}
function fzNormAng(a){while(a>Math.PI/2+1e-6)a-=Math.PI;while(a<=-Math.PI/2+1e-6)a+=Math.PI;if(Math.abs(a-Math.PI/2)<1e-6)a=-Math.PI/2;return a}
function fzCota(f,c){
  if(c.k==='r'){const it=f.items.find(i=>i.id===c.id);if(!it||(it.k!=='c'&&it.k!=='a'))return null;
    const an=c.ang==null?-Math.PI/4:c.ang,ux=Math.cos(an),uy=Math.sin(an),off=Math.max(0,c.off||0);
    const p1=c.dia?{x:it.c.x-ux*it.r,y:it.c.y-uy*it.r}:{x:it.c.x,y:it.c.y},p2={x:it.c.x+ux*it.r,y:it.c.y+uy*it.r},q={x:p2.x+ux*off,y:p2.y+uy*off};
    return{d1:p1,d2:q,ext:[],lab:{x:q.x,y:q.y,ang:0,dx:ux,dy:uy},tk:[p2],txt:fzTxt(c),rad:true}}
  const A=fzAnc(f,c.a),B=fzAnc(f,c.b);if(!A||!B)return null;let p,q,o=c.o||'a';
  if(A.p&&B.p){p=A.p;q=B.p}
  else if(A.p&&B.ln){p=A.p;q=fzFoot(p,B.ln);o='a'}
  else if(A.ln&&B.p){q=B.p;p=fzFoot(q,A.ln);o='a'}
  else{const u0=A.ln,dx=u0[1].x-u0[0].x,dy=u0[1].y-u0[0].y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,pr=z=>(z.x-u0[0].x)*ux+(z.y-u0[0].y)*uy;
    const ta=[pr(A.ln[0]),pr(A.ln[1])],tb=[pr(B.ln[0]),pr(B.ln[1])],a1=Math.min(...ta),a2=Math.max(...ta),b1=Math.min(...tb),b2=Math.max(...tb),lo=Math.max(a1,b1),hi=Math.min(a2,b2),t=lo<=hi?(lo+hi)/2:(a1+a2+b1+b2)/4;
    p={x:u0[0].x+ux*t,y:u0[0].y+uy*t};q=fzFoot(p,B.ln);o='a'}
  const off=c.off||0;let d1,d2;
  if(o==='h'){const y=(p.y+q.y)/2+off;d1={x:p.x,y};d2={x:q.x,y}}
  else if(o==='v'){const x=(p.x+q.x)/2+off;d1={x,y:p.y};d2={x,y:q.y}}
  else{const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;d1={x:p.x+nx*off,y:p.y+ny*off};d2={x:q.x+nx*off,y:q.y+ny*off}}
  const ang=fzNormAng(Math.atan2(d2.y-d1.y,d2.x-d1.x));
  return{d1,d2,ext:[[p,d1],[q,d2]],lab:{x:(d1.x+d2.x)/2,y:(d1.y+d2.y)/2,ang,dx:Math.sin(ang),dy:-Math.cos(ang)},tk:[d1,d2],txt:fzTxt(c),o}}
function fzArcPts(a,n){const o=[];n=n||48;for(let i=0;i<=n;i++){const t=a.a0+a.sw*i/n;o.push({x:a.c.x+a.r*Math.cos(t),y:a.c.y+a.r*Math.sin(t)})}return o}
function fzScene(f){const S={segs:[],arcs:[],dims:[]};
  f.items.forEach(it=>{if(it.k==='l')S.segs.push({pts:[it.a,it.b],closed:false});else if(it.k==='p')S.segs.push({pts:it.pts,closed:!!it.closed});else if(it.k==='c')S.arcs.push({c:it.c,r:it.r,a0:0,sw:TAU,full:true});else if(it.k==='a')S.arcs.push({c:it.c,r:it.r,a0:it.a0,sw:it.sw})});
  f.cotas.forEach(c=>{const g=fzCota(f,c);if(g)S.dims.push(g)});return S}
function fzBBox(S,notes){let a=1e9,b=1e9,c=-1e9,d=-1e9;const add=(x,y,m)=>{m=m||0;a=Math.min(a,x-m);b=Math.min(b,y-m);c=Math.max(c,x+m);d=Math.max(d,y+m)};
  S.segs.forEach(s=>s.pts.forEach(q=>add(q.x,q.y)));S.arcs.forEach(r=>add(r.c.x,r.c.y,r.r));
  S.dims.forEach(g=>{add(g.d1.x,g.d1.y);add(g.d2.x,g.d2.y);add(g.lab.x,g.lab.y,18)});(notes||[]).forEach(n=>n.p.forEach(q=>add(q.x,q.y)));
  if(a>1e8){a=0;b=0;c=100;d=100}return{minx:a,miny:b,maxx:c,maxy:d}}
function fichaPage(e,p,f,idx,tot,imgs){
  const W=595,H=842;let o='';
  const T=(txt,x,y,size,bold,center)=>{const w=center?txt.length*size*0.5/2:0;o+=`BT /${bold?'F2':'F1'} ${size} Tf ${(x-w).toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const st=S.studio||{};const lh=28;let xl=40,xr=555;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 802 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 802 cm /${im.name} Do Q\n`;xr-=10});
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,786,14,true);
  T((p.nombre||'Planta')+' · '+FTIPOS[f.tipo]+(f.nombre?': '+f.nombre:''),40,770,12,true);
  o+='0.79 0.28 0.5 RG 1 w 40 746 m 555 746 l S\n';
  const sc=fzScene(f),bb=fzBBox(sc,f.notes),bw=Math.max(bb.maxx-bb.minx,1),bh=Math.max(bb.maxy-bb.miny,1),aw=495,ah=560;
  const cmpt=28.3465;let k=Math.min(aw/bw,ah/bh,2.5),NN=0;if(f.K){for(const n of [2,5,10,15,20,25,30,40,50,75,100,125,150,200,250,300,400,500]){if(bw*f.K*cmpt/n<=aw&&bh*f.K*cmpt/n<=ah){NN=n;break}}if(!NN)NN=500;k=f.K*cmpt/NN}
  const ox=(W-bw*k)/2,oy=100+(ah-bh*k)/2+30;
  T('Fecha: '+(p.fecha?fmtF(p.fecha):new Date().toLocaleDateString('es-ES'))+(f.K?'    Escala 1:'+NN+' (A4)':'    Sin escala'),40,756,10,false);
    const px=q=>ox+(q.x-bb.minx)*k,py=q=>oy+bh*k-(q.y-bb.miny)*k;
  const F=n=>n.toFixed(1);
  o+='0.13 g 0.13 G 1.4 w\n';
  sc.segs.forEach(s=>{o+=s.pts.map((q,i)=>`${F(px(q))} ${F(py(q))} ${i?'l':'m'}`).join('\n')+(s.closed?'\nh S\n':'\nS\n')});
  sc.arcs.forEach(a=>{const pts=fzArcPts(a,72);o+=pts.map((q,i)=>`${F(px(q))} ${F(py(q))} ${i?'l':'m'}`).join('\n')+'\nS\n'});
  o+='0.04 0.49 0.29 RG 0.04 0.49 0.29 rg 0.5 w\n';
  sc.dims.forEach(g=>{
    g.ext.forEach(e2=>{o+=`[2 2] 0 d ${F(px(e2[0]))} ${F(py(e2[0]))} m ${F(px(e2[1]))} ${F(py(e2[1]))} l S [] 0 d\n`});
    o+=`${F(px(g.d1))} ${F(py(g.d1))} m ${F(px(g.d2))} ${F(py(g.d2))} l S\n`;
    const dd=Math.atan2(-(g.d2.y-g.d1.y),g.d2.x-g.d1.x);
    g.tk.forEach(q=>{const a=dd+Math.PI/4,tx=Math.cos(a)*3.5,ty=Math.sin(a)*3.5;o+=`${F(px(q)-tx)} ${F(py(q)-ty)} m ${F(px(q)+tx)} ${F(py(q)+ty)} l S\n`});
    const ap=-g.lab.ang,cs=Math.cos(ap),sn=Math.sin(ap),w=g.txt.length*8*0.5,lx=px(g.lab)+(g.lab.dx||0)*7,ly=py(g.lab)-(g.lab.dy||0)*7;
    const x0=lx-cs*w/2,y0=ly-sn*w/2;o+=`BT /F2 8 Tf ${cs.toFixed(3)} ${sn.toFixed(3)} ${(-sn).toFixed(3)} ${cs.toFixed(3)} ${F(x0)} ${F(y0)} Tm (${latin(g.txt)}) Tj ET\n`});
  o+='0.13 g\n'+notePdf(f.notes,px,py);
  o+='0 g\n';if(f.K){const bl=100*cmpt/NN;o+=`0.13 G 1 w 40 100 m ${(40+bl).toFixed(1)} 100 l S\n`;T('1 m',40,104,8,false);T('Dibujo a escala según las cotas; prevalecen las medidas indicadas.',40,76,8,false)}else T('Croquis acotado, sin escala: prevalecen las medidas de las cotas sobre el dibujo.',40,76,8,false);
  if(st.firmante)T(st.firmante,40,64,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,52,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,40,7,false);
  return o}

function fzFlag(it){if(it.k!=='p'&&it.k!=='l')return;it.o=fzSides(it).map(s=>{const dx=s[1].x-s[0].x,dy=s[1].y-s[0].y;if(Math.hypot(dx,dy)<1e-6)return null;const a=Math.abs(Math.atan2(dy,dx)),d=Math.min(a,Math.PI-a);if(d<0.21)return'h';if(Math.abs(a-Math.PI/2)<0.21)return'v';return null})}
function fzEnsureK(f){const cs=f.cotas.filter(c=>c.v);if(!cs.length){f.K=null;return}if(f.K)return;
  for(const c of cs){let len=0;if(c.k==='r'){const it=f.items.find(i=>i.id===c.id);if(it)len=it.r*(c.dia?2:1)}else{const g=fzCota(f,c);if(g)len=dist(g.d1,g.d2)}if(len>1e-6){f.K=c.v/len;return}}}
function fzGauss(A,b,n){for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r*n+i])>Math.abs(A[m*n+i]))m=r;if(Math.abs(A[m*n+i])<1e-12)return null;
    if(m!==i){for(let c=0;c<n;c++){const t=A[i*n+c];A[i*n+c]=A[m*n+c];A[m*n+c]=t}const t=b[i];b[i]=b[m];b[m]=t}
    for(let r=i+1;r<n;r++){const k=A[r*n+i]/A[i*n+i];if(k===0)continue;for(let c=i;c<n;c++)A[r*n+c]-=k*A[i*n+c];b[r]-=k*b[i]}}
  const x=new Float64Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i*n+c]*x[c];x[i]=s/A[i*n+i]}return x}
function fzSolve(f,anchor){
  const kk=f.K||1,pts=[],map=new Map(),anc=new Set(anchor||[]);
  const reg=p=>{const key=Math.round(p.x*500)+'_'+Math.round(p.y*500);let i=map.get(key);if(i==null){i=pts.length;pts.push({x:p.x*kk,y:p.y*kk,refs:[],a:false});map.set(key,i)}const q=pts[i];q.refs.push(p);if(anc.has(p))q.a=true;return i};
  const vi={},ci={},ri={},rs=[],ritem=[];
  f.items.forEach(it=>{if(it.k==='c'||it.k==='a'){ci[it.id]=reg(it.c);ri[it.id]=rs.length;rs.push(it.r*kk);ritem.push(it)}else vi[it.id]=fzV(it).map(reg)});
  const Np=pts.length,nv=2*Np+rs.length;if(!nv)return{err:0};
  const V0=new Float64Array(nv);pts.forEach((p,i)=>{V0[2*i]=p.x;V0[2*i+1]=p.y});rs.forEach((r,j)=>V0[2*Np+j]=r);
  const P=(V,i)=>({x:V[2*i],y:V[2*i+1]});
  const qpt=(V,it,n)=>{const c=P(V,ci[it.id]),r=V[2*Np+ri[it.id]],e={E:0,S:Math.PI/2,W:Math.PI,N:3*Math.PI/2};
    if(n==='o')return c;const a=n==='s'?it.a0:n==='e'?it.a0+it.sw:e[n];return{x:c.x+r*Math.cos(a),y:c.y+r*Math.sin(a)}};
  const evA=(V,A)=>{if(A.t==='p')return{p:{x:A.x*kk,y:A.y*kk}};const it=f.items.find(i=>i.id===A.id);if(!it)return null;
    if(A.t==='v'){const i=vi[it.id];return i&&i[A.n]!=null?{p:P(V,i[A.n])}:null}
    if(A.t==='q'){if(ci[it.id]==null)return null;return{p:qpt(V,it,A.n)}}
    if(A.t==='s'){const i=vi[it.id];if(!i)return null;const a=i[A.n],b=i[(A.n+1)%i.length];if(a==null||b==null)return null;return{ln:[P(V,a),P(V,b)]}}return null};
  const sd=(p,l)=>{const dx=l[1].x-l[0].x,dy=l[1].y-l[0].y,L=Math.hypot(dx,dy)||1e-9;return(dx*(p.y-l[0].y)-dy*(p.x-l[0].x))/L};
  const cons=[];
  f.cotas.forEach(c=>{if(!c.v)return;
    if(c.k==='r'){const j=ri[c.id];if(j==null)return;cons.push({m:V=>V[2*Np+j],sg:1,v:c.dia?c.v/2:c.v,cota:c});return}
    const m=V=>{const A=evA(V,c.a),B=evA(V,c.b);if(!A||!B)return null;
      if(A.p&&B.p){if(c.o==='h')return B.p.x-A.p.x;if(c.o==='v')return B.p.y-A.p.y;return Math.hypot(B.p.x-A.p.x,B.p.y-A.p.y)}
      if(A.p&&B.ln)return sd(A.p,B.ln);if(A.ln&&B.p)return sd(B.p,A.ln);return sd(A.ln[0],B.ln)};
    const m0=m(V0);if(m0==null)return;cons.push({m,sg:m0<0?-1:1,v:c.v,cota:c})});
  const ortho=[];f.items.forEach(it=>{if(!it.o||!vi[it.id])return;const i=vi[it.id];it.o.forEach((o,n)=>{if(!o)return;const a=i[n],b=i[(n+1)%i.length];if(a==null||b==null||a===b)return;ortho.push({a,b,h:o==='h'})})});
  const ws=0.02,wa=30,wo=50,wc=50;
  const res=V=>{const r=[];for(let i=0;i<Np;i++){const w=pts[i].a?wa:ws;r.push(w*(V[2*i]-V0[2*i]),w*(V[2*i+1]-V0[2*i+1]))}
    for(let j=0;j<rs.length;j++)r.push(ws*(V[2*Np+j]-V0[2*Np+j]));
    ortho.forEach(o=>{const a=P(V,o.a),b=P(V,o.b);r.push(wo*(o.h?b.y-a.y:b.x-a.x))});
    cons.forEach(c=>{const m=c.m(V);r.push(m==null?0:wc*(c.sg*m-c.v))});return r};
  let V=Float64Array.from(V0),r=res(V),cost=r.reduce((s,x)=>s+x*x,0),lam=1e-3;const m=r.length;
  for(let it=0;it<40&&cost>1e-10;it++){
    const J=[];for(let j=0;j<nv;j++){const sv=V[j],h=1e-5*(1+Math.abs(sv));V[j]=sv+h;const r2=res(V);V[j]=sv;const col=new Float64Array(m);for(let i=0;i<m;i++)col[i]=(r2[i]-r[i])/h;J.push(col)}
    const A=new Float64Array(nv*nv),g=new Float64Array(nv);
    for(let a=0;a<nv;a++){for(let b=a;b<nv;b++){let s=0;const ca=J[a],cb=J[b];for(let i=0;i<m;i++)s+=ca[i]*cb[i];A[a*nv+b]=s;A[b*nv+a]=s}let s=0;for(let i=0;i<m;i++)s+=J[a][i]*r[i];g[a]=-s}
    let ok=false,step=0;
    for(let t=0;t<8;t++){const B=Float64Array.from(A);for(let a=0;a<nv;a++)B[a*nv+a]+=lam*Math.max(A[a*nv+a],1e-6);const dx=fzGauss(B,Float64Array.from(g),nv);
      if(!dx){lam*=10;continue}const Vn=Float64Array.from(V);let mx=0;for(let a=0;a<nv;a++){Vn[a]+=dx[a];mx=Math.max(mx,Math.abs(dx[a]))}
      const rn=res(Vn),cn=rn.reduce((s,x)=>s+x*x,0);if(cn<cost){V=Vn;r=rn;cost=cn;lam=Math.max(lam/4,1e-9);ok=true;step=mx;break}lam*=5}
    if(!ok||step<1e-7)break}
  pts.forEach((p,i)=>{const x=V[2*i]/kk,y=V[2*i+1]/kk;p.refs.forEach(q=>{q.x=x;q.y=y})});ritem.forEach((it,j)=>{it.r=Math.max(1,V[2*Np+j]/kk)});
  let err=0;cons.forEach(c=>{const m=c.m(V);if(m!=null)err=Math.max(err,Math.abs(c.sg*m-c.v))});return{err}}
function fzFreeItem(pts,z){let len=0;for(let i=1;i<pts.length;i++)len+=dist(pts[i-1],pts[i]);if(pts.length<3||len*z<30)return null;
  let a=1e9,b=1e9,c=-1e9,d=-1e9;pts.forEach(p=>{a=Math.min(a,p.x);b=Math.min(b,p.y);c=Math.max(c,p.x);d=Math.max(d,p.y)});const w=c-a,h=d-b,diag=Math.hypot(w,h);
  const closed=dist(pts[0],pts[pts.length-1])<Math.max(30/z,.2*len);
  if(closed){const cx=pts.reduce((s,p)=>s+p.x,0)/pts.length,cy=pts.reduce((s,p)=>s+p.y,0)/pts.length,rs=pts.map(p=>Math.hypot(p.x-cx,p.y-cy)),m=rs.reduce((s,x)=>s+x,0)/rs.length,sd=Math.sqrt(rs.reduce((s,x)=>s+(x-m)*(x-m),0)/rs.length);
    if(sd/m<.07&&Math.min(w,h)/Math.max(w,h)>.8&&len>2*Math.PI*m*.8)return{id:uid(),k:'c',c:{x:cx,y:cy},r:m}}
  const eps=Math.max(7/z,.04*diag);let S=closed?rdp(pts.concat([pts[0]]),eps).slice(0,-1):rdp(pts,eps);
  const out=[];S.forEach(p=>{if(!out.length||dist(p,out[out.length-1])>10/z)out.push({x:p.x,y:p.y})});
  if(closed&&out.length>1&&dist(out[0],out[out.length-1])<10/z)out.pop();
  if(closed&&out.length<3)return null;if(!closed&&out.length<2)return null;
  if(!closed&&out.length===2)return{id:uid(),k:'l',a:out[0],b:out[1]};
  return{id:uid(),k:'p',pts:out,closed}}
let fz=null;
function fichaEd(fid){
  const p=PL(),f0=(p.fichas||[]).find(x=>x.id===fid);if(!f0)return;
  const f=f0;f.items=f.items||[];f.cotas=f.cotas||[];f.notes=f.notes||[];
  fz={f,tool:'f',undo:[],view:{z:1,x:0,y:0},ptrs:new Map(),g:null,tmp:null,sel:null,nc:0,nw:0,erase:false,snapOn:true,pend:[],sheet:null,pz:null};
  const ov=document.createElement('div');ov.className='ann';ov.id='fz';
  const TB=[['f','✏','Mano alzada'],['l','╱','Línea'],['r','▭','Rectángulo'],['p','⬠','Polígono'],['c','◯','Círculo'],['a','◜','Arco'],['d','↔','Cota'],['n','✎','Nota a mano'],['m','✥','Mover'],['x','⌫','Borrar']];
  ov.innerHTML=`<div class="tb"><input id="fzn" type="text" style="flex:1;min-width:90px;padding:8px;font-size:16px" placeholder="Nombre (Alzado norte, detalle…)" value="${esc(f.nombre)}"><select id="fzty" style="padding:8px;font-size:16px">${Object.keys(FTIPOS).map(k=>`<option value="${k}" ${f.tipo===k?'selected':''}>${FTIPOS[k]}</option>`).join('')}</select><button id="fzok">✔ Hecho</button></div>
  <div class="tb" id="fzT" style="padding-top:0">${TB.map(t=>`<button class="sec" data-t="${t[0]}" title="${t[2]}" aria-label="${t[2]}">${t[1]}</button>`).join('')}<button class="sec" id="fzU">↶</button><button class="sec" id="fzF">⌖</button><button class="sec" id="fzS">🧲</button></div>
  <div class="tb" id="fzX" style="padding-top:0;display:none"></div>
  <div id="fzi"></div><div id="fzw"><canvas id="fzc"></canvas></div>
  <div id="fzs"><h3 id="fzst">Cota</h3><div class="mut" id="fzsm" style="margin-bottom:6px"></div><form id="fzf" autocomplete="off"><div class="row" id="fzr1"><input id="fzv" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Medida"><select id="fzu"><option value="m">m</option><option value="cm">cm</option></select></div>
  <div class="row" id="fzro" style="display:none"><button type="button" class="sec" data-o="a">Alineada</button><button type="button" class="sec" data-o="h">Horizontal</button><button type="button" class="sec" data-o="v">Vertical</button></div>
  <div class="row" id="fzrr" style="display:none"><button type="button" class="sec" data-dia="0">Radio</button><button type="button" class="sec" data-dia="1">Diámetro</button></div>
  <div class="row"><button type="submit">Aceptar</button><button type="button" class="sec" id="fzsn">Sin medida</button><button type="button" class="red" id="fzse">Eliminar</button><button type="button" class="sec" id="fzsk">Cancelar</button></div></form></div>`;
  document.body.appendChild(ov);
  const q=s=>ov.querySelector(s),cv=q('#fzc'),ctx=cv.getContext('2d'),rect=()=>cv.getBoundingClientRect(),V=()=>fz.view;
  q('#fzu').value=localStorage.getItem('planostest_unit')==='cm'?'cm':'m';
  const S2=pt=>({x:pt.x*V().z+V().x,y:pt.y*V().z+V().y}),M2=(sx,sy)=>({x:(sx-V().x)/V().z,y:(sy-V().y)/V().z});
  const evM=e=>{const r=rect();return M2(e.clientX-r.left,e.clientY-r.top)},R=()=>14/V().z;
  const HINT={f:'Mano alzada: dibuja el contorno con el dedo. Se rectifica a rectas y ángulos rectos; un círculo se reconoce solo. Las cotas con medida reproporcionan el dibujo.',l:'Línea: arrastra con el dedo. Se ajusta a horizontal/vertical y a los vértices cercanos (🧲).',r:'Rectángulo: arrastra de una esquina a la opuesta.',p:'Polígono: toca los vértices. Para cerrar toca el primero o pulsa «Cerrar».',c:'Círculo: arrastra desde el centro hasta el borde.',a:'Arco: toca el centro, el inicio y el final. «⇄» invierte el lado.',d:'Cota: toca dos puntos o lados (vértices, centros, cuadrantes). Entre lados paralelos mide la distancia. Dos toques en el mismo lado dan su longitud; dos en un círculo, su radio.',n:'Nota a mano: dibuja o escribe sobre el croquis.',m:'Mover: arrastra vértices, lados, círculos o textos de cotas. Toca una cota para editarla.',x:'Borrar: toca un elemento, una cota o un trazo.'};
  function pushU(){fz.undo.push(JSON.stringify({i:f.items,c:f.cotas,n:f.notes,K:f.K}));if(fz.undo.length>60)fz.undo.shift();q('#fzU').textContent='↶'+(fz.undo.length?' '+fz.undo.length:'')}
  function doUndo(){if(!fz.undo.length){toast('Nada que deshacer');return}const s=JSON.parse(fz.undo.pop());f.items=s.i;f.cotas=s.c;f.notes=s.n;f.K=s.K;fz.pend=[];fz.tmp=null;fz.sel=null;closeSheet();q('#fzU').textContent='↶'+(fz.undo.length?' '+fz.undo.length:'');save();draw()}
  const chg=()=>{save()};
  function setTool(t){fz.tool=t;fz.pend=[];fz.tmp=null;fz.g=null;closeSheet();ov.querySelectorAll('#fzT [data-t]').forEach(b=>{b.style.outline=b.dataset.t===t?'2px solid #fff':'';b.style.outlineOffset='-2px'});
    q('#fzi').textContent=HINT[t];const X=q('#fzX');X.style.display='none';X.innerHTML='';
    if(t==='n'){X.style.display='flex';X.innerHTML=`<button class="sec" data-nc="0" style="color:#222">●</button><button class="sec" data-nc="1" style="color:#d32f2f">●</button><button class="sec" data-nc="2" style="color:#1565c0">●</button><button class="sec" data-nw="0">╱ Fino</button><button class="sec" data-nw="1">━ Grueso</button><button class="sec" data-ne="1">⌫ Goma</button>`;
      X.querySelectorAll('[data-nc]').forEach(b=>b.onclick=()=>{fz.nc=+b.dataset.nc;fz.erase=false;nbar()});X.querySelectorAll('[data-nw]').forEach(b=>b.onclick=()=>{fz.nw=+b.dataset.nw;fz.erase=false;nbar()});X.querySelector('[data-ne]').onclick=()=>{fz.erase=!fz.erase;nbar()};nbar()}
    if(t==='p'){X.style.display='flex';X.innerHTML=`<button class="sec" id="fzpc">⬠ Cerrar</button><button class="sec" id="fzpe">✔ Terminar abierta</button><button class="sec" id="fzpq">↶ Quitar punto</button>`;
      X.querySelector('#fzpc').onclick=()=>polyEnd(true);X.querySelector('#fzpe').onclick=()=>polyEnd(false);X.querySelector('#fzpq').onclick=()=>{if(fz.tmp&&fz.tmp.pts.length){fz.tmp.pts.pop();if(!fz.tmp.pts.length)fz.tmp=null}draw()}}
    if(t==='a'){X.style.display='flex';X.innerHTML=`<button class="sec" id="fzai">⇄ Invertir último arco</button>`;X.querySelector('#fzai').onclick=()=>{const it=f.items.find(i=>i.id===fz.sel&&i.k==='a');if(!it){toast('Dibuja primero un arco');return}pushU();it.a0=mod2(it.a0+it.sw);it.sw=TAU-it.sw;chg();draw()}}
    draw()}
  function nbar(){const X=q('#fzX');X.querySelectorAll('[data-nc]').forEach(b=>{b.style.outline=!fz.erase&&+b.dataset.nc===fz.nc?'3px solid #fff':''});X.querySelectorAll('[data-nw]').forEach(b=>{b.style.outline=!fz.erase&&+b.dataset.nw===fz.nw?'3px solid #fff':''});X.querySelector('[data-ne]').style.outline=fz.erase?'3px solid #fff':''}
  function polyEnd(closed){const t=fz.tmp;if(!t||t.k!=='p'){return}if(t.pts.length<(closed?3:2)){toast('Faltan puntos');return}pushU();const it={id:uid(),k:'p',pts:t.pts,closed};fzFlag(it);f.items.push(it);fz.sel=it.id;fz.tmp=null;chg();draw()}
  function resize(){const r=rect(),k=window.devicePixelRatio||1;cv.width=r.width*k;cv.height=r.height*k;ctx.setTransform(k,0,0,k,0,0);draw()}
  function fit(){const r=rect(),S=fzScene(f),b=fzBBox(S,f.notes),m=50;const w=Math.max(b.maxx-b.minx,1),h=Math.max(b.maxy-b.miny,1),z=Math.min((r.width-2*m)/w,(r.height-2*m)/h,3);V().z=z;V().x=(r.width-w*z)/2-b.minx*z;V().y=(r.height-h*z)/2-b.miny*z;draw()}
  function snapPt(pt,from){if(!fz.snapOn)return{x:pt.x,y:pt.y};const r=R();let best=null,bd=r;
    f.items.forEach(it=>{fzV(it).concat(fzQuad(it)).forEach(v=>{const d=dist(pt,v);if(d<bd){bd=d;best={x:v.x,y:v.y}}})});
    if(fz.tmp&&fz.tmp.pts)fz.tmp.pts.forEach(v=>{const d=dist(pt,v);if(d<bd){bd=d;best={x:v.x,y:v.y}}});
    if(best)return best;let o={x:pt.x,y:pt.y};
    if(from){const dx=o.x-from.x,dy=o.y-from.y,tl=Math.tan(7*Math.PI/180);if(Math.abs(dy)<Math.abs(dx)*tl)o.y=from.y;else if(Math.abs(dx)<Math.abs(dy)*tl)o.x=from.x}
    let ax=null,ay=null;f.items.forEach(it=>fzV(it).concat(fzQuad(it)).forEach(v=>{if(Math.abs(o.x-v.x)<r*.6&&(ax===null||Math.abs(o.x-v.x)<Math.abs(o.x-ax)))ax=v.x;if(Math.abs(o.y-v.y)<r*.6&&(ay===null||Math.abs(o.y-v.y)<Math.abs(o.y-ay)))ay=v.y}));
    if(ax!==null&&(!from||o.x!==from.x))o.x=ax;if(ay!==null&&(!from||o.y!==from.y))o.y=ay;return o}
  function ancAt(m){const r=R();let best=null,bd=r;
    f.items.forEach(it=>{fzV(it).forEach((v,n)=>{const d=dist(m,v);if(d<bd){bd=d;best={t:'v',id:it.id,n}}});fzQuad(it).forEach(v=>{const d=dist(m,v);if(d<bd){bd=d;best={t:'q',id:it.id,n:v.n}}})});
    if(best)return best;bd=r*.8;
    f.items.forEach(it=>{fzSides(it).forEach((s,n)=>{const d=ptSegDist(m,s[0],s[1]);if(d<bd){bd=d;best={t:'s',id:it.id,n}}});if((it.k==='c'||it.k==='a')&&fzInArc(it,m)){const d=Math.abs(dist(m,it.c)-it.r);if(d<bd){bd=d;best={t:'ring',id:it.id}}}});
    return best}
  function hitAt(m){const r=R();
    for(const c of f.cotas){const g=fzCota(f,c);if(!g)continue;const lx=g.lab.x+(g.lab.dx||0)*7,ly=g.lab.y+(g.lab.dy||0)*7;if(dist(m,{x:lx,y:ly})<r*2||ptSegDist(m,g.d1,g.d2)<r*.5)return{t:'cl',c,g}}
    for(const it of f.items){const vs=fzV(it);for(let i=0;i<vs.length;i++)if(dist(m,vs[i])<r)return{t:'v',it,n:i}}
    for(const it of f.items){if(it.k==='c'||it.k==='a'){if(dist(m,it.c)<r)return{t:'cc',it};if(Math.abs(dist(m,it.c)-it.r)<r*.8&&fzInArc(it,m))return{t:'cr',it}}}
    for(const it of f.items){const ss=fzSides(it);for(let i=0;i<ss.length;i++)if(ptSegDist(m,ss[i][0],ss[i][1])<r*.8)return{t:'s',it,n:i}}
    for(let i=f.notes.length-1;i>=0;i--)if(noteHit(f.notes[i].p,m,r*.8))return{t:'nt',n:i};
    return null}
  function delItem(it){f.items=f.items.filter(x=>x!==it);f.cotas=f.cotas.filter(c=>!(c.id===it.id||(c.a&&c.a.id===it.id)||(c.b&&c.b.id===it.id)))}
  const iVx=(it,n)=>{const vs=fzV(it);return vs[n]};
  function moveItem(it,dx,dy){if(it.k==='l'){it.a.x+=dx;it.a.y+=dy;it.b.x+=dx;it.b.y+=dy}else if(it.k==='p')it.pts.forEach(z=>{z.x+=dx;z.y+=dy});else{it.c.x+=dx;it.c.y+=dy}}
  function moveVertex(it,n,P){if(it.k==='p'&&it.r&&it.pts.length===4){const pts=it.pts,O=pts[(n+2)%4],a=pts[(n+1)%4],b=pts[(n+3)%4],aSameX=Math.abs(a.x-pts[n].x)<1e-6;
      if(aSameX){a.x=P.x;a.y=O.y;b.x=O.x;b.y=P.y}else{a.x=O.x;a.y=P.y;b.x=P.x;b.y=O.y}pts[n].x=P.x;pts[n].y=P.y}
    else{const v=iVx(it,n);v.x=P.x;v.y=P.y}}
  function openCota(c,isNew){fz.sheet={c,isNew};const rad=c.k==='r';
    q('#fzst').textContent=rad?'Radio / diámetro':'Cota';
    const A=!rad&&fzAnc(f,c.a),B=!rad&&fzAnc(f,c.b);const pp=!rad&&A.p&&B.p;
    q('#fzsm').textContent=rad?'Medida del círculo o arco.':pp?'Entre dos puntos: elige cómo se proyecta.':(A&&B&&A.ln&&B.ln?'Distancia entre lados (perpendicular).':'Distancia perpendicular al lado.');
    q('#fzro').style.display=pp?'flex':'none';q('#fzrr').style.display=rad?'flex':'none';q('#fzv').value=c.v==null?'':String(Math.round(c.v*10)/10/(q('#fzu').value==='m'?100:1)).replace('.',',');
    q('#fzse').style.display=isNew?'none':'';fzSheetMark();q('#fzs').style.display='block';setTimeout(()=>{q('#fzv').focus();q('#fzv').select()},60);draw()}
  function fzSheetMark(){const c=fz.sheet&&fz.sheet.c;if(!c)return;ov.querySelectorAll('#fzro [data-o]').forEach(b=>{b.style.outline=b.dataset.o===(c.o||'a')?'3px solid #c9487f':''});ov.querySelectorAll('#fzrr [data-dia]').forEach(b=>{b.style.outline=(+b.dataset.dia===(c.dia?1:0))?'3px solid #c9487f':''})}
  function closeSheet(){fz.sheet=null;q('#fzs').style.display='none';q('#fzv').blur();draw()}
  ov.querySelectorAll('#fzro [data-o]').forEach(b=>b.onclick=()=>{fz.sheet.c.o=b.dataset.o;fzSheetMark();draw()});
  ov.querySelectorAll('#fzrr [data-dia]').forEach(b=>b.onclick=()=>{fz.sheet.c.dia=b.dataset.dia==='1';fzSheetMark();draw()});
  q('#fzu').onchange=()=>localStorage.setItem('planostest_unit',q('#fzu').value);
  q('#fzf').onsubmit=e=>{e.preventDefault();const sh=fz.sheet;if(!sh)return;const t=q('#fzv').value.trim();let v=null;if(t){v=parseVal(t,q('#fzu').value);if(v==null){toast('Medida no válida');return}}
    pushU();sh.c.v=v;if(sh.isNew)f.cotas.push(sh.c);fz.pend=[];fzEnsureK(f);const rr=fzSolve(f,[]);chg();closeSheet();if(rr.err>1)toast('⚠ Las cotas no son compatibles entre sí (error '+rr.err.toFixed(1).replace('.',',')+' cm)')};
  q('#fzsn').onclick=()=>{const sh=fz.sheet;if(!sh)return;pushU();sh.c.v=null;if(sh.isNew)f.cotas.push(sh.c);fz.pend=[];chg();closeSheet()};
  q('#fzse').onclick=()=>{const sh=fz.sheet;if(!sh)return;pushU();f.cotas=f.cotas.filter(c=>c!==sh.c);fzEnsureK(f);chg();closeSheet()};
  q('#fzsk').onclick=()=>{fz.pend=[];closeSheet()};
  function newCota(A,B){const a=fzAnc(f,A),b=fzAnc(f,B);const c={id:uid(),a:A,b:B,v:null,off:0,o:'a'};
    if(a.p&&b.p){const dx=Math.abs(b.p.x-a.p.x),dy=Math.abs(b.p.y-a.p.y);c.o=dy<dx*.35?'h':(dx<dy*.35?'v':'a');
      const S=fzScene(f),bb=fzBBox({segs:S.segs,arcs:S.arcs,dims:[]},[]),cx=(bb.minx+bb.maxx)/2,cy=(bb.miny+bb.maxy)/2,mx=(a.p.x+b.p.x)/2,my=(a.p.y+b.p.y)/2,L=26/V().z;
      if(c.o==='h')c.off=my<cy?-L:L;else if(c.o==='v')c.off=mx<cx?-L:L;else{const l=Math.hypot(b.p.x-a.p.x,b.p.y-a.p.y)||1,nx=-(b.p.y-a.p.y)/l,ny=(b.p.x-a.p.x)/l;c.off=((mx-cx)*nx+(my-cy)*ny)<0?-L:L}}
    return c}
  function tapCota(m){const A=ancAt(m);if(!A){fz.pend=[];draw();return}
    if(A.t==='ring'){const pr=fz.pend[0];if(pr&&pr.t==='ring'&&pr.id===A.id){fz.pend=[];openCota({k:'r',id:A.id,v:null,off:0,dia:false,ang:Math.atan2(m.y-f.items.find(i=>i.id===A.id).c.y,m.x-f.items.find(i=>i.id===A.id).c.x)},true);return}fz.pend=[A];q('#fzi').textContent='Toca de nuevo el círculo para dar su radio, o elige otro punto o lado.';draw();return}
    const pr=fz.pend[0];
    if(pr&&pr.t==='s'&&A.t==='s'&&pr.id===A.id&&pr.n===A.n){const it=f.items.find(i=>i.id===A.id),n=it.k==='l'?2:it.pts.length;const a={t:'v',id:A.id,n:A.n},b={t:'v',id:A.id,n:(A.n+1)%n};fz.pend=[];openCota(newCota(a,b),true);return}
    if(!pr||pr.t==='ring'){fz.pend=[A];q('#fzi').textContent='Ahora toca el segundo punto o lado.';draw();return}
    if(pr.t===A.t&&pr.id===A.id&&pr.n===A.n)return;
    fz.pend=[];openCota(newCota(pr,A),true)}
  function onDown(e){cv.setPointerCapture(e.pointerId);fz.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fz.ptrs.size===2){fz.g=null;const a=[...fz.ptrs.values()];fz.pz={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,v:{...V()}};return}
    if(fz.ptrs.size>2)return;
    if(fz.sheet)return;
    const m=evM(e),t=fz.tool;fz.moved=false;fz.sx=e.clientX;fz.sy=e.clientY;
    if(t==='f'){fz.g={t:'f',pts:[m]}}
    else if(t==='l'||t==='r'||t==='c'){fz.g={t,a:snapPt(m),b:snapPt(m)}}
    else if(t==='n'){fz.g={t:'n',pts:[m]};if(fz.erase){pushU();fz.g.ers=true}}
    else if(t==='m'){const h=hitAt(m);if(h){fz.g={t:'mv',h,last:m,undone:false};if(h.t==='v'){const v0=iVx(h.it,h.n);fz.g.co=[];f.items.forEach(it=>{fzV(it).forEach(v=>{if(dist(v,v0)<1e-6)fz.g.co.push(v)});if((it.k==='c'||it.k==='a')&&dist(it.c,v0)<1e-6)fz.g.co.push(it.c)})}if(h.it)fz.sel=h.it.id}else fz.g={t:'pan',sx:e.clientX,sy:e.clientY,vx:V().x,vy:V().y}}
    else fz.g={t:'tap',sx:e.clientX,sy:e.clientY,vx:V().x,vy:V().y};
    draw()}
  function onMove(e){if(!fz.ptrs.has(e.pointerId))return;fz.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fz.ptrs.size===2&&fz.pz){const a=[...fz.ptrs.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),cx=(a[0].x+a[1].x)/2,cy=(a[0].y+a[1].y)/2,r=rect(),z0=fz.pz.v.z,z=Math.max(.05,Math.min(40,z0*d/(fz.pz.d||1)));
      const mx=(fz.pz.cx-r.left-fz.pz.v.x)/z0,my=(fz.pz.cy-r.top-fz.pz.v.y)/z0;V().z=z;V().x=cx-r.left-mx*z;V().y=cy-r.top-my*z;draw();return}
    const g=fz.g;if(!g)return;const m=evM(e);if(Math.hypot(e.clientX-(fz.sx||e.clientX),e.clientY-(fz.sy||e.clientY))>6)fz.moved=true;
    if(g.t==='l'||g.t==='r'){g.b=snapPt(m,g.t==='l'?g.a:null)}
    else if(g.t==='c'){g.b=m}
    else if(g.t==='f'){g.pts.push(m)}
    else if(g.t==='n'){if(g.ers){if(noteErase(f.notes,m,12/V().z))draw()}else{g.pts.push(m)}}
    else if(g.t==='pan'||g.t==='tap'&&fz.moved&&fz.tool!=='d'&&false){V().x=g.vx+e.clientX-g.sx;V().y=g.vy+e.clientY-g.sy}
    else if(g.t==='tap'&&fz.moved){V().x=g.vx+e.clientX-g.sx;V().y=g.vy+e.clientY-g.sy}
    else if(g.t==='mv'){if(!fz.moved)return;const h=g.h;if(!g.undone){pushU();g.undone=true}
      if(h.t==='v'){const P=snapPt(m,null);(g.co||[iVx(h.it,h.n)]).forEach(v=>{v.x=P.x;v.y=P.y});fzSolve(f,g.co||[iVx(h.it,h.n)])}
      else if(h.t==='s'||h.t==='cc'){moveItem(h.it,m.x-g.last.x,m.y-g.last.y);fzSolve(f,h.it.k==='l'||h.it.k==='p'?fzV(h.it):[h.it.c])}
      else if(h.t==='cr'){h.it.r=Math.max(2,dist(m,h.it.c));fzSolve(f,[h.it.c])}
      else if(h.t==='nt'){f.notes[h.n].p.forEach(z=>{z.x+=m.x-g.last.x;z.y+=m.y-g.last.y})}
      else if(h.t==='cl'){const c=h.c,gg=h.g;if(c.k==='r'){const it=f.items.find(i=>i.id===c.id);c.ang=Math.atan2(m.y-it.c.y,m.x-it.c.x);c.off=Math.max(0,dist(m,it.c)-it.r)}
        else{const A=gg.ext.length?gg.ext[0][0]:null;let nx,ny;if(c.o==='h'){c.off=(c.off||0)+(m.y-g.last.y)}else if(c.o==='v'){c.off=(c.off||0)+(m.x-g.last.x)}else{const dx=gg.d2.x-gg.d1.x,dy=gg.d2.y-gg.d1.y,l=Math.hypot(dx,dy)||1;nx=-dy/l;ny=dx/l;c.off=(c.off||0)+((m.x-g.last.x)*nx+(m.y-g.last.y)*ny)}}}
      g.last=m}
    draw()}
  function onUp(e){const had=fz.ptrs.has(e.pointerId);fz.ptrs.delete(e.pointerId);if(fz.ptrs.size<2)fz.pz=null;if(!had)return;
    const g=fz.g;if(!g)return;if(fz.ptrs.size>0){fz.g=null;return}fz.g=null;const m=evM(e);
    if(g.t==='f'){const it=fzFreeItem(g.pts,V().z);if(!it){toast('Trazo demasiado corto')}else{pushU();const sv=v=>{let b=null,bd=R()*1.2;f.items.forEach(o=>fzV(o).concat(fzQuad(o)).forEach(w=>{const d=dist(v,w);if(d<bd){bd=d;b=w}}));if(b){v.x=b.x;v.y=b.y}};if(it.k==='p')it.pts.forEach(sv);else if(it.k==='l'){sv(it.a);sv(it.b)}else sv(it.c);fzFlag(it);f.items.push(it);fz.sel=it.id;fzSolve(f,[]);chg()}}
    else if(g.t==='l'){if(dist(g.a,g.b)*V().z>12){pushU();const it={id:uid(),k:'l',a:g.a,b:g.b};fzFlag(it);f.items.push(it);fz.sel=it.id;chg()}}
    else if(g.t==='r'){const a=g.a,b=g.b;if(Math.abs(a.x-b.x)*V().z>10&&Math.abs(a.y-b.y)*V().z>10){pushU();const it={id:uid(),k:'p',r:1,closed:true,pts:[{x:a.x,y:a.y},{x:b.x,y:a.y},{x:b.x,y:b.y},{x:a.x,y:b.y}]};fzFlag(it);f.items.push(it);fz.sel=it.id;chg()}}
    else if(g.t==='c'){const r=dist(g.a,g.b);if(r*V().z>10){pushU();const it={id:uid(),k:'c',c:{x:g.a.x,y:g.a.y},r};f.items.push(it);fz.sel=it.id;chg()}}
    else if(g.t==='n'){if(!g.ers){pushU();f.notes.push({p:noteSimp(g.pts),c:fz.nc,w:fz.nw});chg()}else chg()}
    else if(g.t==='mv'){if(!fz.moved){const h=g.h;if(h.t==='cl')openCota(h.c,false)}else chg()}
    else if(g.t==='tap'&&!fz.moved){const t=fz.tool;
      if(t==='p'){const P=snapPt(m,fz.tmp&&fz.tmp.pts.length?fz.tmp.pts[fz.tmp.pts.length-1]:null);if(!fz.tmp)fz.tmp={k:'p',pts:[]};
        if(fz.tmp.pts.length>=3&&dist(P,fz.tmp.pts[0])<R()*1.2){polyEnd(true)}else fz.tmp.pts.push(P)}
      else if(t==='a'){const P=snapPt(m,null);if(!fz.tmp)fz.tmp={k:'a',c:P};else if(fz.tmp.a0==null){const r=dist(P,fz.tmp.c);if(r*V().z>8){fz.tmp.r=r;fz.tmp.a0=mod2(Math.atan2(P.y-fz.tmp.c.y,P.x-fz.tmp.c.x))}}
        else{const a1=Math.atan2(P.y-fz.tmp.c.y,P.x-fz.tmp.c.x),sw=mod2(a1-fz.tmp.a0);if(sw<.08){toast('Arco demasiado corto')}else{pushU();const it={id:uid(),k:'a',c:fz.tmp.c,r:fz.tmp.r,a0:fz.tmp.a0,sw};f.items.push(it);fz.sel=it.id;fz.tmp=null;chg()}}}
      else if(t==='d'){tapCota(m);return}
      else if(t==='x'){const h=hitAt(m);if(h){pushU();if(h.t==='cl')f.cotas=f.cotas.filter(c=>c!==h.c);else if(h.t==='nt')f.notes.splice(h.n,1);else delItem(h.it);fzEnsureK(f);chg()}}
      else if(t==='m'){}}
    draw()}
  cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',e=>{fz.ptrs.delete(e.pointerId);fz.g=null;fz.pz=null});
  cv.addEventListener('wheel',e=>{e.preventDefault();const r=rect(),mx=(e.clientX-r.left-V().x)/V().z,my=(e.clientY-r.top-V().y)/V().z,z=Math.max(.05,Math.min(40,V().z*(e.deltaY<0?1.15:1/1.15)));V().z=z;V().x=e.clientX-r.left-mx*z;V().y=e.clientY-r.top-my*z;draw()},{passive:false});
  function txt(s,x,y,ang,col,sz){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.font='bold '+(sz||13)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.strokeText(s,0,0);ctx.fillStyle=col;ctx.fillText(s,0,0);ctx.restore()}
  function draw(){const r=rect();ctx.clearRect(0,0,r.width,r.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,r.width,r.height);
    const z=V().z;let gs=40;while(gs*z<22)gs*=2;ctx.fillStyle='#d6d6d6';const x0=Math.floor(-V().x/z/gs)*gs,y0=Math.floor(-V().y/z/gs)*gs;
    for(let x=x0;x*z+V().x<r.width;x+=gs)for(let y=y0;y*z+V().y<r.height;y+=gs){const s=S2({x,y});ctx.fillRect(s.x-1,s.y-1,2,2)}
    const S=fzScene(f);ctx.lineCap='round';ctx.lineJoin='round';
    const path=(pts,cl)=>{ctx.beginPath();pts.forEach((p,i)=>{const s=S2(p);i?ctx.lineTo(s.x,s.y):ctx.moveTo(s.x,s.y)});if(cl)ctx.closePath()};
    ctx.strokeStyle='#222';ctx.lineWidth=2.2;S.segs.forEach(s=>{path(s.pts,s.closed);ctx.stroke()});
    S.arcs.forEach(a=>{const c=S2(a.c);ctx.beginPath();ctx.arc(c.x,c.y,a.r*z,a.a0,a.a0+a.sw,false);ctx.stroke()});
    const sel=f.items.find(i=>i.id===fz.sel);
    if(sel&&['m','l','r','c','a'].includes(fz.tool)){ctx.strokeStyle='#c9487f';ctx.lineWidth=3.5;ctx.globalAlpha=.55;if(sel.k==='l'||sel.k==='p'){path(fzV(sel),sel.closed);ctx.stroke()}else{const c=S2(sel.c);ctx.beginPath();ctx.arc(c.x,c.y,sel.r*z,sel.k==='a'?sel.a0:0,sel.k==='a'?sel.a0+sel.sw:TAU,false);ctx.stroke()}ctx.globalAlpha=1}
    const DC='#0a7d4b';
    S.dims.forEach((g,i)=>{ctx.strokeStyle=DC;ctx.lineWidth=1.2;ctx.setLineDash([4,3]);g.ext.forEach(e2=>{const a=S2(e2[0]),b=S2(e2[1]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()});ctx.setLineDash([]);
      const a=S2(g.d1),b=S2(g.d2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      const dd=Math.atan2(b.y-a.y,b.x-a.x);g.tk.forEach(t=>{const s=S2(t),aa=dd-Math.PI/4;ctx.beginPath();ctx.moveTo(s.x-Math.cos(aa)*5,s.y-Math.sin(aa)*5);ctx.lineTo(s.x+Math.cos(aa)*5,s.y+Math.sin(aa)*5);ctx.stroke()});
      const l=S2(g.lab);txt(g.txt,l.x+(g.lab.dx||0)*14,l.y+(g.lab.dy||0)*14,g.lab.ang,DC)});
    f.notes.forEach(n=>{ctx.strokeStyle=NCOL[n.c];ctx.lineWidth=NW[n.w];path(n.p,false);ctx.stroke()});
    const G=fz.g;
    if(G){ctx.strokeStyle='#c9487f';ctx.lineWidth=2;ctx.setLineDash([6,4]);
      if(G.t==='l'){path([G.a,G.b],false);ctx.stroke()}
      else if(G.t==='r'){path([G.a,{x:G.b.x,y:G.a.y},G.b,{x:G.a.x,y:G.b.y}],true);ctx.stroke()}
      else if(G.t==='c'){const c=S2(G.a);ctx.beginPath();ctx.arc(c.x,c.y,dist(G.a,G.b)*z,0,TAU);ctx.stroke()}
      ctx.setLineDash([]);
      if(G.t==='f'){ctx.strokeStyle='#c9487f';ctx.lineWidth=2.5;path(G.pts,false);ctx.stroke()}
      if(G.t==='n'&&!G.ers){ctx.strokeStyle=NCOL[fz.nc];ctx.lineWidth=NW[fz.nw];path(G.pts,false);ctx.stroke()}}
    const T=fz.tmp;
    if(T&&T.k==='p'){ctx.strokeStyle='#c9487f';ctx.lineWidth=2;path(T.pts,false);ctx.stroke();T.pts.forEach((p,i)=>{const s=S2(p);ctx.fillStyle=i===0?'#c9487f':'#fff';ctx.strokeStyle='#c9487f';ctx.beginPath();ctx.arc(s.x,s.y,5,0,TAU);ctx.fill();ctx.stroke()})}
    if(T&&T.k==='a'){const c=S2(T.c);ctx.fillStyle='#c9487f';ctx.beginPath();ctx.arc(c.x,c.y,5,0,TAU);ctx.fill();if(T.a0!=null){ctx.strokeStyle='#c9487f';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(c.x,c.y,T.r*z,0,TAU);ctx.stroke();ctx.setLineDash([]);const s=S2({x:T.c.x+T.r*Math.cos(T.a0),y:T.c.y+T.r*Math.sin(T.a0)});ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(s.x,s.y);ctx.stroke()}}
    if(fz.tool==='m'&&sel){fzV(sel).forEach(v=>{const s=S2(v);ctx.fillStyle='#fff';ctx.strokeStyle='#c9487f';ctx.lineWidth=2;ctx.fillRect(s.x-6,s.y-6,12,12);ctx.strokeRect(s.x-6,s.y-6,12,12)});if(sel.k==='c'||sel.k==='a'){const s=S2(sel.c);ctx.fillStyle='#fff';ctx.strokeStyle='#c9487f';ctx.lineWidth=2;ctx.fillRect(s.x-6,s.y-6,12,12);ctx.strokeRect(s.x-6,s.y-6,12,12)}}
    if(fz.tool==='d'){f.items.forEach(it=>{fzV(it).forEach(v=>{const s=S2(v);ctx.strokeStyle='#0a7d4b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.x,s.y,7,0,TAU);ctx.stroke()});fzQuad(it).forEach(v=>{const s=S2(v);ctx.strokeStyle='#0a7d4b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.x,s.y,7,0,TAU);ctx.stroke()})});
      fz.pend.forEach(A=>{const a=fzAnc(f,A);ctx.strokeStyle='#d32f2f';ctx.fillStyle='#d32f2f';ctx.lineWidth=4;if(a&&a.ln){const s=S2(a.ln[0]),t=S2(a.ln[1]);ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(t.x,t.y);ctx.stroke();ctx.globalAlpha=1}else if(a&&a.p){const s=S2(a.p);ctx.beginPath();ctx.arc(s.x,s.y,9,0,TAU);ctx.fill()}else if(A.t==='ring'){const it=f.items.find(i=>i.id===A.id),c=S2(it.c);ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(c.x,c.y,it.r*z,0,TAU);ctx.stroke();ctx.globalAlpha=1}})}
    if(fz.sheet&&fz.sheet.isNew){const g=fzCota(f,Object.assign({},fz.sheet.c,{v:fz.sheet.c.v}));if(g){ctx.strokeStyle='#d32f2f';ctx.lineWidth=2;const a=S2(g.d1),b=S2(g.d2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
    if(!f.items.length&&!f.notes.length&&!fz.tmp&&!fz.g){ctx.fillStyle='#b0507f';ctx.font='17px system-ui';ctx.textAlign='center';ctx.fillText('Dibuja con el dedo: se rectifica solo.',r.width/2,r.height/2);ctx.fillText('Añade cotas y el dibujo se ajusta a las medidas.',r.width/2,r.height/2+26)}}
  ov.querySelectorAll('#fzT [data-t]').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
  q('#fzU').onclick=doUndo;q('#fzF').onclick=fit;
  q('#fzS').onclick=()=>{fz.snapOn=!fz.snapOn;q('#fzS').style.opacity=fz.snapOn?1:.45;toast(fz.snapOn?'🧲 Imán activado':'🧲 Imán desactivado')};
  q('#fzn').oninput=()=>{f.nombre=q('#fzn').value;save()};q('#fzty').onchange=()=>{f.tipo=q('#fzty').value;save()};
  q('#fzok').onclick=()=>{const vacio=!f.items.length&&!f.notes.length&&!f.nombre.trim();if(fz.ro)fz.ro.disconnect();ov.remove();const pp=PL();if(vacio)pp.fichas=pp.fichas.filter(x=>x!==f);fz=null;save();render()};
  if(window.ResizeObserver){fz.ro=new ResizeObserver(()=>{if(fz&&document.body.contains(ov))resize()});fz.ro.observe(q('#fzw'))}
  setTool('f');setTimeout(()=>{resize();if(f.items.length||f.notes.length)fit()},60);
}


