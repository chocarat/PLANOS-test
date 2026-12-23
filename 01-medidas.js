// PLANOS TEST · Medidas, geometría y elementos (puertas, ventanas, pilares, escaleras, huecos)
const VERSION='2.12-TEST',FECHA_V='23/12/2026',AUTOR='Javier Peña Alcalde',VERDE='#c9487f',VTXT='#c9487f';

const SNAP_STEP=Math.PI/4, SNAP_TOL=14*Math.PI/180, MERGE_TOL=8*Math.PI/180;
const mG=x=>(x/100).toFixed(2).replace('.',',');
const parseM=s=>{const v=parseFloat(String(s==null?'':s).trim().replace(',','.'));if(!isFinite(v)||v<=0)return null;return v>=10?v:v*100};
const hDef=p=>{for(let i=p.rooms.length-1;i>=0;i--)if(p.rooms[i].ht!=null)return mG(p.rooms[i].ht);return S.fmt.hT!=null?mG(S.fmt.hT):''};
const vdW=L=>{const d=S.fmt.vd;return d&&d.w&&d.w<=L-10?d.w:0};
let DEFX=null;
const DEFK={espMuro:30,espTab:10,puerta:'0,72',pAlt:'2,03',pilar:'0,30',antep:'1'};
const dctx=()=>DEFX||((typeof view!=='undefined'&&view&&view.id&&S&&S.exps)?S.exps.find(x=>x.id===view.id):null);
const dv=k=>{const x=dctx(),v=x&&x.def?x.def[k]:null;if(v!=null&&String(v).trim()!=='')return v;const g=S&&S.fmt?S.fmt[k]:null;return g!=null&&String(g).trim()!==''?g:DEFK[k]};
const antepDef=()=>parseM(dv('antep'))||100;
const opAlf=o=>o.alf!=null?o.alf:(o.tipo==='ventana'?antepDef():null);
function setDef(k,v){const e=C();if(!e)return;e.def=e.def||{};e.def[k]=v;save()}
const vdApply=o=>{const d=S.fmt.vd;if(!d)return;if(d.alt!=null)o.alt=d.alt;if(d.alf!=null)o.alf=d.alf;if(d.per!=null)o.per=d.per};
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function angDiff(a,b){return Math.abs((((a-b+Math.PI)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)-Math.PI)}
function ptSegDist(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;if(l2===0)return dist(p,a);let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy))}
function rdp(pts,eps){
  if(pts.length<3)return pts.slice();
  const a=pts[0],b=pts[pts.length-1];let idx=-1,dmax=0;
  for(let i=1;i<pts.length-1;i++){const d=ptSegDist(pts[i],a,b);if(d>dmax){dmax=d;idx=i}}
  if(dmax>eps){const l=rdp(pts.slice(0,idx+1),eps),r=rdp(pts.slice(idx),eps);return l.slice(0,-1).concat(r)}
  return [a,b];
}
function snap(a){const k=Math.round(a/SNAP_STEP),s=k*SNAP_STEP;return angDiff(a,s)<=SNAP_TOL?s:a}
function rectify(stroke){
  const xs=stroke.map(p=>p.x),ys=stroke.map(p=>p.y);
  const diag=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  if(diag<40)return null;
  const eps=Math.max(10,0.035*diag);
  let v=rdp(stroke,eps);
  if(v.length>1&&dist(v[0],v[v.length-1])<eps*2)v.pop();
  if(v.length<3)return null;
  const ea=i=>{const a=v[i],b=v[(i+1)%v.length];return snap(Math.atan2(b.y-a.y,b.x-a.x))};
  let ch=true;
  while(ch&&v.length>3){ch=false;
    for(let i=0;i<v.length;i++){const p=(i-1+v.length)%v.length;
      if(angDiff(ea(p),ea(i))<MERGE_TOL){v.splice(i,1);ch=true;break}}}
  const n=v.length,L=[];
  for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n];const ang=ea(i);
    L.push({m:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},d:{x:Math.cos(ang),y:Math.sin(ang)},ang});}
  const nv=[];
  for(let i=0;i<n;i++){const A=L[(i-1+n)%n],B=L[i];
    const cr=A.d.x*B.d.y-A.d.y*B.d.x;
    if(Math.abs(cr)<1e-6){nv.push(v[i]);continue}
    const t=((B.m.x-A.m.x)*B.d.y-(B.m.y-A.m.y)*B.d.x)/cr;
    nv.push({x:A.m.x+t*A.d.x,y:A.m.y+t*A.d.y});}
  const edges=[];
  for(let i=0;i<n;i++){const a=nv[i],b=nv[(i+1)%n];const raw=Math.atan2(b.y-a.y,b.x-a.x);
    const ang=angDiff(raw,L[i].ang)<0.05?L[i].ang:raw;const len=dist(a,b);
    if(len<3)return null;edges.push({ang,lenPx:len,cm:null});}
  return {name:'',edges};
}
const espDef=t=>t==='muro'?(+dv('espMuro')||30):(+dv('espTab')||10);
const espOf=e=>(e.esp!=null&&+e.esp>0)?+e.esp:espDef(e.tipo);
function chainIdx(from,to,n){const r=[];for(let i=(from+1)%n;i!==to;i=(i+1)%n)r.push(i);return r}
function effCm(room){
  const E=room.edges,n=E.length,cm=E.map(e=>e.cm);
  (room.longs||[]).forEach(lg=>{
    if(lg.a>=n||lg.b>=n)return;
    const ang=E[lg.a].ang,nx=-Math.sin(ang),ny=Math.cos(ang);
    [lg.c1,lg.c2].forEach(ch=>{
      if(!ch||!ch.length)return;
      const cp=ch.map(i=>Math.cos(E[i].ang)*nx+Math.sin(E[i].ang)*ny);
      let sk=0;ch.forEach((i,j)=>{sk+=E[i].lenPx*cp[j]});
      if(Math.abs(sk)<1e-6)return;const sgn=sk>0?1:-1;
      let fixed=0,free=0;
      ch.forEach((i,j)=>{const c=cp[j]*sgn;if(Math.abs(c)<.01)return;if(cm[i]!=null)fixed+=cm[i]*c;else free+=E[i].lenPx*c});
      if(free<=1e-6)return;const f=(lg.cm-fixed)/free;if(!(f>0))return;
      ch.forEach((i,j)=>{if(cm[i]==null&&Math.abs(cp[j])>=.01)cm[i]=E[i].lenPx*f})
    })});
  return cm}
function longGeom(c,lg){const n=c.n;if(lg.a>=n||lg.b>=n)return null;
  const A0=c.P[lg.a],A1=c.P[(lg.a+1)%n],B0=c.P[lg.b],B1=c.P[(lg.b+1)%n];
  let dx=A1.x-A0.x,dy=A1.y-A0.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  let nx=-dy,ny=dx;const mb={x:(B0.x+B1.x)/2,y:(B0.y+B1.y)/2};
  const dd=(mb.x-A0.x)*nx+(mb.y-A0.y)*ny;if(dd<0){nx=-nx;ny=-ny}
  const tb=[(B0.x-A0.x)*dx+(B0.y-A0.y)*dy,(B1.x-A0.x)*dx+(B1.y-A0.y)*dy].sort((a,b)=>a-b);
  const lo=Math.max(0,tb[0]),hi=Math.min(l,tb[1]);const t=hi>lo?(lo+hi)/2:l/2;
  const D=Math.abs(dd),p1={x:A0.x+dx*t,y:A0.y+dy*t};
  return {p1,p2:{x:p1.x+nx*D,y:p1.y+ny*D},D}}
function offEnds(P,t){const n=P.length;let ar=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];ar+=a.x*b.y-b.x*a.y}
  const sg=ar>=0?1:-1,D=[],N=[],S=[],E=new Array(n);
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=dist(a,b)||1,dx=(b.x-a.x)/l,dy=(b.y-a.y)/l;D.push({x:dx,y:dy});N.push({x:sg*dy,y:-sg*dx})}
  for(let i=0;i<n;i++){const p=P[i],h=(i-1+n)%n,cr=D[h].x*D[i].y-D[h].y*D[i].x;
    const B0={x:p.x+N[i].x*t[i],y:p.y+N[i].y*t[i]},A0={x:p.x+N[h].x*t[h],y:p.y+N[h].y*t[h]};
    if(Math.abs(cr)<1e-6){S[i]=B0;E[h]=A0;continue}
    const u=((B0.x-A0.x)*D[i].y-(B0.y-A0.y)*D[i].x)/cr,q={x:A0.x+u*D[h].x,y:A0.y+u*D[h].y};S[i]=q;E[h]=q}
  return {S,E}}
function offsetPoly(P,t){const {S,E}=offEnds(P,t),n=P.length,o=[];
  for(let i=0;i<n;i++){const h=(i-1+n)%n;if(dist(E[h],S[i])>1e-6)o.push(E[h]);o.push(S[i])}return o}
function bboxOf(pts){let a=1e9,b=1e9,c=-1e9,d=-1e9;pts.forEach(q=>{a=Math.min(a,q.x);b=Math.min(b,q.y);c=Math.max(c,q.x);d=Math.max(d,q.y)});return {a,b,c,d}}
function opShapePts(s){let q=[];['leaf','arc','pocket'].forEach(k=>{if(s[k])q=q.concat(s[k])});(s.leaves||[]).forEach(l=>{q=q.concat(l)});(s.arcs||[]).forEach(l=>{q=q.concat(l)});if(s.ar)q=q.concat(s.ar.rect);return q}
function mkPlacer(ob){const pl=[];
  const hit=(r,list)=>list.reduce((sum,q)=>{const w=Math.min(r.c,q.c)-Math.max(r.a,q.a),h=Math.min(r.d,q.d)-Math.max(r.b,q.b);return sum+(w>0&&h>0?w*h:0)},0);
  return (txt,size,cands)=>{const w=String(txt).length*size*.5+2,h=size+1;let best=null,bs=1e18;
    for(const q of cands){const r={a:q.x-w/2,c:q.x+w/2,b:q.y-h/2,d:q.y+h/2},sc=hit(r,ob)+hit(r,pl);if(sc<bs){bs=sc;best={q,r}}if(sc===0)break}
    pl.push(best.r);return best.q}}
const doorDef=()=>{const v=parseFloat(String(dv('puerta')).replace(',','.'));return isFinite(v)&&v>0?(v>3?v:v*100):72};
function polySg(P){let ar=0;const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];ar+=a.x*b.y-b.x*a.y}return ar>=0?1:-1}
function opSegs(c,tt,o,eps){const n=c.n,i=o.edge;if(i>=n)return null;const A=c.P[i],B=c.P[(i+1)%n],L=dist(A,B);if(!(L>0)||o.w>L)return null;
  const d={x:(B.x-A.x)/L,y:(B.y-A.y)/L},sg=polySg(c.P),no={x:sg*d.y,y:-sg*d.x},t=tt[i],w=o.w,pos=o.cs==='e'?L-w:(o.cs==='s'?0:Math.max(0,Math.min(L-w,o.pos))),e=eps||0;
  const pt=(a,b)=>({x:A.x+d.x*a+no.x*b,y:A.y+d.y*a+no.y*b});
  const s1=pt(pos,t),e1=pt(pos+w,t);
  const g={L,pos,w,t,d,no,A,gap:[pt(pos,-e),pt(pos+w,-e),e1,s1],jambs:[[pt(pos,0),s1],[pt(pos+w,0),e1]],m1:pt(pos,t/2),m2:pt(pos+w,t/2),lines:[],leaf:null,arc:null,tr1:pos,tr2:L-pos-w};
  if(o.tipo==='armario'){const dp=o.d||60,tl=o.emp?(o.tl>0?o.tl:5):0,f0=pos<.5&&rAng(c,(i-1+n)%n,i),f1=L-pos-w<.5&&rAng(c,i,(i+1)%n),parts=[];
    if(tl>0){if(!f0)parts.push([pt(pos-tl,0),pt(pos,0),pt(pos,-dp),pt(pos-tl,-dp)]);if(!f1)parts.push([pt(pos+w,0),pt(pos+w+tl,0),pt(pos+w+tl,-dp),pt(pos+w,-dp)])}
    g.ar={dp,rect:[pt(pos,0),pt(pos+w,0),pt(pos+w,-dp),pt(pos,-dp)],parts};g.m1=pt(pos,-dp/2);g.m2=pt(pos+w,-dp/2)}
  else if(o.tipo==='ventana'){[0,.5,1].forEach(f=>g.lines.push([pt(pos,t*f),pt(pos+w,t*f)]))}
  else if(o.sub==='corredera'){const sl=(o.sw||0)%2===0?-1:1,a0=sl<0?pos-w:pos+w,a1=sl<0?pos:pos+2*w,ya=t*.25,yb=t*.75;
    g.pocket=[pt(a0,ya),pt(a1,ya),pt(a1,yb),pt(a0,yb)];g.leaf=[pt(pos,t/2),pt(pos+w,t/2)]}
  else if(o.sub==='hueco'){}
  else if(o.sub==='cext'){const nh=Math.max(2,Math.min(8,o.nh||2)),y1=t*.3,y2=t*.7;for(let k=0;k<nh;k++){const a=pos+w*k/nh,b=pos+w*(k+1)/nh,y=k%2?y2:y1;g.lines.push([pt(a,y),pt(b,y)]);if(k)g.lines.push([pt(a,y1),pt(a,y2)])}}
  else if(o.sub==='doble'){const sw=(o.sw||0)%2,inw=sw===0,face=inw?0:t,sgn=inw?-1:1,w1=Math.max(15,Math.min(w-15,o.w1>0?o.w1:w/2)),hws=[w1,w-w1];g.leaves=[];g.arcs=[];
    [[pos,1],[pos+w,-1]].forEach(([x,dr],ii)=>{const hw=hws[ii],H=pt(x,face),tip={x:H.x+no.x*sgn*hw,y:H.y+no.y*sgn*hw};g.leaves.push([H,tip]);
      const v0={x:no.x*sgn,y:no.y*sgn},v1={x:d.x*dr,y:d.y*dr},arc=[];for(let k=0;k<=8;k++){const ph=k/8*Math.PI/2;arc.push({x:H.x+(v0.x*Math.cos(ph)+v1.x*Math.sin(ph))*hw,y:H.y+(v0.y*Math.cos(ph)+v1.y*Math.sin(ph))*hw})}g.arcs.push(arc)})}
  else{const sw=o.sw||0,inw=sw<=1,hs=(sw===0||sw===3),face=inw?0:t,sgn=inw?-1:1;
    const H=pt(hs?pos:pos+w,face),tip={x:H.x+no.x*sgn*w,y:H.y+no.y*sgn*w};g.leaf=[H,tip];
    const v0={x:no.x*sgn,y:no.y*sgn},v1={x:hs?d.x:-d.x,y:hs?d.y:-d.y};g.arc=[];
    for(let k=0;k<=12;k++){const ph=k/12*Math.PI/2;g.arc.push({x:H.x+(v0.x*Math.cos(ph)+v1.x*Math.sin(ph))*w,y:H.y+(v0.y*Math.cos(ph)+v1.y*Math.sin(ph))*w})}}
  return g}
function rAng(c,e1,e2){const n=c.n,a1=c.P[e1],b1=c.P[(e1+1)%n],a2=c.P[e2],b2=c.P[(e2+1)%n],l1=dist(a1,b1)||1,l2=dist(a2,b2)||1,
    dt=((b1.x-a1.x)*(b2.x-a2.x)+(b1.y-a1.y)*(b2.y-a2.y))/(l1*l2),cr=((b1.x-a1.x)*(b2.y-a2.y)-(b1.y-a1.y)*(b2.x-a2.x))/(l1*l2);return Math.abs(dt)<.03&&cr*polySg(c.P)>0}
function arSnap(c,o,x){if(o.sn&&o.sn!=='ban'&&o.sn!=='du')return x;const n=c.n,i=o.edge,L=dist(c.P[i],c.P[(i+1)%n]);if(x<=10&&rAng(c,(i-1+n)%n,i))return 0;if(L-o.w-x<=10&&rAng(c,i,(i+1)%n))return Math.round((L-o.w)*10)/10;return x}
function opExt(o,x){const w=o.w;if(o.sub==='corredera')return (o.sw||0)%2===0?[x-w,x+w]:[x,x+2*w];return [x,x+w]}
function opOk(ops,edge,d,x,L,skip){const m=5,mm=(d.cid||d.tipo==='armario')?0:m,e=opExt(d,x);if(e[0]<mm-.01||e[1]>L-mm+.01)return false;
  return ops.every(o=>{if(o===skip||o.edge!==edge)return true;if((o.tipo==='armario')!==(d.tipo==='armario'))return true;const f=opExt(o,o.cs==='e'?L-o.w:(o.cs==='s'?0:o.pos));return e[1]+m<=f[0]||e[0]>=f[1]+m})}
function freePos(ops,edge,d,want,L,skip){const m=d.tipo==='armario'?0:5,e0=opExt(d,0),lo=m-e0[0],hi=L-m-e0[1];if(hi<lo)return null;const x0=Math.max(lo,Math.min(hi,want));if(opOk(ops,edge,d,x0,L,skip))return x0;
  for(let k=5;k<=L;k+=5){if(opOk(ops,edge,d,x0+k,L,skip))return x0+k;if(opOk(ops,edge,d,x0-k,L,skip))return x0-k}return null}
const OPRE=['P','PC','PE','PD','H','V','VE','AR','WC','BD','LV','BA','DU'];
function opPre(o){return o.tipo==='armario'?(o.sn?SNPRE[o.sn]:'AR'):o.cid?'VE':o.tipo==='ventana'?'V':(o.sub==='corredera'?'PC':o.sub==='cext'?'PE':o.sub==='hueco'?'H':o.sub==='doble'?'PD':'P')}
const doorAltDef=()=>parseM(dv('pAlt'))||203;
const opAlt=o=>o.alt!=null?o.alt:(o.tipo==='puerta'?doorAltDef():null);
const hXk=o=>{const s=[o.ape,o.hj,o.mat,o.vid,o.pt].map(v=>v==null?'':v).join('~');return s==='~~~~'?'':'|x'+s};
const vKey=o=>(opAlt(o)==null?'':opAlt(o))+'|'+(o.tipo==='ventana'&&opAlf(o)!=null?opAlf(o):'')+(o.sub==='cext'?'|h'+(o.nh||2):'')+(o.sub==='doble'&&o.w1>0?'|d'+o.w1:'')+hXk(o);
function opLabelMap(rooms){const by={};(rooms||[]).forEach(r=>(r.openings||[]).forEach(o=>{(by[opPre(o)]=by[opPre(o)]||{})[Math.round(o.tot||o.w)]=1}));
  const map={};Object.keys(by).forEach(pre=>{Object.keys(by[pre]).map(Number).sort((a,b)=>a-b).forEach((w,i)=>{map[pre+'|'+w]=pre+(i+1)})});
  const vs={};(rooms||[]).forEach(r=>(r.openings||[]).forEach(o=>{if(o.tipo==='armario')return;const b=map[opPre(o)+'|'+Math.round(o.tot||o.w)];if(!b)return;{const kk=vKey(o),m=(vs[b]=vs[b]||{});(m[kk]=m[kk]||{k:kk,a:opAlt(o)||0,f:opAlf(o)||0,n:0}).n++}}));
  Object.keys(vs).forEach(b=>{const arr=Object.keys(vs[b]).map(k=>vs[b][k]).sort((x,y)=>x.a-y.a||x.f-y.f||y.n-x.n||(x.k<y.k?-1:1));map['#n|'+b]=arr.length;arr.forEach((v,i)=>{map['#'+b+'|'+v.k]=i+1})});
  return map}
const opLab=(o,map)=>{map=map||{};let b=map[opPre(o)+'|'+Math.round(o.tot||o.w)]||opPre(o);if(o.tipo==='armario')return b;
  if(map['#n|'+b]>1){const i=map['#'+b+'|'+vKey(o)];if(i)b+='.'+i}
  if((o.tipo==='ventana'||o.sub==='cext')&&o.per)b+='p';return b};
function cntOps(ops,map){map=map||opLabelMap([{openings:ops}]);const g={};ops.forEach(o=>{if(o.cid&&o.cs!=='e')return;const l=opLab(o,map);g[l]=g[l]||{w:Math.round(o.tot||o.w),n:0};g[l].n++});
  const key=l=>{const m=l.match(/^([A-Z]+)(\d+)(?:\.(\d+))?p?$/);return m?OPRE.indexOf(m[1])*1000+(+m[2])+(m[3]?+m[3]/100:0)+(/p$/.test(l)?.001:0):9999};
  return Object.keys(g).sort((a,b)=>key(a)-key(b)).map(l=>l+' '+(g[l].w/100).toFixed(2).replace('.',',')+' x'+g[l].n).join(' · ')}
function edgeLabelFrac(c,i,ops){const A=c.P[i],B=c.P[(i+1)%c.n],L=dist(A,B);
  const os=(ops||[]).filter(o=>o.edge===i&&c.hasScale&&o.w<=L&&o.tipo!=='armario').map(o=>opExt(o,o.cs==='e'?L-o.w:(o.cs==='s'?0:Math.max(0,Math.min(L-o.w,o.pos))))).sort((a,b)=>a[0]-b[0]);
  if(!os.length||!(L>0))return .5;let best=[0,0],cur=0;os.forEach(e=>{if(e[0]-cur>best[1]-best[0])best=[cur,e[0]];cur=Math.max(cur,e[1])});
  if(L-cur>best[1]-best[0])best=[cur,L];return Math.max(.15,Math.min(.85,(best[0]+best[1])/2/L))}
const pilDef=()=>{const v=parseFloat(String(dv('pilar')).replace(',','.'));return isFinite(v)&&v>0?(v>3?v:v*100):30};
function pilAxes(p,rot){const r=rot!=null?rot:(p.rot||0);return{u:{x:Math.cos(r),y:Math.sin(r)},v:{x:-Math.sin(r),y:Math.cos(r)}}}
function pilFace(c,p,edge,rot){const {u,v}=pilAxes(p,rot),sg=polySg(c.P),A=c.P[edge],B=c.P[(edge+1)%c.n],L=dist(A,B)||1,dx=(B.x-A.x)/L,dy=(B.y-A.y)/L,no={x:sg*dy,y:-sg*dx};
  const du=no.x*u.x+no.y*u.y,dv=no.x*v.x+no.y*v.y;
  return{key:Math.abs(du)>=Math.abs(dv)?(du>=0?'u+':'u-'):(dv>=0?'v+':'v-'),al:Math.max(Math.abs(du),Math.abs(dv)),A,ang:Math.atan2(dy,dx)}}
function solvePil(c,p){const {u,v}=pilAxes(p);let cu=p.x*u.x+p.y*u.y,cv=p.x*v.x+p.y*v.y;const tu=[],tv=[];
  (p.cons||[]).forEach(k=>{if(k.edge>=c.n)return;const f=pilFace(c,p,k.edge),ax=k.key[0]==='u'?u:v,s=k.key[1]==='+'?1:-1,half=(k.key[0]==='u'?p.w:p.h)/2;
    const wl=(f.A.x*ax.x+f.A.y*ax.y)*s;(k.key[0]==='u'?tu:tv).push((wl-k.d-half)*s)});
  let dev=0;const av=a=>{if(!a.length)return null;dev=Math.max(dev,Math.max(...a)-Math.min(...a));return a.reduce((x,y)=>x+y,0)/a.length};
  const mu=av(tu),mv=av(tv);if(mu!==null)cu=mu;if(mv!==null)cv=mv;
  const cx=cu*u.x+cv*v.x,cy=cu*u.y+cv*v.y,hw=p.w/2,hh=p.h/2;
  const corners=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([a,b])=>({x:cx+u.x*a+v.x*b,y:cy+u.y*a+v.y*b}));
  const dims=[];(p.cons||[]).forEach(k=>{if(k.edge>=c.n)return;const f=pilFace(c,p,k.edge),ax=k.key[0]==='u'?u:v,s=k.key[1]==='+'?1:-1,half=(k.key[0]==='u'?p.w:p.h)/2;
    const nf={x:ax.x*s,y:ax.y*s},fc={x:cx+nf.x*half,y:cy+nf.y*half},gap=(f.A.x*nf.x+f.A.y*nf.y)-(fc.x*nf.x+fc.y*nf.y);
    dims.push({a:fc,b:{x:fc.x+nf.x*gap,y:fc.y+nf.y*gap},d:k.d})});
  return{cx,cy,corners,dims,dev}}
function cntPil(ps){const g={},f=x=>(x/100).toFixed(2).replace('.',',');ps.forEach(p=>{const k=p.rd?'Ø'+f(p.w):f(p.w)+'x'+f(p.h);g[k]=(g[k]||0)+1});
  const k=Object.keys(g);return k.length?'Pilares '+k.map(x=>x+' x'+g[x]).join(', '):''}
const HDIR={N:{x:0,y:-1},E:{x:1,y:0},S:{x:0,y:1},W:{x:-1,y:0}};
function hueCm(h){return compute({edges:h.edges,longs:[],sq:h.sq,noS:true})}
function hueLab(h){let t=h.tipo==='e'?'Escalera':'Hueco forjado';if(h.tipo==='e'&&(HDIR[h.dir]||(h.rec&&h.rec.length>1)))t+=h.sen==='b'?' baja':' sube';const n=String(h.pel==null?'':h.pel).trim();if(h.tipo==='e'&&n)t+=' · '+n+' pel.';const x=String(h.txt||'').trim();if(x)t+=' · '+x;return t}
function hueArrow(a){if(!a)return null;const L=dist(a[0],a[1]);if(L<1)return null;const an=Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x),hl=Math.min(30,L*.3),p=g=>({x:a[1].x-hl*Math.cos(an+g),y:a[1].y-hl*Math.sin(an+g)});return {l:[a[0],a[1]],head:[a[1],p(.45),p(-.45)]}}
function segInter(a0,a1,b0,b1){const rx=a1.x-a0.x,ry=a1.y-a0.y,sx=b1.x-b0.x,sy=b1.y-b0.y,den=rx*sy-ry*sx;if(Math.abs(den)<1e-12)return null;
  return {t:((b0.x-a0.x)*sy-(b0.y-a0.y)*sx)/den,u:((b0.x-a0.x)*ry-(b0.y-a0.y)*rx)/den}}
function clipSegPoly(A,B,P){const ts=[0,1];for(let i=0;i<P.length;i++){const r=segInter(A,B,P[i],P[(i+1)%P.length]);if(r&&r.t>0&&r.t<1&&r.u>=0&&r.u<=1)ts.push(r.t)}
  ts.sort((x,y)=>x-y);const out=[],pt=t=>({x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t});
  for(let i=0;i<ts.length-1;i++){if(ts[i+1]-ts[i]<1e-6)continue;const M=pt((ts[i]+ts[i+1])/2);if(inPoly(M,P))out.push([pt(ts[i]),pt(ts[i+1])])}
  return out}
function rdp(pts,eps){if(pts.length<3)return pts.slice();let dm=0,ix=0;const a=pts[0],b=pts[pts.length-1];
  for(let i=1;i<pts.length-1;i++){const d=ptSegDist(pts[i],a,b);if(d>dm){dm=d;ix=i}}
  if(dm>eps){const l=rdp(pts.slice(0,ix+1),eps),r=rdp(pts.slice(ix),eps);return l.slice(0,-1).concat(r)}return [a,b]}
function rayPoly(o,d,P){let best=null;for(let i=0;i<P.length;i++){const r=segInter(o,{x:o.x+d.x,y:o.y+d.y},P[i],P[(i+1)%P.length]);if(r&&r.t>.01&&r.u>=0&&r.u<=1&&(best===null||r.t<best))best=r.t}return best}
function stairPath(raw,P,eps){
  let V=rdp(raw,eps);if(V.length<2)return null;
  for(let j=1;j<V.length-1;){if(dist(V[j],V[j-1])<eps*1.5||dist(V[j],V[j+1])<eps*1.5)V.splice(j,1);else j++}
  let tot=0;for(let i=0;i<V.length-1;i++)tot+=dist(V[i],V[i+1]);if(V.length<2||tot<40)return null;
  const lines=[];
  for(let i=0;i<V.length-1;i++){const a=V[i],b=V[i+1],L=dist(a,b),ang=Math.atan2(b.y-a.y,b.x-a.x),qn=Math.round(ang/(Math.PI/4)),sn=Math.abs(ang-qn*Math.PI/4)<.17,code=sn?((qn%8)+8)%8:-1;
    const D=sn?{x:Math.cos(qn*Math.PI/4),y:Math.sin(qn*Math.PI/4)}:{x:(b.x-a.x)/L,y:(b.y-a.y)/L},M={x:(a.x+b.x)/2,y:(a.y+b.y)/2},last=lines[lines.length-1];
    if(sn&&last&&last.code===code){const w0=last.L+L;last.M={x:(last.M.x*last.L+M.x*L)/w0,y:(last.M.y*last.L+M.y*L)/w0};last.L=w0;last.e=i+1}
    else lines.push({M,D,code,L,s:i,e:i+1})}
  const pr=(p,l)=>{const t=(p.x-l.M.x)*l.D.x+(p.y-l.M.y)*l.D.y;return {x:l.M.x+l.D.x*t,y:l.M.y+l.D.y*t}};
  const out=[pr(V[0],lines[0])];
  for(let i=1;i<lines.length;i++){const l1=lines[i-1],l2=lines[i],v=V[l2.s],cr=l1.D.x*l2.D.y-l1.D.y*l2.D.x;let I=null;
    if(Math.abs(cr)>.2){const r=segInter(l1.M,{x:l1.M.x+l1.D.x,y:l1.M.y+l1.D.y},l2.M,{x:l2.M.x+l2.D.x,y:l2.M.y+l2.D.y});if(r){I={x:l1.M.x+l1.D.x*r.t,y:l1.M.y+l1.D.y*r.t};if(dist(I,v)>80)I=null}}
    out.push(I||{x:v.x,y:v.y})}
  out.push(pr(V[V.length-1],lines[lines.length-1]));
  const ext=(o,d)=>{const t=rayPoly(o,d,P);return t!==null&&t<150?{x:o.x+d.x*t,y:o.y+d.y*t}:o};
  if(out.length>=2){const d0={x:out[0].x-out[1].x,y:out[0].y-out[1].y},l0=Math.hypot(d0.x,d0.y)||1,n=out.length,d1={x:out[n-1].x-out[n-2].x,y:out[n-1].y-out[n-2].y},l1=Math.hypot(d1.x,d1.y)||1;
    out[0]=ext(out[0],{x:d0.x/l0,y:d0.y/l0});out[n-1]=ext(out[n-1],{x:d1.x/l1,y:d1.y/l1})}
  return out}
function stairWidthGuess(area,V){let L=0;for(let i=0;i<V.length-1;i++)L+=dist(V[i],V[i+1]);const w=L>0?area/L:90;return Math.max(60,Math.min(160,Math.round(w/5)*5))}
function centerPath(P,V,w){const a=w/2,lim=a*1.6,m=V.length-1;if(m<1)return V;const nl=v=>({x:-v.y,y:v.x}),ln=[];
  for(let i=0;i<m;i++){const A=V[i],B=V[i+1],L=dist(A,B);if(L<1){ln.push(null);continue}
    const d={x:(B.x-A.x)/L,y:(B.y-A.y)/L},n=nl(d),sh=[];
    [.2,.5,.8].forEach(f=>{const p={x:A.x+d.x*L*f,y:A.y+d.y*L*f};if(!inPoly(p,P))return;
      const tp=rayPoly(p,n,P),tn=rayPoly(p,{x:-n.x,y:-n.y},P),hp=tp!==null&&tp<lim,hn=tn!==null&&tn<lim;
      if(hp&&hn)sh.push((tp-tn)/2);else if(hp)sh.push(tp-a);else if(hn)sh.push(-(tn-a))});
    sh.sort((x,y)=>x-y);let s=sh.length?sh[Math.floor(sh.length/2)]:0;if(Math.abs(s)>a*.6)s=0;
    ln.push({M:{x:A.x+n.x*s,y:A.y+n.y*s},d,n,s})}
  const out=[],sh=l=>l?{x:l.n.x*l.s,y:l.n.y*l.s}:{x:0,y:0};
  const f0=ln.find(x=>x),fl=ln.slice().reverse().find(x=>x);
  out.push({x:V[0].x+sh(ln[0]||f0).x,y:V[0].y+sh(ln[0]||f0).y});
  for(let i=1;i<m;i++){const l1=ln[i-1],l2=ln[i];let q=null;
    if(l1&&l2&&Math.abs(l1.d.x*l2.d.y-l1.d.y*l2.d.x)>.2){const r=segInter(l1.M,{x:l1.M.x+l1.d.x,y:l1.M.y+l1.d.y},l2.M,{x:l2.M.x+l2.d.x,y:l2.M.y+l2.d.y});if(r){q={x:l1.M.x+l1.d.x*r.t,y:l1.M.y+l1.d.y*r.t};if(dist(q,V[i])>w*1.2)q=null}}
    if(!q){const s1=sh(l1),s2=sh(l2);q={x:V[i].x+(s1.x+s2.x)/2,y:V[i].y+(s1.y+s2.y)/2}}
    out.push(q)}
  out.push({x:V[m].x+sh(ln[m-1]||fl).x,y:V[m].y+sh(ln[m-1]||fl).y});return out}
function stairLayout(P,V,h){try{
  if(!V||V.length<2)return null;
  V=centerPath(P,V,+h.anc>0?+h.anc:90);
  const w=(+h.anc>0?+h.anc:90),a=w/2,n=Math.max(0,parseInt(h.pel)||0),mode=h.mes==='c'?'c':'m',m=V.length-1,d=[],L=[],S0=[];let tot=0;
  for(let i=0;i<m;i++){const l=dist(V[i],V[i+1])||1e-6;L.push(l);d.push({x:(V[i+1].x-V[i].x)/l,y:(V[i+1].y-V[i].y)/l});S0.push(tot);tot+=l}
  const nl=v=>({x:-v.y,y:v.x}),cor=[];
  for(let i=1;i<m;i++){const cr=d[i-1].x*d[i].y-d[i-1].y*d[i].x,dt=d[i-1].x*d[i].x+d[i-1].y*d[i].y,th=Math.atan2(cr,dt);if(Math.abs(th)>.35)cor.push({i,s:S0[i],th,sg:cr>=0?1:-1,za:Math.max(1,Math.min(a*Math.tan(Math.abs(th)/2),w))})}
  const at=s=>{let i=m-1;for(let k=0;k<m;k++)if(s<=S0[k]+L[k]+1e-9){i=k;break}const t=Math.max(0,Math.min(L[i],s-S0[i]));return {i,p:{x:V[i].x+d[i].x*t,y:V[i].y+d[i].y*t}}};
  const steps=[],edges=[];
  const addC=(A,B,arr,nb)=>{clipSegPoly(A,B,P).forEach(sg=>{if(nb){const M={x:(sg[0].x+sg[1].x)/2,y:(sg[0].y+sg[1].y)/2};if(ptDistPoly(M,P)<6)return}arr.push(sg)})};
  const perp=s=>{const q=at(s),nn=nl(d[q.i]),ex=sg=>{const tt=rayPoly(q.p,{x:nn.x*sg,y:nn.y*sg},P);return tt!==null&&tt>a&&tt<=a+8?tt:a},lp=ex(-1),lq=ex(1);addC({x:q.p.x-nn.x*lp,y:q.p.y-nn.y*lp},{x:q.p.x+nn.x*lq,y:q.p.y+nn.y*lq},steps)};
  const off=sg=>{const o=[];for(let i=0;i<=m;i++){
      if(i===0||i===m){const nn=nl(d[i===0?0:m-1]);o.push({x:V[i].x+sg*a*nn.x,y:V[i].y+sg*a*nn.y});continue}
      const n1=nl(d[i-1]),n2=nl(d[i]),dt=n1.x*n2.x+n1.y*n2.y;
      if(1+dt<.15){o.push({x:V[i].x+sg*a*n1.x,y:V[i].y+sg*a*n1.y});o.push({x:V[i].x+sg*a*n2.x,y:V[i].y+sg*a*n2.y})}
      else{const f=sg*a/(1+dt);o.push({x:V[i].x+f*(n1.x+n2.x),y:V[i].y+f*(n1.y+n2.y)})}}return o};
  const offs=[off(1),off(-1)];
  offs.forEach(pl=>{for(let i=0;i<pl.length-1;i++)addC(pl[i],pl[i+1],edges,true)});
  let nt=1,hu=null,fli=null;
  if(mode==='m'){
    const zs=cor.map(c=>[Math.max(0,c.s-c.za),Math.min(tot,c.s+c.za)]).sort((x,y)=>x[0]-y[0]),mz=[];
    zs.forEach(z=>{const l=mz[mz.length-1];if(l&&z[0]-l[1]<w)l[1]=Math.max(l[1],z[1]);else mz.push(z.slice())});
    const fl=[];let c0=0;mz.forEach(z=>{if(z[0]-c0>15)fl.push([c0,z[0]]);c0=z[1]});if(tot-c0>15)fl.push([c0,tot]);
    nt=fl.length||1;
    let flI=null;
    if(n>0&&fl.length){const ln=fl.map(f=>f[1]-f[0]),pf=Array.isArray(h.pf)&&h.pf.length===fl.length?h.pf:null,
      fx=ln.map((_,i)=>pf&&pf[i]!=null&&pf[i]>=0?Math.floor(pf[i]):null),ai=ln.map((_,i)=>i).filter(i=>fx[i]===null),
      R=Math.max(0,n-fx.reduce((s,x)=>s+(x||0),0)),sum=ai.reduce((s,i)=>s+ln[i],0)||1,mf=fx.map(x=>x===null?0:x);
      if(ai.length){const mn=R>=ai.length?1:0,fr=i=>R*ln[i]/sum-Math.floor(R*ln[i]/sum);ai.forEach(i=>{mf[i]=Math.max(mn,Math.floor(R*ln[i]/sum))});
        let rest=R-ai.reduce((s,i)=>s+mf[i],0);const ord=ai.slice().sort((x,y)=>fr(y)-fr(x));let k=0;
        while(rest>0){mf[ord[k%ord.length]]++;rest--;k++}
        while(rest<0){const j=ai.reduce((b,i)=>mf[i]>mf[b]?i:b,ai[0]);if(mf[j]<=mn)break;mf[j]--;rest++}}
      fl.forEach((f,i)=>{if(mf[i]>0)for(let j=1;j<mf[i];j++)perp(f[0]+(f[1]-f[0])*j/mf[i])});
      const tm=mf.reduce((s,x)=>s+x,0);hu=tm>0?ln.reduce((x,y)=>x+y,0)/tm:null;
      flI=fl.map((f,i)=>({len:ln[i],n:mf[i],man:fx[i]!==null,hu:mf[i]?ln[i]/mf[i]:0}));
      fl.forEach((f,i)=>{if(mf[i]>0){if(f[0]>1e-6)perp(f[0]);if(f[1]<tot-1e-6)perp(f[1])}})}
    else fl.forEach(f=>{if(f[0]>1e-6)perp(f[0]);if(f[1]<tot-1e-6)perp(f[1])});
    fli=flI;
  }else{
    nt=cor.length+1;
    if(n>1){const pv=cor.map(c=>{const d1=d[c.i-1],d2=d[c.i],i1={x:-c.sg*d1.y,y:c.sg*d1.x},i2={x:-c.sg*d2.y,y:c.sg*d2.x},k=a/(1+i1.x*i2.x+i1.y*i2.y);
        return {c,I:{x:V[c.i].x+k*(i1.x+i2.x),y:V[c.i].y+k*(i1.y+i2.y)},o1:{x:-i1.x,y:-i1.y}}});
      for(let j=1;j<n;j++){const s=tot*j/n;let best=null,bd=1e18;pv.forEach(p=>{const dd=Math.abs(s-p.c.s);if(dd<p.c.za&&dd<bd){bd=dd;best=p}});
        if(!best){perp(s);continue}
        const c=best.c,f=(s-(c.s-c.za))/(2*c.za),al=f*c.th,ca=Math.cos(al),sa=Math.sin(al),u={x:best.o1.x*ca-best.o1.y*sa,y:best.o1.x*sa+best.o1.y*ca},outer=c.sg>0?offs[1]:offs[0],far={x:best.I.x+u.x*w*3,y:best.I.y+u.y*w*3};
        let tm=w*1.6;for(let k2=0;k2<outer.length-1;k2++){const r=segInter(best.I,far,outer[k2],outer[k2+1]);if(r&&r.t>1e-3&&r.u>=-1e-6&&r.u<=1+1e-6)tm=Math.min(tm,r.t*w*3)}
        addC(best.I,{x:best.I.x+u.x*tm,y:best.I.y+u.y*tm},steps)}}
    if(n>0)hu=tot/n}
  const hd=hueArrow([V[m-1],V[m]]);
  return {steps,edges,path:V,head:hd?hd.head:null,nt,hu,w,n,tot,fl:fli}
}catch(_){return null}}
function stairCv(ctx,st,T,sc){const k=sc||1;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const seg=(arr,col,lw)=>{ctx.strokeStyle=col;ctx.lineWidth=lw*k;ctx.beginPath();arr.forEach(sg=>{const a=T(sg[0]),b=T(sg[1]);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)});ctx.stroke()};
  seg(st.edges,'rgba(138,90,30,.45)',1);seg(st.steps,'#8a5a1e',1.2);
  ctx.strokeStyle='#8a5a1e';ctx.lineWidth=2*k;ctx.beginPath();st.path.forEach((q,i)=>{const z=T(q);i?ctx.lineTo(z.x,z.y):ctx.moveTo(z.x,z.y)});ctx.stroke();
  if(st.head){ctx.beginPath();st.head.forEach((q,i)=>{const z=T(q);i?ctx.lineTo(z.x,z.y):ctx.moveTo(z.x,z.y)});ctx.closePath();ctx.fillStyle='#8a5a1e';ctx.fill()}
  const z0=T(st.path[0]);ctx.beginPath();ctx.arc(z0.x,z0.y,3*k,0,7);ctx.fillStyle='#8a5a1e';ctx.fill();ctx.restore()}
function stairPdf(st,X,Y){const f=n=>n.toFixed(1),sg=(arr,col,w)=>{let o=col+' RG '+w+' w\n';arr.forEach(s=>{o+=`${f(X(s[0]))} ${f(Y(s[0]))} m ${f(X(s[1]))} ${f(Y(s[1]))} l S\n`});return o};
  let o=sg(st.edges,'0.78 0.66 0.48',0.4)+sg(st.steps,'0.45 0.3 0.1',0.5);
  o+='0.55 0.35 0.1 RG 0.55 0.35 0.1 rg 1 w\n'+st.path.map((q,i)=>`${f(X(q))} ${f(Y(q))} ${i?'l':'m'}`).join('\n')+'\nS\n';
  if(st.head)o+=st.head.map((q,i)=>`${f(X(q))} ${f(Y(q))} ${i?'l':'m'}`).join('\n')+'\nh f\n';
  return o}
function hueGeo(c,h){
  if(h.pts){const pts=h.pts,n=pts.length;let sx=0,sy=0;pts.forEach(q=>{sx+=q.x;sy+=q.y});const st=h.tipo==='e'&&h.rec&&h.rec.length>1?stairLayout(pts,h.rec,h):null;return {pts,arr:st?null:(h.arr||null),st,dims:[],dev:0,t:{x:0,y:0},lens:pts.map((q,i)=>dist(q,pts[(i+1)%n])),est:pts.map(()=>false),cen:{x:sx/n,y:sy/n},area:polyArea(pts)}}
  const hc=hueCm(h),Pl=hc.P,sg=polySg(c.P),eps=1e-6;let m11=eps,m12=0,m22=eps,r1=eps*(h.x||0),r2=eps*(h.y||0);const K=[];
  (h.cons||[]).forEach(k=>{if(k.edge>=c.n)return;const A=c.P[k.edge],B=c.P[(k.edge+1)%c.n],L=dist(A,B)||1,n={x:sg*(B.y-A.y)/L,y:-sg*(B.x-A.x)/L};let ext=-1e18;Pl.forEach(q=>{ext=Math.max(ext,q.x*n.x+q.y*n.y)});
    const wl=A.x*n.x+A.y*n.y,b=wl-k.d-ext;K.push({n,b,ext,wl,d:k.d});m11+=n.x*n.x;m12+=n.x*n.y;m22+=n.y*n.y;r1+=n.x*b;r2+=n.y*b});
  let tx=h.x||0,ty=h.y||0;const det=m11*m22-m12*m12;if(K.length&&Math.abs(det)>1e-12){tx=(m22*r1-m12*r2)/det;ty=(m11*r2-m12*r1)/det}
  let dev=0;K.forEach(k=>{dev=Math.max(dev,Math.abs(tx*k.n.x+ty*k.n.y-k.b))});
  const pts=Pl.map(q=>({x:q.x+tx,y:q.y+ty}));let a0=1e18,b0=1e18,a1=-1e18,b1=-1e18;pts.forEach(q=>{a0=Math.min(a0,q.x);b0=Math.min(b0,q.y);a1=Math.max(a1,q.x);b1=Math.max(b1,q.y)});const cen={x:(a0+a1)/2,y:(b0+b1)/2};
  const dims=[];K.forEach(k=>{if(!(k.d>.5))return;const ea=k.ext+tx*k.n.x+ty*k.n.y,sup=pts.filter(q=>q.x*k.n.x+q.y*k.n.y>=ea-.5);if(!sup.length)return;let fx=0,fy=0;sup.forEach(q=>{fx+=q.x;fy+=q.y});const fc={x:fx/sup.length,y:fy/sup.length},gap=k.wl-(fc.x*k.n.x+fc.y*k.n.y);dims.push({a:fc,b:{x:fc.x+k.n.x*gap,y:fc.y+k.n.y*gap},d:k.d})});
  let arr=null;if(h.tipo==='e'&&HDIR[h.dir]){const u2=HDIR[h.dir];let mn=1e18,mx=-1e18;pts.forEach(q=>{const v=q.x*u2.x+q.y*u2.y;mn=Math.min(mn,v);mx=Math.max(mx,v)});const cu=cen.x*u2.x+cen.y*u2.y,mid=(mn+mx)/2,hw=.32*(mx-mn),f=o=>({x:cen.x+u2.x*(mid-cu+o),y:cen.y+u2.y*(mid-cu+o)});arr=[f(-hw),f(hw)]}
  const st=h.tipo==='e'&&h.rec&&h.rec.length>1?stairLayout(pts,h.rec.map(q=>({x:q.x+tx,y:q.y+ty})),h):null;
  return {pts,arr:st?null:arr,st,dims,dev,t:{x:tx,y:ty},lens:hc.lens,est:hc.est,cen,area:hc.area}}
function hueSnap(c,h,tol){const hc=hueCm(h),Pl=hc.P,sg=polySg(c.P);let tx=h.x||0,ty=h.y||0;const cons=[],used=[];
  for(let it=0;it<4;it++){let best=null;
    for(let i=0;i<c.n;i++){const A=c.P[i],B=c.P[(i+1)%c.n],L=dist(A,B)||1,dx=(B.x-A.x)/L,dy=(B.y-A.y)/L,n={x:sg*dy,y:-sg*dx};
      if(used.some(w=>w.x*n.x+w.y*n.y>.98))continue;
      let ext=-1e18;Pl.forEach(q=>{ext=Math.max(ext,(q.x+tx)*n.x+(q.y+ty)*n.y)});const gap=A.x*n.x+A.y*n.y-ext;if(Math.abs(gap)>tol)continue;
      let ok=false;for(let j=0;j<Pl.length&&!ok;j++){const a=Pl[j],b=Pl[(j+1)%Pl.length],l=dist(a,b)||1;if(Math.abs(((b.x-a.x)*dy-(b.y-a.y)*dx)/l)>.01)continue;
        if(Math.abs((a.x+tx)*n.x+(a.y+ty)*n.y-ext)<1&&Math.abs((b.x+tx)*n.x+(b.y+ty)*n.y-ext)<1)ok=true}
      if(!ok)continue;if(!best||Math.abs(gap)<Math.abs(best.gap))best={i,n,gap}}
    if(!best)break;tx+=best.n.x*best.gap;ty+=best.n.y*best.gap;cons.push({edge:best.i,d:0});used.push(best.n)}
  return {x:tx,y:ty,cons}}
function huePdf(g,h,X,Y){const f=n=>n.toFixed(1),P=g.pts.map(q=>[X(q),Y(q)]),isE=h.tipo==='e',txt=[];let cx=0,cy=0;P.forEach(q=>{cx+=q[0];cy+=q[1]});cx/=P.length;cy/=P.length;
  const path=P.map((q,i)=>`${f(q[0])} ${f(q[1])} ${i?'l':'m'}`).join('\n')+'\n';
  let o=(isE?'0.96 0.92 0.83 rg':'0.91 0.94 0.98 rg')+' 0.2 0.05 0.12 RG 0.9 w\n'+(isE?'':'[3 2] 0 d\n')+path+'h B\n[] 0 d\n';
  if(!isE){o+='0.5 G 0.4 w\n';P.forEach(q=>{o+=`${f(cx)} ${f(cy)} m ${f(q[0])} ${f(q[1])} l S\n`})}
  if(g.st)o+=stairPdf(g.st,X,Y);const ar=hueArrow(g.arr);if(ar){const a=[X(ar.l[0]),Y(ar.l[0])],b=[X(ar.l[1]),Y(ar.l[1])],hd=ar.head.map(q=>[X(q),Y(q)]);o+=`0.55 0.35 0.1 RG 0.55 0.35 0.1 rg 1 w ${f(a[0])} ${f(a[1])} m ${f(b[0])} ${f(b[1])} l S\n${hd.map((q,i)=>`${f(q[0])} ${f(q[1])} ${i?'l':'m'}`).join('\n')}\nh f\n`}
  o+='0.5 G 0.5 w\n';g.dims.forEach(dm=>{const a=[X(dm.a),Y(dm.a)],b=[X(dm.b),Y(dm.b)];o+=`${f(a[0])} ${f(a[1])} m ${f(b[0])} ${f(b[1])} l S\n`;txt.push([(dm.d/100).toFixed(2).replace('.',','),(a[0]+b[0])/2+3,(a[1]+b[1])/2+3,7,false,false])});
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<24)return;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;let nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;if((mx-cx)*nx+(my-cy)*ny<0){nx=-nx;ny=-ny}
    txt.push([(g.est&&g.est[i]?'~':'')+(g.lens[i]/100).toFixed(2).replace('.',','),mx-nx*6,my-ny*6-2.5,6.5,false,true])});
  txt.push([hueLab(h)+(g.st&&g.st.nt>1?' · '+g.st.nt+' tramos':''),cx,cy+2,7,true,true],[(g.area/1e4).toFixed(2).replace('.',',')+' m2',cx,cy-6,6.5,false,true]);
  return {s:o+'0.2 0.05 0.12 rg 0.2 0.05 0.12 RG 1 w\n',txt}}
function hueInside(c,pts){return pts.every(q=>inPoly(q,c.P)||ptDistPoly(q,c.P)<=2)}
function cntHue(hs){const g={};(hs||[]).forEach(h=>{const k=h.tipo==='e'?'Escalera'+(String(h.pel||'').trim()?' ('+String(h.pel).trim()+' pel.)':''):'Hueco de forjado';g[k]=(g[k]||0)+1});const k=Object.keys(g);return k.length?k.map(x=>x+' x'+g[x]).join(', '):''}
const TRN={t:'Tabique',a:'Antepecho',b:'Barandilla'};
function trGeo(t){const dx=t.b.x-t.a.x,dy=t.b.y-t.a.y,L=Math.hypot(dx,dy)||1,d={x:dx/L,y:dy/L},n={x:-d.y,y:d.x},h=(t.esp>0?t.esp:espDef('tab'))/2;
  return {L,d,n,h,pts:[{x:t.a.x+n.x*h,y:t.a.y+n.y*h},{x:t.b.x+n.x*h,y:t.b.y+n.y*h},{x:t.b.x-n.x*h,y:t.b.y-n.y*h},{x:t.a.x-n.x*h,y:t.a.y-n.y*h}],m:{x:(t.a.x+t.b.x)/2,y:(t.a.y+t.b.y)/2}}}
function trLab(t){const x=[];if(t.tipo!=='t')x.push(TRN[t.tipo]+(t.alt>0?' h='+mG(t.alt):''));else if(t.alt>0)x.push('h='+mG(t.alt));if(t.txt)x.push(t.txt);return x.join(' · ')}
function trPdf(t,X,Y){const g=trGeo(t),P=g.pts.map(q=>[X(q),Y(q)]),f=n=>n.toFixed(1),path=P.map((q,i)=>`${f(q[0])} ${f(q[1])} ${i?'l':'m'}`).join('\n')+'\nh ';
  let o='0.2 0.05 0.12 RG 0.2 0.05 0.12 rg 0.9 w\n';
  if(t.tipo==='t')o+='0.74 g\n'+path+'B\n';else{if(t.tipo==='b')o+='[3 2] 0 d\n';o+=path+'S\n[] 0 d\n'}
  const m=[X(g.m),Y(g.m)],e={x:g.m.x+g.n.x*g.h,y:g.m.y+g.n.y*g.h},q2=[X(e),Y(e)],hp=Math.hypot(q2[0]-m[0],q2[1]-m[1])||1,u2=[(q2[0]-m[0])/hp,(q2[1]-m[1])/hp],txt=[],hz=Math.abs(u2[0])>.5;
  const put=(s,size,line)=>{const hw=s.length*size*.25,off=hp+4;let x=m[0]+u2[0]*off,y=m[1]+u2[1]*off;if(hz){x+=Math.sign(u2[0])*hw;y-=line*7}else{y+=u2[1]*(size*.4+line*7)}txt.push([s,x,y-2.5,size,false,true])};
  put(mG(g.L),6.5,0);const lb=trLab(t);if(lb)put(lb,6,1);
  return {s:o+'0.2 0.05 0.12 rg 0.2 0.05 0.12 RG 1 w\n',txt}}
function cntAll(r,map){return [cntOps(r.openings||[],map),cntPil(r.pilares||[]),cntHue(r.huecos||[])].filter(Boolean).join(' · ')}
function inPoly(pt,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i].y>pt.y)!==(P[j].y>pt.y)&&pt.x<(P[j].x-P[i].x)*(pt.y-P[i].y)/(P[j].y-P[i].y)+P[i].x)c=!c}return c}
function compute(room){
  const E=room.edges,n=E.length;
  const ecm=effCm(room);const meas=ecm.map(v=>v!=null);
  const mCount=meas.filter(Boolean).length;
  let s=1;
  if(mCount&&!room.noS){let sc=0,sp=0;E.forEach((e,i)=>{if(ecm[i]!=null){sc+=ecm[i];sp+=e.lenPx}});s=sc/sp}
  const d=E.map(e=>({x:Math.cos(e.ang),y:Math.sin(e.ang)}));
  const L=E.map((e,i)=>ecm[i]!=null?ecm[i]:e.lenPx*s);
  const un=meas.map((m,i)=>m?-1:i).filter(i=>i>=0);
  let solved=-1;
  if(un.length===1&&mCount>0){const k=un[0];let sx=0,sy=0;
    for(let i=0;i<n;i++)if(i!==k){sx+=L[i]*d[i].x;sy+=L[i]*d[i].y}
    L[k]=Math.max(1,-(sx*d[k].x+sy*d[k].y));solved=k}
  let ex=0,ey=0;for(let i=0;i<n;i++){ex+=L[i]*d[i].x;ey+=L[i]*d[i].y}
  const err0=Math.hypot(ex,ey);
  if(room.sq!==false&&err0>1e-9){const w=L.map((l,i)=>(meas[i]||i===solved)?(room.noS?.001:1):40);let a=0,b=0,c2=0;
    for(let i=0;i<n;i++){a+=w[i]*d[i].x*d[i].x;b+=w[i]*d[i].x*d[i].y;c2+=w[i]*d[i].y*d[i].y}
    const det=a*c2-b*b;
    if(Math.abs(det)>1e-9){const lx=(-c2*ex+b*ey)/det,ly=(b*ex-a*ey)/det,L2=L.map((l,i)=>l+w[i]*(d[i].x*lx+d[i].y*ly));
      if(L2.every(v=>v>=1)){for(let i=0;i<n;i++)L[i]=L2[i];ex=0;ey=0;for(let i=0;i<n;i++){ex+=L[i]*d[i].x;ey+=L[i]*d[i].y}}}}
  const tot=L.reduce((a,b)=>a+b,0);
  const P=[];let x=0,y=0,cum=0;
  for(let i=0;i<n;i++){P.push({x:x-ex*cum/tot,y:y-ey*cum/tot});x+=L[i]*d[i].x;y+=L[i]*d[i].y;cum+=L[i]}
  let area=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];area+=a.x*b.y-b.x*a.y}
  area=Math.abs(area)/2;
  let hueA=0;(room.huecos||[]).forEach(h=>{try{hueA+=hueCm(h).area}catch(_){}});const areaB=area;area=Math.max(0,area-hueA);
  const lens=P.map((p,i)=>dist(p,P[(i+1)%n]));
  const known=mCount>0&&un.length<=1;
  return {P,L,lens,est:E.map((e,i)=>ecm[i]==null&&i!==solved),der:ecm.map((v,i)=>v!=null&&E[i].cm==null),solved,err:err0,known,hasScale:mCount>0,area,areaB,hueA,perim:lens.reduce((a,b)=>a+b,0),s,n,mCount};
}
