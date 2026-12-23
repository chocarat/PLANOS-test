// PLANOS TEST · Fotos y ráfaga por habitación
// ===== Fotos por habitación (ráfaga) =====
const tokF=s=>String(s||'').normalize('NFC').replace(/[\\/:*?"<>|.]+/g,'').trim().replace(/\s+/g,'-');
function fotoPref(e,p,r,rooms){rooms=rooms||p.rooms;const pi=e.plantas.indexOf(p),pl=tokF(p.nombre)||('Planta'+(pi+1)),nm=tokF(r.nombre),ri=rooms.indexOf(r);let hb=nm||('Habitacion'+(ri+1));
  if(nm){const same=rooms.filter(x=>tokF(x.nombre)===nm);if(same.length>1)hb+='_'+(same.indexOf(r)+1)}return pl+'_'+hb}
async function fotosDir(e,create){const sub=S.fmt.subcarpeta&&(e.nombre||'').trim();let d=DIR;
  if(sub)d=await DIR.getDirectoryHandle(e.nombre.trim().replace(/[\\/:*?"<>|]+/g,'_'),{create});
  return d.getDirectoryHandle('Fotos',{create})}
async function fotoEscribir(e,blob,name){const d=await fotosDir(e,true),fh=await d.getFileHandle(name,{create:true}),w=await fh.createWritable();await w.write(blob);await w.close()}
const pendF=()=>{try{return JSON.parse(localStorage.getItem('planostest_pf')||'[]')}catch(_){return[]}};
const setPendF=l=>localStorage.setItem('planostest_pf',JSON.stringify(l));
async function fotoGuardar(e,blob,name,okDir){
  if(DIR&&okDir){try{await fotoEscribir(e,blob,name);return true}catch(_){}}
  const k='pf:'+e.id+'|'+name;await kvSet(k,blob);const l=pendF();if(!l.includes(k)){l.push(k);setPendF(l)}return false}
async function volcarPendF(){const l=pendF();if(!l.length)return 0;if(!await permisoDir())return -1;let n=0;const rest=[];
  for(const k of l){try{const b=await kvGet(k),i=k.indexOf('|'),id=k.slice(3,i),name=k.slice(i+1),e=S.exps.find(x=>x.id===id);if(b&&e){await fotoEscribir(e,b,name);n++}await kvDel(k)}catch(_){rest.push(k)}}
  setPendF(rest);return n}
async function btnPendF(){const n=await volcarPendF();if(n<0)alert('No se pudo obtener permiso para escribir en la carpeta. Elige la carpeta de guardado en Ajustes.');else toast('✔ '+n+' foto'+(n!==1?'s':'')+' guardada'+(n!==1?'s':'')+' en la carpeta');render()}
const avisoPendF=()=>{const n=pendF().length;return n?`<div class="card" style="border-left:5px solid #7a1410"><b>${n} foto${n>1?'s':''} pendiente${n>1?'s':''} de guardar en la carpeta</b><p class="mut">Están en este dispositivo hasta que concedas permiso o elijas carpeta (Ajustes).</p><button onclick="btnPendF()">Guardar ahora</button></div>`:''};
async function fotoBlob(e,f){try{const b=await kvGet('pf:'+e.id+'|'+f.f);if(b)return b}catch(_){}
  if(!DIR)return null;try{if(!await xPerm())return null;const d=await fotosDir(e,false),fh=await d.getFileHandle(f.f);return await fh.getFile()}catch(_){return null}}
async function rafaga(rid){
  const e=C(),p=PL(),r=p.rooms.find(x=>x.id===rid);if(!r)return;
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){alert('Este navegador no permite usar la cámara dentro de la app.');return}
  const okDir=DIR?await permisoDir():false;
  if(!okDir)toast('Sin carpeta con permiso: las fotos quedarán pendientes en este dispositivo hasta que guardes en la carpeta');
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false})}
  catch(er){alert('No se pudo abrir la cámara: '+(er.message||er));return}
  const used=new Set();e.plantas.forEach(pp=>pp.rooms.forEach(rr=>(rr.fotos||[]).forEach(f=>used.add(f.f))));
  const ov=document.createElement('div');ov.className='ann';ov.id='raf';
  ov.innerHTML=`<div style="color:#fff;padding:8px 12px;font-size:15px"><b>${esc((p.nombre||'Planta')+' · '+(r.nombre||'Habitación'))}</b><br><span class="mut" style="color:#ccc">Toca = 1 foto · mantén pulsado = ráfaga</span></div><div style="position:relative;flex:1;min-height:0"><video id="rafv" autoplay playsinline muted style="width:100%;height:100%;object-fit:contain;background:#000"></video><div id="rafl" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .15s"></div></div><div class="tb" style="justify-content:space-between;padding:10px 14px"><span id="rafn" style="color:#fff;font-size:16px;min-width:110px">0 fotos</span><button id="rafb" style="width:76px;height:76px;border-radius:50%;background:#fff;border:6px solid ${VERDE};padding:0;touch-action:none"></button><button class="sec" id="rafx" style="min-width:110px">Terminar</button></div>`;
  document.body.appendChild(ov);const vid=ov.querySelector('#rafv');vid.srcObject=stream;
  let n=0,q=Promise.resolve(),tm=null;const pref=fotoPref(e,p,r);
  const shoot=()=>{if(!vid.videoWidth)return;
    let k=r.nf||0,name;do{k++;name=pref+'_'+String(k).padStart(3,'0')+'.jpg'}while(used.has(name));r.nf=k;used.add(name);
    (r.fotos=r.fotos||[]).push({id:uid(),f:name,t:Date.now()});
    const vw=vid.videoWidth,vh=vid.videoHeight,s=Math.min(1,1600/Math.max(vw,vh)),c=document.createElement('canvas');c.width=Math.round(vw*s);c.height=Math.round(vh*s);c.getContext('2d').drawImage(vid,0,0,c.width,c.height);
    q=q.then(async()=>{const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',.8));await fotoGuardar(e,blob,name,okDir)}).catch(er=>console.error(er));
    n++;ov.querySelector('#rafn').textContent=n+(n===1?' foto':' fotos');const fl=ov.querySelector('#rafl');fl.style.opacity='.6';setTimeout(()=>{fl.style.opacity='0'},90);
    try{navigator.vibrate&&navigator.vibrate(20)}catch(_){}save()};
  const stop=()=>{if(tm){clearInterval(tm);tm=null}};const b=ov.querySelector('#rafb');
  b.onpointerdown=ev=>{ev.preventDefault();shoot();stop();tm=setInterval(shoot,800)};b.onpointerup=b.onpointercancel=b.onpointerleave=stop;
  ov.querySelector('#rafx').onclick=async()=>{stop();stream.getTracks().forEach(t=>t.stop());await q;ov.remove();save();render();if(n)toast('✔ '+n+' foto'+(n>1?'s':'')+' en «'+(r.nombre||'Habitación')+'»')}}
async function galeria(rid){
  const e=C(),p=PL(),r=p.rooms.find(x=>x.id===rid);if(!r)return;if(DIR)await permisoDir();
  const ov=document.createElement('div');ov.id='gal';ov.className='ann';ov.style.cssText='background:#f2f4f7;display:block;overflow:auto;padding:12px 12px 90px';document.body.appendChild(ov);
  const urls=[];
  const draw=async()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls.length=0;const fs=r.fotos||[];
    let h=`<h3>${esc(r.nombre||'Habitación')} · ${fs.length} foto${fs.length!==1?'s':''}</h3><label class="chk" style="border:0"><input type="checkbox" id="galpdf" ${r.fpdf!==false?'checked':''}>Incluir la hoja de fotos de esta habitación en el PDF</label><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">`;
    for(const f of fs){const b=await fotoBlob(e,f);let src='';if(b){src=URL.createObjectURL(b);urls.push(src)}
      h+=`<div class="card" style="padding:6px;margin:0">${src?`<img src="${src}" style="width:100%;display:block">`:'<div class="mut" style="padding:30px 4px;text-align:center">No disponible en este dispositivo</div>'}<div class="mut" style="font-size:12px;word-break:break-all">${esc(f.f)}</div><button class="red" style="padding:6px 10px;margin:4px 0 0" data-del="${f.id}">✕ Borrar</button></div>`}
    h+=`</div><div style="position:fixed;left:0;right:0;bottom:0;background:#fff;padding:10px;box-shadow:0 -2px 6px #0003"><button class="sec" id="galx" style="width:100%">Cerrar</button></div>`;ov.innerHTML=h;
    ov.querySelector('#galpdf').onchange=ev=>{r.fpdf=ev.target.checked;save()};
    ov.querySelector('#galx').onclick=()=>{urls.forEach(u=>URL.revokeObjectURL(u));ov.remove();render()};
    ov.querySelectorAll('[data-del]').forEach(bt=>bt.onclick=async()=>{const f=(r.fotos||[]).find(x=>x.id===bt.dataset.del);if(!f||!confirm('¿Borrar la foto '+f.f+'? También se borra de la carpeta.'))return;
      r.fotos=r.fotos.filter(x=>x!==f);const k='pf:'+e.id+'|'+f.f;try{await kvDel(k)}catch(_){}setPendF(pendF().filter(x=>x!==k));
      try{if(DIR&&await xPerm()){const d=await fotosDir(e,false);await d.removeEntry(f.f)}}catch(_){}save();draw()})};
  draw()}
async function fotoThumb(e,f,imgs,n){const b=await fotoBlob(e,f);if(!b)return null;
  try{const bm=await createImageBitmap(b),s=Math.min(1,640/Math.max(bm.width,bm.height)),w=Math.max(1,Math.round(bm.width*s)),h=Math.max(1,Math.round(bm.height*s)),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bm,0,0,w,h);if(bm.close)bm.close();
    const jb=await new Promise(r=>c.toBlob(r,'image/jpeg',.72)),ab=new Uint8Array(await jb.arrayBuffer());let bin='';for(let i=0;i<ab.length;i+=8192)bin+=String.fromCharCode.apply(null,ab.subarray(i,i+8192));
    const im={name:'Ph'+n,bin,w,h,side:'P'};imgs.push(im);return im}catch(_){return null}}
function capturaUna(titulo){return new Promise(async res=>{
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){alert('Este navegador no permite usar la cámara dentro de la app.');res(null);return}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false})}
  catch(er){alert('No se pudo abrir la cámara: '+(er.message||er));res(null);return}
  const ov=document.createElement('div');ov.className='ann';ov.style.zIndex=95;
  ov.innerHTML=`<div style="color:#fff;padding:8px 12px;font-size:15px"><b>${esc(titulo)}</b></div><div style="position:relative;flex:1;min-height:0"><video id="cuv" autoplay playsinline muted style="width:100%;height:100%;object-fit:contain;background:#000"></video><div id="cul" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .15s"></div></div><div class="tb" style="justify-content:space-between;padding:10px 14px"><button class="sec" id="cux" style="min-width:110px">Cancelar</button><button id="cub" style="width:76px;height:76px;border-radius:50%;background:#fff;border:6px solid ${VERDE};padding:0"></button><span style="min-width:110px"></span></div>`;
  document.body.appendChild(ov);const vid=ov.querySelector('#cuv');vid.srcObject=stream;
  const end=b=>{stream.getTracks().forEach(t=>t.stop());ov.remove();res(b)};
  ov.querySelector('#cux').onclick=()=>end(null);
  ov.querySelector('#cub').onclick=()=>{if(!vid.videoWidth)return;const vw=vid.videoWidth,vh=vid.videoHeight,s=Math.min(1,1600/Math.max(vw,vh)),c=document.createElement('canvas');c.width=Math.round(vw*s);c.height=Math.round(vh*s);c.getContext('2d').drawImage(vid,0,0,c.width,c.height);
    const fl=ov.querySelector('#cul');fl.style.opacity='.6';c.toBlob(b=>end(b),'image/jpeg',.85)}})}
async function fotoBorrar(e,name){const k='pf:'+e.id+'|'+name;try{await kvDel(k)}catch(_){}setPendF(pendF().filter(x=>x!==k));
  try{if(DIR&&await xPerm()){const d=await fotosDir(e,false);await d.removeEntry(name)}}catch(_){}}
function detPage(e,p,r,idx,tot,imgs,grp,k,np,nTot){
  const W=595,H=842;let o='';
  const T=(txt,x,y,size,bold,center)=>{const w=center?txt.length*size*0.5/2:0;o+=`BT /${bold?'F2':'F1'} ${size} Tf ${(x-w).toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const st=S.studio||{},lh=28;let xl=40,xr=555;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 802 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 802 cm /${im.name} Do Q\n`;xr-=10});
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,786,14,true);
  T((p.nombre||'Planta')+' · '+(r.nombre||'Habitación')+' · Detalles'+(np>1?' ('+(k+1)+'/'+np+')':''),40,770,12,true);
  T('Fecha: '+(p.fecha?fmtF(p.fecha):new Date().toLocaleDateString('es-ES'))+'    '+nTot+' detalle'+(nTot!==1?'s':'')+' · singularidades referenciadas en el croquis',40,756,10,false);
  o+='0.79 0.28 0.5 RG 1 w 40 746 m 555 746 l S\n';
  const wrap=(s,n)=>{const out=[];let l='';String(s).split(/\s+/).forEach(w=>{if((l+' '+w).trim().length>n&&l){out.push(l);l=w}else l=l?l+' '+w:w});if(l)out.push(l);return out};
  const cw=250,gap=15,ch=135,rowH=200,top=726;
  grp.forEach((it,i)=>{const col=i%2,row=Math.floor(i/2),x=40+col*(cw+gap),yt=top-row*rowH;
    o+='0.85 G 0.5 w '+x+' '+(yt-ch)+' '+cw+' '+ch+' re S\n';
    if(it.im){const s=Math.min(cw/it.im.w,ch/it.im.h),iw=it.im.w*s,ih=it.im.h*s;o+=`q ${iw.toFixed(1)} 0 0 ${ih.toFixed(1)} ${(x+(cw-iw)/2).toFixed(1)} ${(yt-ch+(ch-ih)/2).toFixed(1)} cm /${it.im.name} Do Q\n`}
    else{o+='0.4 g\n';T(it.d.f?'Foto no disponible':'Sin foto',x+cw/2,yt-ch/2,8,false,true)}
    o+='0.79 0.28 0.5 rg 0.2 0.05 0.12 RG 0.6 w\n';const cx=x+9,cy=yt-ch-14,rr=7,z=.5523*rr,f=n=>n.toFixed(1);
    o+=`${f(cx+rr)} ${f(cy)} m ${f(cx+rr)} ${f(cy+z)} ${f(cx+z)} ${f(cy+rr)} ${f(cx)} ${f(cy+rr)} c ${f(cx-z)} ${f(cy+rr)} ${f(cx-rr)} ${f(cy+z)} ${f(cx-rr)} ${f(cy)} c ${f(cx-rr)} ${f(cy-z)} ${f(cx-z)} ${f(cy-rr)} ${f(cx)} ${f(cy-rr)} c ${f(cx+z)} ${f(cy-rr)} ${f(cx+rr)} ${f(cy-z)} ${f(cx+rr)} ${f(cy)} c h B\n`;
    o+='1 g\n';T(String(it.d.n),cx,cy-2.5,8,true,true);
    o+='0.2 0.05 0.12 rg\n';T('Detalle '+it.d.n,x+22,cy-3,9,true);
    wrap(it.d.txt||'',62).slice(0,3).forEach((l,j)=>T(l,x,cy-19-j*9,7.5,false))});
  o+='0 g\n';
  if(st.firmante)T(st.firmante,40,63,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,52,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,40,7,false);
  return o}

function fotosPage(e,p,r,idx,tot,imgs,grp,k,np,nTot){
  const W=595,H=842;let o='';
  const T=(txt,x,y,size,bold,center)=>{const w=center?txt.length*size*0.5/2:0;o+=`BT /${bold?'F2':'F1'} ${size} Tf ${(x-w).toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const st=S.studio||{},lh=28;let xl=40,xr=555;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 802 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 802 cm /${im.name} Do Q\n`;xr-=10});
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,786,14,true);
  T((p.nombre||'Planta')+' · '+(r.nombre||'Habitación')+' · Fotografías'+(np>1?' ('+(k+1)+'/'+np+')':''),40,770,12,true);
  T('Fecha: '+(p.fecha?fmtF(p.fecha):new Date().toLocaleDateString('es-ES'))+'    '+nTot+' fotografía'+(nTot!==1?'s':'')+' de apoyo al levantamiento',40,756,10,false);
  o+='0.79 0.28 0.5 RG 1 w 40 746 m 555 746 l S\n';
  const cw=165,gap=10,ch=125,rowH=150,top=726;
  grp.forEach((it,i)=>{const col=i%3,row=Math.floor(i/3),x=40+col*(cw+gap),yt=top-row*rowH;
    o+='0.85 G 0.5 w '+x+' '+(yt-ch)+' '+cw+' '+ch+' re S\n';
    if(it.im){const s=Math.min(cw/it.im.w,ch/it.im.h),iw=it.im.w*s,ih=it.im.h*s;o+=`q ${iw.toFixed(1)} 0 0 ${ih.toFixed(1)} ${(x+(cw-iw)/2).toFixed(1)} ${(yt-ch+(ch-ih)/2).toFixed(1)} cm /${it.im.name} Do Q\n`}
    else{o+='0.4 g\n';T('Foto no disponible',x+cw/2,yt-ch/2,8,false,true)}
    o+='0.2 0.05 0.12 rg\n';T(it.f.f.replace(/\.jpe?g$/i,''),x+cw/2,yt-ch-10,6.5,false,true)});
  o+='0 g\n';
  if(st.firmante)T(st.firmante,40,63,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,52,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,40,7,false);
  return o}

