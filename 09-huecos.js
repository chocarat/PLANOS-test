// PLANOS TEST · Tabla de huecos
// ===== Tabla de huecos =====
const HL={apeV:['Abatible','Oscilobatiente','Corredera','Fija','Proyectante','Plegable','Mixta'],apeP:['Abatible','Plegable','Vaivén','Basculante'],hj:['1','2','3','4','5','6'],mat:['Madera','PVC','Aluminio','Aluminio con rotura de puente térmico','Acero','Mixto'],vid:['Simple','Doble','Doble bajo emisivo'],per:['No tiene','Enrollable con cajón','Enrollable sin cajón','Contraventana','Postigos'],est:['Bueno','Regular','Malo']};
let HF={pl:'',tp:''};
const AF=['alt','alf','per','pt','ape','hj','mat','vid'];
const hGrp=o=>o.tipo==='ventana'?'V':o.tipo==='armario'?'A':(o.sub==='hueco'?'H':'P');
const hGN={V:'Ventanas',P:'Puertas',H:'Huecos sin carpintería',A:'Armarios'};
const hAp=(k,o)=>{const g=hGrp(o);if(k==='alt')return g!=='A';if(k==='alf')return g==='V';if(k==='pt'||k==='per')return g==='V'||o.sub==='cext';
  if(k==='ape')return g==='V'||(g==='P'&&o.sub!=='corredera'&&o.sub!=='cext');if(k==='hj')return g==='V'||g==='P';if(k==='vid')return g==='V'||g==='P';if(k==='mat')return g!=='H';return true};
const hDer=(k,o)=>{if(k==='ape'&&hGrp(o)==='P'&&hAp('ape',o))return 'Abatible';if(k==='hj'){if(o.sub==='doble')return '2';if(o.sub==='cext')return String(o.nh||2)}return ''};
const hv=(o,k)=>{const v=o[k];return v!=null&&v!==''?String(v):hDer(k,o)};
const hMig=o=>{if(o.ape&&/ hoja/.test(o.ape)){const m=o.ape.match(/^(.*?) (\d) hoja/);if(m){o.ape=m[1];if(!o.hj)o.hj=m[2]}}};
function hRows(plantas){const out=[];const key=l=>{const m=l.match(/^([A-Z]+)(\d+)(?:\.(\d+))?p?$/);return m?OPRE.indexOf(m[1])*1000+(+m[2])+(m[3]?+m[3]/100:0)+(/p$/.test(l)?.001:0):9999};
  plantas.forEach(p=>{const map=opLabelMap(p.rooms),rs=[];
    p.rooms.forEach((r,ri)=>{(r.openings||[]).forEach(o=>{hMig(o);if(o.tipo==='armario'&&o.sn)return;if(o.cid&&o.cs!=='e')return;if(r.link&&r.link.m==='door'&&r.link.ob===o.id)return;const pre=opPre(o);if(!TIPON[pre])return;
      rs.push({p,r,o,pre,lab:opLab(o,map),hab:r.nombre||('Hab. '+(ri+1)),ri})})});
    rs.sort((a,b)=>key(a.lab)-key(b.lab)||a.ri-b.ri);rs.forEach(x=>out.push(x))});
  return out}
const hVis=()=>hRows(C().plantas).filter(x=>(!HF.pl||x.p.id===HF.pl)&&(!HF.tp||hGrp(x.o)===HF.tp));
const hExt=o=>!!(o.mat||o.vid||o.ape||o.hj||o.pt||o.est||o.obs);
function hPut(o,k,v){
  if(k==='alt'||k==='alf'){const n=parseM(v);if(n!=null)o[k]=n;else delete o[k]}
  else if(k==='per'){o.per=!!v;if(!v&&o.pt&&o.pt!=='No tiene')o.pt='No tiene';if(v&&o.pt==='No tiene')delete o.pt}
  else if(k==='pt'){if(v){o.pt=v;o.per=v!=='No tiene'}else delete o.pt}
  else{if(v)o[k]=v;else delete o[k]}}
const hBlank=(o,k)=>k==='per'?o.per==null:(o[k]==null||o[k]==='');
function hSet(pid,oid,k,v,el){const e=C(),p=e.plantas.find(x=>x.id===pid);if(!p)return;let t=null;p.rooms.forEach(r=>(r.openings||[]).forEach(o=>{if(o.id===oid)t=o}));if(!t)return;
  const all=[];p.rooms.forEach(r=>(r.openings||[]).forEach(o=>all.push(o)));
  const grp=all.filter(o=>o===t||(t.cid&&o.cid===t.cid));
  const map=opLabelMap(p.rooms),lab=opLab(t,map),pre=opPre(t);
  const peers=AF.includes(k)?all.filter(o=>!grp.includes(o)&&o.tipo!=='armario'&&opPre(o)===pre&&opLab(o,map)===lab):[];
  const pk=k==='pt'?['pt']:[k];
  grp.forEach(o=>hPut(o,k,v));
  peers.forEach(o=>{if(!hAp(k,o))return;if(hBlank(o,k==='pt'?'pt':k)&&(k!=='per'||o.per==null))hPut(o,k,k==='per'?!!v:v)});
  if(el&&(k==='alt'||k==='alf'))el.value=t[k]!=null?mG(t[k]):'';
  save();hRefresh()}
function hRefresh(){const e=C();if(!e)return;const ae=document.activeElement;
  hRows(e.plantas).forEach(x=>{const o=x.o,id=o.id,c=document.getElementById('hc_'+id);if(c)c.textContent=x.lab;
    ['alt','alf'].forEach(k=>{const el=document.getElementById('hf_'+id+'_'+k);if(el&&el!==ae)el.value=o[k]!=null?mG(o[k]):''});
    ['pt','ape','hj','mat','vid','est'].forEach(k=>{const el=document.getElementById('hf_'+id+'_'+k);if(el&&el!==ae){const v=k==='est'||k==='mat'||k==='vid'||k==='pt'?(o[k]||''):hv(o,k);el.value=v;el.style.fontStyle=(k==='ape'||k==='hj')&&!o[k]&&v?'italic':''}});
    const ob=document.getElementById('hf_'+id+'_obs');if(ob&&ob!==ae)ob.value=o.obs||'';
    const cp=document.getElementById('hp_'+id);if(cp)cp.checked=!!o.per})}
function hSame(pid,oid){const e=C(),p=e.plantas.find(x=>x.id===pid);if(!p)return;const rows=hRows([p]),src=rows.find(x=>x.o.id===oid);if(!src)return;
  const base=l=>(l.match(/^[A-Z]+\d+/)||[l])[0],tg=rows.filter(x=>x!==src&&x.pre===src.pre&&base(x.lab)===base(src.lab));
  if(!tg.length){toast('No hay otros huecos con esa referencia');return}
  if(!confirm('¿Aplicar los datos de '+src.lab+' a los otros '+tg.length+' huecos de la referencia '+base(src.lab)+'?'))return;
  const all=[];p.rooms.forEach(r=>(r.openings||[]).forEach(o=>all.push(o)));
  tg.forEach(x=>{const grp=all.filter(o=>o===x.o||(x.o.cid&&o.cid===x.o.cid));grp.forEach(o=>AF.forEach(k=>{if(!hAp(k,o))return;if(k==='per')o.per=!!src.o.per;else if(src.o[k]!=null&&src.o[k]!=='')o[k]=src.o[k];else delete o[k]}))});
  save();render()}
function hDown(k){const rows=hVis();const src=rows.find(x=>hAp(k,x.o)&&!hBlank(x.o,k));if(!src){toast('Rellena primero alguna celda de esta columna');return}
  const val=src.o[k],tg=rows.filter(x=>x!==src&&hAp(k,x.o));if(!tg.length)return;
  if(!confirm('¿Copiar el valor de '+src.lab+' ('+(k==='alt'||k==='alf'?mG(val)+' m':k==='per'?(val?'sí':'no'):val)+') a los otros '+tg.length+' huecos visibles?'))return;
  tg.forEach(x=>{const e=C();let t=x.o;const all=[];x.p.rooms.forEach(r=>(r.openings||[]).forEach(o=>all.push(o)));all.filter(o=>o===t||(t.cid&&o.cid===t.cid)).forEach(o=>hPut(o,k,k==='alt'||k==='alf'?mG(val):(k==='per'?!!val:val)))});save();render()}
function hCsv(){const e=C(),rows=hVis();const H=['Planta','Código','Habitación','Tipo','Ancho (m)','Alto (m)','Antepecho (m)','Persiana','Tipo de persiana','Apertura','Hojas','Material','Vidrio','Estado','Observaciones'];
  const q=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';
  const lines=[H.map(q).join(';')].concat(rows.map(x=>{const o=x.o;return [x.p.nombre||'Planta',x.lab,x.hab,TIPON[x.pre],mG(o.tot||o.w),hAp('alt',o)?mG(opAlt(o)||0):'',o.tipo==='ventana'&&opAlf(o)!=null?mG(opAlf(o)):'',hAp('per',o)?(o.per?'Sí':'No'):'',o.pt||'',hAp('ape',o)?hv(o,'ape'):'',hAp('hj',o)?hv(o,'hj'):'',o.mat||'',o.vid||'',o.est||'',o.obs||''].map(q).join(';')}));
  dl(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),'huecos_'+String(e.nombre||'expediente').replace(/[^\w.-]+/g,'_')+'.csv')}
function vHuecos(){const e=C(),all=hRows(e.plantas),rows=hVis();
  const sel=(k,pid,oid,opts,cur,der)=>`<select id="hf_${oid}_${k}" ${der?'style="font-style:italic"':''} onchange="hSet('${pid}','${oid}','${k}',this.value)"><option value=""></option>${opts.map(x=>`<option ${cur===x?'selected':''}>${esc(x)}</option>`).join('')}</select>`;
  const dn=k=>`<button class="dn" title="Copiar la primera celda rellena hacia abajo" onclick="hDown('${k}')">⤓</button>`;
  let h=`<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>Huecos</b><select onchange="HF.pl=this.value;render()" style="width:auto"><option value="">Todas las plantas</option>${e.plantas.map(p=>`<option value="${p.id}" ${HF.pl===p.id?'selected':''}>${esc(p.nombre||'Planta')}</option>`).join('')}</select><select onchange="HF.tp=this.value;render()" style="width:auto"><option value="">Todos los tipos</option>${Object.keys(hGN).map(k=>`<option value="${k}" ${HF.tp===k?'selected':''}>${hGN[k]}</option>`).join('')}</select><span class="mut">${rows.length} de ${all.length}</span><button class="sec" onclick="hCsv()">⬇ CSV</button></div><div class="mut" style="margin-top:4px">Al rellenar un hueco, los de su misma referencia con esa celda vacía se rellenan solos; si cambias uno ya rellenado, pasa a otro tipo (P1.1 → P1.2). El botón ⇉ aplica los datos de un hueco a toda su referencia. El ancho y la posición se editan en el croquizador.</div></div>`;
  if(!all.length)return h+'<p class="mut">Aún no hay huecos. Añádelos desde el croquizador de cada habitación.</p>';
  let body='',pl=null;
  rows.forEach(x=>{const o=x.o,pid=x.p.id,oid=o.id,g=hGrp(o);
    if(pl!==pid){pl=pid;body+=`<tr class="pl"><td colspan="15">${esc(x.p.nombre||'Planta')}</td></tr>`}
    const num=(k,ph)=>hAp(k,o)?`<input type="text" id="hf_${oid}_${k}" inputmode="decimal" value="${o[k]!=null?mG(o[k]):''}" placeholder="${ph||''}" onchange="hSet('${pid}','${oid}','${k}',this.value,this)" style="width:72px;min-width:72px">`:'';
    const ape=hAp('ape',o)?sel('ape',pid,oid,g==='V'?HL.apeV:HL.apeP,hv(o,'ape'),!o.ape&&hv(o,'ape')):'';
    const hj=hAp('hj',o)?sel('hj',pid,oid,HL.hj,hv(o,'hj'),!o.hj&&hv(o,'hj')):'';
    body+=`<tr><td id="hc_${oid}">${esc(x.lab)}</td><td class="ro">${esc(x.hab)}</td><td class="ro">${esc(TIPON[x.pre])}${g==='A'?' (fondo '+mG(o.d||60)+')':''}</td><td class="ro">${mG(o.tot||o.w)}</td>
    <td>${num('alt',g==='P'?mG(doorAltDef()):'')}</td><td>${num('alf','')}</td>
    <td style="text-align:center">${hAp('per',o)?`<input type="checkbox" id="hp_${oid}" ${o.per?'checked':''} style="width:22px;height:22px" onchange="hSet('${pid}','${oid}','per',this.checked)">`:''}</td>
    <td>${hAp('pt',o)?sel('pt',pid,oid,HL.per,o.pt):''}</td>
    <td>${ape}</td><td>${hj}</td><td>${hAp('mat',o)?sel('mat',pid,oid,HL.mat,o.mat):''}</td><td>${hAp('vid',o)?sel('vid',pid,oid,HL.vid,o.vid):''}</td><td>${sel('est',pid,oid,HL.est,o.est)}</td>
    <td><input type="text" id="hf_${oid}_obs" value="${esc(o.obs)}" onchange="hSet('${pid}','${oid}','obs',this.value)" style="min-width:160px"></td><td><button class="dn" title="Aplicar los datos de este hueco a toda su referencia" onclick="hSame('${pid}','${oid}')">⇉</button></td></tr>`});
  h+=`<div style="overflow:auto;max-height:calc(100vh - 230px);border:1px solid #ddd;border-radius:8px;background:#fff"><table class="ht"><thead><tr><th>Cód.</th><th>Habitación</th><th>Tipo</th><th>Ancho</th><th>Alto (m)${dn('alt')}</th><th>Antepecho (m)${dn('alf')}</th><th>Pers.${dn('per')}</th><th>Tipo de persiana${dn('pt')}</th><th>Apertura${dn('ape')}</th><th>Hojas${dn('hj')}</th><th>Material${dn('mat')}</th><th>Vidrio${dn('vid')}</th><th>Estado${dn('est')}</th><th>Observaciones${dn('obs')}</th><th>⇉</th></tr></thead><tbody>${body}</tbody></table></div><div style="height:12px"></div><button class="sec" onclick="go('plantas','${e.id}')">Volver</button><button onclick="generarPDF('${e.id}',this)">📄 PDF de todo</button>`;
  return h}
function hChunks(plantas){const rows=hRows(plantas);if(!rows.some(x=>hExt(x.o)))return[];const out=[];let cur=[],pl=null;
  rows.forEach(x=>{const nh=pl!==x.p.id?1:0;if(cur.length&&cur.length+nh>=36){out.push(cur);cur=[];pl=null}if(pl!==x.p.id){pl=x.p.id;cur.push({h:x.p.nombre||'Planta'})}cur.push(x)});if(cur.length)out.push(cur);return out}
function huecosPage(e,ch,idx,tot,imgs,k){
  const W=842,H=595;let o='%LAND\n';
  const T=(txt,x,y,size,bold)=>{o+=`BT /${bold?'F2':'F1'} ${size} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const cut=(s,n)=>{s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'.':s};
  const st=S.studio||{};const lh=26;let xl=40,xr=802;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 555 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 555 cm /${im.name} Do Q\n`;xr-=10});
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,540,13,true);T('Ficha de huecos y carpinterías'+(k?' (continuación)':''),40,526,11,true);T('Fecha: '+new Date().toLocaleDateString('es-ES'),40,513,9,false);
  o+='0.79 0.28 0.5 RG 1 w 40 506 m 802 506 l S\n';
  const X=[40,70,142,205,233,261,291,358,416,442,520,598,636],hd=['Cód.','Habitación','Tipo','Ancho','Alto','Antep.','Persiana','Apertura','Hoj.','Material','Vidrio','Estado','Observaciones'],N=[8,16,17,6,6,6,18,14,4,20,20,9,44];
  const AB={'Enrollable con cajón':'Enroll. con cajón','Enrollable sin cajón':'Enroll. sin cajón','Aluminio con rotura de puente térmico':'Aluminio con RPT','Doble bajo emisivo':'Doble bajo emis.'};
  hd.forEach((t,i)=>T(t,X[i],494,7.5,true));o.length;o+='0.3 G 0.5 w 40 490 m 802 490 l S\n';
  let y=480;
  ch.forEach(x=>{if(x.h){y-=2;T(x.h,40,y,8,true);y-=11;return}const q=x.o,g=hGrp(q);
    const pers=hAp('pt',q)?(q.pt?q.pt:(q.per?'Sí':'No')):'';
    const v=[x.lab,x.hab,TIPON[x.pre],mG(q.tot||q.w),hAp('alt',q)?mG(opAlt(q)||0):'',g==='V'&&opAlf(q)!=null?mG(opAlf(q)):'',AB[pers]||pers,hAp('ape',q)?hv(q,'ape'):(q.sub==='corredera'||q.sub==='cext'?'Corredera':''),hAp('hj',q)?hv(q,'hj'):'',AB[q.mat]||q.mat||'',AB[q.vid]||q.vid||'',q.est||'',q.obs||''];
    v.forEach((t,i)=>T(cut(t,N[i]),X[i],y,7,i===0));o+='0.88 G 0.3 w 40 '+(y-3).toFixed(1)+' m 802 '+(y-3).toFixed(1)+' l S\n';y-=11});
  o+='0 g\n';if(st.firmante)T(st.firmante,40,52,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,40,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,28,7,false);
  return o}

