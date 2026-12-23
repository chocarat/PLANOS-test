// PLANOS TEST · Planta completa, sanitarios y notas a mano
// ===== Planta completa =====
function xf(T,p){return {x:T.c*p.x-T.s*p.y+T.tx,y:T.s*p.x+T.c*p.y+T.ty}}
function xfv(T,v){return {x:T.c*v.x-T.s*v.y,y:T.s*v.x+T.c*v.y}}
function edgeFrame(c,i){const A=c.P[i],B=c.P[(i+1)%c.n],L=dist(A,B)||1,d={x:(B.x-A.x)/L,y:(B.y-A.y)/L},sg=polySg(c.P);return{A,B,L,d,no:{x:sg*d.y,y:-sg*d.x}}}
function roomGeo(r){const c=compute(r);if(!c.hasScale)return null;return {r,c,tt:r.edges.map(espOf)}}
function placeChild(gA,TA,gB,lk){
  let pa,pb,na,nb,ea,eb;
  if(lk.m==='door'){
    const oA=(gA.r.openings||[]).find(o=>o.id===lk.oa),oB=(gB.r.openings||[]).find(o=>o.id===lk.ob);if(!oA||!oB)return null;
    const sa=opSegs(gA.c,gA.tt,oA),sb=opSegs(gB.c,gB.tt,oB);if(!sa||!sb)return null;
    ea=oA.edge;eb=oB.edge;
    pa={x:sa.A.x+sa.d.x*(sa.pos+sa.w/2),y:sa.A.y+sa.d.y*(sa.pos+sa.w/2)};pb={x:sb.A.x+sb.d.x*(sb.pos+sb.w/2),y:sb.A.y+sb.d.y*(sb.pos+sb.w/2)};na=sa.no;nb=sb.no;
  }else if(lk.m==='cota'){
    ea=lk.ea;eb=lk.eb;if(!(ea>=0&&ea<gA.c.n&&eb>=0&&eb<gB.c.n))return null;
    const fa=edgeFrame(gA.c,ea),fb=edgeFrame(gB.c,eb),u=lk.ca?{x:-fa.d.x,y:-fa.d.y}:fa.d,q=lk.ca?fa.B:fa.A,d=+lk.d||0;
    pa={x:q.x+u.x*d,y:q.y+u.y*d};pb=lk.cb?fb.B:fb.A;na=fa.no;nb=fb.no;
  }else return null;
  const t=Math.max(gA.tt[ea],gB.tt[eb]),nap=xfv(TA,na),A0=xf(TA,pa);
  const phi=Math.atan2(-nap.y,-nap.x)-Math.atan2(nb.y,nb.x),c=Math.cos(phi),s=Math.sin(phi);
  const tg={x:A0.x+nap.x*t,y:A0.y+nap.y*t};
  return {c,s,tx:tg.x-(c*pb.x-s*pb.y),ty:tg.y-(s*pb.x+c*pb.y)}}
function layoutPlanta(p){
  const G={};p.rooms.forEach(r=>{const g=roomGeo(r);if(g)G[r.id]=g});
  const ids=p.rooms.map(r=>r.id).filter(id=>G[id]),T={},linked=[];
  if(!ids.length)return {G,T,ids,loose:[]};
  T[ids[0]]={c:1,s:0,tx:0,ty:0};
  let ch=true;
  while(ch){ch=false;ids.forEach(id=>{if(T[id])return;const lk=G[id].r.link;
    if(lk&&lk.m&&lk.m!=='none'&&T[lk.to]){const t=placeChild(G[lk.to],T[lk.to],G[id],lk);if(t){T[id]=t;ch=true}}})}
  const bb=id=>{const g=G[id],O=offsetPoly(g.c.P,g.tt).concat(g.c.P).map(q=>xf(T[id],q));let a=1e9,b=1e9,c2=-1e9,d=-1e9;O.forEach(q=>{a=Math.min(a,q.x);b=Math.min(b,q.y);c2=Math.max(c2,q.x);d=Math.max(d,q.y)});return{a,b,c:c2,d}};
  const loose=ids.filter(id=>!T[id]);
  if(loose.length){let mx=-1e9,my=1e9;ids.filter(id=>T[id]).forEach(id=>{const b=bb(id);mx=Math.max(mx,b.c);my=Math.min(my,b.b)});
    loose.forEach(id=>{T[id]={c:1,s:0,tx:0,ty:0};const b=bb(id);T[id]={c:1,s:0,tx:mx+150-b.a,ty:my-b.b};mx=bb(id).c})}
  return {G,T,ids,loose}}


// ===== Sanitarios (como armarios, con símbolo propio) =====
const SNDIM={wc:[40,70],bide:[36,56],lav:[60,45],ban:[170,80],du:[100,100]},SANN={wc:'WC',bide:'Bidé',lav:'Lavabo',ban:'Bañera',du:'Ducha'},SNPRE={wc:'WC',bide:'BD',lav:'LV',ban:'BA',du:'DU'};
function san(o,rect){
  const R0=rect[0],R1=rect[1],R3=rect[3],w=o.w,d=o.d||60,ux=(R1.x-R0.x)/w,uy=(R1.y-R0.y)/w,vx=(R3.x-R0.x)/d,vy=(R3.y-R0.y)/d;
  const P=(a,b)=>({x:R0.x+ux*a+vx*b,y:R0.y+uy*a+vy*b}),m=Math.min(w,d),F='#e6f0f7';
  const ell=(ca,cb,ra,rb,n)=>{const p=[];n=n||28;for(let k=0;k<n;k++){const t=k/n*2*Math.PI;p.push(P(ca+ra*Math.cos(t),cb+rb*Math.sin(t)))}return p};
  const rr=(a0,b0,a1,b1,r)=>{const p=[],n=6;r=Math.max(0.01,Math.min(r,(a1-a0)/2,(b1-b0)/2));
    [[a1-r,b0+r,-90],[a1-r,b1-r,0],[a0+r,b1-r,90],[a0+r,b0+r,180]].forEach(([ca,cb,s])=>{for(let k=0;k<=n;k++){const t=(s+k/n*90)*Math.PI/180;p.push(P(ca+r*Math.cos(t),cb+r*Math.sin(t)))}});return p};
  const S=[];
  switch(o.sn){
    case 'wc':S.push({p:rr(.08*w,0,.92*w,.3*d,2),c:1,f:F},{p:ell(.5*w,.64*d,.46*w,.36*d),c:1,f:F},{p:ell(.5*w,.64*d,.32*w,.24*d),c:1});break;
    case 'bide':S.push({p:ell(.5*w,.52*d,.46*w,.46*d),c:1,f:F},{p:ell(.5*w,.52*d,.3*w,.3*d),c:1},{p:rr(.35*w,0,.65*w,.08*d,1),c:1,f:F});break;
    case 'lav':S.push({p:rr(0,0,w,d,.18*m),c:1,f:F},{p:ell(.5*w,.55*d,.38*w,.34*d),c:1},{p:ell(.5*w,.2*d,.04*m,.04*m,10),c:1});break;
    case 'ban':{const i=.09*m;S.push({p:rr(0,0,w,d,.1*d),c:1,f:F},{p:rr(i,i,w-i,d-i,.3*m),c:1},{p:ell(Math.min(.12*w,w/2),.5*d,.035*m,.035*m,10),c:1});break}
    case 'du':{const i=.07*m;S.push({p:rr(0,0,w,d,.04*m),c:1,f:F},{p:rr(i,i,w-i,d-i,.05*m),c:1},{p:ell(.5*w,.5*d,.05*m,.05*m,12),c:1});break}
    default:S.push({p:[P(0,0),P(w,0),P(w,d),P(0,d)],c:1,f:F})}
  return S}
function sanDraw(ctx,sh,path){ctx.lineWidth=1.2;sh.forEach(s=>{path(s.p,s.c);if(s.f){ctx.fillStyle=s.f;ctx.fill()}ctx.strokeStyle='#1c4a6e';ctx.stroke()})}
function sanPdf(sh,pl){let o='0.2 0.05 0.12 rg 0.11 0.29 0.43 RG 0.8 w\n';sh.forEach(s=>{o+=(s.f?'0.9 0.94 0.97 rg\n':'')+pl(s.p)+(s.c?(s.f?'h B\n':'h S\n'):'S\n')});return o+'0.2 0.05 0.12 rg 0.2 0.05 0.12 RG\n'}

// ===== Notas a mano alzada =====

const NCOL=['#222222','#d32f2f','#1565c0'],NW=[2,4],NPDF=['0.13 0.13 0.13','0.83 0.18 0.18','0.08 0.4 0.75'],NPW=[0.7,1.4];
function noteHit(pts,p,r){if(pts.length===1)return dist(pts[0],p)<=r;for(let i=0;i<pts.length-1;i++)if(ptSegDist(p,pts[i],pts[i+1])<=r)return true;return false}
function noteErase(arr,p,r){let ch=false;for(let i=arr.length-1;i>=0;i--)if(noteHit(arr[i].p,p,r)){arr.splice(i,1);ch=true}return ch}
function noteSimp(pts){return pts.length>2?rdp(pts,.4):(pts.length===1?[pts[0],pts[0]]:pts)}
function notePdf(list,X,Y){let o='';(list||[]).forEach(nt=>{if(!nt.p||nt.p.length<2)return;o+=NPDF[nt.c]+' RG '+NPW[nt.w]+' w 1 J 1 j\n'+nt.p.map((z,i)=>`${X(z).toFixed(1)} ${Y(z).toFixed(1)} ${i?'l':'m'}`).join('\n')+'\nS\n'});return o+'0 J 0 j\n'}
const NBAR=`<button class="sec" data-nc="0" style="color:#222">●</button><button class="sec" data-nc="1" style="color:#d32f2f">●</button><button class="sec" data-nc="2" style="color:#1565c0">●</button><button class="sec" data-nw="0">╱ Fino</button><button class="sec" data-nw="1">━ Grueso</button><button class="sec" data-ne="1">⌫ Goma</button><button class="sec" data-nv="1">👁 Capa</button><button class="sec" data-nx="1">Borrar notas</button>`;


