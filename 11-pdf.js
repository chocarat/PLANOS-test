// PLANOS TEST · Generación del PDF
// ===== PDF =====
function latin(s){return String(s).replace(/[\\()]/g,m=>'\\'+m).replace(/[^\x20-\xFF]/g,'?')}
function roomPage(e,p,r,idx,tot,imgs){
  const c=compute(r);const W=595,H=842,cmpt=28.3465;let o='';
  const T=(txt,x,y,size,bold,center)=>{const w=center?txt.length*size*0.5/2:0;o+=`BT /${bold?'F2':'F1'} ${size} Tf ${(x-w).toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const st=S.studio||{};
  const lh=28;let xl=40,xr=555;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 802 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 802 cm /${im.name} Do Q\n`;xr-=10});
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,786,14,true);
  T((p.nombre||'Planta')+' · '+(r.nombre||'Habitación')+(r.ht!=null?'  (altura libre '+mG(r.ht)+' m)':''),40,770,12,true);
  const d=new Date();let l3='Fecha: '+(p.fecha?fmtF(p.fecha):d.toLocaleDateString('es-ES'));
  if(!c.hasScale){T(l3,40,756,10,false);T('Sin medidas: no se puede dibujar a escala.',40,500,12,false);return o}
  const tt=r.edges.map(espOf),OP=offsetPoly(c.P,tt),OE2=offEnds(c.P,tt);let minx=1e9,miny=1e9,maxx=-1e9,maxy=-1e9;c.P.concat(OP).forEach(q=>{minx=Math.min(minx,q.x);miny=Math.min(miny,q.y);maxx=Math.max(maxx,q.x);maxy=Math.max(maxy,q.y)});
  const aw=435,ah=450,fits=n=>(maxx-minx)*cmpt/n<=aw&&(maxy-miny)*cmpt/n<=ah;let N=500;
  const fx=+S.fmt.escala;if(fx&&fits(fx))N=fx;else for(const n of [10,20,25,50,75,100,125,150,200,250,300,400,500]){if(fits(n)){N=n;break}}
  T(l3+'    Escala 1:'+N+' (A4)',40,756,10,false);
  T('Superficie: '+(c.area/1e4).toFixed(2).replace('.',',')+' m²'+(c.hueA>0?' (descontados '+(c.hueA/1e4).toFixed(2).replace('.',',')+' m² de huecos)':'')+'   Perímetro: '+fmtM(c.perim)+(c.known?'   Error de cierre: '+c.err.toFixed(1).replace('.',',')+' cm':''),40,742,10,false);
  o+='0.79 0.28 0.5 RG 1 w 40 734 m 555 734 l S\n';
  const k=cmpt/N,ox=(W-(maxx-minx)*k)/2,oy=215+(ah-(maxy-miny)*k)/2;
  const X=q=>ox+(q.x-minx)*k,Y=q=>H-(oy+(q.y-miny)*k);
  for(let i=0;i<c.n;i++){const j=(i+1)%c.n,a=c.P[i],b=c.P[j],d=OE2.E[i],f=OE2.S[i];o+=(r.edges[i].tipo==='muro'?'0.25 g':'0.72 g')+`\n${X(a).toFixed(1)} ${Y(a).toFixed(1)} m ${X(b).toFixed(1)} ${Y(b).toFixed(1)} l ${X(d).toFixed(1)} ${Y(d).toFixed(1)} l ${X(f).toFixed(1)} ${Y(f).toFixed(1)} l h f\n`}
  o+='0.2 0.05 0.12 RG 2 w\n';c.P.forEach((q,i)=>o+=`${X(q).toFixed(1)} ${Y(q).toFixed(1)} ${i?'l':'m'}\n`);o+='h S\n0.2 0.05 0.12 rg\n';
  c.P.forEach(q=>o+=`${(X(q)-2).toFixed(1)} ${(Y(q)-2).toFixed(1)} 4 4 re f\n`);
  const LMAP=opLabelMap(p.rooms);
  (r.openings||[]).forEach(op=>{const g=c.hasScale?opSegs(c,tt,op,0.8/k):null;if(!g)return;const pl=pts=>pts.map((q,i)=>`${X(q).toFixed(1)} ${Y(q).toFixed(1)} ${i?'l':'m'}`).join('\n')+'\n';
    if(g.ar&&op.sn){o+=sanPdf(san(op,g.ar.rect),pl)}
    else if(g.ar){const A2=g.ar;o+='0.94 0.9 0.82 rg 0.2 0.05 0.12 RG 0.8 w\n'+pl(A2.rect)+'h B\n'+pl([A2.rect[0],A2.rect[2]])+'S\n'+pl([A2.rect[1],A2.rect[3]])+'S\n';
      A2.parts.forEach(pp=>{o+='0.72 g\n'+pl(pp)+'h B\n'});o+='0.2 0.05 0.12 rg\n';
      {const mx=(A2.rect[0].x+A2.rect[2].x)/2,my=(A2.rect[0].y+A2.rect[2].y)/2;T((op.w/100).toFixed(2).replace('.',','),X({x:mx,y:my}),Y({x:mx,y:my})-2.5,7,true,true)}}
    else{o+='1 g\n'+pl(g.gap)+'h f\n0.2 0.05 0.12 RG 0.8 w\n';g.jambs.forEach(j=>o+=pl(j)+'S\n')}
    if(g.ar){}else if((op.tipo==='ventana'||op.sub==='cext')){o+=(op.sub==='cext'?'0.35 0.04 0.2':'0.1 0.35 0.7')+' RG 0.6 w\n';g.lines.forEach(l=>o+=pl(l)+'S\n')}
    else if(g.pocket){o+='1 g\n'+pl(g.pocket)+'h f\n0.2 0.05 0.12 RG 0.4 w [2 1.5] 0 d\n'+pl(g.pocket)+'h S [] 0 d\n1 w\n'+pl(g.leaf)+'S\n'}
    else if(g.leaves){o+='0.2 0.05 0.12 RG 1 w\n';g.leaves.forEach(l=>o+=pl(l)+'S\n');o+='0.4 G 0.5 w\n';g.arcs.forEach(a=>o+=pl(a)+'S\n')}
    else if(g.leaf){o+='0.2 0.05 0.12 RG 1 w\n'+pl(g.leaf)+'S\n0.4 G 0.5 w\n'+pl(g.arc)+'S\n'}
    {const lq={x:g.A.x+g.d.x*(g.pos+g.w/2)+g.no.x*(g.t+7/k),y:g.A.y+g.d.y*(g.pos+g.w/2)+g.no.y*(g.t+7/k)},lb=opLab(op,LMAP);o+='0.2 0.05 0.12 rg\n';T(lb,X(lq),Y(lq)-2.5,7,true,true)}
    o+='0.2 0.05 0.12 rg\n'});
  const circ=(cx,cy,r)=>{const z=.5523*r,f=n=>n.toFixed(1);return `${f(cx+r)} ${f(cy)} m ${f(cx+r)} ${f(cy+z)} ${f(cx+z)} ${f(cy+r)} ${f(cx)} ${f(cy+r)} c ${f(cx-z)} ${f(cy+r)} ${f(cx-r)} ${f(cy+z)} ${f(cx-r)} ${f(cy)} c ${f(cx-r)} ${f(cy-z)} ${f(cx-z)} ${f(cy-r)} ${f(cx)} ${f(cy-r)} c ${f(cx+z)} ${f(cy-r)} ${f(cx+r)} ${f(cy-z)} ${f(cx+r)} ${f(cy)} c h\n`};
  (r.pilares||[]).forEach(pl=>{if(!c.hasScale)return;const g=solvePil(c,pl);
    o+='0.5 G 0.5 w\n';g.dims.forEach(dm=>{o+=`${X(dm.a).toFixed(1)} ${Y(dm.a).toFixed(1)} m ${X(dm.b).toFixed(1)} ${Y(dm.b).toFixed(1)} l S\n0.35 g\n`;T((dm.d/100).toFixed(2).replace('.',','),(X(dm.a)+X(dm.b))/2+3,(Y(dm.a)+Y(dm.b))/2+3,7,false);o+='0 g\n'});
    const ccx=X({x:g.cx,y:g.cy}),ccy=Y({x:g.cx,y:g.cy}),rp=pl.w/2*k;
    o+='0.2 g\n'+(pl.rd?circ(ccx,ccy,rp)+'f\n':g.corners.map((q,i)=>`${X(q).toFixed(1)} ${Y(q).toFixed(1)} ${i?'l':'m'}`).join('\n')+'\nh f\n')+'0.2 0.05 0.12 rg\n';
    if(pl.rd)T('Ø'+String(Math.round(pl.w*10)/10).replace('.',','),ccx,ccy+rp+3,7,false,true)});
  (r.huecos||[]).forEach(h=>{if(!c.hasScale)return;const g=hueGeo(c,h),z=huePdf(g,h,X,Y);o+=z.s;z.txt.forEach(a=>T(a[0],a[1],a[2],a[3],a[4],a[5]));o+='0.2 0.05 0.12 rg 0.2 0.05 0.12 RG\n'});
  (r.tramos||[]).forEach(t=>{if(!c.hasScale)return;const z=trPdf(t,X,Y);o+=z.s;z.txt.forEach(a=>T(a[0],a[1],a[2],a[3],a[4],a[5]))});
  if(!r.nOff)o+=notePdf(r.notes,X,Y);
  let cx=0,cy=0;c.P.forEach(q=>{cx+=X(q);cy+=Y(q)});cx/=c.n;cy/=c.n;
  const OB=[],PLC=mkPlacer(OB);
  (r.openings||[]).forEach(op=>{const g=c.hasScale?opSegs(c,tt,op,0.8/k):null;if(!g)return;const sp=opShapePts(g).map(z=>({x:X(z),y:Y(z)}));if(sp.length)OB.push(bboxOf(sp));
    if(!g.ar){const lq={x:g.A.x+g.d.x*(g.pos+g.w/2)+g.no.x*(g.t+7/k),y:g.A.y+g.d.y*(g.pos+g.w/2)+g.no.y*(g.t+7/k)},lw=opLab(op,LMAP).length*3.5+2;OB.push({a:X(lq)-lw/2,c:X(lq)+lw/2,b:Y(lq)-4.5,d:Y(lq)+4.5})}});
  (r.pilares||[]).forEach(pl=>{if(!c.hasScale)return;const g=solvePil(c,pl);OB.push(bboxOf(g.corners.map(z=>({x:X(z),y:Y(z)}))));g.dims.forEach(dm=>OB.push({a:(X(dm.a)+X(dm.b))/2-4,c:(X(dm.a)+X(dm.b))/2+16,b:(Y(dm.a)+Y(dm.b))/2-2,d:(Y(dm.a)+Y(dm.b))/2+9}))});
  (r.tramos||[]).forEach(t=>{if(c.hasScale)OB.push(bboxOf(trGeo(t).pts.map(z=>({x:X(z),y:Y(z)}))))});
  (r.huecos||[]).forEach(h=>{if(!c.hasScale)return;const g=hueGeo(c,h);OB.push(bboxOf(g.pts.map(z=>({x:X(z),y:Y(z)}))));g.dims.forEach(dm=>OB.push({a:(X(dm.a)+X(dm.b))/2-4,c:(X(dm.a)+X(dm.b))/2+16,b:(Y(dm.a)+Y(dm.b))/2-2,d:(Y(dm.a)+Y(dm.b))/2+9}))});
  for(let i=0;i<c.n;i++){const a=c.P[i],b=c.P[(i+1)%c.n];const ax=X(a),ay=Y(a),bx=X(b),by=Y(b);const fr=edgeLabelFrac(c,i,r.openings),mx=ax+(bx-ax)*fr,my=ay+(by-ay)*fr;let nx=-(by-ay),ny=bx-ax;const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
    if((mx-cx)*nx+(my-cy)*ny<0){nx=-nx;ny=-ny}
    const fs=[fr,.5,.3,.7,.2,.8,.12,.88].filter((v,q,ar)=>ar.indexOf(v)===q),cds=[];
    [1,-1].forEach(sg=>fs.forEach(f=>{const dd=sg>0?16+tt[i]*k:10;cds.push({x:ax+(bx-ax)*f+nx*sg*dd,y:ay+(by-ay)*f+ny*sg*dd})}));
    const tx=(c.est[i]?'~':'')+fmtM(c.lens[i]),pt=PLC(tx,9,cds);T(tx,pt.x,pt.y-3,9,false,true)}
  (r.longs||[]).forEach(lg=>{const g=longGeom(c,lg);if(!g)return;const a={x:X(g.p1),y:Y(g.p1)},b={x:X(g.p2),y:Y(g.p2)};
    o+=`0.6 G 0.6 w [3 2] 0 d ${a.x.toFixed(1)} ${a.y.toFixed(1)} m ${b.x.toFixed(1)} ${b.y.toFixed(1)} l S [] 0 d\n0.45 g\n`;T(fmtM(lg.cm),(a.x+b.x)/2+6,(a.y+b.y)/2,8,false);o+='0 g\n'});
  if(c.hasScale)(r.dets||[]).forEach(d=>{const cx=X(d),cy=Y(d);o+='0.79 0.28 0.5 rg 0.2 0.05 0.12 RG 0.6 w\n'+circ(cx,cy,6.2)+'B\n1 g\n';T(String(d.n),cx,cy-2.5,7,true,true);o+='0.2 0.05 0.12 rg\n'});
  o+='0 g\n';const bl=100*k;o+=`0.2 0.05 0.12 RG 1 w 40 100 m ${(40+bl).toFixed(1)} 100 l S\n`;T('1 m',40,104,8,false);T('Espesores: muro '+espDef('muro')+' cm (oscuro) · tabique '+espDef('tab')+' cm (claro) · cotas interiores',200,104,8,false);
  if(cntAll(r,opLabelMap(p.rooms)))T('Huecos, pilares y escaleras: '+cntAll(r,opLabelMap(p.rooms)),40,88,8,false);
  T('Croquis de campo. Medidas tomadas con distanciómetro láser.'+(c.est.some(Boolean)?' Lados con ~ estimados.':''),40,76,8,false);
  if(st.firmante)T(st.firmante,40,64,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,52,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,40,7,false);
  return o}

function conjPage(e,p,cj,idx,tot,imgs){
  const W=595,H=842,cmpt=28.3465;let o='';
  const T=(txt,x,y,size,bold,center)=>{const w=center?txt.length*size*0.5/2:0;o+=`BT /${bold?'F2':'F1'} ${size} Tf ${(x-w).toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const st=S.studio||{},lh=28;let xl=40,xr=555;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 802 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 802 cm /${im.name} Do Q\n`;xr-=10});
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,786,14,true);
  T((p.nombre||'Planta')+' · '+cj.nombre,40,770,12,true);
  const gs=cj.rooms.map(rm=>{const g=conjG(rm);return {rm,g,P:g.c.P,O:offsetPoly(g.c.P,g.tt),S:offEnds(g.c.P,g.tt).S,E:offEnds(g.c.P,g.tt).E}});
  const d=new Date(),l3='Fecha: '+(p.fecha?fmtF(p.fecha):d.toLocaleDateString('es-ES')),m2s=x=>(x/1e4).toFixed(2).replace('.',',');
  let minx=1e9,miny=1e9,maxx=-1e9,maxy=-1e9;gs.forEach(x=>x.P.concat(x.O).forEach(z=>{minx=Math.min(minx,z.x);miny=Math.min(miny,z.y);maxx=Math.max(maxx,z.x);maxy=Math.max(maxy,z.y)}));
  const shG=cj.cotas!=='hab',shH=cj.cotas==='hab'||cj.cotas==='ambas',mg=shG?64:0,aw=515-mg,ah=582-mg,fits=n=>(maxx-minx)*cmpt/n<=aw&&(maxy-miny)*cmpt/n<=ah;let N=500;
  const fx=+S.fmt.escala;if(fx&&fits(fx))N=fx;else for(const n of [20,25,50,75,100,125,150,200,250,300,400,500,750,1000]){if(fits(n)){N=n;break}}
  T(l3+'    Escala 1:'+N+' (A4)',40,756,10,false);
  {const u=rd2(gs.reduce((a,x)=>a+m2r(x.g.c.area),0)),es=rd2(gs.reduce((a,x)=>a+(x.rm.huecos||[]).reduce((b,h)=>b+(h.tipo==='e'?m2r(hueGeo(null,h).area):0),0),0));T('Superficie útil total: '+fm2(u)+' m²'+(es>0?' + escaleras '+fm2(es)+' m² = '+fm2(rd2(u+es))+' m²':'')+'   Habitaciones: '+gs.length,40,742,10,false)}
  o+='0.79 0.28 0.5 RG 1 w 40 734 m 555 734 l S\n';
  const k=cmpt/N,ox=(W-(maxx-minx)*k)/2,oy=120+mg/2+(ah-(maxy-miny)*k)/2,X=z=>ox+(z.x-minx)*k,Y=z=>H-(oy+(z.y-miny)*k);
  const pl=pts=>pts.map((z,i)=>`${X(z).toFixed(1)} ${Y(z).toFixed(1)} ${i?'l':'m'}`).join('\n')+'\n';
  gs.forEach(x=>{const n=x.P.length;for(let i=0;i<n;i++){const j=(i+1)%n;o+=(x.rm.edges[i].tipo==='muro'?'0.25 g':'0.72 g')+'\n'+pl([x.P[i],x.P[j],x.E[i],x.S[i]])+'h f\n'}});
  gs.forEach(x=>{o+='1 g\n'+pl(x.P)+'h f\n0.2 0.05 0.12 RG 1.5 w\n'+pl(x.P)+'h S\n'});
  o+='0.2 0.05 0.12 rg\n';
  const LMAP=opLabelMap(p.rooms);
  const circ=(cx,cy,r)=>{const z=.5523*r,f=n=>n.toFixed(1);return `${f(cx+r)} ${f(cy)} m ${f(cx+r)} ${f(cy+z)} ${f(cx+z)} ${f(cy+r)} ${f(cx)} ${f(cy+r)} c ${f(cx-z)} ${f(cy+r)} ${f(cx-r)} ${f(cy+z)} ${f(cx-r)} ${f(cy)} c ${f(cx-r)} ${f(cy-z)} ${f(cx-z)} ${f(cy-r)} ${f(cx)} ${f(cy-r)} c ${f(cx+z)} ${f(cy-r)} ${f(cx+r)} ${f(cy-z)} ${f(cx+r)} ${f(cy)} c h\n`};
  const OB=[],PLC=mkPlacer(OB);
  gs.forEach(x=>{const c=x.g.c,tt=x.g.tt;
    (x.g.r.openings||[]).forEach(op=>{const s=opSegs(c,tt,op,0.8/k);if(!s)return;
      const sp=opShapePts(s).map(z=>({x:X(z),y:Y(z)}));if(sp.length)OB.push(bboxOf(sp));
      if(!op.dup&&!op.cid&&!s.ar){const lq={x:s.A.x+s.d.x*(s.pos+s.w/2)+s.no.x*(s.t+7/k),y:s.A.y+s.d.y*(s.pos+s.w/2)+s.no.y*(s.t+7/k)},lw=opLab(op,LMAP).length*3.5+2;OB.push({a:X(lq)-lw/2,c:X(lq)+lw/2,b:Y(lq)-4.5,d:Y(lq)+4.5})}});
    (x.g.r.pilares||[]).forEach(pp=>{const q=solvePil(c,pp);OB.push(bboxOf(q.corners.map(z=>({x:X(z),y:Y(z)}))))});
    (x.g.r.tramos||[]).forEach(t=>{OB.push(bboxOf(trGeo(t).pts.map(z=>({x:X(z),y:Y(z)}))))});
    (x.g.r.huecos||[]).forEach(h=>{const g=hueGeo(c,h);OB.push(bboxOf(g.pts.map(z=>({x:X(z),y:Y(z)}))))});
    {let cx=0,cy=0;x.P.forEach(z=>{cx+=X(z);cy+=Y(z)});cx/=c.n;cy/=c.n;const nmL=(x.rm.nombre||'Habitación').length*4+2,arL=(m2s(c.area)+' m²').length*3.5+2;
      OB.push({a:cx-nmL/2,c:cx+nmL/2,b:cy-6,d:cy+6},{a:cx-arL/2,c:cx+arL/2,b:cy+2,d:cy+12})}});
  gs.forEach(x=>{const c=x.g.c,tt=x.g.tt;
    (x.g.r.openings||[]).forEach(op=>{const s=opSegs(c,tt,op,0.8/k);if(!s)return;
      if(s.ar&&op.sn){o+=sanPdf(san(op,s.ar.rect),pl)}
      else if(s.ar){const A2=s.ar;o+='0.94 0.9 0.82 rg 0.2 0.05 0.12 RG 0.8 w\n'+pl(A2.rect)+'h B\n'+pl([A2.rect[0],A2.rect[2]])+'S\n'+pl([A2.rect[1],A2.rect[3]])+'S\n';A2.parts.forEach(pp=>{o+='0.72 g\n'+pl(pp)+'h B\n'});o+='0.2 0.05 0.12 rg\n'}
      else{o+='1 g\n'+pl(s.gap)+'h f\n0.2 0.05 0.12 RG 0.8 w\n';s.jambs.forEach(j=>o+=pl(j)+'S\n')}
      if(s.ar){}else if((op.tipo==='ventana'||op.sub==='cext')){o+=(op.sub==='cext'?'0.35 0.04 0.2':'0.1 0.35 0.7')+' RG 0.6 w\n';s.lines.forEach(l=>o+=pl(l)+'S\n')}
      else if(!op.dup){
        if(s.pocket){o+='1 g\n'+pl(s.pocket)+'h f\n0.2 0.05 0.12 RG 0.4 w [2 1.5] 0 d\n'+pl(s.pocket)+'h S [] 0 d\n1 w\n'+pl(s.leaf)+'S\n'}
        else if(s.leaves){o+='0.2 0.05 0.12 RG 1 w\n';s.leaves.forEach(l=>o+=pl(l)+'S\n');o+='0.4 G 0.5 w\n';s.arcs.forEach(a=>o+=pl(a)+'S\n')}
        else if(s.leaf){o+='0.2 0.05 0.12 RG 1 w\n'+pl(s.leaf)+'S\n0.4 G 0.5 w\n'+pl(s.arc)+'S\n'}}
      if(!op.dup&&!op.cid&&!s.ar){const lq={x:s.A.x+s.d.x*(s.pos+s.w/2)+s.no.x*(s.t+7/k),y:s.A.y+s.d.y*(s.pos+s.w/2)+s.no.y*(s.t+7/k)};o+='0.2 0.05 0.12 rg\n';T(opLab(op,LMAP),X(lq),Y(lq)-2.5,7,true,true)}
      o+='0.2 0.05 0.12 rg\n'});
    (x.g.r.pilares||[]).forEach(pp=>{const q=solvePil(c,pp),ccx=X({x:q.cx,y:q.cy}),ccy=Y({x:q.cx,y:q.cy});
      o+='0.2 g\n'+(pp.rd?circ(ccx,ccy,pp.w/2*k)+'f\n':pl(q.corners)+'h f\n')+'0.2 0.05 0.12 rg\n'});
    (x.g.r.tramos||[]).forEach(t=>{const z=trPdf(t,X,Y);o+=z.s;z.txt.forEach(a=>T(a[0],a[1],a[2],a[3],a[4],a[5]))});
    (x.g.r.huecos||[]).forEach(h=>{const g=hueGeo(c,h),z=huePdf(g,h,X,Y);o+=z.s;z.txt.forEach(a=>T(a[0],a[1],a[2],a[3],a[4],a[5]));o+='0.2 0.05 0.12 rg 0.2 0.05 0.12 RG\n'});
    let cx=0,cy=0;x.P.forEach(z=>{cx+=X(z);cy+=Y(z)});cx/=c.n;cy/=c.n;
    if(shH)for(let i=0;i<c.n;i++){const a=x.P[i],b=x.P[(i+1)%c.n],L=c.lens[i];if(L*k<16)continue;const ax=X(a),ay=Y(a),bx=X(b),by=Y(b),fr=edgeLabelFrac(c,i,x.g.r.openings),mx0=ax+(bx-ax)*fr,my0=ay+(by-ay)*fr;let nx=-(by-ay),ny=bx-ax;const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;
      if((mx0-cx)*nx+(my0-cy)*ny<0){nx=-nx;ny=-ny}
      const fs=[fr,.5,.3,.7,.2,.8,.12,.88].filter((v,q,ar)=>ar.indexOf(v)===q),cds=[];
      [-1,1].forEach(sg=>fs.forEach(f=>{const dd=sg<0?7:10+tt[i]*k;cds.push({x:ax+(bx-ax)*f+nx*sg*dd,y:ay+(by-ay)*f+ny*sg*dd})}));
      const tx=fmtM(L),pt=PLC(tx,6.5,cds);T(tx,pt.x,pt.y-2.5,6.5,false,true)}
    o+='0.2 0.05 0.12 rg\n';T(x.rm.nombre||'Habitación',cx,cy+3,8,true,true);T(m2s(c.area)+' m²',cx,cy-6,7,false,true)});
  if(shG)o+=cotasGenPdf(gs,X,Y,{minx,miny,maxx,maxy});
  if(!cj.nOff)o+=notePdf(cj.notes,X,Y);
  o+='0 g\n';const bl=100*k;o+=`0.2 0.05 0.12 RG 1 w 40 100 m ${(40+bl).toFixed(1)} 100 l S\n`;T('1 m',40,104,8,false);T('Espesores: muro (oscuro) · tabique (claro) · '+(shG?(shH?'cotas generales (cara interior) y por habitación':'cotas generales a cara interior, en m'):'cotas interiores')+'',200,104,8,false);
  const wrap=(s,n)=>{const out=[];let l='';String(s).split(' ').forEach(w=>{if((l+' '+w).length>n&&l){out.push(l);l=w}else l=l?l+' '+w:w});if(l)out.push(l);return out};
  const hu=[];cj.rooms.forEach(rm=>(rm.openings||[]).forEach(op=>{if(!op.dup)hu.push(op)}));
  const hp=[cntOps(hu,LMAP),cntPil([].concat(...cj.rooms.map(rm=>rm.pilares||[]))),cntHue([].concat(...cj.rooms.map(rm=>rm.huecos||[])))].filter(Boolean).join(' · ');
  wrap('Superficies: '+gs.map(x=>(x.rm.nombre||'Hab.')+' '+m2s(x.g.c.area)+' m²').join(' · '),115).slice(0,2).forEach((l,i)=>T(l,40,128-i*9,7.5,false));
  if(hp)wrap('Huecos, pilares y escaleras (los compartidos cuentan una vez): '+hp,115).slice(0,2).forEach((l,i)=>T(l,40,88-i*8,8,false));
  T('Croquis de campo. Medidas tomadas con distanciómetro láser. Planta conjunta compuesta a partir de las fichas de cada habitación.',40,72,7,false);
  if(st.firmante)T(st.firmante,40,63,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,52,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,40,7,false);
  return o}

const TIPON={AR:'Armario',P:'Puerta abatible',PC:'Puerta corredera',PE:'Corredera exterior',PD:'Puerta doble',H:'Hueco sin carpintería',V:'Ventana',VE:'Ventana en esquina'};
function carpData(plantas){const out=[];
  plantas.forEach(p=>{const map=opLabelMap(p.rooms),g={};let nP=0,nV=0,nA=0,nH=0;
    p.rooms.forEach((r,ri)=>{(r.openings||[]).forEach(o=>{if(o.tipo==='armario'&&o.sn)return;if(o.cid&&o.cs!=='e')return;
      if(r.link&&r.link.m==='door'&&r.link.ob===o.id)return;
      const pre=opPre(o);if(!TIPON[pre])return;const lab=opLab(o,map),vt=o.tipo==='ventana';
      const ar=o.tipo==='armario',cx=o.sub==='cext',dh=o.sub==='doble'&&o.w1>0?o.w1:0,k=[lab,vt?o.alt:'',vt?opAlf(o):'',(vt||cx)?o.per:'',ar?o.d:'',cx?o.nh||2:'',dh].join('|');
      const x=g[k]=g[k]||{lab,pre,w:Math.round(o.tot||o.w),alt:o.tipo==='armario'?null:opAlt(o),alf:vt?opAlf(o):null,per:vt?o.per:(cx?!!o.per:null),nh:cx?(o.nh||2):null,hj:dh?mG(dh)+'+'+mG(o.w-dh):null,vt,ar,d:ar?(o.d||60):null,n:0,hab:[]};
      x.n++;const nm=r.nombre||('Hab. '+(ri+1));if(x.hab.indexOf(nm)<0)x.hab.push(nm);if(vt)nV++;else if(ar)nA++;else if(o.sub==='hueco')nH++;else nP++})});
    const key=l=>{const m=l.match(/^([A-Z]+)(\d+)(?:\.(\d+))?p?$/);return m?OPRE.indexOf(m[1])*1000+(+m[2])+(m[3]?+m[3]/100:0)+(/p$/.test(l)?.001:0):9999};
    const rows=Object.keys(g).map(k=>g[k]).sort((a,b)=>key(a.lab)-key(b.lab)||(a.alt||0)-(b.alt||0)||(a.alf||0)-(b.alf||0));
    if(rows.length)out.push({p,rows,nP,nV,nA,nH})});
  return out}
function carpChunks(plantas){const data=carpData(plantas),chunks=[];let cur=[],y=700;
  const lines=h=>{const a=[];let l='';h.join(', ').split(' ').forEach(w=>{if((l+' '+w).trim().length>44){a.push(l.trim());l=w}else l=(l+' '+w)});if(l.trim())a.push(l.trim());return a};
  const push=(it,hgt)=>{if(y-hgt<110){chunks.push(cur);cur=[];y=700}cur.push(it);y-=hgt};
  data.forEach(d=>{push({h:d.p.nombre||'Planta',sum:d.nP+(d.nP===1?' puerta':' puertas')+' · '+d.nV+(d.nV===1?' ventana':' ventanas')+(d.nA?' · '+d.nA+(d.nA===1?' armario':' armarios'):'')+(d.nH?' · '+d.nH+(d.nH===1?' hueco':' huecos'):'')},24);
    d.rows.forEach(r=>{const ln=lines(r.hab);push({r,ln},Math.max(1,ln.length)*9+5)})});
  if(cur.length)chunks.push(cur);return chunks}
function tablaPage(e,p0,ch,idx,tot,imgs,k){
  const W=595,H=842;let o='';
  const T=(txt,x,y,size,bold,center)=>{const w=center?txt.length*size*0.5/2:0;o+=`BT /${bold?'F2':'F1'} ${size} Tf ${(x-w).toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const st=S.studio||{};const lh=28;let xl=40,xr=555;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 802 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 802 cm /${im.name} Do Q\n`;xr-=10});
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,786,14,true);
  T('Resumen de carpinterías'+(k?' (continuación)':''),40,770,12,true);
  T('Fecha: '+new Date().toLocaleDateString('es-ES'),40,756,10,false);
  o+='0.79 0.28 0.5 RG 1 w 40 734 m 555 734 l S\n';
  const X=[40,76,176,212,250,306,350,378];
  const hd=['Cód.','Tipo','Ancho','Alto','Antepecho','Persiana','Uds.','Habitaciones'];
  hd.forEach((h,i)=>T(h,X[i],718,8,true));o+='0.3 G 0.5 w 40 713 m 555 713 l S\n';
  let y=702;
  ch.forEach(it=>{
    if(it.h!==undefined){T(it.h,40,y-8,9,true);T(it.sum,300,y-8,8,false);y-=14;o+='0.7 G 0.4 w 40 '+(y+2).toFixed(1)+' m 555 '+(y+2).toFixed(1)+' l S\n';y-=10;return}
    const r=it.r,v=r.vt;
    T(r.lab,X[0],y-6,8,true);T(TIPON[r.pre]+(r.ar?' (fondo '+mG(r.d)+')':'')+(r.nh?' ('+r.nh+' h.)':'')+(r.hj?' ('+r.hj+')':''),X[1],y-6,8,false);T(mG(r.w),X[2],y-6,8,false);
    T(r.alt!=null?mG(r.alt):'-',X[3],y-6,8,false);T(v&&r.alf!=null?mG(r.alf):'-',X[4],y-6,8,false);
    T(r.per==null?'-':(r.per?'Sí':'No'),X[5],y-6,8,false);T(String(r.n),X[6],y-6,8,true);
    it.ln.forEach((l,i)=>T(l,X[7],y-6-i*9,8,false));
    const hh=Math.max(1,it.ln.length)*9+5;y-=hh;o+='0.88 G 0.3 w 40 '+(y+2).toFixed(1)+' m 555 '+(y+2).toFixed(1)+' l S\n'});
  o+='0 g\n';
  T('Medidas en metros. Códigos iguales a los de los planos. Los huecos compartidos entre habitaciones cuentan una vez.',40,96,7,false);T('Alto = alto del hueco; antepecho = altura del alféizar. Ref. V1.1, V1.2: varía alto, antepecho o nº de hojas; p = con persiana. PE = corredera exterior (h. = hojas).',40,87,7,false);
  if(st.firmante)T(st.firmante,40,64,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,52,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,40,7,false);
  return o}
function supChunks(plantas){const pls=plantas.filter(p=>p.rooms&&p.rooms.length);if(!pls.length)return [];
  const items=[];let tU=0,tE=0;
  pls.forEach(p=>{const q=supPlanta(p);tU+=q.util;tE+=q.esc;
    items.push({k:'h',t:p.nombre||'Planta',g:24});
    q.rooms.forEach(x=>items.push({k:'r',t:x.nm,v:x.v==null?'sin medir':fm2(x.v)+' m²',g:12}));
    q.escs.forEach(x=>items.push({k:'r',t:x.nm,v:fm2(x.v)+' m²',g:12}));
    items.push({k:'s',t:'Superficie útil de la planta'+(q.esc>0?' (sin escaleras)':''),v:fm2(q.util)+' m²',g:14});
    if(q.esc>0){items.push({k:'s',t:'Escaleras',v:fm2(q.esc)+' m²',g:13});items.push({k:'S',t:'Total planta (útil + escaleras)',v:fm2(rd2(q.util+q.esc))+' m²',g:18})}
    if(q.hf>0)items.push({k:'n',t:'Huecos de forjado descontados (no computan): '+fm2(q.hf)+' m²',g:12})});
  if(pls.length>1){items.push({k:'h',t:'Total vivienda',g:24});
    items.push({k:'s',t:'Superficie útil total'+(tE>0?' (sin escaleras)':''),v:fm2(rd2(tU))+' m²',g:14});
    if(tE>0){items.push({k:'s',t:'Escaleras',v:fm2(rd2(tE))+' m²',g:13});items.push({k:'S',t:'TOTAL VIVIENDA (útil + escaleras)',v:fm2(rd2(tU+tE))+' m²',g:18})}
    else items.push({k:'S',t:'TOTAL VIVIENDA',v:fm2(rd2(tU))+' m²',g:18})}
  const chunks=[];let cur=[],y=700;
  items.forEach(it=>{const need=it.k==='h'?it.g+40:it.g;if(y-need<110){chunks.push(cur);cur=[];y=700}cur.push(it);y-=it.g});
  if(cur.length)chunks.push(cur);return chunks}
function supPage(e,ch,idx,tot,imgs,k){
  const W=595,H=842;let o='';
  const T=(txt,x,y,size,bold,center)=>{const w=center?txt.length*size*0.5/2:0;o+=`BT /${bold?'F2':'F1'} ${size} Tf ${(x-w).toFixed(1)} ${y.toFixed(1)} Td (${latin(txt)}) Tj ET\n`};
  const TR=(txt,size,y,bold)=>T(txt,555-String(txt).length*size*0.53,y,size,bold,false);
  const st=S.studio||{};const lh=28;let xl=40,xr=555;
  imgs.forEach(im=>{const w=lh*im.w/im.h;if(im.side==='L'){o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xl} 802 cm /${im.name} Do Q\n`;xl+=w+10}});
  imgs.filter(im=>im.side==='R').reverse().forEach(im=>{const w=lh*im.w/im.h;xr-=w;o+=`q ${w.toFixed(1)} 0 0 ${lh} ${xr.toFixed(1)} 802 cm /${im.name} Do Q\n`;xr-=10});
  T('PLANOS · '+(e.nombre||dirCorta(e)||'Expediente'),40,786,14,true);
  T('Resumen de superficies'+(k?' (continuación)':''),40,770,12,true);
  T('Fecha: '+new Date().toLocaleDateString('es-ES'),40,756,10,false);
  o+='0.79 0.28 0.5 RG 1 w 40 734 m 555 734 l S\n';
  let y=712;
  ch.forEach(it=>{
    if(it.k==='h'){T(it.t,40,y-8,10,true);y-=14;o+='0.7 G 0.4 w 40 '+(y+2).toFixed(1)+' m 555 '+(y+2).toFixed(1)+' l S\n';y-=10;return}
    if(it.k==='r'){T(it.t,52,y-6,8,false);TR(it.v,8,y-6,false);y-=12;return}
    if(it.k==='n'){T(it.t,52,y-6,7,false);y-=12;return}
    if(it.k==='s'){o+='0.88 G 0.3 w 300 '+(y+4).toFixed(1)+' m 555 '+(y+4).toFixed(1)+' l S\n';T(it.t,52,y-7,8,true);TR(it.v,8,y-7,true);y-=it.g;return}
    o+='0.3 G 0.6 w 300 '+(y+6).toFixed(1)+' m 555 '+(y+6).toFixed(1)+' l S\n';T(it.t,52,y-8,9,true);TR(it.v,9,y-8,true);y-=it.g});
  o+='0 g\n';
  T('Superficies en m². Superficie útil = suma de los recintos, una vez descontadas escaleras y huecos de forjado; las escaleras se suman aparte en el total.',40,96,7,false);
  T('Las habitaciones sin medir o sin cerrar no computan. Los huecos de forjado se descuentan pero no se suman al total.',40,87,7,false);
  if(st.firmante)T(st.firmante,40,64,8,false);
  const ct=[st.nombre,...String(st.lineas||'').split('\n')].map(s=>String(s||'').trim()).filter(Boolean).join(' · ');
  if(ct)T(ct,40,52,7,false);T('PLANOS v'+VERSION+' · Página '+idx+' de '+tot,40,40,7,false);
  return o}
function buildPDF(pages,imgs){
  const W=595,H=842,objs=['<< /Type /Catalog /Pages 2 0 R >>',null,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  const xo=[];imgs.forEach(im=>{objs.push(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bin.length} >>\nstream\n${im.bin}\nendstream`);xo.push(`/${im.name} ${objs.length} 0 R`)});
  const kids=[];pages.forEach(o=>{const pi=objs.length+1,ci=pi+1;kids.push(pi+' 0 R');
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${o.startsWith('%LAND')?H:W} ${o.startsWith('%LAND')?W:H}] /Contents ${ci} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${xo.join(' ')} >> >> >>`);
    objs.push(`<< /Length ${o.length} >>\nstream\n${o}endstream`)});
  objs[1]=`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`;
  let out='%PDF-1.4\n';const offs=[];objs.forEach((s,i)=>{offs.push(out.length);out+=`${i+1} 0 obj\n${s}\nendobj\n`});
  const xr=out.length;out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+offs.map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const u8=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u8[i]=out.charCodeAt(i)&255;return new Blob([u8],{type:'application/pdf'})}
function logoImgs(e){const L=[];let n=0;const add=(j,w,h,side)=>{if(!j)return;try{L.push({name:'Im'+(++n),bin:atob(j.split(',')[1]),w,h,side})}catch(_){}};
  add(S.studio.logoJ,S.studio.lw,S.studio.lh,'L');(e.logos||[]).forEach(l=>add(l.j,l.w,l.h,'R'));return L}
async function generarPDF(id,btn,onlyId){const t=btn.textContent;btn.textContent='Generando…';
  try{const e=await fullOf(id);if(!e){alert('No se encuentran los datos de este expediente.');return}DEFX=e;
    const items=[];e.plantas.filter(p=>!onlyId||p.id===onlyId).forEach(p=>{(p.conjs||[]).filter(c=>c.pdf!==false&&c.rooms.length).forEach(c=>items.push([p,c,1]));p.rooms.forEach(r=>items.push([p,r,0]));(p.fichas||[]).forEach(f=>items.push([p,f,4]))});
    if(!items.length){alert('No hay habitaciones croquizadas todavía.');return}
    const imgs=logoImgs(e);
    if(items.some(it=>it[2]===4&&it[1].foto)){if(DIR)await permisoDir();for(const it of items){if(it[2]===4&&it[1].foto){btn.textContent='Fotocroquis…';FCIM.set(it[1],await fcPdfImg(e,it[1],imgs,imgs.length+1))}}}
    const nPh=items.reduce((a,it)=>a+(it[2]===0&&it[1].fotos&&it[1].fotos.length&&it[1].fpdf!==false?it[1].fotos.length:0),0);
    let all=items;
    const nDet=items.reduce((a,it)=>a+(it[2]===0?(it[1].dets||[]).length:0),0);
    if(nPh||nDet){if(DIR)await permisoDir();all=[];let c=0;const nT=nPh+nDet;
      for(const it of items){all.push(it);const p=it[0],r=it[1];if(it[2]!==0)continue;
        const ds=r.dets||[];
        if(ds.length){const list=[];for(const d of ds){btn.textContent='Fotos '+(++c)+'/'+nT;list.push({d,im:d.f?await fotoThumb(e,{f:d.f},imgs,imgs.length+1):null})}
          const np=Math.ceil(list.length/6);for(let k=0;k<np;k++)all.push([p,r,3,list.slice(k*6,k*6+6),k,np,list.length])}
        if(!r.fotos||!r.fotos.length||r.fpdf===false)continue;
        const list=[];for(const f of r.fotos){btn.textContent='Fotos '+(++c)+'/'+nT;list.push({f,im:await fotoThumb(e,f,imgs,imgs.length+1)})}
        const np=Math.ceil(list.length/12);for(let k=0;k<np;k++)all.push([p,r,2,list.slice(k*12,k*12+12),k,np,list.length])}}
    const pfl=e.plantas.filter(p=>!onlyId||p.id===onlyId),sch=supChunks(pfl),tch=carpChunks(pfl),hch=hChunks(pfl),tot=all.length+sch.length+tch.length+hch.length;const pages=all.map((it,i)=>{const p=it[0],r=it[1],cf=it[2];return cf===4?(r.foto?fcPage(e,p,r,i+1,tot,imgs,FCIM.get(r)):fichaPage(e,p,r,i+1,tot,imgs)):cf===1?conjPage(e,p,r,i+1,tot,imgs):(cf===2?fotosPage(e,p,r,i+1,tot,imgs,it[3],it[4],it[5],it[6]):(cf===3?detPage(e,p,r,i+1,tot,imgs,it[3],it[4],it[5],it[6]):roomPage(e,p,r,i+1,tot,imgs)))}).concat(sch.map((ch,k)=>supPage(e,ch,all.length+k+1,tot,imgs,k))).concat(tch.map((ch,k)=>tablaPage(e,null,ch,all.length+sch.length+k+1,tot,imgs,k))).concat(hch.map((ch,k)=>huecosPage(e,ch,all.length+sch.length+tch.length+k+1,tot,imgs,k)));
    const blob=buildPDF(pages,imgs);
    const pl=onlyId?'_'+String((e.plantas.find(p=>p.id===onlyId)||{}).nombre||'planta').normalize('NFD').replace(/[^\w]+/g,'_').replace(/^_+|_+$/g,''):'';
    const name='PLANOS_'+String(e.nombre||'expediente').replace(/[^\w.-]+/g,'_')+pl+'.pdf';
    const ok=DIR?await permisoDir():false;
    if(DIR&&ok){try{const ruta=await guardarEnCarpeta(blob,name,e);await autoCopia(true);alert('✔ Guardado en: '+ruta);return}catch(er){alert('No se pudo guardar en la carpeta ('+(er.message||er)+'). Se descargará.')}}
    dl(blob,name)}catch(err){alert('Error al generar: '+(err&&err.message||err))}finally{DEFX=null;btn.textContent=t}}

