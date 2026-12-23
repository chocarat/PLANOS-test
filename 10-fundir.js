// PLANOS TEST · Fundir plantas, booleanas, visor y enlaces
// ===== Fundir y planta conjunta =====
const ID_T={c:1,s:0,tx:0,ty:0};
function polyArea(P){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p.x*q.y-q.x*p.y}return Math.abs(a)/2}
function conjG(rm){const P=rm.P,n=P.length,lens=P.map((q,i)=>dist(q,P[(i+1)%n]));
  return {r:{nombre:rm.nombre,edges:rm.edges,openings:rm.openings||[],pilares:rm.pilares||[],huecos:rm.huecos||[],tramos:rm.tramos||[],link:null},
    c:{P,n,hasScale:true,known:true,est:P.map(()=>false),lens,area:Math.max(0,polyArea(P)-(rm.huecos||[]).reduce((a,h)=>a+hueGeo(null,h).area,0)),areaB:polyArea(P),hueA:(rm.huecos||[]).reduce((a,h)=>a+hueGeo(null,h).area,0),perim:lens.reduce((a,b)=>a+b,0),err:0},tt:rm.edges.map(espOf)}}
function huecosPlanta(p){const a=[],b=[],hh=[];p.rooms.forEach(r=>{(r.openings||[]).forEach(o=>{if(r.link&&r.link.m==='door'&&r.link.ob===o.id)return;a.push(o)});(r.pilares||[]).forEach(x=>b.push(x));(r.huecos||[]).forEach(x=>hh.push(x))});
  return [cntOps(a,opLabelMap(p.rooms)),cntPil(b),cntHue(hh)].filter(Boolean).join(' · ')}
function ptDistPoly(q,P){let d=1e9;for(let i=0;i<P.length;i++)d=Math.min(d,ptSegDist(q,P[i],P[(i+1)%P.length]));return d}
function properCross(a0,a1,b0,b1){const rx=a1.x-a0.x,ry=a1.y-a0.y,sx=b1.x-b0.x,sy=b1.y-b0.y,den=rx*sy-ry*sx;if(Math.abs(den)<1e-9)return false;
  const t=((b0.x-a0.x)*sy-(b0.y-a0.y)*sx)/den,u=((b0.x-a0.x)*ry-(b0.y-a0.y)*rx)/den;return t>.002&&t<.998&&u>.002&&u<.998}
function polyOver(A,B,tol){
  if(A.some(q=>inPoly(q,B)&&ptDistPoly(q,B)>tol))return true;
  if(B.some(q=>inPoly(q,A)&&ptDistPoly(q,A)>tol))return true;
  for(let i=0;i<A.length;i++)for(let j=0;j<B.length;j++)if(properCross(A[i],A[(i+1)%A.length],B[j],B[(j+1)%B.length]))return true;
  return false}
function solapes(R){const ids=Object.keys(R),out=[];
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=R[ids[i]],b=R[ids[j]];
    if(polyOver(a.P,b.P,2)||polyOver(a.O,b.P,2)||polyOver(b.O,a.P,2))out.push([ids[i],ids[j]])}
  return out}
function fundirCalc(p,tol){
  const lay=layoutPlanta(p),ids=lay.ids.filter(id=>!lay.loose.includes(id));
  const nm=id=>{const r=lay.G[id].r;return r.nombre||'Habitación '+(p.rooms.indexOf(r)+1)};
  const mkW=()=>{const W={};ids.forEach(id=>{const g=lay.G[id];W[id]={id,r:g.r,T:lay.T[id],P:g.c.P.map(q=>xf(lay.T[id],q)),tt:g.tt.slice(),tp:g.r.edges.map(e=>e.tipo)}});return W};
  const fr=(w,i)=>{const n=w.P.length,A=w.P[i],B=w.P[(i+1)%n],L=dist(A,B)||1,d={x:(B.x-A.x)/L,y:(B.y-A.y)/L},sg=polySg(w.P);return{A,B,L,d,no:{x:sg*d.y,y:-sg*d.x}}};
  const W0=mkW(),corr=[],warn=[],cm=v=>Math.abs(v).toFixed(1).replace('.',',')+' cm';
  for(let x=0;x<ids.length;x++)for(let y=x+1;y<ids.length;y++){const a=W0[ids[x]],b=W0[ids[y]];
    a.P.forEach((_,ea)=>b.P.forEach((_2,eb)=>{
      const fa=fr(a,ea),fb=fr(b,eb),dot=fa.no.x*fb.no.x+fa.no.y*fb.no.y;if(Math.abs(dot)<.9986)return;
      const t0=(fb.A.x-fa.A.x)*fa.d.x+(fb.A.y-fa.A.y)*fa.d.y,t1=(fb.B.x-fa.A.x)*fa.d.x+(fb.B.y-fa.A.y)*fa.d.y,lo=Math.min(t0,t1),hi=Math.max(t0,t1);
      const ov=Math.min(fa.L,hi)-Math.max(0,lo),mid={x:(fb.A.x+fb.B.x)/2,y:(fb.A.y+fb.B.y)/2},off=(mid.x-fa.A.x)*fa.no.x+(mid.y-fa.A.y)*fa.no.y;
      const lbl=nm(ids[x])+' – '+nm(ids[y])+' (lados '+(ea+1)+' y '+(eb+1)+')';
      if(dot<0){if(ov<10)return;const t=Math.max(a.tt[ea],b.tt[eb]),dev=off-t;
        if(Math.abs(dev)<=.05){if(a.tt[ea]!==b.tt[eb]||a.tp[ea]!==b.tp[eb])corr.push({k:'e',x,y,ea,eb,txt:lbl+' · pared compartida: espesor unificado a '+t+' cm'})}
        else if(Math.abs(dev)<=tol)corr.push({k:'p',x,y,ea,eb,txt:lbl+' · pared compartida: desajuste de '+cm(dev)});
        else if(Math.abs(dev)<=tol*4)warn.push(lbl+' · pared compartida con desajuste de '+cm(dev)+' (supera la tolerancia, no se corrige)')}
      else{const gap=lo>fa.L?lo-fa.L:(hi<0?-hi:0);if(gap>80)return;const tolA=Math.max(tol,10);
        if(Math.abs(off)>.05&&Math.abs(off)<=tolA){if(a.tp[ea]===b.tp[eb])corr.push({k:'a',x,y,ea,eb,txt:lbl+' · muros en línea, desfase de '+cm(off)+': se engrosa el más interior para igualar la cara exterior (las medidas interiores no cambian)'});
          else warn.push(lbl+' · muros en línea de distinto tipo, desfase de '+cm(off)+' (no se corrige)')}
        else if(Math.abs(off)>tolA&&Math.abs(off)<=tolA*4)warn.push(lbl+' · muros casi en línea, desfase de '+cm(off)+' (supera la tolerancia, no se corrige)')}}))}
  const sub=(W,id)=>{const out=new Set([id]);let ch=true;while(ch){ch=false;ids.forEach(j=>{const lk=W[j].r.link;if(!out.has(j)&&lk&&out.has(lk.to)){out.add(j);ch=true}})}return out};
  const aplicar=(W,c)=>{const a=W[ids[c.x]],b=W[ids[c.y]],fa=fr(a,c.ea),n=b.P.length,ix=[c.eb,(c.eb+1)%n];
    const off=i=>(b.P[i].x-fa.A.x)*fa.no.x+(b.P[i].y-fa.A.y)*fa.no.y,s=(off(ix[0])+off(ix[1]))/2;let dl=0;
    if(c.k==='p'||c.k==='e'){const t=Math.max(a.tt[c.ea],b.tt[c.eb]);a.tt[c.ea]=b.tt[c.eb]=t;if(a.tp[c.ea]==='muro'||b.tp[c.eb]==='muro')a.tp[c.ea]=b.tp[c.eb]='muro';if(c.k==='p')dl=t-s}
    else if(c.k==='a'){const oa=a.tt[c.ea],ob=s+b.tt[c.eb];if(ob>oa)a.tt[c.ea]=Math.round(ob*10)/10;else b.tt[c.eb]=Math.round(oa*10)/10;return}
    else dl=-s;
    if(!dl)return;const mv=sub(W,ids[c.y]);
    if(mv.has(ids[c.x]))ix.forEach(i=>{b.P[i]={x:b.P[i].x+fa.no.x*dl,y:b.P[i].y+fa.no.y*dl}});
    else mv.forEach(id=>{W[id].P=W[id].P.map(z=>({x:z.x+fa.no.x*dl,y:z.y+fa.no.y*dl}))})};
  const build=sel=>{const W=mkW();corr.forEach((c,i)=>{if(sel.has(i))aplicar(W,c)});
    return ids.map(id=>{const w=W[id],r=w.r,phi=Math.atan2(w.T.s,w.T.c),g0=lay.G[id];
      return {id,nombre:nm(id),P:w.P,edges:r.edges.map((e,i)=>({tipo:w.tp[i],esp:w.tt[i]})),
        openings:(r.openings||[]).map(o=>Object.assign(JSON.parse(JSON.stringify(o)),(r.link&&r.link.m==='door'&&r.link.ob===o.id)?{dup:true}:{})),
        pilares:(r.pilares||[]).map(pl=>{const q=solvePil(g0.c,pl),c=xf(w.T,{x:q.cx,y:q.cy});return {id:pl.id,x:c.x,y:c.y,w:pl.w,h:pl.h,rd:pl.rd,rot:(pl.rot||0)+phi,cons:[]}}),huecos:(r.huecos||[]).map(h=>{const q=hueGeo(g0.c,h);return {id:h.id,tipo:h.tipo,pel:h.pel,dir:h.dir,sen:h.sen,txt:h.txt,pts:q.pts.map(z=>xf(w.T,z)),arr:q.arr?q.arr.map(z=>xf(w.T,z)):null,rec:q.st?q.st.path.map(z=>xf(w.T,z)):null,anc:h.anc,mes:h.mes}}),tramos:(r.tramos||[]).map(t=>({id:t.id,tipo:t.tipo,esp:t.esp,alt:t.alt,txt:t.txt,a:xf(w.T,t.a),b:xf(w.T,t.b)}))}})};
  let notesOut=[];
  const hasNotes=ids.some(id=>{const r=lay.G[id].r;return !r.nOff&&(r.notes||[]).length});
  const build2=sel=>{const rooms=build(sel),W=mkW();notesOut=[];
    rooms.forEach(rm=>{const g=lay.G[rm.id],r=g.r;if(r.nOff||!(r.notes||[]).length)return;const q0=xf(lay.T[rm.id],g.c.P[0]),dx=rm.P[0].x-q0.x,dy=rm.P[0].y-q0.y;
      r.notes.forEach(nt=>notesOut.push({c:nt.c,w:nt.w,p:nt.p.map(z=>{const m=xf(lay.T[rm.id],z);return {x:m.x+dx,y:m.y+dy}})}))});return rooms};
  return {ids,loose:lay.loose.map(nm),corr,warn,build:build2,hasNotes,getNotes:()=>notesOut}}
function fundirUI(p,cj){
  const tol=+S.fmt.tolF||5,cal=fundirCalc(p,tol);
  if(!cal.ids.length){alert('Hace falta al menos una habitación con medidas.');return}
  if(cal.ids.length<2&&!confirm('Solo hay una habitación enlazada (o medida). ¿Crear la planta igualmente?'))return;
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#0007;z-index:80;overflow:auto;padding:14px';document.body.appendChild(ov);
  ov.innerHTML=`<div class="card"><h3>${cj?'Rehacer':'Fundir'} planta</h3><p class="mut">${cal.ids.length} habitación(es) · tolerancia ${tol} cm (se cambia en Ajustes)</p>
  ${cal.loose.length?`<p class="mut">⚠ Sin enlazar, no entran: ${esc(cal.loose.join(', '))}</p>`:''}
  <h3>Correcciones propuestas</h3>${cal.corr.length?cal.corr.map((c,i)=>`<label class="chk"><input type="checkbox" data-i="${i}" checked><span>${esc(c.txt)}</span></label>`).join(''):'<p class="mut">Nada que corregir: las habitaciones ya encajan.</p>'}
  ${cal.warn.length?'<h3>Avisos</h3>'+cal.warn.map(w=>`<p class="mut">⚠ ${esc(w)}</p>`).join(''):''}
  ${cal.hasNotes?'<label class="chk"><input type="checkbox" id="fuN" checked><span>Traer las notas a mano alzada de las fichas</span></label>':''}
  ${cj?'<p class="mut">Se sustituirá el contenido de «'+esc(cj.nombre)+'», incluidos los retoques manuales.</p>':''}
  <button id="fuok">${cj?'Rehacer':'Crear planta conjunta'}</button><button class="sec" id="fuck">Cancelar</button></div>`;
  ov.querySelector('#fuck').onclick=()=>ov.remove();
  ov.querySelector('#fuok').onclick=()=>{const sel=new Set();ov.querySelectorAll('[data-i]').forEach(b=>{if(b.checked)sel.add(+b.dataset.i)});
    const rooms=cal.build(sel);p.conjs=p.conjs||[];const fn=ov.querySelector('#fuN'),nts=(fn&&fn.checked)?cal.getNotes():null;
    if(cj){cj.rooms=rooms;cj.fecha=hoy();if(nts)cj.notes=nts}else p.conjs.push({id:uid(),nombre:'Planta conjunta '+(p.conjs.length+1),fecha:hoy(),pdf:true,rooms,notes:nts||[]});
    save();ov.remove();render();toast('🧩 Planta conjunta '+(cj?'rehecha':'creada')+' · '+sel.size+' corrección(es) aplicada(s)')}}
function delConj(id){const p=PL(),c=(p.conjs||[]).find(x=>x.id===id);if(c&&confirm('¿Borrar «'+c.nombre+'»?')){p.conjs=p.conjs.filter(x=>x.id!==id);save();render()}}
function renConj(id){const c=(PL().conjs||[]).find(x=>x.id===id);if(!c)return;const n=prompt('Nombre de la planta conjunta',c.nombre);if(n&&n.trim()){c.nombre=n.trim();save();render()}}
function pdfConj(id){const c=(PL().conjs||[]).find(x=>x.id===id);if(c){c.pdf=c.pdf===false;save();render()}}
function rehacerConj(id){const p=PL(),c=(p.conjs||[]).find(x=>x.id===id);if(c&&confirm('Rehacer sustituye el contenido de «'+c.nombre+'» con las fichas actuales y pierde los retoques manuales. Si prefieres conservarla, cancela y usa «Fundir planta» para generar otra. ¿Rehacer?'))fundirUI(p,c)}

// ===== Booleanas de polígonos: A \ C (con C vacío = unión) =====
function pgArea2(P){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p.x*q.y-q.x*p.y}return a}
function pgBool(A,C,eps){
  eps=eps||.25;const polys=[];
  const add=(P,tag)=>{const Q=P.map(q=>({x:q.x,y:q.y}));if(Q.length<3)return;const a=pgArea2(Q);if(Math.abs(a)<1e-6)return;if(a<0)Q.reverse();polys.push({Q,tag})};
  (A||[]).forEach(P=>add(P,0));(C||[]).forEach(P=>add(P,1));
  const V=[],grid=new Map(),cs=eps*4;
  const reg=(x,y)=>{const ci=Math.floor(x/cs),cj=Math.floor(y/cs);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=grid.get((ci+a)+','+(cj+b));if(l)for(const id of l)if(Math.hypot(V[id].x-x,V[id].y-y)<=eps)return id}
    const id=V.length;V.push({x,y});const kk=ci+','+cj;if(!grid.has(kk))grid.set(kk,[]);grid.get(kk).push(id);return id};
  const E=[];
  polys.forEach((pl,pi)=>{const ids=[];pl.Q.forEach(q=>{const id=reg(q.x,q.y);if(!ids.length||ids[ids.length-1]!==id)ids.push(id)});
    while(ids.length>1&&ids[0]===ids[ids.length-1])ids.pop();
    if(ids.length<3){pl.ids=[];return}
    pl.ids=ids;pl.R=ids.map(id=>V[id]);
    for(let i=0;i<ids.length;i++)E.push({a:ids[i],b:ids[(i+1)%ids.length],pi,sp:[]})});
  const nE=E.length;
  for(let i=0;i<nE;i++){const e=E[i],a=V[e.a],b=V[e.b];
    for(let j=i+1;j<nE;j++){const f=E[j];if(f.pi===e.pi)continue;const c=V[f.a],d=V[f.b];
      if(Math.max(a.x,b.x)<Math.min(c.x,d.x)-eps||Math.max(c.x,d.x)<Math.min(a.x,b.x)-eps||Math.max(a.y,b.y)<Math.min(c.y,d.y)-eps||Math.max(c.y,d.y)<Math.min(a.y,b.y)-eps)continue;
      const rx=b.x-a.x,ry=b.y-a.y,sx=d.x-c.x,sy=d.y-c.y,den=rx*sy-ry*sx;
      if(Math.abs(den)<1e-4*Math.hypot(rx,ry)*Math.hypot(sx,sy))continue;
      const t=((c.x-a.x)*sy-(c.y-a.y)*sx)/den,u=((c.x-a.x)*ry-(c.y-a.y)*rx)/den;
      if(t<=0||t>=1||u<=0||u>=1)continue;
      const id=reg(a.x+t*rx,a.y+t*ry);
      if(id!==e.a&&id!==e.b)e.sp.push(id);if(id!==f.a&&id!==f.b)f.sp.push(id)}}
  for(const e of E){const a=V[e.a],b=V[e.b],dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;if(l2<1e-12)continue;
    for(let v=0;v<V.length;v++){if(v===e.a||v===e.b)continue;const p=V[v];
      if(p.x<Math.min(a.x,b.x)-eps||p.x>Math.max(a.x,b.x)+eps||p.y<Math.min(a.y,b.y)-eps||p.y>Math.max(a.y,b.y)+eps)continue;
      const t=((p.x-a.x)*dx+(p.y-a.y)*dy)/l2;if(t<=0||t>=1)continue;
      if(Math.hypot(a.x+t*dx-p.x,a.y+t*dy-p.y)<=eps&&!e.sp.includes(v))e.sp.push(v)}}
  const SE=[];
  E.forEach(e=>{const a=V[e.a],b=V[e.b],dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1;
    const mid=e.sp.map(id=>({id,t:((V[id].x-a.x)*dx+(V[id].y-a.y)*dy)/l2})).sort((p,q)=>p.t-q.t).map(o=>o.id),pts=[e.a].concat(mid,[e.b]);
    for(let i=0;i+1<pts.length;i++)if(pts[i]!==pts[i+1])SE.push({u:pts[i],w:pts[i+1],pi:e.pi})});
  const G=new Map();
  SE.forEach(s=>{const lo=Math.min(s.u,s.w),hi=Math.max(s.u,s.w),k=lo+'_'+hi;let g=G.get(k);if(!g){g={u:lo,w:hi,own:new Set(),dA:new Set(),dC:new Set()};G.set(k,g)}
    g.own.add(s.pi);(polys[s.pi].tag?g.dC:g.dA).add(s.u<s.w?1:-1)});
  const pip=(pt,R)=>{let c=false;for(let i=0,j=R.length-1;i<R.length;j=i++){if((R[i].y>pt.y)!==(R[j].y>pt.y)&&pt.x<(R[j].x-R[i].x)*(pt.y-R[i].y)/(R[j].y-R[i].y)+R[i].x)c=!c}return c};
  const out=[];
  G.forEach(g=>{const a=V[g.u],b=V[g.w],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};let inA=false,inC=false;
    for(let pi=0;pi<polys.length;pi++){const pl=polys[pi];if(g.own.has(pi)||!pl.R)continue;if(pip(m,pl.R)){if(pl.tag)inC=true;else inA=true}}
    const lA=g.dA.has(1)||inA,rA=g.dA.has(-1)||inA,lC=g.dC.has(1)||inC,rC=g.dC.has(-1)||inC,l=lA&&!lC,r=rA&&!rC;
    if(l===r)return;out.push(l?[g.u,g.w]:[g.w,g.u])});
  const adj=new Map();out.forEach((e,i)=>{if(!adj.has(e[0]))adj.set(e[0],[]);adj.get(e[0]).push(i)});
  const used=out.map(()=>false),rings=[];
  for(let s0=0;s0<out.length;s0++){if(used[s0])continue;const ring=[];let ei=s0,ok=true;
    while(true){used[ei]=true;const u=out[ei][0],w=out[ei][1];ring.push(u);if(w===out[s0][0])break;
      const c=(adj.get(w)||[]).filter(i=>!used[i]);if(!c.length){ok=false;break}
      if(c.length===1)ei=c[0];else{const din={x:V[w].x-V[u].x,y:V[w].y-V[u].y};let best=c[0],ba=-9;
        c.forEach(i=>{const tt=out[i][1],dd={x:V[tt].x-V[w].x,y:V[tt].y-V[w].y},an=Math.atan2(din.x*dd.y-din.y*dd.x,din.x*dd.x+din.y*dd.y);if(an>ba){ba=an;best=i}});ei=best}}
    if(ok&&ring.length>=3)rings.push(ring.map(id=>({x:V[id].x,y:V[id].y})))}
  const res=[];
  rings.forEach(R=>{const r=R.slice();let ch=true;
    while(ch&&r.length>3){ch=false;for(let i=0;i<r.length;i++){const p=r[(i-1+r.length)%r.length],q=r[i],n=r[(i+1)%r.length];
      if(dist(p,q)<1e-6||ptSegDist(q,p,n)<=eps*.5){r.splice(i,1);ch=true;break}}}
    if(r.length>=3&&Math.abs(pgArea2(r))/2>=20)res.push(r)});
  return res}
function pgTouch(P,Q,eps){
  if(P.some(q=>inPoly(q,Q)||ptDistPoly(q,Q)<=eps))return true;
  if(Q.some(q=>inPoly(q,P)||ptDistPoly(q,P)<=eps))return true;
  for(let i=0;i<P.length;i++)for(let j=0;j<Q.length;j++)if(properCross(P[i],P[(i+1)%P.length],Q[j],Q[(j+1)%Q.length]))return true;
  return false}

function cotasGenPdf(gs,X,Y,bb){
  const NO=(P,i)=>{const n=P.length,A=P[i],B=P[(i+1)%n],L=dist(A,B)||1,sg=polySg(P);return {A,B,no:{x:sg*(B.y-A.y)/L,y:-sg*(B.x-A.x)/L}}};
  const bands=gs.map(x=>x.P.map((_,i)=>{const o=NO(x.P,i),t=x.g.tt[i];return [o.A,o.B,{x:o.B.x+o.no.x*t,y:o.B.y+o.no.y*t},{x:o.A.x+o.no.x*t,y:o.A.y+o.no.y*t}]})),polys=[];
  gs.forEach((x,ix)=>{polys.push(x.P);
    x.P.forEach((_,i)=>{const o=NO(x.P,i),t=x.g.tt[i],m={x:(o.A.x+o.B.x)/2+o.no.x*(t+2),y:(o.A.y+o.B.y)/2+o.no.y*(t+2)};
      if(gs.some((y,iy)=>iy!==ix&&(inPoly(m,y.P)||bands[iy].some(b=>inPoly(m,b)))))polys.push(bands[ix][i])})});
  const rings=pgBool(polys,[],.25).filter(r=>pgArea2(r)>0);if(!rings.length)return '';
  const F={t:[],b:[],l:[],r:[]};let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  rings.forEach(R=>{R.forEach(q=>{x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)});
    for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<30)continue;
      if(Math.abs(dy)<=L*.02)(dx>0?F.t:F.b).push({a:Math.min(a.x,b.x),b:Math.max(a.x,b.x),c:(a.y+b.y)/2});
      else if(Math.abs(dx)<=L*.02)(dy>0?F.r:F.l).push({a:Math.min(a.y,b.y),b:Math.max(a.y,b.y),c:(a.x+b.x)/2})}});
  const pL=X({x:bb.minx}),pR=X({x:bb.maxx}),pT=Y({y:bb.miny}),pB=Y({y:bb.maxy}),f1=v=>v.toFixed(1),SZ=6.5,tw=t=>t.length*SZ*.5;
  const txtH=(t,cx,y)=>`BT /F1 ${SZ} Tf ${f1(cx-tw(t)/2)} ${f1(y)} Td (${latin(t)}) Tj ET\n`;
  const txtV=(t,x,cy)=>`BT /F1 ${SZ} Tf 0 1 -1 0 ${f1(x)} ${f1(cy-tw(t)/2)} Tm (${latin(t)}) Tj ET\n`;
  const dimH=(a,b,ext,lineY,up)=>{const xa=X({x:a}),xb=X({x:b}),t=mG(b-a);let s='';
    if(ext!=null)s+=`0.55 G 0.3 w ${f1(xa)} ${f1(ext)} m ${f1(xa)} ${f1(lineY+up*2)} l S ${f1(xb)} ${f1(ext)} m ${f1(xb)} ${f1(lineY+up*2)} l S\n`;
    s+=`0.2 0.05 0.12 RG 0.5 w ${f1(xa)} ${f1(lineY)} m ${f1(xb)} ${f1(lineY)} l S ${f1(xa)} ${f1(lineY-3)} m ${f1(xa)} ${f1(lineY+3)} l S ${f1(xb)} ${f1(lineY-3)} m ${f1(xb)} ${f1(lineY+3)} l S\n`;
    if(xb-xa>=tw(t)+3)s+=txtH(t,(xa+xb)/2,up>0?lineY+2:lineY-SZ-1);return s};
  const dimV=(a,b,ext,lineX,sg)=>{const ya=Y({y:a}),yb=Y({y:b}),t=mG(b-a);let s='';
    if(ext!=null)s+=`0.55 G 0.3 w ${f1(ext)} ${f1(ya)} m ${f1(lineX+sg*2)} ${f1(ya)} l S ${f1(ext)} ${f1(yb)} m ${f1(lineX+sg*2)} ${f1(yb)} l S\n`;
    s+=`0.2 0.05 0.12 RG 0.5 w ${f1(lineX)} ${f1(ya)} m ${f1(lineX)} ${f1(yb)} l S ${f1(lineX-3)} ${f1(ya)} m ${f1(lineX+3)} ${f1(ya)} l S ${f1(lineX-3)} ${f1(yb)} m ${f1(lineX+3)} ${f1(yb)} l S\n`;
    if(Math.abs(ya-yb)>=tw(t)+3)s+=txtV(t,sg>0?lineX+1.5+SZ*.75:lineX-1.5,(ya+yb)/2);return s};
  let o='0.2 0.05 0.12 rg\n';const same=(arr,len)=>arr.length===1&&Math.abs(arr[0].b-arr[0].a-len)<2;
  const sd=(arr)=>arr.sort((p,q)=>p.a-q.a);
  sd(F.t).forEach(g=>{o+=dimH(g.a,g.b,Y({y:g.c})+1.5,pT+12,1)});
  sd(F.b).forEach(g=>{o+=dimH(g.a,g.b,Y({y:g.c})-1.5,pB-12,-1)});
  sd(F.l).forEach(g=>{o+=dimV(g.a,g.b,X({x:g.c})-1.5,pL-12,-1)});
  sd(F.r).forEach(g=>{o+=dimV(g.a,g.b,X({x:g.c})+1.5,pR+12,1)});
  if(F.t.length&&!same(F.t,x1-x0))o+=dimH(x0,x1,pT+14,pT+24,1);
  if(F.b.length&&!same(F.b,x1-x0))o+=dimH(x0,x1,pB-14,pB-24,-1);
  if(F.l.length&&!same(F.l,y1-y0))o+=dimV(y0,y1,pL-14,pL-24,-1);
  if(F.r.length&&!same(F.r,y1-y0))o+=dimV(y0,y1,pR+14,pR+24,1);
  return o+'0.2 0.05 0.12 rg 0.2 0.05 0.12 RG\n'}
function cotasConj(id){const c=(PL().conjs||[]).find(x=>x.id===id);if(!c)return;c.cotas=c.cotas==='hab'?'ambas':(c.cotas==='ambas'?'gen':'hab');save();render();toast('Cotas del PDF: '+({gen:'generales',hab:'por habitación',ambas:'generales y por habitación'})[c.cotas])}

async function dxfConj(id){
  const p=PL(),e=C(),cj=(p.conjs||[]).find(x=>x.id===id);if(!cj||!cj.rooms.length){alert('Esta planta conjunta está vacía.');return}
  try{
  const U=.01,asc=v=>String(v==null?'':v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/²/g,'2').replace(/Ø/g,'D').replace(/[^\x20-\x7e]/g,'');
  const LAY=[['MUROS_TABIQUES',7],['INTERIOR',3],['HUECOS',4],['PUERTAS',2],['VENTANAS',5],['ARMARIOS',6],['SANITARIOS',4],['PILARES',1],['ANTEPECHOS',8],['BARANDILLAS',8],['ESCALERAS',6],['HUECOS_FORJADO',5],['COTAS',3],['TEXTOS',7]];
  const out=[],w=(c,v)=>out.push(c+'\n'+v),f=n=>(Math.round(n*U*1e4)/1e4).toFixed(4);
  const poly=(lay,pts,cl)=>{if(!pts||pts.length<2)return;w(0,'POLYLINE');w(8,lay);w(66,1);w(70,cl?1:0);pts.forEach(q=>{w(0,'VERTEX');w(8,lay);w(10,f(q.x));w(20,f(-q.y));w(30,0)});w(0,'SEQEND');w(8,lay)};
  const line=(lay,a,b)=>{w(0,'LINE');w(8,lay);w(10,f(a.x));w(20,f(-a.y));w(30,0);w(11,f(b.x));w(21,f(-b.y));w(31,0)};
  const text=(lay,q,h,tx,rot)=>{w(0,'TEXT');w(8,lay);w(10,f(q.x));w(20,f(-q.y));w(30,0);w(40,(h*U).toFixed(4));w(1,asc(tx));w(50,(rot||0).toFixed(2));w(72,1);w(11,f(q.x));w(21,f(-q.y));w(31,0);w(73,2)};
  const circle=(lay,q,r)=>{w(0,'CIRCLE');w(8,lay);w(10,f(q.x));w(20,f(-q.y));w(30,0);w(40,(r*U).toFixed(4))};
  const LMAP=opLabelMap(cj.rooms);
  const WP=[],GP=[],PIL=[];
  cj.rooms.forEach(rm=>{const g=conjG(rm),c=g.c,tt=g.tt,n=c.n,OE=offEnds(c.P,tt),sg=polySg(c.P);
    poly('INTERIOR',c.P,true);
    const ops=(rm.openings||[]).map(op=>({op,s:opSegs(c,tt,op,0)})).filter(o=>o.s);
    for(let i=0;i<n;i++){const A=c.P[i],B=c.P[(i+1)%n],L=c.lens[i];if(!(L>0))continue;const d={x:(B.x-A.x)/L,y:(B.y-A.y)/L},no={x:sg*d.y,y:-sg*d.x},t=tt[i];
      WP.push([A,B,OE.E[i],OE.S[i]])}
    ops.forEach(({op,s})=>{
      if(op.tipo!=='armario')GP.push(s.gap);
      if(op.tipo!=='armario'){s.jambs.forEach(j=>line('HUECOS',j[0],j[1]))}
      if(s.ar){if(op.sn)san(op,s.ar.rect).forEach(it=>poly('SANITARIOS',it.p,true));else{poly('ARMARIOS',s.ar.rect,true);s.ar.parts.forEach(pp=>poly('ARMARIOS',pp,true))}return}
      if(op.sub==='cext'&&op.dup)return;if(op.tipo==='ventana'||op.sub==='cext'){s.lines.forEach(l=>line(op.tipo==='ventana'?'VENTANAS':'PUERTAS',l[0],l[1]));return}
      if(op.dup)return;
      if(s.pocket){poly('PUERTAS',s.pocket,true);if(s.leaf)line('PUERTAS',s.leaf[0],s.leaf[1])}
      else if(s.leaves){s.leaves.forEach(l=>line('PUERTAS',l[0],l[1]));s.arcs.forEach(a=>poly('PUERTAS',a,false))}
      else if(s.leaf){line('PUERTAS',s.leaf[0],s.leaf[1]);if(s.arc)poly('PUERTAS',s.arc,false)}
      if(!op.cid){const q={x:s.A.x+s.d.x*(s.pos+s.w/2)+s.no.x*(s.t+10),y:s.A.y+s.d.y*(s.pos+s.w/2)+s.no.y*(s.t+10)};text('TEXTOS',q,8,opLab(op,LMAP)+' '+(op.w/100).toFixed(2).replace('.',','),0)}});
    (rm.pilares||[]).forEach(pp=>{const q=solvePil(c,pp);if(pp.rd)circle('PILARES',{x:q.cx,y:q.cy},pp.w/2);else PIL.push(q.corners)});
    (rm.tramos||[]).forEach(t=>{const gt=trGeo(t);if(t.tipo==='t')WP.push(gt.pts);else poly(t.tipo==='a'?'ANTEPECHOS':'BARANDILLAS',gt.pts,true);const lb=trLab(t);if(lb)text('TEXTOS',gt.m,6,lb,0)});
    (rm.huecos||[]).forEach(h=>{const gh=hueGeo(c,h),ly=h.tipo==='e'?'ESCALERAS':'HUECOS_FORJADO';poly(ly,gh.pts,true);if(h.tipo!=='e')gh.pts.forEach(q=>line(ly,gh.cen,q));const ar=hueArrow(gh.arr);if(ar){line(ly,ar.l[0],ar.l[1]);poly(ly,ar.head,true)}
      if(gh.st){gh.st.steps.forEach(sg=>line(ly,sg[0],sg[1]));gh.st.edges.forEach(sg=>line(ly,sg[0],sg[1]));for(let i=0;i<gh.st.path.length-1;i++)line(ly,gh.st.path[i],gh.st.path[i+1]);if(gh.st.head)poly(ly,gh.st.head,true)}text('TEXTOS',gh.cen,8,hueLab(h),0)});
    let cx=0,cy=0;c.P.forEach(z=>{cx+=z.x;cy+=z.y});cx/=n;cy/=n;
    for(let i=0;i<n;i++){const A=c.P[i],B=c.P[(i+1)%n],L=c.lens[i];if(L<40)continue;const d={x:(B.x-A.x)/L,y:(B.y-A.y)/L};let nx=-d.y,ny=d.x;
      const fr=edgeLabelFrac(c,i,rm.openings),mx=A.x+(B.x-A.x)*fr,my=A.y+(B.y-A.y)*fr;if((mx-cx)*nx+(my-cy)*ny>0){nx=-nx;ny=-ny}
      let ang=Math.atan2(-d.y,d.x)*180/Math.PI;if(ang>90)ang-=180;if(ang<=-90)ang+=180;
      text('COTAS',{x:mx+nx*10,y:my+ny*10},9,fmtM(L),ang)}
    text('TEXTOS',{x:cx,y:cy+8},14,rm.nombre||'Habitacion',0);text('TEXTOS',{x:cx,y:cy-10},10,(c.area/1e4).toFixed(2).replace('.',',')+' m2',0)});
  let wallP=WP.slice(),rest=PIL.slice(),chg=true;
  while(chg){chg=false;rest=rest.filter(pp=>{if(wallP.some(w=>pgTouch(pp,w,.5))){wallP.push(pp);chg=true;return false}return true})}
  pgBool(wallP,GP,.25).forEach(r=>poly('MUROS_TABIQUES',r,true));
  rest.forEach(pp=>poly('PILARES',pp,true));
  const head=['0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n0\nENDSEC','0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLTYPE\n70\n1\n0\nLTYPE\n2\nCONTINUOUS\n70\n0\n3\nSolid line\n72\n65\n73\n0\n40\n0.0\n0\nENDTAB\n0\nTABLE\n2\nLAYER\n70\n'+LAY.length+'\n'+LAY.map(l=>'0\nLAYER\n2\n'+l[0]+'\n70\n0\n62\n'+l[1]+'\n6\nCONTINUOUS').join('\n')+'\n0\nENDTAB\n0\nENDSEC','0\nSECTION\n2\nENTITIES'];
  const txt=head.join('\n')+'\n'+out.join('\n')+'\n0\nENDSEC\n0\nEOF\n';
  const blob=new Blob([txt],{type:'application/dxf'});
  const nmE=String(e.nombre||'expediente').replace(/[^\w.-]+/g,'_'),nmC=String(cj.nombre||'conjunta').normalize('NFD').replace(/[^\w]+/g,'_').replace(/^_+|_+$/g,'');
  const name='PLANOS_'+nmE+'_'+nmC+'.dxf';
  const ok=DIR?await permisoDir():false;
  if(DIR&&ok){try{const ruta=await guardarEnCarpeta(blob,name,e);alert('✔ DXF guardado en: '+ruta);return}catch(er){alert('No se pudo guardar en la carpeta ('+(er.message||er)+'). Se descargará.')}}
  dl(blob,name)}catch(err){alert('Error al generar el DXF: '+(err&&err.message||err))}}
function verConj(id){const p=PL(),cj=(p.conjs||[]).find(x=>x.id===id);if(!cj)return;
  abrirVisor({titulo:cj.nombre,p,conj:cj,dims:true,build:()=>cj.rooms.map(rm=>({id:rm.id,g:conjG(rm),T:ID_T})),
    nm:(g)=>g.r.nombre||'',info:()=>'Planta conjunta · independiente de las fichas · «✥ Nodos» arrastra vértices · «▮ Espesor» toca una pared'})}
function verPlanta(){const p=PL(),lay=layoutPlanta(p);
  if(!lay.ids.length){alert('Ninguna habitación tiene medidas todavía.');return}
  const nm=r=>r.nombre||'Habitación '+(p.rooms.indexOf(r)+1);
  abrirVisor({titulo:(p.nombre||'Planta')+' · vista previa',p,build:()=>lay.ids.map(id=>({id,g:lay.G[id],T:lay.T[id]})),nm:g=>nm(g.r),
    info:()=>(lay.ids.length-lay.loose.length)+' habitación(es) enlazada(s)'+(lay.loose.length?' · sueltas (sin enlace): '+lay.loose.map(id=>nm(lay.G[id].r)).join(', '):'')+' · toca una habitación para abrir su ficha',
    tap:id=>croquizar(id)})}
function abrirVisor(cfg){
  const ed=!!cfg.conj,cj=cfg.conj,ov=document.createElement('div');ov.className='ann';
  ov.innerHTML=`<div class="tb"><b style="color:#fff;flex:1;padding-left:6px;min-width:100px">${esc(cfg.titulo)}</b>${ed?'<button class="sec" id="pvm0">Ver</button><button class="sec" id="pvm1">✥ Nodos</button><button class="sec" id="pvm2">▮ Espesor</button><button class="sec" id="pvm3">✏ Notas</button><button class="sec" id="pvu">↶ Deshacer</button>':''}<button id="pvx" class="sec">✕ Cerrar</button></div><div class="tb" id="pvn" style="display:none;padding-top:0">${NBAR}</div><div id="pvi" style="padding:7px 12px;font-size:14px;background:#fbe4ee;color:#5a0a33"></div><div style="flex:1;position:relative;min-height:0;background:#fff"><canvas id="pvc" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none"></canvas></div>`;
  document.body.appendChild(ov);
  const cv=ov.querySelector('#pvc'),ctx=cv.getContext('2d'),V={k:1,ox:0,oy:0},LM=opLabelMap((cfg.p||{rooms:[]}).rooms),q=s=>ov.querySelector(s);
  let R={},mode='ver',sol=[],flag={},undo=[],drag=null,nSt=null,nCol=0,nW=0,nEr=false,penSeen=false;
  const build=()=>{R={};cfg.build().forEach(it=>{R[it.id]={g:it.g,T:it.T,P:it.g.c.P.map(z=>xf(it.T,z)),O:offsetPoly(it.g.c.P,it.g.tt).map(z=>xf(it.T,z)),S:offEnds(it.g.c.P,it.g.tt).S.map(z=>xf(it.T,z)),E:offEnds(it.g.c.P,it.g.tt).E.map(z=>xf(it.T,z))}});
    sol=solapes(R);flag={};sol.forEach(([a,b])=>{flag[a]=1;flag[b]=1})};
  const nmOf=id=>cfg.nm(R[id].g,id)||'—';
  const info=()=>{let t=cfg.info();if(sol.length)t+=' · ⚠ SOLAPE: '+sol.map(([a,b])=>nmOf(a)+' / '+nmOf(b)).join(', ');q('#pvi').textContent=t;q('#pvi').style.background=sol.length?'#fff3cd':'#fbe4ee'};
  const fit=()=>{const r=cv.getBoundingClientRect(),m=30;let a=1e9,b=1e9,c2=-1e9,d=-1e9;
    Object.values(R).forEach(x=>x.O.concat(x.P).forEach(z=>{a=Math.min(a,z.x);b=Math.min(b,z.y);c2=Math.max(c2,z.x);d=Math.max(d,z.y)}));
    const w=Math.max(c2-a,1),h=Math.max(d-b,1);V.k=Math.min((r.width-2*m)/w,(r.height-2*m)/h);V.ox=(r.width-w*V.k)/2-a*V.k;V.oy=(r.height-h*V.k)/2-b*V.k};
  const X=z=>({x:z.x*V.k+V.ox,y:z.y*V.k+V.oy}),inv=z=>({x:(z.x-V.ox)/V.k,y:(z.y-V.oy)/V.k});
  function draw(){const r=cv.getBoundingClientRect(),dp=window.devicePixelRatio||1;cv.width=r.width*dp;cv.height=r.height*dp;ctx.setTransform(dp,0,0,dp,0,0);ctx.clearRect(0,0,r.width,r.height);
    const poly=(pts,cl)=>{ctx.beginPath();pts.forEach((z,i)=>{const s2=X(z);i?ctx.lineTo(s2.x,s2.y):ctx.moveTo(s2.x,s2.y)});if(cl)ctx.closePath()};
    const ids=Object.keys(R);
    ids.forEach(id=>{const x=R[id],E=x.g.r.edges,n=E.length;for(let i=0;i<n;i++){const j=(i+1)%n;poly([x.P[i],x.P[j],x.E[i],x.S[i]],1);ctx.fillStyle=E[i].tipo==='muro'?'#6b2146':'#d9a9c0';ctx.fill();ctx.lineWidth=.8;ctx.strokeStyle='#5a0a33';ctx.stroke()}});
    ids.forEach(id=>{const x=R[id];poly(x.P,1);ctx.fillStyle='#fdf3f8';ctx.fill();if(flag[id]){ctx.lineWidth=3;ctx.strokeStyle='#d32f2f';ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([])}});
    ids.forEach(id=>{const x=R[id],g=x.g,T=x.T,lk=g.r.link,Xp=z=>X(xf(T,z)),pl=(pts,cl)=>{ctx.beginPath();pts.forEach((z,i)=>{const s2=Xp(z);i?ctx.lineTo(s2.x,s2.y):ctx.moveTo(s2.x,s2.y)});if(cl)ctx.closePath()};
      (g.r.openings||[]).forEach(o=>{const s=opSegs(g.c,g.tt,o,2/V.k);if(!s)return;
        const skip=o.dup||(lk&&lk.m==='door'&&lk.ob===o.id);
        if(!s.ar){pl(s.gap,1);ctx.fillStyle='#fff';ctx.fill()}
        ctx.lineWidth=1.2;ctx.strokeStyle='#5a0a33';
        if(s.ar&&o.sn){sanDraw(ctx,san(o,s.ar.rect),pl)}else if(s.ar){pl(s.ar.rect,1);ctx.fillStyle='#efe6d2';ctx.fill();ctx.stroke()}else s.jambs.forEach(j=>{pl(j);ctx.stroke()});
        if(s.ar){}else if((o.tipo==='ventana'||o.sub==='cext')){ctx.strokeStyle=o.sub==='cext'?'#5a0a33':'#1565c0';s.lines.forEach(l=>{pl(l);ctx.stroke()})}
        else if(!skip){
          if(s.pocket){pl(s.pocket,1);ctx.fillStyle='#fff';ctx.fill();ctx.stroke();ctx.lineWidth=2;pl(s.leaf);ctx.stroke()}
          else if(s.leaves){ctx.lineWidth=2;s.leaves.forEach(l=>{pl(l);ctx.stroke()});ctx.strokeStyle='#8a5a70';ctx.lineWidth=1;s.arcs.forEach(a=>{pl(a);ctx.stroke()})}
          else if(s.leaf){ctx.lineWidth=2;pl(s.leaf);ctx.stroke();ctx.strokeStyle='#8a5a70';ctx.lineWidth=1;pl(s.arc);ctx.stroke()}}
        if(!skip&&!o.cid){const lp=Xp({x:s.A.x+s.d.x*(s.pos+s.w/2)+s.no.x*(s.t+9/V.k),y:s.A.y+s.d.y*(s.pos+s.w/2)+s.no.y*(s.t+9/V.k)});
          ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const lb=opLab(o,LM);ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(lb,lp.x,lp.y);ctx.fillStyle='#5a0a33';ctx.fillText(lb,lp.x,lp.y)}});
      (g.r.tramos||[]).forEach(t=>{const z=trGeo(t);pl(z.pts,1);if(t.tipo==='t'){ctx.fillStyle='#bdbdbd';ctx.fill()}ctx.lineWidth=1.2;ctx.strokeStyle='#5a0a33';ctx.setLineDash(t.tipo==='b'?[4,3]:[]);ctx.stroke();ctx.setLineDash([])});
      (g.r.huecos||[]).forEach(h=>{const z=hueGeo(g.c,h),isE=h.tipo==='e';pl(z.pts,1);ctx.fillStyle=isE?'rgba(214,170,90,.35)':'rgba(110,140,190,.30)';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=isE?'#8a5a1e':'#355c8a';ctx.stroke();
        if(z.st)stairCv(ctx,z.st,Xp);const ar=hueArrow(z.arr);if(ar){pl(ar.l,0);ctx.lineWidth=1.5;ctx.strokeStyle='#8a5a1e';ctx.stroke()}
        const cc=Xp(z.cen),lb=hueLab(h);ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(lb,cc.x,cc.y);ctx.fillStyle='#4a3410';ctx.fillText(lb,cc.x,cc.y)});
      (g.r.pilares||[]).forEach(pl2=>{const z=solvePil(g.c,pl2);if(pl2.rd){const sc=X({x:z.cx,y:z.cy});ctx.beginPath();ctx.arc(sc.x,sc.y,pl2.w/2*V.k,0,7);ctx.fillStyle='#3d3d3d';ctx.fill()}else{pl(z.corners,1);ctx.fillStyle='#3d3d3d';ctx.fill()}});
      if(cfg.dims){const sg=polySg(x.P);ctx.font='10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
        for(let i=0;i<x.P.length;i++){const a=x.P[i],b=x.P[(i+1)%x.P.length],L=dist(a,b);if(L*V.k<45)continue;const dx=(b.x-a.x)/L,dy=(b.y-a.y)/L,nx=sg*dy,ny=-sg*dx,
          m=X({x:(a.x+b.x)/2-nx*0,y:(a.y+b.y)/2}),px=m.x-nx*(10),py=m.y-ny*(10),tx=fmtM(L).replace(' m','');ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(tx,px,py);ctx.fillStyle='#333';ctx.fillText(tx,px,py)}}
      let cx=0,cy=0;x.P.forEach(z=>{cx+=z.x;cy+=z.y});const cs=X({x:cx/x.P.length,y:cy/x.P.length});
      ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#5a0a33';ctx.fillText(nmOf(id),cs.x,cs.y-8);
      ctx.font='12px system-ui';ctx.fillStyle='#777';ctx.fillText(g.c.known?(g.c.area/1e4).toFixed(2).replace('.',',')+' m²':'',cs.x,cs.y+9)});
    if(ed&&cj&&!cj.nOff){const nd=(pts,col,wd)=>{poly(pts,0);ctx.lineWidth=NW[wd];ctx.strokeStyle=NCOL[col];ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.lineCap='butt';ctx.lineJoin='miter'};(cj.notes||[]).forEach(nt=>nd(nt.p,nt.c,nt.w));if(nSt&&!nEr&&nSt.pts.length>1)nd(nSt.pts,nCol,nW)}
    if(ed&&mode==='nodo'){ids.forEach(id=>R[id].P.forEach((z,i)=>{const s2=X(z);ctx.beginPath();ctx.arc(s2.x,s2.y,(drag&&drag.id===id&&drag.i===i)?9:6,0,7);ctx.fillStyle=(drag&&drag.id===id&&drag.i===i)?'#1565c0':'#c9487f';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke()}))}
    info()}
  const setMode=m=>{mode=m;if(ed)[['ver','#pvm0'],['nodo','#pvm1'],['esp','#pvm2'],['nota','#pvm3']].forEach(([k,id])=>{q(id).style.background=mode===k?'#fff':'';q(id).style.color=mode===k?VTXT:''});q('#pvn').style.display=(ed&&mode==='nota')?'flex':'none';draw()};
  const pushU=()=>{undo.push(JSON.stringify({r:cj.rooms,n:cj.notes||[]}));if(undo.length>40)undo.shift()};
  if(ed){q('#pvm0').onclick=()=>setMode('ver');q('#pvm1').onclick=()=>setMode('nodo');q('#pvm2').onclick=()=>setMode('esp');
    q('#pvu').onclick=()=>{if(!undo.length){toast('Nada que deshacer');return}const sn=JSON.parse(undo.pop());cj.rooms=sn.r;cj.notes=sn.n;save();build();draw()}
    const updNv=()=>{q('[data-nv]').textContent=cj.nOff?'👁 Capa: oculta':'👁 Capa: visible'};window._updNv=updNv;
    const updN=()=>{ov.querySelectorAll('[data-nc]').forEach(b=>{b.style.background=(+b.dataset.nc===nCol&&!nEr)?'#fff':''});ov.querySelectorAll('[data-nw]').forEach(b=>{b.style.background=(+b.dataset.nw===nW)?'#fff':''});q('[data-ne]').style.background=nEr?'#fff':'';updNv()};
    q('#pvm3').onclick=()=>{setMode('nota');updN()};
    ov.querySelectorAll('[data-nc]').forEach(b=>b.onclick=()=>{nCol=+b.dataset.nc;nEr=false;updN()});ov.querySelectorAll('[data-nw]').forEach(b=>b.onclick=()=>{nW=+b.dataset.nw;nEr=false;updN()});
    q('[data-ne]').onclick=()=>{nEr=!nEr;updN()};q('[data-nv]').onclick=()=>{pushU();cj.nOff=!cj.nOff;save();updN();draw()};
    q('[data-nx]').onclick=()=>{if((cj.notes||[]).length&&confirm('¿Borrar todas las notas de esta planta?')){pushU();cj.notes=[];save();draw()}}}
  const ptrs=new Map();let pz=null,moved=0,sx=0,sy=0;
  const cp=e=>{const b=cv.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
  const nearV=sp=>{let b=null,bd=24;Object.keys(R).forEach(id=>R[id].P.forEach((z,i)=>{const d=dist(X(z),sp);if(d<bd){bd=d;b={id,i}}}));return b};
  const nearE=sp=>{let b=null,bd=26;Object.keys(R).forEach(id=>{const P=R[id].P;P.forEach((z,i)=>{const d=ptSegDist(sp,X(z),X(P[(i+1)%P.length]));if(d<bd){bd=d;b={id,i}}})});return b};
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const s0=cp(e);ptrs.set(e.pointerId,s0);
    if(ptrs.size===1){moved=0;sx=s0.x;sy=s0.y;drag=null;nSt=null;if(ed&&mode==='nodo'){const v=nearV(s0);if(v){drag=v;drag.pushed=false}}
      if(ed&&mode==='nota'){if(e.pointerType==='pen')penSeen=true;if(e.pointerType==='pen'||!penSeen){if(cj.nOff){cj.nOff=false;window._updNv()}nSt={pts:[inv(s0)]};if(nEr){pushU();noteErase(cj.notes=cj.notes||[],nSt.pts[0],14/V.k)}}}}else{drag=null;nSt=null}pz=null});
  cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;const o=ptrs.get(e.pointerId),z=cp(e);ptrs.set(e.pointerId,z);
    if(nSt&&ptrs.size===1){const w=inv(z);if(nEr)noteErase(cj.notes||[],w,14/V.k);else{const l=nSt.pts[nSt.pts.length-1];if(dist(w,l)*V.k>2)nSt.pts.push(w)}moved=Math.max(moved,Math.hypot(z.x-sx,z.y-sy));draw();return}
    if(drag&&ptrs.size===1){moved=Math.max(moved,Math.hypot(z.x-sx,z.y-sy));if(moved<4)return;if(!drag.pushed){pushU();drag.pushed=true}
      let w=inv(z);const th=8/V.k;Object.keys(R).forEach(id=>R[id].P.forEach((c3,i)=>{if(id===drag.id&&i===drag.i)return;if(Math.abs(c3.x-w.x)<th)w={x:c3.x,y:w.y};if(Math.abs(c3.y-w.y)<th)w={x:w.x,y:c3.y}}));
      const rm=cj.rooms.find(r=>r.id===drag.id);rm.P[drag.i]={x:w.x,y:w.y};build();draw();return}
    if(ptrs.size===1){V.ox+=z.x-o.x;V.oy+=z.y-o.y;moved=Math.max(moved,Math.hypot(z.x-sx,z.y-sy));draw()}
    else if(ptrs.size===2){const a=[...ptrs.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),m={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};moved=99;
      if(pz){const f=d/pz.d,nk=Math.max(.02,Math.min(50,V.k*f)),r2=nk/V.k;V.ox=m.x-(m.x-V.ox)*r2+(m.x-pz.m.x);V.oy=m.y-(m.y-V.oy)*r2+(m.y-pz.m.y);V.k=nk;draw()}pz={d,m}}});
  const up=e=>{if(nSt){if(!nEr){pushU();(cj.notes=cj.notes||[]).push({c:nCol,w:nW,p:noteSimp(nSt.pts)})}save();nSt=null;ptrs.delete(e.pointerId);pz=null;draw();return}
    const z=cp(e),was=ptrs.size===1&&moved<8;ptrs.delete(e.pointerId);pz=null;
    if(drag){if(drag.pushed)save();drag=null;draw();return}
    if(!was)return;
    if(ed&&mode==='esp'){const b=nearE(z);if(b)editEsp(b.id,b.i);return}
    if(cfg.tap&&mode==='ver'){const w=inv(z),id=Object.keys(R).find(i=>inPoly(w,R[i].P));if(id){window.removeEventListener('resize',rs);ov.remove();cfg.tap(id)}}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);pz=null;drag=null});
  function editEsp(id,i){const rm=cj.rooms.find(r=>r.id===id),ed2=rm.edges[i],m=document.createElement('div');m.style.cssText='position:fixed;left:0;right:0;bottom:0;background:#fff;box-shadow:0 -4px 20px #0005;padding:14px;z-index:95';
    m.innerHTML=`<h3>${esc(rm.nombre)} · lado ${i+1}</h3><div class="row" style="display:flex;gap:8px;margin-bottom:8px"><select id="eet" style="flex:1;font-size:18px;padding:9px"><option value="tab">Tabique</option><option value="muro">Muro</option></select><input id="eee" type="text" inputmode="decimal" style="flex:1;font-size:20px;padding:9px" placeholder="Espesor (cm)"></div><div style="display:flex;gap:6px"><button id="eeo" style="flex:1">Aceptar</button><button class="sec" id="eek" style="flex:1">Cancelar</button></div>`;
    document.body.appendChild(m);m.querySelector('#eet').value=ed2.tipo==='muro'?'muro':'tab';m.querySelector('#eee').value=String(espOf(ed2)).replace('.',',');
    m.querySelector('#eek').onclick=()=>m.remove();
    m.querySelector('#eeo').onclick=()=>{const v=parseFloat(m.querySelector('#eee').value.replace(',','.'));if(!isFinite(v)||v<=0||v>200){toast('Espesor no válido');return}
      pushU();ed2.tipo=m.querySelector('#eet').value;ed2.esp=v;save();m.remove();build();draw()}}
  const rs=()=>{fit();draw()};window.addEventListener('resize',rs);
  q('#pvx').onclick=()=>{window.removeEventListener('resize',rs);ov.remove()};
  build();setTimeout(()=>{setMode('ver');rs()},30)}
function nuevaContigua(){const p=PL();
  if(!p.rooms.length){croquizar();return}
  if(p.rooms.length===1){croquizar(null,p.rooms[0].id);return}
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#0007;z-index:80;overflow:auto;padding:14px';
  ov.innerHTML='<div class="card"><h3>¿Con qué habitación se une la nueva?</h3>'+p.rooms.map((r,i)=>`<button class="sec" style="display:block;width:100%;margin:6px 0" data-id="${r.id}">${esc(r.nombre)||'Habitación '+(i+1)}</button>`).join('')+'<button class="red" style="width:100%;margin-top:10px" id="nck">Cancelar</button></div>';
  document.body.appendChild(ov);
  ov.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{ov.remove();croquizar(null,b.dataset.id)});
  ov.querySelector('#nck').onclick=()=>ov.remove()}
function mountPick(host,room,sel,cb,map){
  const c=compute(room);if(!c.hasScale){host.innerHTML='<p class="mut">Esta habitación aún no tiene medidas.</p>';return}
  const tt=room.edges.map(espOf),OE=offEnds(c.P,tt),cv=document.createElement('canvas');
  cv.style.cssText='width:100%;height:240px;background:#fff;border:1px solid #ccc;border-radius:8px;display:block;touch-action:manipulation';host.appendChild(cv);
  const cd=(room.openings||[]).filter(o=>o.tipo!=='armario'&&!o.cid);let hit=[];
  function draw(){const r=cv.getBoundingClientRect(),dp=window.devicePixelRatio||1;cv.width=r.width*dp;cv.height=r.height*dp;
    const g=cv.getContext('2d');g.setTransform(dp,0,0,dp,0,0);
    const bb=bboxOf(offsetPoly(c.P,tt).concat(c.P)),w=Math.max(bb.c-bb.a,1),h=Math.max(bb.d-bb.b,1),m=26,K=Math.min((r.width-2*m)/w,(r.height-2*m)/h),ox=(r.width-w*K)/2-bb.a*K,oy=(r.height-h*K)/2-bb.b*K;
    const X=q=>({x:q.x*K+ox,y:q.y*K+oy}),path=(pts,cl)=>{g.beginPath();pts.forEach((q,i)=>{const z=X(q);i?g.lineTo(z.x,z.y):g.moveTo(z.x,z.y)});if(cl)g.closePath()};
    const n=c.n;for(let i=0;i<n;i++){const j=(i+1)%n;path([c.P[i],c.P[j],OE.E[i],OE.S[i]],1);g.fillStyle=room.edges[i].tipo==='muro'?'#9a6a82':'#d9a9c0';g.fill()}
    path(c.P,1);g.fillStyle='#fdf3f8';g.fill();g.lineWidth=1.5;g.strokeStyle='#5a0a33';g.stroke();
    hit=[];
    cd.forEach(o=>{const s=opSegs(c,tt,o);if(!s)return;const on=o.id===sel;
      path(s.gap,1);g.fillStyle='#fff';g.fill();
      const a=X(s.m1),b=X(s.m2);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineWidth=on?8:5;g.strokeStyle=on?'#e65100':'#1565c0';g.lineCap='round';g.stroke();g.lineCap='butt';
      if(s.leaf){path(s.leaf);g.lineWidth=1.2;g.strokeStyle=on?'#e65100':'#555';g.stroke()}
      if(s.arc){path(s.arc);g.lineWidth=.8;g.strokeStyle=on?'#e65100':'#999';g.stroke()}
      const mid={x:(s.m1.x+s.m2.x)/2,y:(s.m1.y+s.m2.y)/2},z=X({x:mid.x+s.no.x*(s.t+14/K),y:mid.y+s.no.y*(s.t+14/K)});
      g.font='bold 13px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='#fff';const lb=opLab(o,map)+' · '+(o.w/100).toFixed(2).replace('.',',')+' m';g.strokeText(lb,z.x,z.y);g.fillStyle=on?'#e65100':'#1565c0';g.fillText(lb,z.x,z.y);
      hit.push({id:o.id,p:X(mid)})})}
  cv.onclick=ev=>{const r=cv.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;let best=null,bd=1e9;
    hit.forEach(h=>{const d=Math.hypot(h.p.x-x,h.p.y-y);if(d<bd){bd=d;best=h}});if(best&&bd<70){sel=best.id;cb(sel);draw()}};
  draw()}
function abrirEnlace(rid){
  const p=PL(),r=p.rooms.find(x=>x.id===rid);if(!r)return;
  const others=p.rooms.filter(x=>x.id!==rid);if(!others.length){toast('Hace falta otra habitación para enlazar');return}
  const lk=Object.assign({to:others[0].id,m:'none',ca:0,cb:0,d:0},r.link||{});if(!others.some(o=>o.id===lk.to))lk.to=others[0].id;
  const map=opLabelMap(p.rooms),nm=x=>x.nombre||'Habitación '+(p.rooms.indexOf(x)+1);
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:#0007;z-index:80;overflow:auto;padding:14px';document.body.appendChild(ov);
  const ops=(room,sel)=>(room.openings||[]).filter(o=>o.tipo!=='armario'&&!o.cid).map(o=>`<option value="${o.id}" ${o.id===sel?'selected':''}>${opLab(o,map)} · ${m2(o.w)} m · lado ${o.edge+1}</option>`).join('');
  const m2=x=>(x/100).toFixed(2).replace('.',',');
  const cand=room=>(room.openings||[]).filter(o=>o.tipo!=='armario'&&!o.cid);
  const eds=(room,sel)=>{const c=compute(room);return room.edges.map((e,i)=>`<option value="${i}" ${i===sel?'selected':''}>Lado ${i+1}${c.hasScale?' · '+fmtM(c.lens[i]):''}</option>`).join('')};
  const cor=sel=>`<option value="0" ${!sel?'selected':''}>Inicio del lado</option><option value="1" ${sel?'selected':''}>Fin del lado</option>`;
  function paint(){const A=others.find(x=>x.id===lk.to);let f='';
    if(lk.m==='door'){const ca=cand(A),cb=cand(r);
      f=(ca.length&&cb.length)?`<label>Toca la puerta en «${esc(nm(A))}»</label><div id="pkA"></div><label>Toca la misma puerta en «${esc(nm(r))}»</label><div id="pkB"></div><p class="mut">La puerta elegida se marca en naranja. Se alinean por el centro de la puerta.</p>`:'<p class="mut">Hace falta una puerta o ventana en cada habitación para enlazar por ahí.</p>'}
    else if(lk.m==='cota'){f=`<label>Lado de «${esc(nm(A))}» por el que se une</label><select id="enea">${eds(A,lk.ea)}</select><label>Esquina de ese lado desde la que mides</label><select id="enca">${cor(lk.ca)}</select>
      <label>Lado de «${esc(nm(r))}» que toca</label><select id="eneb">${eds(r,lk.eb)}</select><label>Esquina de ese lado que usas como referencia</label><select id="encb">${cor(lk.cb)}</select>
      <label>Cota entre esas dos esquinas, a lo largo de la pared (m)</label><input id="end" type="text" inputmode="decimal" value="${String(lk.d?lk.d/100:0).replace('.',',')}"><p class="mut">0 si están a ras. Positiva si la esquina de la nueva queda hacia dentro de la pared de la primera; negativa si sobresale.</p>`}
    ov.innerHTML=`<div class="card"><h3>Enlace de «${esc(nm(r))}»</h3><label>Se une a</label><select id="ento">${others.map(o=>`<option value="${o.id}" ${o.id===lk.to?'selected':''}>${esc(nm(o))}</option>`).join('')}</select>
      <label>Tipo de enlace</label><select id="enm"><option value="none" ${lk.m==='none'?'selected':''}>Sin enlazar (suelta)</option><option value="door" ${lk.m==='door'?'selected':''}>Por una puerta compartida</option><option value="cota" ${lk.m==='cota'?'selected':''}>Por una pared, con cota</option></select>${f}
      <div style="margin-top:10px"><button id="enok">Aceptar</button><button class="sec" id="enck">Cancelar</button></div></div>`;
    const g=id=>ov.querySelector(id);
    g('#ento').onchange=()=>{lk.to=g('#ento').value;lk.oa=lk.ob=null;paint()};g('#enm').onchange=()=>{lk.m=g('#enm').value;paint()};
    if(lk.m==='door'&&g('#pkA')){const ca=cand(A),cb=cand(r);
      if(!ca.some(o=>o.id===lk.oa))lk.oa=ca.length===1?ca[0].id:null;if(!cb.some(o=>o.id===lk.ob))lk.ob=cb.length===1?cb[0].id:null;
      mountPick(g('#pkA'),A,lk.oa,id=>{lk.oa=id},map);mountPick(g('#pkB'),r,lk.ob,id=>{lk.ob=id},map)}
    g('#enck').onclick=()=>ov.remove();
    g('#enok').onclick=()=>{
      if(lk.m==='none'){delete r.link;r.link={to:lk.to,m:'none'}}
      else if(lk.m==='door'){if(!lk.oa||!lk.ob){toast('Elige la puerta en las dos habitaciones');return}r.link={to:lk.to,m:'door',oa:lk.oa,ob:lk.ob};{const A=others.find(x=>x.id===lk.to),oA=(A.openings||[]).find(o=>o.id===lk.oa),oB=(r.openings||[]).find(o=>o.id===lk.ob);if(oA&&oB&&Math.abs(oA.w-oB.w)>.05){const c0=compute(r),L=c0.lens[oB.edge],ctr=oB.pos+oB.w/2;oB.w=oA.w;oB.pos=Math.max(0,Math.min(Math.max(0,L-oB.w),Math.round((ctr-oB.w/2)*10)/10));toast('Ancho de la puerta igualado a '+m2(oA.w)+' m')}}}
      else{const v=parseFloat(String(g('#end').value).replace(',','.'));if(!isFinite(v)){toast('Cota no válida');return}
        r.link={to:lk.to,m:'cota',ea:+g('#enea').value,ca:+g('#enca').value,eb:+g('#eneb').value,cb:+g('#encb').value,d:Math.abs(v)>=20?v:v*100}}
      save();ov.remove();render();toast(r.link.m==='none'?'Habitación sin enlazar':'Enlace guardado · mira «Ver planta completa»')}}
  paint()}

