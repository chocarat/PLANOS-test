// PLANOS TEST · Croquizador de habitaciones
// ===== Croquizador =====
let cz=null;
const OPM=['puerta','pcorr','pcext','phue','pdoble','ventana','armario','sanit'];
const MH={seq:'SECUENCIA: toca los lados en el orden en que vas a medirlos (aparecen globos numerados) y pulsa ▶ Medir. Cada medida del láser pasa sola al siguiente lado. Toca un globo para saltar a ese lado.',hueco:'Modo ESCALERA / HUECO: dibuja con el dedo el polígono dentro de la habitación · toca el hueco y luego uno de sus lados para medirlo, o una pared para dar la distancia (0 = pegado) · toca de nuevo el hueco para editarlo · mantén y arrastra para moverlo: se pega a las paredes cercanas',nodo:'Modo ＋NODO: toca un lado para añadir un vértice · arrastra un vértice para moverlo',quitar:'Modo －NODO: toca un vértice para quitarlo',pilar:'Modo PILAR: toca dentro de la habitación para colocarlo · toca un pilar y luego una pared para medir · toca de nuevo el pilar para editarlo · mantén y arrastra para moverlo',tramo:'Modo TABIQUE / ANTEPECHO: arrastra con el dedo para dibujar un tramo (se ajusta a 0°, 45°, 90° y a las paredes) · toca un tramo para editarlo y medirlo · arrástralo para moverlo · arrastra un extremo para alargarlo o acortarlo',phue:'Modo HUECO (H): toca un lado para abrir un hueco sin carpintería (paso libre en el muro) · toca el hueco para editar ancho, alto y distancias · mantén y arrastra para moverlo',pcext:'Modo CORREDERA EXTERIOR (PE): toca un lado para colocarla; las hojas deslizan sobre el cerramiento, sin embutirse · toca para editar hojas, persiana, ancho y alto · mantén y arrastra para moverla',pcorr:'Modo CORREDERA (PC): toca un lado para colocarla, se embute en el muro · toca para cambiar de lado · mantén y arrastra para moverla · mantén y suelta para editarla',pdoble:'Modo PUERTA DOBLE (PD): toca un lado para colocarla · toca para girarla · mantén y arrastra para moverla · mantén y suelta para editarla',puerta:'Modo PUERTA: toca un lado para colocarla · toca la puerta para girarla · mantén y arrastra para moverla · mantén y suelta para editarla',armario:'Modo ARMARIO: toca un lado para colocarlo (fondo 60) · toca el armario para editarlo · mantén y arrastra para moverlo · se ajusta a ras de paredes en ángulo recto',ventana:'Modo VENTANA: toca un lado para colocarla · toca la ventana para editarla · mantén y arrastra para moverla',larga:'Medida TOTAL: toca dos lados paralelos opuestos',muro:'Modo MUROS: toca un lado para alternar muro / tabique',sanit:'Modo SANITARIOS: elige el aparato arriba y toca un lado para colocarlo · toca el aparato para editarlo · mantén y arrastra para moverlo · bañera y ducha se ajustan a la esquina',esp:'Modo ESPESOR: toca un lado para cambiar su espesor (cm)',det:'Modo DETALLE: toca un punto de la habitación para marcarlo con un número y hacer su foto · toca un marcador para añadir una nota o repetir la foto · arrastra un marcador para moverlo',nota:'Modo NOTAS: dibuja con el lápiz (o con el dedo si no usas lápiz) · pellizca para zoom · es una capa aparte, no cambia la geometría'};
function croquizar(rid,linkTo){
  const p=PL();let room=null,isNew=false;
  if(rid){const r=p.rooms.find(x=>x.id===rid);room=JSON.parse(JSON.stringify(r));room.longs=room.longs||[];room.openings=room.openings||[];room.pilares=room.pilares||[];room.huecos=room.huecos||[];room.tramos=room.tramos||[]}else{isNew=true}
  cz={planta:p,room,isNew,stroke:null,moved:false,start:null,sel:-1,sheet:null,tr:null,pid:null,dirty:false,mode:'n',longA:-1,hitV:-1,drag:null,c:null,skipBlur:false,undo:[],view:{z:1,x:0,y:0},ptrs:new Map(),pinching:false,pz:null,trHS:null,opI:-1,opArm:false,opDrag:false,opT:null,opGrab:0,opSheet:null,pSel:-1,piI:-1,piArm:false,piDrag:false,piT:null,piGrab:null,pilSheet:null,hSel:-1,hI:-1,hArm:false,hDrag:false,hT:null,hGrab:null,hPre:null,hueSheet:null,nombre:room?room.nombre:'Habitación '+(p.rooms.length+1),alt:room?(room.ht!=null?mG(room.ht):''):hDef(p),linkTo:linkTo||null,nCol:0,nW:0,nEr:false,nSt:null,nPan:null,penSeen:false,sSub:'wc'};
  const ov=document.createElement('div');ov.className='ann';ov.id='cz';
  const unit=localStorage.getItem('planostest_unit')==='cm'?'cm':'m';
  ov.innerHTML=`<div class="tb"><input id="czn" class="fd" type="text" style="flex:1;min-width:90px;padding:8px;font-size:16px" placeholder="Nombre de la habitación" value="${esc(cz.nombre)}"><input id="czh2" class="fd" type="text" inputmode="decimal" enterkeyhint="done" style="width:84px;padding:8px;font-size:16px" placeholder="Alt. techo m" value="${esc(cz.alt)}"><button class="sec" id="czU">↶</button><button class="sec" id="czmZ" title="Borrar elementos al toque" aria-label="Borrar elementos al toque">🗑</button><button class="sec" id="czx">✕</button><button id="czok" style="background:#fff;color:${VTXT}">✔ Hecho</button><button class="sec" id="czfd" title="Plegar o desplegar herramientas">▾</button></div>
  <div class="tb fd" id="czG" style="padding-top:0"><button class="sec" data-g="h">Habitación</button><button class="sec" data-g="o">Huecos</button><button class="sec" data-g="e">Elementos</button></div>
  <div class="tb fd" id="czP" style="padding-top:0"><div data-p="h" style="display:contents"><button class="sec" id="czF">⌖ Ajustar</button><button class="sec" id="czQ">⊾ Recuadrar</button><button class="sec" id="czmN">＋ Nodo</button><button class="sec" id="czmQ">－ Nodo</button><button class="sec" id="czmL">↔ Medida total</button><button class="sec" id="czmM">▮ Muros</button><button class="sec" id="czmE">✎ Espesor</button><button class="sec" id="czmQs">🔢 Secuencia</button><button class="sec" id="czmQh">📐 Posicionar huecos</button><button class="sec" id="czb">Borrar</button></div><div data-p="o" style="display:none"><button class="sec" id="czmP">🚪 Puerta</button><button class="sec" id="czmC">⇄ Corredera</button><button class="sec" id="czmX">⇉ Corredera ext.</button><button class="sec" id="czmD">🚪🚪 Doble</button><button class="sec" id="czmU">▯ Hueco</button><button class="sec" id="czmW">▭ Ventana</button><button class="sec" id="czmA">▤ Armario</button></div><div data-p="e" style="display:none"><button class="sec" id="czmI">■ Pilar</button><button class="sec" id="czmH">⬚ Escalera / hueco</button><button class="sec" id="czmS">🚿 Sanitarios</button><button class="sec" id="czmR">▬ Tabique / antepecho</button><button class="sec" id="czmT">✏ Notas</button><button class="sec" id="czmK">📍 Detalle</button></div></div>
  <div class="tb fd" id="czSb" style="padding-top:0;display:none"><button class="sec" data-sn="wc">WC</button><button class="sec" data-sn="bide">Bidé</button><button class="sec" data-sn="lav">Lavabo</button><button class="sec" data-sn="ban">Bañera</button><button class="sec" data-sn="du">Ducha</button></div>
  <div class="tb fd" id="czNb" style="padding-top:0;display:none">${NBAR}</div>
  <div id="czi">Dibuja la habitación con el dedo</div><div id="czw"><canvas id="czc"></canvas><div id="czh">Dibuja con el dedo el contorno de la habitación.<br>Se rectificará solo.</div></div>
  <div id="czs"><h3 id="czt">Lado</h3><div class="mut" id="czm" style="margin-bottom:6px"></div><form id="czf" autocomplete="off"><div class="row" id="czr1"><input id="czv" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Medida"><select id="czu"><option value="m">m</option><option value="cm">cm</option></select></div><div class="row" id="czr2"><select id="czq"><option value="tab">Tabique</option><option value="muro">Muro</option></select><input id="cze" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Espesor (cm)"></div><div style="display:flex;gap:6px"><button type="submit" id="czy" style="flex:1">Aceptar</button><button type="button" class="sec" id="czd" style="flex:1">Quitar</button><button type="button" class="sec" id="czk" style="flex:1">Cancelar</button></div></form></div>
  <div id="czp"><h3 id="czpt">Pilar</h3><div class="mut" id="czpm" style="margin-bottom:6px"></div><form id="czpf" autocomplete="off"><div class="row"><label class="chk" style="border:0;margin:0;flex:1"><input type="checkbox" id="czprd" style="flex:none;padding:0">Redondo (Ø)</label></div><div class="row"><input id="czpw" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Ancho (m)"><input id="czph" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Fondo (m)"></div>
  <div class="row"><input id="czpr" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Giro (°)"><button type="button" class="sec" data-r="45">+45°</button><button type="button" class="sec" data-r="90">+90°</button></div>
  <div class="row"><button type="submit">Aceptar</button><button type="button" class="sec" id="czpq">Sin medidas</button><button type="button" class="red" id="czpe">Eliminar</button><button type="button" class="sec" id="czpk">Cancelar</button></div></form></div>
  <div id="czo"><h3 id="czot">Hueco</h3><form id="czof" autocomplete="off"><div class="row"><input id="czow" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Ancho de hoja (m)"></div>
  <div class="row" id="czar" style="display:none"><input id="czafo" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Fondo (m)"><label class="chk" style="border:0;margin:0;flex:1"><input type="checkbox" id="czaem" style="flex:none;padding:0">Empotrado</label><input id="czatl" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Tabique (cm)"></div><div class="row" id="czvf" style="display:none"><input id="czoalt" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Alto (m)"><select id="czonh" style="display:none;font-size:18px;flex:1;padding:9px"><option value="2">2 hojas</option><option value="3">3 hojas</option><option value="4">4 hojas</option><option value="5">5 hojas</option><option value="6">6 hojas</option></select><input id="czoalf" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Antepecho (m)"><label class="chk" style="border:0;margin:0;flex:1"><input type="checkbox" id="czoper" style="flex:none;padding:0">Persiana</label></div><div class="row" id="czos"><select id="czosub"><option value="abatible">Abatible (P)</option><option value="corredera">Corredera (PC)</option><option value="cext">Corredera exterior (PE)</option><option value="hueco">Hueco sin carpintería (H)</option><option value="doble">Doble (PD)</option></select></div><div class="row" id="czdh" style="display:none"><input id="czdh1" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Hoja 1 (m)"><input id="czdh2" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Hoja 2 (m)"></div>
  <div class="row" id="czoc"><button type="button" class="sec" data-w="0,62">0,62</button><button type="button" class="sec" data-w="0,72">0,72</button><button type="button" class="sec" data-w="0,82">0,82</button><button type="button" class="sec" data-w="0,92">0,92</button></div>
  <div class="row"><input id="czod1" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Dist. inicio (m)"><input id="czod2" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Dist. fin (m)"></div>
  <div class="row"><button type="submit" id="czoy">Aceptar</button><button type="button" class="red" id="czoe">Eliminar</button><button type="button" class="sec" id="czosw" style="display:none">⟲ Girar</button><button type="button" class="sec" id="czok2">Cancelar</button></div></form></div>
  <div id="czg"><h3 id="czgt">Escalera / hueco</h3><div class="mut" id="czgm" style="margin-bottom:6px"></div><form id="czgf" autocomplete="off"><div class="row"><select id="czgtp"><option value="h">Hueco de forjado</option><option value="e">Escalera</option></select></div>
  <div id="czge1"><div class="row"><input id="czgn" type="text" inputmode="numeric" enterkeyhint="done" placeholder="Nº de peldaños"><select id="czgd"><option value="">Sin flecha</option><option value="N">Flecha ↑ (arriba)</option><option value="E">Flecha → (derecha)</option><option value="S">Flecha ↓ (abajo)</option><option value="W">Flecha ← (izquierda)</option></select><select id="czgs"><option value="s">Sube</option><option value="b">Baja</option></select></div>
  <div class="row"><input id="czga" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Ancho del tramo (cm)"><select id="czgl"><option value="m">Meseta en los giros</option><option value="c">Peldaños en los giros</option></select></div>
  <div class="row"><button type="button" class="sec" id="czgr">✎ Dibujar recorrido</button><button type="button" class="sec" id="czgr0">Quitar recorrido</button></div><div class="mut" id="czgi"></div><div id="czgfl" style="margin-top:6px"></div></div>
  <div class="row"><input id="czgx" type="text" enterkeyhint="done" placeholder="Texto adicional (opcional)"></div>
  <div class="row"><button type="submit">Aceptar</button><button type="button" class="sec" id="czgq">Sin medidas</button><button type="button" class="red" id="czge">Eliminar</button><button type="button" class="sec" id="czgk">Cancelar</button></div></form></div>
  <div id="czTr"><h3 id="czTrt">Tramo suelto</h3><div class="mut" id="czTrm" style="margin-bottom:6px">Tabique, antepecho o barandilla dentro de la habitación. No descuenta superficie.</div><form id="czTrf" autocomplete="off"><div class="row"><select id="czTrp"><option value="t">Tabique</option><option value="a">Antepecho</option><option value="b">Barandilla</option></select></div>
  <div class="row"><input id="czTrl" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Longitud (m)"><input id="czTre" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Espesor (cm)"></div>
  <div class="row"><input id="czTrh" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Altura (m)"><input id="czTrx" type="text" enterkeyhint="done" placeholder="Texto (opcional)"></div>
  <div class="row"><button type="submit">Aceptar</button><button type="button" class="red" id="czTrd">Eliminar</button><button type="button" class="sec" id="czTrk">Cancelar</button></div></form></div>
  <div id="czD" style="position:fixed;left:0;right:0;bottom:0;background:#fff;box-shadow:0 -4px 20px #0005;padding:14px;display:none;z-index:61"><h3>Detalle <span id="czDn"></span></h3><img id="czDi" style="max-height:110px;max-width:100%;display:none;margin-bottom:6px;border:1px solid #ddd"><textarea id="czdt" placeholder="Nota (singularidad: fisura, humedad, instalación…)" style="min-height:60px;font-size:18px"></textarea>
  <div class="row" style="display:flex;gap:8px;margin:6px 0"><button type="button" class="sec" id="czDm" style="flex:1;margin:0">🎤 Dictar</button><button type="button" class="sec" id="czDf" style="flex:1;margin:0">📷 Repetir foto</button></div>
  <div class="row" style="display:flex;gap:8px"><button type="button" id="czDy" style="flex:1;margin:0">Aceptar</button><button type="button" class="red" id="czDe" style="flex:1;margin:0">Eliminar</button><button type="button" class="sec" id="czDk" style="flex:1;margin:0">Cerrar</button></div></div>`;
  document.body.appendChild(ov);
  const cv=ov.querySelector('#czc'),ctx=cv.getContext('2d');
  const q=id=>ov.querySelector(id);
  q('#czu').value=unit;
  const rect=()=>cv.getBoundingClientRect();
  function resize(){const r=rect(),k=window.devicePixelRatio||1;cv.width=r.width*k;cv.height=r.height*k;ctx.setTransform(k,0,0,k,0,0);draw()}
  function setTr(c){const r=rect(),m=52;let a=1e9,b=1e9,c2=-1e9,d=-1e9;c.P.forEach(p=>{a=Math.min(a,p.x);b=Math.min(b,p.y);c2=Math.max(c2,p.x);d=Math.max(d,p.y)});
    const w=Math.max(c2-a,1),h=Math.max(d-b,1),k=Math.min((r.width-2*m)/w,(r.height-2*m)/h);cz.tr={k,ox:(r.width-w*k)/2-a*k,oy:(r.height-h*k)/2-b*k};cz.trHS=c.hasScale}
  const S2=p=>({x:(p.x*cz.tr.k+cz.tr.ox)*cz.view.z+cz.view.x,y:(p.y*cz.tr.k+cz.tr.oy)*cz.view.z+cz.view.y});
  const viewDef=()=>cz.view.z===1&&!cz.view.x&&!cz.view.y;
  function updUndo(){const b=q('#czU');b.textContent='↶'+(cz.undo.length?' '+cz.undo.length:'');b.style.opacity=cz.undo.length?1:.5}
  function pushUndo(){cz.undo.push(JSON.stringify(cz.room));if(cz.undo.length>60)cz.undo.shift();updUndo()}
  function doUndo(){if(!cz.undo.length){toast('Nada que deshacer');return}
    if(cz.shu&&cz.shu.run){cz.shu.run=false;cz.shu.edge=-1;if(cz.sqR)cz.sqR.style.display='none'}
    cz.room=JSON.parse(cz.undo.pop());cz.sel=-1;cz.longA=-1;cz.drag=null;if(cz.sheet){cz.sheet=null;q('#czs').style.display='none';q('#czv').blur();q('#cze').blur()}
    cz.opSheet=null;q('#czo').style.display='none';cz.pilSheet=null;q('#czp').style.display='none';cz.pSel=-1;cz.hueSheet=null;q('#czg').style.display='none';cz.hSel=-1;cz.trSheet=null;q('#czTr').style.display='none';cz.dirty=true;updUndo();draw()}
  q('#czU').onclick=doUndo;
  q('#czQ').onclick=()=>{if(!cz.room){toast('Dibuja primero la habitación');return}
    const R=cz.room,E=R.edges,n=E.length,TL=10*Math.PI/180,R2=Math.PI/2;pushUndo();let k=0,mx=0;
    let an=0,ad=9;E.forEach((e,i)=>{const dv=Math.abs(angDiff(e.ang,Math.round(e.ang/R2)*R2));if(dv<ad-1e-9){ad=dv;an=i}});
    if(ad<=TL){const tg=Math.round(E[an].ang/R2)*R2;if(ad>1e-6){E[an].ang=tg;k++;mx=Math.max(mx,ad)}}
    for(let q2=1;q2<n;q2++){const i=(an+q2)%n,pv=(i-1+n)%n;let t=E[i].ang-E[pv].ang;t=Math.atan2(Math.sin(t),Math.cos(t));
      if(Math.abs(Math.abs(t)-R2)<=TL){const tg=E[pv].ang+(t>0?R2:-R2),dv=angDiff(E[i].ang,tg);if(dv>1e-6){E[i].ang=tg;k++;mx=Math.max(mx,dv)}}}
    R.sq=true;cz.dirty=true;draw();
    toast('⊾ Recuadrado · '+(k?k+' ángulo(s) corregido(s), desvío máx '+(mx*180/Math.PI).toFixed(1).replace('.',',')+'°':'los ángulos ya estaban a 90°')+' · el cierre se reparte ajustando longitudes')};
  const GM={det:'e',nodo:'h',quitar:'h',larga:'h',muro:'h',esp:'h',puerta:'o',pcorr:'o',pcext:'o',phue:'o',pdoble:'o',tramo:'e',ventana:'o',armario:'o',pilar:'e',hueco:'e',nota:'e',sanit:'e'};
  function showG(g){cz.g=g;ov.querySelectorAll('[data-p]').forEach(d=>{d.style.display=d.dataset.p===g?'contents':'none'});ov.querySelectorAll('[data-g]').forEach(b=>{b.style.outline=b.dataset.g===g?'2px solid #fff':'';b.style.outlineOffset='-2px'});try{localStorage.setItem('planostest_grp',g)}catch(_){}}
  ov.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>showG(b.dataset.g));
  function setFold(f){ov.classList.toggle('fold',f);q('#czfd').textContent=f?'▴':'▾';try{localStorage.setItem('planostest_fold',f?'1':'0')}catch(_){}}
  q('#czfd').onclick=()=>setFold(!ov.classList.contains('fold'));
  function setMode(m){cz.mode=cz.mode===m?'n':m;cz.longA=-1;cz.sel=-1;cz.pSel=-1;cz.hSel=-1;if(cz.mode==='seq'){if(!cz.seq){if(!cz.room||!cz.room.edges.length){cz.mode='n';toast('Dibuja primero la habitación');return}cz.seq={list:[],run:false,i:0}}}else if(cz.seq){cz.seq=null;clearTimeout(cz.seqT);if(cz.sqR)cz.sqR.style.display='none'}
    if(cz.mode==='shu'){if(!cz.shu){if(!cz.room||!cz.room.edges.length){cz.mode='n';toast('Dibuja primero la habitación');return}cz.shu={edge:-1,run:false,i:0}}}else if(cz.shu){cz.shu=null;clearTimeout(cz.seqT);if(cz.sqR)cz.sqR.style.display='none';if(cz.sheet)closeSheet()}
    if(cz.sqB){seqBar();if(cz.shu)shuBar()}
    [['nodo','#czmN'],['quitar','#czmQ'],['puerta','#czmP'],['pcorr','#czmC'],['pcext','#czmX'],['phue','#czmU'],['tramo','#czmR'],['pdoble','#czmD'],['pilar','#czmI'],['hueco','#czmH'],['ventana','#czmW'],['armario','#czmA'],['larga','#czmL'],['muro','#czmM'],['esp','#czmE'],['nota','#czmT'],['det','#czmK'],['sanit','#czmS'],['seq','#czmQs'],['shu','#czmQh'],['supr','#czmZ']].forEach(([k,id])=>{const b=q(id);b.style.background=cz.mode===k?'#fff':'';b.style.color=cz.mode===k?VTXT:''});q('#czNb').style.display=cz.mode==='nota'?'flex':'none';q('#czSb').style.display=cz.mode==='sanit'?'flex':'none';if(GM[cz.mode])showG(GM[cz.mode]);draw()}
  q('#czmZ').onclick=()=>{setMode('supr');if(cz.mode==='supr')toast('Modo borrar: toca un elemento para quitarlo (↶ lo recupera). Vuelve a pulsar 🗑 para salir')};q('#czmN').onclick=()=>setMode('nodo');q('#czmQ').onclick=()=>setMode('quitar');q('#czmP').onclick=()=>setMode('puerta');q('#czmC').onclick=()=>setMode('pcorr');q('#czmX').onclick=()=>setMode('pcext');q('#czmU').onclick=()=>setMode('phue');q('#czmR').onclick=()=>{if(cz.mode!=='tramo'&&(!cz.room||!compute(cz.room).hasScale)){toast('Primero mide algún lado para tener escala');return}setMode('tramo')};q('#czmD').onclick=()=>setMode('pdoble');q('#czmI').onclick=()=>setMode('pilar');q('#czmH').onclick=()=>setMode('hueco');q('#czmW').onclick=()=>setMode('ventana');q('#czmA').onclick=()=>setMode('armario');q('#czmL').onclick=()=>setMode('larga');q('#czmM').onclick=()=>setMode('muro');q('#czmE').onclick=()=>setMode('esp');
  const updS=()=>ov.querySelectorAll('[data-sn]').forEach(b=>{b.style.background=b.dataset.sn===cz.sSub?'#fff':''});
  ov.querySelectorAll('[data-sn]').forEach(b=>b.onclick=()=>{cz.sSub=b.dataset.sn;updS()});
  q('#czmS').onclick=()=>{setMode('sanit');updS()};q('#czmQs').onclick=()=>setMode('seq');q('#czmQh').onclick=()=>setMode('shu');
  const updN=()=>{ov.querySelectorAll('[data-nc]').forEach(b=>{b.style.background=(+b.dataset.nc===cz.nCol&&!cz.nEr)?'#fff':''});ov.querySelectorAll('[data-nw]').forEach(b=>{b.style.background=(+b.dataset.nw===cz.nW)?'#fff':''});
    q('[data-ne]').style.background=cz.nEr?'#fff':'';q('[data-nv]').textContent=(cz.room&&cz.room.nOff)?'👁 Capa: oculta':'👁 Capa: visible'};
  ov.querySelectorAll('[data-nc]').forEach(b=>b.onclick=()=>{cz.nCol=+b.dataset.nc;cz.nEr=false;updN()});
  ov.querySelectorAll('[data-nw]').forEach(b=>b.onclick=()=>{cz.nW=+b.dataset.nw;cz.nEr=false;updN()});
  q('[data-ne]').onclick=()=>{cz.nEr=!cz.nEr;updN()};
  q('[data-nv]').onclick=()=>{if(!cz.room)return;pushUndo();cz.room.nOff=!cz.room.nOff;cz.dirty=true;updN();draw()};
  q('[data-nx]').onclick=()=>{if(cz.room&&(cz.room.notes||[]).length&&confirm('¿Borrar todas las notas de esta habitación?')){pushUndo();cz.room.notes=[];cz.dirty=true;draw()}};
  q('#czmK').onclick=()=>{if(!cz.room||!compute(cz.room).hasScale){toast('Primero mide algún lado para tener escala');return}setMode('det')};
  q('#czmT').onclick=()=>{if(!cz.room||!compute(cz.room).hasScale){toast('Primero mide algún lado para tener escala');return}setMode('nota');updN()};

  function info(c){const el=q('#czi');let t='',cl='';
    if(cz.mode!=='n'){t=MH[cz.mode];if(cz.mode==='larga'&&cz.longA>=0)t='Medida TOTAL: toca ahora el lado opuesto (paralelo al lado '+(cz.longA+1)+')'}
    else if(!c.hasScale)t='Toca un lado para medir · arrastra un vértice para corregir · pellizca para zoom';
    else{t='Superficie '+(c.area/1e4).toFixed(2).replace('.',',')+' m²'+(c.hueA>0?' (descontados '+(c.hueA/1e4).toFixed(2).replace('.',',')+' m² de huecos)':'')+' · Perímetro '+fmtM(c.perim);
      if(c.known){t+=' · Cierre: '+c.err.toFixed(1).replace('.',',')+' cm';if(c.solved>=0)t+=' (lado '+(c.solved+1)+' calculado)';cl=c.err>TOL()?'warn':'ok';if(c.err>TOL())t+=' ⚠ revisa medidas'}
      else t+=' · faltan '+c.est.filter(Boolean).length+' lados'}
    if(cz.mode==='rec')t='Dibuja con el dedo el recorrido de la escalera, del arranque al final · toca sin arrastrar para cancelar';
    if(cz.mode==='pilar'&&cz.pSel>=0)t='Pilar seleccionado: toca una pared para medir la distancia a su cara · toca de nuevo el pilar para editarlo';
    if(cz.mode==='hueco'&&cz.hSel>=0)t='Seleccionado: toca un lado suyo para medirlo · toca una pared para dar la distancia (0 = pegado) · toca de nuevo el hueco para editarlo · mantén y arrastra para moverlo';
    if(cz.mode==='n'&&cz.room){const ca=cntAll(cz.room,lmap());if(ca)t+=' · '+ca;let dv=0;(cz.room.pilares||[]).forEach(pl=>{if(c.hasScale)dv=Math.max(dv,solvePil(c,pl).dev)});(cz.room.huecos||[]).forEach(h=>{if(c.hasScale)dv=Math.max(dv,hueGeo(c,h).dev)});if(dv>TOL()){t+=' ⚠ pilar/hueco: medidas con desvío de '+dv.toFixed(1).replace('.',',')+' cm';cl='warn'}}
    el.textContent=t;el.className=cl}
  function draw(){const r=rect();ctx.clearRect(0,0,r.width,r.height);q('#czh').style.display=(cz.room||cz.stroke)?'none':'flex';
    if(cz.room){const c=compute(cz.room);if(!cz.tr||cz.trHS!==c.hasScale){cz.view={z:1,x:0,y:0};setTr(c)}else if(!cz.drag&&viewDef())setTr(c);cz.c=c;const Q=c.P.map(S2);
      const tt=cz.room.edges.map(espOf),OEs=offEnds(c.P,tt),O=OEs.S.map(S2),OX=OEs.E.map(S2),E=cz.room.edges;
      for(let i=0;i<c.n;i++){const j=(i+1)%c.n;ctx.beginPath();ctx.moveTo(Q[i].x,Q[i].y);ctx.lineTo(Q[j].x,Q[j].y);ctx.lineTo(OX[i].x,OX[i].y);ctx.lineTo(O[i].x,O[i].y);ctx.closePath();
        const stt=(!c.hasScale||E[i].cm!=null)?0:(c.est[i]?2:1);ctx.fillStyle=E[i].tipo==='muro'?['#6b2146','#9a6a82','#b5b0b3'][stt]:['#d9a9c0','#e4cbd8','#e3e0e2'][stt];ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#5a0a33';ctx.stroke()}
      ctx.beginPath();Q.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle='#fbe4ee';ctx.fill();
      let cx=0,cy=0;Q.forEach(p=>{cx+=p.x;cy+=p.y});cx/=Q.length;cy/=Q.length;
      for(let i=0;i<c.n;i++){const a=Q[i],b=Q[(i+1)%c.n];ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
        const pend=cz.mode==='larga'&&i===cz.longA;
        ctx.lineWidth=(i===cz.sel||pend)?6:3;ctx.strokeStyle=pend?'#1565c0':(E[i].cm!=null?VERDE:(c.est[i]?'#999':'#e08ab4'));ctx.setLineDash(c.est[i]&&c.hasScale?[8,6]:[]);ctx.stroke();ctx.setLineDash([]);
        const fr=edgeLabelFrac(c,i,cz.room.openings),mx=a.x+(b.x-a.x)*fr,my=a.y+(b.y-a.y)*fr;let nx=-(b.y-a.y),ny=b.x-a.x;const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;if((mx-cx)*nx+(my-cy)*ny<0){nx=-nx;ny=-ny}
        const off=16+tt[i]*cz.tr.k*cz.view.z;ctx.textAlign='center';ctx.textBaseline='middle';
        if(c.hasScale){ctx.font='bold 14px system-ui';ctx.fillStyle=c.est[i]?'#777':'#5a0a33';ctx.fillText((c.est[i]?'~':'')+fmtM(c.lens[i]),mx+nx*off,my+ny*off)}
        else{ctx.font='12px system-ui';ctx.fillStyle='#b0507f';ctx.fillText('lado '+(i+1),mx+nx*off,my+ny*off)}
        if(cz.seq){const k=cz.seq.list.indexOf(i);if(k>=0){const bx=mx+nx*(off+26),by=my+ny*(off+26),cur=cz.seq.run&&cz.seq.i===k,dn=cz.seq.run&&k<cz.seq.i;ctx.beginPath();ctx.arc(bx,by,13,0,6.283);ctx.fillStyle=cur?'#d32f2f':dn?'#2e7d32':'#1565c0';ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(k+1),bx,by)}}
        if(cz.shu&&cz.shu.run&&cz.shu.edge===i){const s=cz.shu,Lw=dist(c.P[i],c.P[(i+1)%c.n]),os=s.its.map(k=>cz.room.openings[k]),ox=nx*(off+10),oy=ny*(off+10);
          const at=x=>({x:a.x+(b.x-a.x)*x/Lw+ox,y:a.y+(b.y-a.y)*x/Lw+oy});ctx.beginPath();ctx.arc(a.x,a.y,7,0,6.283);ctx.fillStyle='#d32f2f';ctx.fill();
          s.steps.forEach((st,k)=>{const o=os[st.j],pv=os[st.j-1],rf=s.ref[st.j];let x0,x1;if(st.t==='p'){if(rf==='ini'){x0=0;x1=o.pos}else if(rf==='prev'){x0=pv.pos+pv.w;x1=o.pos}else{x0=o.pos+o.w;x1=Lw}}else{x0=o.pos;x1=o.pos+o.w}
            const cur=k===s.i,dn=k<s.i,col=cur?'#d32f2f':dn?'#2e7d32':'#1565c0',p0=at(x0),p1=at(x1),qx=(p0.x+p1.x)/2+nx*(16+(k%2)*28),qy=(p0.y+p1.y)/2+ny*(16+(k%2)*28);
            ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.lineTo(p1.x,p1.y);ctx.lineWidth=st.t==='w'?7:3;ctx.strokeStyle=col;ctx.stroke();
            ctx.beginPath();ctx.arc(qx,qy,12,0,6.283);ctx.fillStyle=col;ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(k+1),qx,qy)})}}
      if(cz.mode==='esp'){ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
        for(let i=0;i<c.n;i++){const j=(i+1)%c.n,mq={x:(Q[i].x+Q[j].x)/2,y:(Q[i].y+Q[j].y)/2},mo={x:(O[i].x+OX[i].x)/2,y:(O[i].y+OX[i].y)/2};let dx=mo.x-mq.x,dy=mo.y-mq.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
          const px=mo.x+dx*11,py=mo.y+dy*11,tx=String(tt[i]).replace('.',',');ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(tx,px,py);ctx.fillStyle='#1565c0';ctx.fillText(tx,px,py)}}
      (cz.room.longs||[]).forEach(lg=>{const g=longGeom(c,lg);if(!g)return;const a=S2(g.p1),b=S2(g.p2);
        ctx.save();ctx.strokeStyle='rgba(201,72,127,.45)';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);
        const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,px=-dy/l*7,py=dx/l*7;
        [a,b].forEach(p=>{ctx.beginPath();ctx.moveTo(p.x-px,p.y-py);ctx.lineTo(p.x+px,p.y+py);ctx.stroke()});
        ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,tx=fmtM(lg.cm);
        ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.strokeText(tx,mx,my);ctx.fillStyle='rgba(90,10,51,.65)';ctx.fillText(tx,mx,my);ctx.restore()});
      const LM=lmap();
      if(c.hasScale)(cz.room.openings||[]).forEach((o,oi)=>{const f=cz.tr.k*cz.view.z,g=opSegs(c,tt,o,2.5/f);if(!g)return;
        const poly=pts=>{ctx.beginPath();pts.forEach((q,i)=>{const s2=S2(q);i?ctx.lineTo(s2.x,s2.y):ctx.moveTo(s2.x,s2.y)})};
        if(!g.ar){poly(g.gap);ctx.closePath();ctx.fillStyle='#fff';ctx.fill()}
        ctx.lineWidth=1.5;ctx.strokeStyle='#5a0a33';
        if(g.ar&&o.sn){sanDraw(ctx,san(o,g.ar.rect),(pp,cl)=>{poly(pp);if(cl)ctx.closePath()})}
        else if(g.ar){const A2=g.ar;poly(A2.rect);ctx.closePath();ctx.fillStyle='#efe6d2';ctx.fill();ctx.stroke();poly([A2.rect[0],A2.rect[2]]);ctx.stroke();poly([A2.rect[1],A2.rect[3]]);ctx.stroke();
          A2.parts.forEach(pp=>{poly(pp);ctx.closePath();ctx.fillStyle='#d9a9c0';ctx.fill();ctx.stroke()});
          const mc=S2({x:(A2.rect[0].x+A2.rect[2].x)/2,y:(A2.rect[0].y+A2.rect[2].y)/2}),tx=(o.w/100).toFixed(2).replace('.',',');ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(tx,mc.x,mc.y);ctx.fillStyle='#5a0a33';ctx.fillText(tx,mc.x,mc.y)}
        else g.jambs.forEach(j=>{poly(j);ctx.stroke()});
        if(g.ar){}else if((o.tipo==='ventana'||o.sub==='cext')){ctx.strokeStyle=o.sub==='cext'?'#5a0a33':'#1565c0';g.lines.forEach(l=>{poly(l);ctx.stroke()})}
        else if(g.pocket){poly(g.pocket);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();ctx.save();ctx.setLineDash([3,2]);ctx.strokeStyle='#5a0a33';ctx.lineWidth=1;ctx.stroke();ctx.restore();ctx.strokeStyle='#5a0a33';ctx.lineWidth=2;poly(g.leaf);ctx.stroke()}
        else if(g.leaves){ctx.strokeStyle='#5a0a33';ctx.lineWidth=2;g.leaves.forEach(l=>{poly(l);ctx.stroke()});ctx.strokeStyle='#8a5a70';ctx.lineWidth=1;g.arcs.forEach(a=>{poly(a);ctx.stroke()})}
        else if(g.leaf){ctx.strokeStyle='#5a0a33';ctx.lineWidth=2;poly(g.leaf);ctx.stroke();ctx.strokeStyle='#8a5a70';ctx.lineWidth=1;poly(g.arc);ctx.stroke()}
        {const lp=S2({x:g.A.x+g.d.x*(g.pos+g.w/2)+g.no.x*(g.t+9/f),y:g.A.y+g.d.y*(g.pos+g.w/2)+g.no.y*(g.t+9/f)});ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const lb=opLab(o,LM);ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(lb,lp.x,lp.y);ctx.fillStyle='#5a0a33';ctx.fillText(lb,lp.x,lp.y)}
        if(cz.opI===oi&&cz.opArm){ctx.strokeStyle='#1565c0';ctx.lineWidth=3;poly(g.ar?g.ar.rect:g.gap);ctx.closePath();ctx.stroke()}
        ctx.font='11px system-ui';ctx.fillStyle='#777';ctx.textAlign='center';ctx.textBaseline='middle';
        [[g.tr1/2,g.tr1],[g.pos+g.w+g.tr2/2,g.tr2]].forEach(([a,len])=>{if(g.ar||len*f<30)return;const s2=S2({x:g.A.x+g.d.x*a,y:g.A.y+g.d.y*a});ctx.fillText((len/100).toFixed(2).replace('.',','),s2.x-g.no.x*12,s2.y-g.no.y*12)})});
      if(c.hasScale)(cz.room.pilares||[]).forEach((pl,pi)=>{const g=solvePil(c,pl);pl.x=g.cx;pl.y=g.cy;
        const poly=pts=>{ctx.beginPath();pts.forEach((q,i)=>{const s2=S2(q);i?ctx.lineTo(s2.x,s2.y):ctx.moveTo(s2.x,s2.y)})};
        g.dims.forEach(dm=>{ctx.save();ctx.strokeStyle='#777';ctx.lineWidth=1;ctx.setLineDash([4,3]);poly([dm.a,dm.b]);ctx.stroke();ctx.setLineDash([]);
          const a=S2(dm.a),b=S2(dm.b);ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const tx=(dm.d/100).toFixed(2).replace('.',',');
          ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(tx,(a.x+b.x)/2,(a.y+b.y)/2);ctx.fillStyle='#444';ctx.fillText(tx,(a.x+b.x)/2,(a.y+b.y)/2);ctx.restore()});
        const sc=S2({x:g.cx,y:g.cy}),rr=pl.w/2*cz.tr.k*cz.view.z,shape=()=>{if(pl.rd){ctx.beginPath();ctx.arc(sc.x,sc.y,rr,0,7)}else{poly(g.corners);ctx.closePath()}};
        shape();ctx.fillStyle='#3d3d3d';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#000';ctx.stroke();
        if(pl.rd){const tx='Ø'+String(Math.round(pl.w*10)/10).replace('.',',');ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(tx,sc.x,sc.y-rr-9);ctx.fillStyle='#000';ctx.fillText(tx,sc.x,sc.y-rr-9)}
        if(cz.pSel===pi||(cz.piI===pi&&cz.piArm)){ctx.lineWidth=3;ctx.strokeStyle='#1565c0';shape();ctx.stroke()}});
      if(c.hasScale)(cz.room.dets||[]).forEach((d,di)=>{const s=S2(d);ctx.beginPath();ctx.arc(s.x,s.y,13,0,7);ctx.fillStyle=d.f?VERDE:'#888';ctx.fill();ctx.lineWidth=di===dSel?4:2;ctx.strokeStyle=di===dSel?'#1565c0':'#fff';ctx.stroke();ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(String(d.n),s.x,s.y+.5)});
      (cz.room.tramos||[]).forEach((t,ti)=>{const g=trGeo(t),Z=g.pts.map(S2),sel=cz.mode==='tramo'&&cz.trSel===ti,kk=cz.tr.k*cz.view.z;ctx.save();ctx.beginPath();Z.forEach((q2,i)=>i?ctx.lineTo(q2.x,q2.y):ctx.moveTo(q2.x,q2.y));ctx.closePath();
        if(t.tipo==='t'){ctx.fillStyle='#bdbdbd';ctx.fill()}ctx.lineWidth=sel?3:1.6;ctx.strokeStyle=sel?'#1565c0':'#5a0a33';if(t.tipo==='b')ctx.setLineDash([5,3]);ctx.stroke();ctx.restore();
        const m=S2(g.m),hpx=g.h*kk+7,lb=trLab(t),hz=Math.abs(g.n.x)>.5;ctx.save();ctx.font='11px system-ui';ctx.textAlign=hz?(g.n.x>0?'left':'right'):'center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.fillStyle='#444';const tx=mG(g.L),px=m.x+g.n.x*hpx,py=hz?m.y:m.y+g.n.y*(hpx+4);ctx.strokeText(tx,px,py);ctx.fillText(tx,px,py);
        if(lb){ctx.font='10px system-ui';const ly=hz?py+13:py+g.n.y*13;ctx.strokeText(lb,px,ly);ctx.fillText(lb,px,ly)}ctx.restore();
        if(cz.mode==='tramo'){[t.a,t.b].forEach(e2=>{const s2=S2(e2);ctx.beginPath();ctx.arc(s2.x,s2.y,6,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#e65100';ctx.stroke()})}});
      if(cz.tm&&cz.tm.k==='n'&&cz.moved){const A=S2(cz.tm.a),B=S2(cz.tm.b);ctx.save();ctx.setLineDash([6,4]);ctx.lineWidth=2;ctx.strokeStyle='#e65100';ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke();ctx.setLineDash([]);ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillStyle='#e65100';ctx.fillText(mG(dist(cz.tm.a,cz.tm.b)),(A.x+B.x)/2,(A.y+B.y)/2-10);ctx.restore()}
      if(c.hasScale)(cz.room.huecos||[]).forEach((h,hi)=>{const g=hueGeo(c,h);h.x=g.t.x;h.y=g.t.y;const Z=g.pts.map(S2),sel=cz.hSel===hi||(cz.hI===hi&&cz.hArm),isE=h.tipo==='e',cc2=S2(g.cen);
        const path=()=>{ctx.beginPath();Z.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath()};
        g.dims.forEach(dm=>{ctx.save();ctx.strokeStyle='#777';ctx.lineWidth=1;ctx.setLineDash([4,3]);const a=S2(dm.a),b=S2(dm.b);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const tx=(dm.d/100).toFixed(2).replace('.',',');ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(tx,(a.x+b.x)/2,(a.y+b.y)/2);ctx.fillStyle='#444';ctx.fillText(tx,(a.x+b.x)/2,(a.y+b.y)/2);ctx.restore()});
        path();ctx.fillStyle=isE?'rgba(214,170,90,.30)':'rgba(110,140,190,.26)';ctx.fill();
        if(!isE){ctx.save();ctx.lineWidth=1;ctx.strokeStyle='rgba(53,92,138,.7)';Z.forEach(q=>{ctx.beginPath();ctx.moveTo(cc2.x,cc2.y);ctx.lineTo(q.x,q.y);ctx.stroke()});ctx.restore()}
        path();ctx.lineWidth=sel?3:2;ctx.strokeStyle=sel?'#1565c0':(isE?'#8a5a1e':'#355c8a');ctx.setLineDash(isE?[]:[7,4]);ctx.stroke();ctx.setLineDash([]);
        if(g.st)stairCv(ctx,g.st,S2);const ar=hueArrow(g.arr);if(ar){const a=S2(ar.l[0]),b=S2(ar.l[1]),hd=ar.head.map(S2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineWidth=2;ctx.strokeStyle='#8a5a1e';ctx.stroke();ctx.beginPath();hd.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.fillStyle='#8a5a1e';ctx.fill()}
        ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
        Z.forEach((a,i)=>{const b=Z[(i+1)%Z.length],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;let nx=-(b.y-a.y),ny=b.x-a.x;const nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;if((mx-cc2.x)*nx+(my-cc2.y)*ny<0){nx=-nx;ny=-ny}
          if(dist(a,b)<30)return;const tx=(g.est[i]?'~':'')+fmtM(g.lens[i]);ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(tx,mx-nx*11,my-ny*11);ctx.fillStyle=g.est[i]?'#777':'#4a3410';ctx.fillText(tx,mx-nx*11,my-ny*11)});
        {const lb=hueLab(h),ar2=(g.area/1e4).toFixed(2).replace('.',',')+' m²';ctx.font='bold 12px system-ui';ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(lb,cc2.x,cc2.y-7);ctx.fillStyle='#4a3410';ctx.fillText(lb,cc2.x,cc2.y-7);ctx.font='11px system-ui';ctx.strokeText(ar2,cc2.x,cc2.y+8);ctx.fillText(ar2,cc2.x,cc2.y+8)}
        Z.forEach(q=>{ctx.beginPath();ctx.arc(q.x,q.y,3,0,7);ctx.fillStyle=sel?'#1565c0':'#4a3410';ctx.fill()})});
      if(c.hasScale&&!cz.room.nOff){const nd=(pts,col,wd)=>{ctx.beginPath();pts.forEach((z,i)=>{const s2=S2(z);i?ctx.lineTo(s2.x,s2.y):ctx.moveTo(s2.x,s2.y)});ctx.lineWidth=NW[wd];ctx.strokeStyle=NCOL[col];ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.lineCap='butt';ctx.lineJoin='miter'};
        (cz.room.notes||[]).forEach(nt=>nd(nt.p,nt.c,nt.w));if(cz.nSt&&!cz.nEr&&cz.nSt.pts.length>1)nd(cz.nSt.pts,cz.nCol,cz.nW)}
      Q.forEach((p,i)=>{const big=cz.mode==='nodo'||(cz.drag&&cz.drag.v===i);ctx.beginPath();ctx.arc(p.x,p.y,big?8:5,0,7);ctx.fillStyle=(cz.drag&&cz.drag.v===i)?'#1565c0':'#5a0a33';ctx.fill();if(big){ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke()}});
      info(c)}
    else{q('#czi').className='';q('#czi').textContent='Dibuja la habitación con el dedo'}
    if(cz.rcSt&&cz.rcSt.length>1){ctx.beginPath();cz.rcSt.forEach((q0,i)=>{const z=S2(q0);i?ctx.lineTo(z.x,z.y):ctx.moveTo(z.x,z.y)});ctx.lineWidth=3;ctx.strokeStyle='#e65100';ctx.stroke()}
    if(cz.stroke&&cz.stroke.length>1){ctx.beginPath();cz.stroke.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineWidth=3;ctx.strokeStyle=VERDE;ctx.stroke()}}
  const pos=e=>{const r=rect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const invScr=p=>{const V=cz.view;return{x:((p.x-V.x)/V.z-cz.tr.ox)/cz.tr.k,y:((p.y-V.y)/V.z-cz.tr.oy)/cz.tr.k}};
  function edgeProj(c,edge,sp){const A=c.P[edge],B=c.P[(edge+1)%c.n],L=dist(A,B)||1,w=invScr(sp);return {v:((w.x-A.x)*(B.x-A.x)+(w.y-A.y)*(B.y-A.y))/L,L,A,B}}
  function opHitIdx(p){const R=cz.room;if(!R||!(R.openings||[]).length)return -1;const c=compute(R);if(!c.hasScale)return -1;const tt=R.edges.map(espOf);let best=-1,bd=18;
    R.openings.forEach((o,i)=>{const g=opSegs(c,tt,o);if(!g)return;const d=ptSegDist(p,S2(g.m1),S2(g.m2));if(d<bd){bd=d;best=i}});return best}
  function tramoHit(p,c,tt){const f=cz.tr.k*cz.view.z;let r=null,bd=18;
    (cz.room.openings||[]).forEach((o,i)=>{const g=opSegs(c,tt,o);if(!g)return;
      [['d1',g.tr1/2,g.tr1],['d2',g.pos+g.w+g.tr2/2,g.tr2]].forEach(([k,a,len])=>{if(g.ar||len*f<30)return;const s2=S2({x:g.A.x+g.d.x*a,y:g.A.y+g.d.y*a}),l={x:s2.x-g.no.x*12,y:s2.y-g.no.y*12},d=dist(p,l);if(d<bd){bd=d;r={i,w:k}}})});return r}
  function addOpening(i,p,tipo,sub){const R=cz.room,c=compute(R);R.openings=R.openings||[];const A=c.P[i],B=c.P[(i+1)%c.n],L=dist(A,B);
    let w=tipo==='puerta'?(sub==='doble'?2*doorDef():sub==='cext'?(L>=250?240:Math.max(60,Math.floor(L-10))):sub==='hueco'?Math.min(90,Math.max(40,Math.floor(L-10))):doorDef()):(tipo==='armario'?(L>=140?120:Math.max(30,Math.floor(L-10))):(vdW(L)||(L>=110?100:40)));const SD=(tipo==='armario'&&sub&&SNDIM[sub])?SNDIM[sub]:null;let dpt=60;
    if(SD){w=SD[0];dpt=SD[1];if(w>L-10&&dpt<=L-10){const t0=w;w=dpt;dpt=t0}if(w>L-10)w=Math.max(20,Math.floor(L-10))}
    const e=edgeProj(c,i,p);
    const tryw=ww=>{for(const s0 of (sub==='corredera'?[0,1]:[0])){const x=freePos(R.openings,i,{w:ww,sub,sw:s0,tipo},e.v-ww/2,L);if(x!==null)return{x,s:s0}}return null};
    let r=tryw(w);if(!r&&(tipo==='ventana'||tipo==='armario')&&L>=50){w=Math.floor(L-10);r=tryw(w)}
    if(!r){toast(sub==='corredera'?'No hay espacio para la corredera y su hueco en el muro':'No hay espacio libre en este lado');return}
    pushUndo();const o={id:uid(),edge:i,pos:Math.round(r.x*10)/10,w,tipo,sw:r.s};if(tipo==='puerta')o.sub=sub||'abatible';if(sub==='cext'){o.nh=S.fmt.cxn||2;o.per=!!S.fmt.cxp}if(tipo==='ventana')vdApply(o);if(tipo==='armario'){o.d=dpt;if(SD)o.sn=sub;o.emp=false;o.tl=5;o.pos=arSnap(c,o,o.pos)}R.openings.push(o);cz.dirty=true;
    toast(opLab(o,lmap())+' · '+(w/100).toFixed(2).replace('.',',')+' m')}
  function perim(c){const n=c.n,L=c.P.map((s,i)=>dist(s,c.P[(i+1)%n])),cum=[0];L.forEach((l,i)=>cum.push(cum[i]+l));return{L,cum,tot:cum[n],n}}
  function perU(c,pm,sp){const Q=c.P.map(S2);let b=0,bd=1e9;for(let i=0;i<c.n;i++){const d=ptSegDist(sp,Q[i],Q[(i+1)%c.n]);if(d<bd){bd=d;b=i}}
    const e=edgeProj(c,b,sp);return pm.cum[b]+Math.max(0,Math.min(pm.L[b],e.v))}
  function winCfg(pm,W,u,cid){const T=pm.tot;u=((u%T)+T)%T;let k=0;while(k<pm.n-1&&pm.cum[k+1]<=u)k++;
    const L=pm.L[k],p0=u-pm.cum[k],ov=p0+W-L,k2=(k+1)%pm.n;
    const mk=(e,pos,w,x)=>Object.assign({id:uid(),edge:e,pos:Math.round(pos*10)/10,w:Math.round(w*10)/10,tipo:'ventana',sw:0},x||{});
    if(ov>0){const Aw=W-ov,Bw=ov;
      if(Aw>=10&&Bw>=10)return[mk(k,L-Aw,Aw,{cid,cs:'e',tot:W}),mk(k2,0,Bw,{cid,cs:'s',tot:W})];
      if(Bw>Aw)return[mk(k2,5,W)];
      return[mk(k,L-5-W,W)]}
    return[mk(k,Math.max(5,Math.min(L-5-W,p0)),W)]}
  function startWinDrag(sp){const R=cz.room,c=compute(R),pm=perim(c),o=R.openings[cz.opI],grp=o.cid?R.openings.filter(x=>x.cid===o.cid):[o],
      st=o.cid?(grp.find(x=>x.cs==='e')||grp[0]):o,W=o.cid?o.tot:o.w,T=pm.tot;
    const u0=pm.cum[st.edge]+(st.cs==='e'?pm.L[st.edge]-st.w:st.pos);let g=perU(c,pm,sp)-u0;g=((g+T/2)%T+T)%T-T/2;
    cz.wd={W,grab:g,u:u0,others:R.openings.filter(x=>!grp.includes(x)),cid:o.cid||uid(),pr:(()=>{const z={};['alt','alf','per'].forEach(k=>{if(o[k]!=null)z[k]=o[k]});return z})()}}
  function dragWin(p){const d=cz.wd,R=cz.room,c=compute(R),pm=perim(c),T=pm.tot;let du=perU(c,pm,p)-d.grab-d.u;du=((du+T/2)%T+T)%T-T/2;
    for(const f of [1,.75,.5,.25,.1]){const uu=d.u+du*f,cfg=winCfg(pm,d.W,uu,d.cid);cfg.forEach(x=>Object.assign(x,d.pr));
      if(cfg.every(x=>opOk(d.others,x.edge,x,x.pos,pm.L[x.edge],null))){R.openings=d.others.concat(cfg);d.u=uu;cz.opI=d.others.length;return}}}
  function dragOp(p){const R=cz.room,o=R.openings[cz.opI],c=compute(R),e=edgeProj(c,o.edge,p),want=e.v-cz.opGrab;let x=o.pos;const dir=want>x?1:-1;
    while(Math.abs(want-x)>=2&&opOk(R.openings,o.edge,o,x+dir*2,e.L,o))x+=dir*2;
    if(opOk(R.openings,o.edge,o,want,e.L,o))x=want;o.pos=Math.round(x*10)/10;if(o.tipo==='armario'){const sp=arSnap(c,o,o.pos);if(opOk(R.openings,o.edge,o,sp,e.L,o))o.pos=sp}}
  const m2=x=>(x/100).toFixed(2).replace('.',',');
  const lmap=()=>opLabelMap(cz.planta.rooms.filter(r=>!cz.room||r.id!==cz.room.id).concat(cz.room?[cz.room]:[]));
  const CHIPS={a:['0,62','0,72','0,82','0,92'],d:['1,00','1,20','1,40','1,60'],c:['2,00','2,40','3,00','4,00'],h:['0,80','0,90','1,00','1,20']};
  function setChips(sub){q('#czoc').innerHTML=(sub==='doble'?CHIPS.d:sub==='cext'?CHIPS.c:sub==='hueco'?CHIPS.h:CHIPS.a).map(w=>`<button type="button" class="sec" data-w="${w}">${w}</button>`).join('')}
  const dhW=()=>parseM(q('#czow').value);
  function updDh(o){const dbl=o&&o.tipo==='puerta'&&q('#czosub').value==='doble';q('#czdh').style.display=dbl?'flex':'none';if(!dbl)return;
    const w=dhW()||o.w,h1=(o.sub==='doble'&&o.w1>0&&o.w1<w-14)?o.w1:w/2;q('#czdh').dataset.c=(o.sub==='doble'&&o.w1>0)?'1':'';q('#czdh1').value=m2(h1);q('#czdh2').value=m2(w-h1)}
  const dhSync=src=>{const w=dhW();if(w==null)return;const v1=parseM(q(src==='1'?'#czdh1':'#czdh2').value);if(v1==null)return;q('#czdh').dataset.c='1';const o2=Math.max(0,w-v1);q(src==='1'?'#czdh2':'#czdh1').value=m2(o2)};
  q('#czdh1').addEventListener('input',()=>dhSync('1'));q('#czdh2').addEventListener('input',()=>dhSync('2'));
  q('#czow').addEventListener('input',()=>{if(q('#czdh').style.display!=='none'){const w=dhW(),a=parseM(q('#czdh1').value);if(w!=null&&a!=null&&q('#czdh').dataset.c==='1'&&a<w-14)q('#czdh2').value=m2(w-a);else if(w!=null){q('#czdh').dataset.c='';q('#czdh1').value=m2(w/2);q('#czdh2').value=m2(w/2)}}});
  q('#czosub').onchange=()=>{const sv=q('#czosub').value,cx=sv==='cext';setChips(sv);updDh(cz.room&&cz.opSheet!=null?cz.room.openings[cz.opSheet]:null);q('#czonh').style.display=cx?'':'none';q('#czoper').parentNode.style.display=cx?'':'none';if(cx){q('#czonh').value=String(S.fmt.cxn||2);q('#czoper').checked=!!S.fmt.cxp;if(!q('#czoalt').value)q('#czoalt').value=m2(doorAltDef())}};
  function addCorner(p,Q,c){const R=cz.room,n=c.n;R.openings=R.openings||[];
    let v=-1,bd=40;Q.forEach((s,i)=>{const d=dist(s,p);if(d<bd){bd=d;v=i}});
    if(v<0){let b=-1,d2=28;for(let i=0;i<n;i++){const d=ptSegDist(p,Q[i],Q[(i+1)%n]);if(d<d2){d2=d;b=i}}if(b<0)return;v=dist(p,Q[b])<=dist(p,Q[(b+1)%n])?b:(b+1)%n}
    const ea=(v-1+n)%n,eb=v,LA=dist(c.P[ea],c.P[(ea+1)%n]),LB=dist(c.P[eb],c.P[(eb+1)%n]);
    if(R.openings.some(o=>o.cid&&((o.edge===ea&&o.cs==='e')||(o.edge===eb&&o.cs==='s')))){toast('Ya hay una ventana en esa esquina');return}
    const cid=uid();let done=null;
    for(const h of [50,30,20]){const A={id:uid(),edge:ea,tipo:'ventana',w:h,pos:LA-h,sw:0,cid,cs:'e',tot:2*h},B={id:uid(),edge:eb,tipo:'ventana',w:h,pos:0,sw:0,cid,cs:'s',tot:2*h};
      if(h<=LA-5&&h<=LB-5&&opOk(R.openings,ea,A,A.pos,LA,null)&&opOk(R.openings,eb,B,0,LB,null)){done=[A,B];break}}
    if(!done){toast('No hay espacio libre en esa esquina');return}
    pushUndo();vdApply(done[0]);vdApply(done[1]);R.openings.push(done[0],done[1]);cz.dirty=true;toast('Ventana en esquina '+m2(done[0].tot)+' m · lados '+(ea+1)+' y '+(eb+1)+' · tócala para ajustar')}
  function openCorSheet(i){const R=cz.room,o=R.openings[i],A=R.openings.find(x=>x.cid===o.cid&&x.cs==='e'),B=R.openings.find(x=>x.cid===o.cid&&x.cs==='s');
    if(!A||!B){toast('Ventana en esquina incompleta');return}
    cz.opSheet=i;q('#czot').textContent=opLab(A,lmap())+' · Ventana en esquina · lados '+(A.edge+1)+' y '+(B.edge+1);
    q('#czow').placeholder='Medida total (m)';q('#czow').value=m2(o.tot);
    q('#czod1').placeholder='Lado '+(A.edge+1)+' (m)';q('#czod1').value=m2(A.w);q('#czod2').placeholder='Lado '+(B.edge+1)+' (m)';q('#czod2').value=m2(B.w);
    cz.opOrig={w:q('#czow').value,d1:q('#czod1').value,d2:q('#czod2').value};
    q('#czos').style.display='none';q('#czoc').style.display='none';fillVf(A);q('#czo').style.display='block';setTimeout(()=>{q('#czod1').focus();q('#czod1').select()},50)}
  function applyCor(i){const R=cz.room,o=R.openings[i],A=R.openings.find(x=>x.cid===o.cid&&x.cs==='e'),B=R.openings.find(x=>x.cid===o.cid&&x.cs==='s');if(!A||!B)return;
    const c=compute(R),n=c.n,LA=dist(c.P[A.edge],c.P[(A.edge+1)%n]),LB=dist(c.P[B.edge],c.P[(B.edge+1)%n]),pre=JSON.stringify(R);
    const num=s=>{const v=parseFloat(String(s).replace(',','.'));return isFinite(v)&&v>0?(v>=10?v:v*100):null};
    const tw=q('#czow').value.trim(),t1=q('#czod1').value.trim(),t2=q('#czod2').value.trim(),og=cz.opOrig;let tot=o.tot,wa=A.w,wb=B.w;
    if(tw&&tw!==og.w){const v=num(tw);if(v===null){toast('Medida no válida');return}tot=v;wb=tot-wa;if(wb<10){wa=tot/2;wb=tot/2}}
    if(t1&&t1!==og.d1){const v=num(t1);if(v===null){toast('Medida no válida');return}wa=v;wb=tot-wa}
    else if(t2&&t2!==og.d2){const v=num(t2);if(v===null){toast('Medida no válida');return}wb=v;wa=tot-wb}
    if(wa<10||wb<10){toast('Cada lado debe medir al menos 0,10 m');return}
    if(wa>LA-5||wb>LB-5||!opOk(R.openings,A.edge,{w:wa,cid:o.cid,cs:'e'},LA-wa,LA,A)||!opOk(R.openings,B.edge,{w:wb,cid:o.cid,cs:'s'},0,LB,B)){toast('No cabe: se solapa con otro hueco o supera el lado');return}
    A.w=Math.round(wa*10)/10;B.w=Math.round(wb*10)/10;A.pos=LA-A.w;B.pos=0;A.tot=B.tot=Math.round((A.w+B.w)*10)/10;readVf(A,[A,B]);
    cz.undo.push(pre);if(cz.undo.length>60)cz.undo.shift();updUndo();cz.dirty=true;closeOpSheet()}
  function openArSheet(i){const R=cz.room,o=R.openings[i],c=compute(R),g=opSegs(c,R.edges.map(espOf),o);if(!g){toast('El armario no cabe en el lado');return}
    cz.opSheet=i;q('#czot').textContent=opLab(o,lmap())+' · '+(o.sn?SANN[o.sn]:'Armario')+' · lado '+(o.edge+1);
    q('#czow').placeholder='Largo (m)';q('#czow').value=m2(o.w);q('#czod1').placeholder='Dist. inicio (m)';q('#czod1').value=m2(g.tr1);q('#czod2').placeholder='Dist. fin (m)';q('#czod2').value=m2(g.tr2);
    cz.opOrig={d1:q('#czod1').value,d2:q('#czod2').value};q('#czafo').value=m2(o.d||60);q('#czaem').checked=!!o.emp;q('#czatl').value=String(o.tl>0?o.tl:5).replace('.',',');
    q('#czos').style.display='none';q('#czoc').style.display='none';q('#czar').style.display='flex';{const isn=!!o.sn;q('#czaem').parentNode.style.display=isn?'none':'';q('#czatl').style.display=isn?'none':'';q('#czosw').style.display=isn?'':'none'}q('#czo').style.display='block';setTimeout(()=>{q('#czow').focus();q('#czow').select()},50)}
  function applyAr(i){const R=cz.room,o=R.openings[i],c=compute(R),L=dist(c.P[o.edge],c.P[(o.edge+1)%c.n]),pre=JSON.stringify(R);
    const mt=(s,z)=>{const v=parseFloat(String(s).replace(',','.'));return isFinite(v)&&(z?v>=0:v>0)?(v>=10?v:v*100):null};
    const tw=q('#czow').value.trim(),t1=q('#czod1').value.trim(),t2=q('#czod2').value.trim(),fo=q('#czafo').value.trim(),tlx=q('#czatl').value.trim();
    let w=o.w,pos=o.pos,dp=o.d||60,tl=o.tl>0?o.tl:5;
    if(tw){const v=mt(tw);if(v===null){toast('Largo no válido');return}w=v}
    if(w<20||w>L){toast('El largo debe estar entre 0,20 m y '+m2(L)+' m');return}
    if(fo){const v=mt(fo);if(v===null||v>300){toast('Fondo no válido');return}dp=v}
    if(tlx){const v=parseFloat(tlx.replace(',','.'));if(!isFinite(v)||v<=0||v>50){toast('Tabique no válido (cm)');return}tl=v}
    if(t1&&t1!==cz.opOrig.d1){const v=mt(t1,1);if(v===null){toast('Distancia no válida');return}pos=v}
    else if(t2&&t2!==cz.opOrig.d2){const v=mt(t2,1);if(v===null){toast('Distancia no válida');return}pos=L-w-v}
    pos=Math.max(0,Math.min(L-w,pos));pos=arSnap(c,{edge:o.edge,w,sn:o.sn},pos);
    if(!opOk(R.openings,o.edge,{w,tipo:'armario'},pos,L,o)){toast('Se solapa con otro armario');return}
    o.w=Math.round(w*10)/10;o.pos=Math.round(pos*10)/10;o.d=Math.round(dp*10)/10;o.emp=o.sn?false:q('#czaem').checked;o.tl=tl;
    cz.undo.push(pre);if(cz.undo.length>60)cz.undo.shift();updUndo();cz.dirty=true;closeOpSheet()}
  function fillVf(o){const d=S.fmt.vd||{},vn=o.tipo==='ventana',pu=o.tipo==='puerta',cx=pu&&o.sub==='cext';q('#czvf').style.display=(vn||pu)?'flex':'none';q('#czoalf').style.display=vn?'':'none';q('#czonh').style.display=cx?'':'none';q('#czoper').parentNode.style.display=(vn||cx)?'':'none';q('#czoalt').placeholder=pu?(o.sub==='hueco'?'Alto del hueco (m)':'Alto de puerta (m)'):'Alto (m)';
    if(pu){q('#czoalt').value=m2(opAlt(o));if(cx){q('#czonh').value=String(o.nh||2);q('#czoper').checked=!!o.per}return}if(!vn)return;const g=(k)=>o[k]!=null?o[k]:d[k];q('#czoalt').value=g('alt')!=null?m2(g('alt')):'';q('#czoalf').value=g('alf')!=null?m2(g('alf')):m2(antepDef());q('#czoper').checked=!!g('per')}
  function readVf(o,grp){const a=parseM(q('#czoalt').value),f=parseM(q('#czoalf').value),pe=q('#czoper').checked;grp.forEach(x=>{if(a!=null)x.alt=a;else delete x.alt;if(f!=null)x.alf=f;else delete x.alf;x.per=pe});S.fmt.vd=Object.assign({},S.fmt.vd,{alt:a,alf:f,per:pe})}
  function openOpSheet(i,focus){q('#czdh').style.display='none';q('#czar').style.display='none';q('#czvf').style.display='none';q('#czosw').style.display='none';if(cz.room.openings[i].tipo==='armario'){openArSheet(i);return}if(cz.room.openings[i].cid){openCorSheet(i);return}q('#czod1').placeholder='Dist. inicio (m)';q('#czod2').placeholder='Dist. fin (m)';const R=cz.room,o=R.openings[i],c=compute(R),g=opSegs(c,R.edges.map(espOf),o);if(!g){toast('El hueco no cabe en el lado');return}
    cz.opSheet=i;const nm=o.tipo==='ventana'?'Ventana':(o.sub==='corredera'?'Puerta corredera':o.sub==='hueco'?'Hueco sin carpintería':o.sub==='cext'?'Puerta corredera exterior':o.sub==='doble'?'Puerta doble':'Puerta');
    q('#czot').textContent=opLab(o,lmap())+' · '+nm+' · lado '+(o.edge+1);
    q('#czow').placeholder=o.sub==='doble'?'Ancho total (m)':(o.tipo==='ventana'?'Ancho del hueco (m)':'Ancho de hoja (m)');
    q('#czow').value=m2(o.w);q('#czod1').value=m2(g.tr1);q('#czod2').value=m2(g.tr2);cz.opOrig={d1:q('#czod1').value,d2:q('#czod2').value};
    q('#czos').style.display=o.tipo==='ventana'?'none':'flex';q('#czosub').value=o.sub||'abatible';setChips(o.sub);updDh(o);
    q('#czoc').style.display=o.tipo==='ventana'?'none':'flex';fillVf(o);q('#czo').style.display='block';
    const fe=focus==='d1'?q('#czod1'):focus==='d2'?q('#czod2'):q('#czow');setTimeout(()=>{fe.focus();fe.select()},50)}
  function closeOpSheet(){cz.opSheet=null;q('#czo').style.display='none';['#czow','#czod1','#czod2'].forEach(id=>q(id).blur());draw()}
  function applyOp(){const i=cz.opSheet;if(i==null)return;if(cz.room.openings[i].tipo==='armario'){applyAr(i);return}if(cz.room.openings[i].cid){applyCor(i);return}const R=cz.room,o=R.openings[i],c=compute(R),L=dist(c.P[o.edge],c.P[(o.edge+1)%c.n]),pre=JSON.stringify(R);
    const num=s=>{const v=parseFloat(String(s).replace(',','.'));return isFinite(v)&&v>=0?v:null};
    const pd=s=>{const v=num(s);if(v===null)return null;return v*100<=L+.5?v*100:(v<=L?v:v*100)};
    let w=o.w,pos=o.pos;const tw=q('#czow').value.trim(),t1=q('#czod1').value.trim(),t2=q('#czod2').value.trim();
    if(tw){const v=num(tw);if(v===null||v===0){toast('Ancho no válido');return}w=v>=10?v:v*100}
    if(w<20||w>L-10){toast('El ancho debe estar entre 0,20 m y '+m2(L-10)+' m');return}
    const sub=o.tipo==='puerta'?q('#czosub').value:undefined,cand={w,sub,sw:(sub&&sub!==(o.sub||'abatible'))?0:(o.sw||0)};
    let h1=null;if(o.tipo==='puerta'&&sub==='doble'){const hv=parseM(q('#czdh1').value);if(hv!=null){if(hv<15||hv>w-15){toast('Cada hoja debe medir al menos 0,15 m');return}if(Math.abs(hv-w/2)>.5)h1=Math.round(hv*10)/10}}
    if(t1&&t1!==cz.opOrig.d1){const v=pd(t1);if(v===null){toast('Distancia no válida');return}pos=v}
    else if(t2&&t2!==cz.opOrig.d2){const v=pd(t2);if(v===null){toast('Distancia no válida');return}pos=L-w-v}
    const e0=opExt(cand,0),lo=5-e0[0],hi=L-5-e0[1];if(hi<lo){toast('No cabe en este lado');return}
    pos=Math.max(lo,Math.min(hi,pos));
    if(!opOk(R.openings,o.edge,cand,pos,L,o)){toast('Se solapa con otro hueco o no hay sitio para la hoja');return}
    o.w=Math.round(w*10)/10;o.pos=Math.round(pos*10)/10;if(sub){o.sub=sub;o.sw=cand.sw}if(o.tipo==='puerta'){if(h1!=null&&o.sub==='doble')o.w1=h1;else delete o.w1}if(o.tipo==='ventana'){readVf(o,[o]);S.fmt.vd.w=o.w}else if(o.tipo==='puerta'){const a=parseM(q('#czoalt').value);if(a!=null&&a!==doorAltDef())o.alt=a;else delete o.alt;if(o.sub==='cext'){o.nh=+q('#czonh').value||2;o.per=q('#czoper').checked;S.fmt.cxn=o.nh;S.fmt.cxp=o.per}else{delete o.nh;delete o.per}}
    cz.undo.push(pre);if(cz.undo.length>60)cz.undo.shift();updUndo();cz.dirty=true;closeOpSheet()}
  q('#czof').addEventListener('submit',e=>{e.preventDefault();applyOp()});
  ['#czow','#czod1','#czod2'].forEach(id=>q(id).addEventListener('keydown',e=>{if(e.key==='Enter'||e.keyCode===13){e.preventDefault();applyOp()}}));
  q('#czoc').addEventListener('click',e=>{const b=e.target.closest('button');if(b){q('#czow').value=b.dataset.w}});
  q('#czoe').onclick=()=>{const i=cz.opSheet;if(i==null)return;pushUndo();{const o0=cz.room.openings[i];cz.room.openings=cz.room.openings.filter(x=>o0.cid?x.cid!==o0.cid:x!==o0)}cz.dirty=true;closeOpSheet()};
  q('#czok2').onclick=closeOpSheet;
  q('#czosw').onclick=()=>{const a=q('#czow').value,b=q('#czafo').value;q('#czow').value=b;q('#czafo').value=a};
  function pilHitIdx(p){const R=cz.room;if(!R||!(R.pilares||[]).length)return -1;const c=compute(R);if(!c.hasScale)return -1;let best=-1;
    for(let i=R.pilares.length-1;i>=0;i--){const Z=solvePil(c,R.pilares[i]).corners.map(S2);let ins=true,sgn=0;
      for(let k=0;k<4;k++){const a=Z[k],b=Z[(k+1)%4],cr=(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);if(cr!==0){const sg=cr>0?1:-1;if(sgn&&sg!==sgn)ins=false;sgn=sgn||sg}}
      let near=false;for(let k=0;k<4;k++)if(ptSegDist(p,Z[k],Z[(k+1)%4])<14)near=true;
      if(ins||near){best=i;break}}return best}
  function pilRdUI(rd){q('#czph').style.display=rd?'none':'';q('#czpw').placeholder=rd?'Diámetro Ø (m)':'Ancho (m)';q('#czpr').parentNode.style.display=rd?'none':'flex'}
  q('#czprd').onchange=()=>pilRdUI(q('#czprd').checked);
  function openPilSheet(i){const R=cz.room,pl=R.pilares[i];cz.pilSheet=i;cz.pSel=i;const m=x=>(x/100).toFixed(2).replace('.',',');
    q('#czpt').textContent=pl.rd?'Pilar redondo':'Pilar';q('#czprd').checked=!!pl.rd;pilRdUI(!!pl.rd);q('#czpw').value=m(pl.w);q('#czph').value=m(pl.h);q('#czpr').value=String(Math.round(((pl.rot||0)*180/Math.PI)*10)/10).replace('.',',');
    q('#czpm').textContent=(pl.cons&&pl.cons.length)?pl.cons.length+' medida(s) a paredes. Si giras el pilar se quitan.':'Sin medidas a paredes todavía.';
    q('#czp').style.display='block';setTimeout(()=>{q('#czpw').focus();q('#czpw').select()},50)}
  function closePilSheet(){cz.pilSheet=null;q('#czp').style.display='none';['#czpw','#czph','#czpr'].forEach(id=>q(id).blur());draw()}
  function applyPil(){const i=cz.pilSheet;if(i==null)return;const R=cz.room,pl=R.pilares[i],pre=JSON.stringify(R);
    const sz=s=>{const v=parseFloat(String(s).replace(',','.'));if(!isFinite(v)||v<=0)return null;return v>=3?v:v*100};
    const rd=q('#czprd').checked,w=sz(q('#czpw').value),h=rd?w:sz(q('#czph').value);if(w===null||h===null||w<5||h<5||w>500||h>500){toast('Medidas del pilar no válidas');return}
    const rr=rd?(pl.rot||0)*180/Math.PI:parseFloat(String(q('#czpr').value).replace(',','.'));if(!isFinite(rr)){toast('Giro no válido');return}
    const rot=rr*Math.PI/180;if(Math.abs(Math.sin(rot-(pl.rot||0)))>1e-3||Math.abs(Math.cos(rot-(pl.rot||0))-1)>1e-3){if(pl.cons&&pl.cons.length)toast('Pilar girado: se han quitado sus medidas');pl.cons=[];pl.rot=rot}
    pl.w=Math.round(w*10)/10;pl.h=Math.round(h*10)/10;pl.rd=rd;localStorage.setItem('planostest_pilrd',rd?'1':'0');cz.undo.push(pre);if(cz.undo.length>60)cz.undo.shift();updUndo();cz.dirty=true;closePilSheet()}
  q('#czpf').addEventListener('submit',e=>{e.preventDefault();applyPil()});
  ['#czpw','#czph','#czpr'].forEach(id=>q(id).addEventListener('keydown',e=>{if(e.key==='Enter'||e.keyCode===13){e.preventDefault();applyPil()}}));
  q('#czpf').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const v=parseFloat(String(q('#czpr').value).replace(',','.'))||0;q('#czpr').value=String((v+(+b.dataset.r))%360).replace('.',',')});
  q('#czpq').onclick=()=>{const i=cz.pilSheet;if(i==null)return;pushUndo();cz.room.pilares[i].cons=[];cz.dirty=true;closePilSheet()};
  q('#czpe').onclick=()=>{const i=cz.pilSheet;if(i==null)return;pushUndo();cz.room.pilares.splice(i,1);cz.pSel=-1;cz.dirty=true;closePilSheet()};
  q('#czpk').onclick=closePilSheet;
  function addPilar(p){const R=cz.room,c=compute(R);R.pilares=R.pilares||[];const w=invScr(p);if(!inPoly(w,c.P)){toast('Toca dentro de la habitación');return}
    pushUndo();const rd=localStorage.getItem('planostest_pilrd')==='1',d=rd?30:pilDef();R.pilares.push({id:uid(),x:w.x,y:w.y,w:d,h:d,rot:0,cons:[],rd});cz.pSel=R.pilares.length-1;cz.dirty=true;toast((rd?'Pilar Ø'+d+' cm':'Pilar '+(d/100).toFixed(2).replace('.',',')+' x '+(d/100).toFixed(2).replace('.',','))+' · toca una pared para medirlo')}
  function startPilMeasure(pi,edge){const R=cz.room,pl=R.pilares[pi],c=compute(R);let f=pilFace(c,pl,edge),rot=null;
    if(f.al<0.9976){if(pl.cons&&pl.cons.length){toast('Esa pared no es paralela a ninguna cara del pilar. Gira el pilar o quita sus medidas.');return}rot=f.ang;f=pilFace(c,pl,edge,rot)}
    openSheet({kind:'pdist',pi,edge,key:f.key,rot})}
  function hueHitIdx(p,strict){const R=cz.room;if(!R||!(R.huecos||[]).length)return -1;const c=compute(R);if(!c.hasScale)return -1;
    for(let i=R.huecos.length-1;i>=0;i--){const Z=hueGeo(c,R.huecos[i]).pts.map(S2);if(inPoly(p,Z))return i;if(!strict)for(let k=0;k<Z.length;k++)if(ptSegDist(p,Z[k],Z[(k+1)%Z.length])<12)return i}return -1}
  function newHueco(st){const R=cz.room;if(!R||!cz.tr){toast('Dibuja primero la habitación');return}const c=compute(R);if(!c.hasScale){toast('Primero mide algún lado para tener escala');return}
    const r=rectify(st);if(!r){toast('Trazo no válido, inténtalo de nuevo');return}
    const k=cz.tr.k*cz.view.z,edges=r.edges.map(e=>({ang:e.ang,lenPx:e.lenPx/k,cm:null}));
    let a0=1e18,b0=1e18,a1=-1e18,b1=-1e18;st.forEach(q0=>{a0=Math.min(a0,q0.x);b0=Math.min(b0,q0.y);a1=Math.max(a1,q0.x);b1=Math.max(b1,q0.y)});
    const wc=invScr({x:(a0+a1)/2,y:(b0+b1)/2}),h={id:uid(),tipo:'h',edges,pel:'',dir:'',sen:'s',txt:'',x:0,y:0,cons:[]},hc=hueCm(h);
    let p0=1e18,q1=1e18,p1=-1e18,q2=-1e18;hc.P.forEach(z=>{p0=Math.min(p0,z.x);q1=Math.min(q1,z.y);p1=Math.max(p1,z.x);q2=Math.max(q2,z.y)});
    h.x=wc.x-(p0+p1)/2;h.y=wc.y-(q1+q2)/2;
    const sn=hueSnap(c,h,Math.max(6,16/k));h.x=sn.x;h.y=sn.y;h.cons=sn.cons;
    if(!hueInside(c,hueGeo(c,h).pts)){toast('El polígono debe quedar dentro de la habitación');return}
    pushUndo();(R.huecos=R.huecos||[]).push(h);cz.hSel=R.huecos.length-1;cz.dirty=true;
    toast('Dibujado · toca un lado para medirlo, una pared para dar la distancia, o toca el hueco para editarlo')}
  function hueDrop(hi){const R=cz.room,h=R.huecos[hi],c=compute(R),k=cz.tr.k*cz.view.z,sn=hueSnap(c,h,Math.max(6,16/k));h.x=sn.x;h.y=sn.y;h.cons=sn.cons;
    if(!hueInside(c,hueGeo(c,h).pts)){h.x=cz.hPre.x;h.y=cz.hPre.y;h.cons=JSON.parse(cz.hPre.cons);toast('Debe quedar dentro de la habitación: vuelve a su sitio');return}
    if(sn.cons.length)toast('Pegado a '+(sn.cons.length===1?'una pared':sn.cons.length+' paredes'))}
  const hueSheetUI=()=>{q('#czge1').style.display=q('#czgtp').value==='e'?'block':'none'};
  q('#czgtp').onchange=hueSheetUI;
  function openHueSheet(i){const h=cz.room.huecos[i];cz.hueSheet=i;cz.hSel=i;q('#czgtp').value=h.tipo==='e'?'e':'h';q('#czgn').value=h.pel||'';q('#czgd').value=h.dir||'';q('#czgs').value=h.sen==='b'?'b':'s';q('#czgx').value=h.txt||'';q('#czga').value=h.anc||'';q('#czgl').value=h.mes==='c'?'c':'m';hueSheetUI();
    {let g2=null;try{g2=hueGeo(compute(cz.room),h)}catch(_){}const st=g2&&g2.st;q('#czgi').textContent=st?st.nt+(st.nt===1?' tramo':' tramos')+(st.hu?' · huella media '+Math.round(st.hu)+' cm'+((st.hu<22||st.hu>34)?' ⚠ revisa':''):'')+' · ancho de tramo '+Math.round(st.w)+' cm':'Sin recorrido: se usa la flecha simple.';q('#czgr0').style.display=h.rec?'':'none'}
    refreshHueInfo(h);
    q('#czgt').textContent=h.tipo==='e'?'Escalera':'Hueco de forjado';
    q('#czgm').textContent=((h.cons&&h.cons.length)?h.cons.length+' distancia(s) a paredes. ':'Sin distancias a paredes. ')+'Superficie '+(hueCm(h).area/1e4).toFixed(2).replace('.',',')+' m², se descuenta de la habitación.';
    q('#czg').style.display='block';setTimeout(()=>{if(h.tipo==='e'){q('#czgn').focus();q('#czgn').select()}},50)}
  function refreshHueInfo(h){const bx=q('#czgfl');if(!bx)return;let st=null;try{const g=hueGeo(compute(cz.room),h);st=g&&g.st}catch(_){}
    q('#czgi').textContent=st?st.nt+(st.nt===1?' tramo':' tramos')+(st.hu?' · huella media '+Math.round(st.hu)+' cm'+((st.hu<22||st.hu>34)?' ⚠ revisa':''):'')+' · ancho de tramo '+Math.round(st.w)+' cm':'Sin recorrido: se usa la flecha simple.';
    if(!st||!st.fl||h.mes==='c'||h.tipo!=='e'){bx.innerHTML='';return}
    const tot=st.fl.reduce((s,f)=>s+f.n,0);
    bx.innerHTML=st.fl.map((f,i)=>'<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><span style="flex:1;font-size:15px">'+(f.man?'✎ ':'')+'Tramo '+(i+1)+': <b>'+f.n+'</b> pel.'+(f.n?' · '+Math.round(f.hu)+' cm':' · meseta')+'</span><button type="button" class="sec" data-f="'+i+'" data-d="-1" style="margin:0;min-width:42px">−</button><button type="button" class="sec" data-f="'+i+'" data-d="1" style="margin:0;min-width:42px">+</button><button type="button" class="sec" data-f="'+i+'" data-d="a" style="margin:0"'+(f.man?'':' disabled')+'>Auto</button></div>').join('')+'<div class="mut">Reparto: '+tot+' de '+st.n+' peldaños'+(tot!==st.n?' ⚠':'')+'. Lo que fijas con − / + se mantiene; el resto de tramos se reparte lo que falte.</div>'}
  function syncHueFields(h){const pn=String(q('#czgn').value).trim(),av=String(q('#czga').value).trim().replace(',','.');
    if(/^\d{1,3}$/.test(pn))h.pel=pn;if(av&&+av>=30&&+av<=400)h.anc=Math.round(+av);h.mes=q('#czgl').value==='c'?'c':'m'}
  q('#czgfl').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b||b.disabled)return;const i=cz.hueSheet;if(i==null)return;const h=cz.room.huecos[i];
    syncHueFields(h);let st=null;try{st=hueGeo(compute(cz.room),h).st}catch(_){}if(!st||!st.fl)return;
    const ix=+b.dataset.f,d=b.dataset.d;pushUndo();let pf=Array.isArray(h.pf)&&h.pf.length===st.fl.length?h.pf.slice():st.fl.map(()=>null);
    if(d==='a')pf[ix]=null;else pf[ix]=Math.max(0,st.fl[ix].n+(+d));
    h.pf=pf.some(x=>x!=null)?pf:undefined;cz.dirty=true;refreshHueInfo(h);draw()});
  function closeHueSheet(){cz.hueSheet=null;q('#czg').style.display='none';['#czgn','#czgx'].forEach(id=>q(id).blur());draw()}
  function applyHue(){const i=cz.hueSheet;if(i==null)return;const R=cz.room,h=R.huecos[i],pre=JSON.stringify(R),pn=String(q('#czgn').value).trim();
    if(pn&&!/^\d{1,3}$/.test(pn)){toast('Nº de peldaños no válido');return}
    const av=String(q('#czga').value).trim().replace(',','.');if(av&&!(+av>=30&&+av<=400)){toast('Ancho de tramo no válido (30 a 400 cm)');return}
    h.tipo=q('#czgtp').value;h.pel=h.tipo==='e'?pn:'';h.anc=(h.tipo==='e'&&av)?Math.round(+av):undefined;h.mes=q('#czgl').value==='c'?'c':'m';if(h.tipo!=='e'){h.rec=undefined;h.pf=undefined}h.dir=h.tipo==='e'?q('#czgd').value:'';h.sen=q('#czgs').value;h.txt=q('#czgx').value.trim();
    cz.undo.push(pre);if(cz.undo.length>60)cz.undo.shift();updUndo();cz.dirty=true;closeHueSheet()}
  q('#czgr').onclick=()=>{const i=cz.hueSheet;if(i==null)return;if(q('#czgtp').value!=='e'){toast('El recorrido es solo para escaleras');return}applyHue();if(cz.hueSheet!=null)return;cz.recH=i;cz.mode='n';setMode('rec');toast('Dibuja con el dedo el recorrido de la escalera, desde el arranque hasta el final')};
  q('#czgr0').onclick=()=>{const i=cz.hueSheet;if(i==null)return;pushUndo();cz.room.huecos[i].rec=undefined;cz.room.huecos[i].pf=undefined;cz.dirty=true;openHueSheet(i)};
  function recUp(){const raw=cz.rcSt;cz.rcSt=null;const R=cz.room,hi=cz.recH,h=R&&R.huecos?R.huecos[hi]:null;
    if(!h||!raw||raw.length<4){cz.mode='n';setMode('n');toast('Recorrido cancelado');return}
    const c=compute(R),g=hueGeo(c,h),k=cz.tr.k*cz.view.z,path=stairPath(raw,g.pts,10/k);
    if(!path){draw();toast('Recorrido demasiado corto: vuelve a dibujarlo (toca sin arrastrar para cancelar)');return}
    pushUndo();h.rec=path.map(z=>({x:z.x-g.t.x,y:z.y-g.t.y}));h.pf=undefined;if(!(+h.anc>0))h.anc=stairWidthGuess(g.area,path);if(!h.mes)h.mes='m';h.dir='';cz.dirty=true;
    cz.mode='n';setMode('n');openHueSheet(hi)}
  q('#czgf').addEventListener('submit',e=>{e.preventDefault();applyHue()});
  ['#czgn','#czgx'].forEach(id=>q(id).addEventListener('keydown',e=>{if(e.key==='Enter'||e.keyCode===13){e.preventDefault();applyHue()}}));
  q('#czgq').onclick=()=>{const i=cz.hueSheet;if(i==null)return;pushUndo();cz.room.huecos[i].cons=[];cz.dirty=true;closeHueSheet()};
  q('#czge').onclick=()=>{const i=cz.hueSheet;if(i==null)return;pushUndo();cz.room.huecos.splice(i,1);cz.hSel=-1;cz.dirty=true;closeHueSheet()};
  q('#czgk').onclick=closeHueSheet;
  function startPinch(){const [a,b]=[...cz.ptrs.values()];cz.stroke=null;cz.drag=null;cz.hitV=-1;cz.pid=null;cz.pinching=true;clearTimeout(cz.opT);cz.opI=-1;cz.opArm=false;cz.opDrag=false;clearTimeout(cz.piT);cz.piI=-1;cz.piArm=false;cz.piDrag=false;clearTimeout(cz.hT);cz.hI=-1;cz.hArm=false;cz.hDrag=false;
    const V=cz.view,m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};cz.pz={d0:dist(a,b)||1,z0:V.z,bx:(m.x-V.x)/V.z,by:(m.y-V.y)/V.z}}
  function doPinch(){const [a,b]=[...cz.ptrs.values()];if(!b||!cz.pz)return;const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},z=Math.max(.5,Math.min(15,cz.pz.z0*dist(a,b)/cz.pz.d0)),V=cz.view;
    V.z=z;V.x=m.x-cz.pz.bx*z;V.y=m.y-cz.pz.by*z;draw()}
  cv.addEventListener('wheel',e=>{if(!cz.room||!cz.tr)return;e.preventDefault();const p=pos(e),V=cz.view,z=Math.max(.5,Math.min(15,V.z*Math.exp(-e.deltaY*.0015))),bx=(p.x-V.x)/V.z,by=(p.y-V.y)/V.z;V.z=z;V.x=p.x-bx*z;V.y=p.y-by*z;draw()},{passive:false});
  q('#czF').onclick=()=>{cz.view={z:1,x:0,y:0};draw()};
  function startDrag(){pushUndo();const c=compute(cz.room);cz.drag={v:cz.hitV,P0:c.P.map(p=>({x:p.x,y:p.y})),s0:c.s}}
  function dragTo(p){const d=cz.drag,n=d.P0.length,v=d.v,E=cz.room.edges,V=cz.view,k=cz.tr.k*V.z;
    const w={x:((p.x-V.x)/V.z-cz.tr.ox)/cz.tr.k,y:((p.y-V.y)/V.z-cz.tr.oy)/cz.tr.k},pi=(v-1+n)%n,ni=(v+1)%n,a=d.P0[pi],b=d.P0[ni],tol=9/k;
    [a,b].forEach(o=>{if(Math.abs(w.x-o.x)<tol)w.x=o.x;if(Math.abs(w.y-o.y)<tol)w.y=o.y});
    const set=(i,f,t)=>{const l=dist(f,t);if(l<1/k)return;E[i].ang=Math.atan2(t.y-f.y,t.x-f.x);E[i].lenPx=l/d.s0};
    set(pi,a,w);set(v,w,b)}

  const trTol=()=>14/(cz.tr.k*cz.view.z);
  function trAxis(c,from,to){const dx=to.x-from.x,dy=to.y-from.y,L=Math.hypot(dx,dy);if(L<1)return to;const a=Math.atan2(dy,dx),cd=[];for(let k=0;k<8;k++)cd.push(k*Math.PI/4);
    for(let i=0;i<c.n;i++){const A=c.P[i],B=c.P[(i+1)%c.n],e=Math.atan2(B.y-A.y,B.x-A.x);cd.push(e,e+Math.PI/2,e+Math.PI,e-Math.PI/2)}
    let best=null,bd=6*Math.PI/180;cd.forEach(an=>{const dd=angDiff(a,an);if(dd<bd){bd=dd;best=an}});return best===null?to:{x:from.x+L*Math.cos(best),y:from.y+L*Math.sin(best)}}
  function trWall(c,pt,from,tol){const dx=pt.x-from.x,dy=pt.y-from.y,L=Math.hypot(dx,dy);if(L<1)return pt;const d={x:dx/L,y:dy/L};let best=pt,bd=tol;
    for(let i=0;i<c.n;i++){const A=c.P[i],B=c.P[(i+1)%c.n],ex=B.x-A.x,ey=B.y-A.y,den=d.x*ey-d.y*ex;if(Math.abs(den)<1e-6)continue;
      const s=((A.x-from.x)*ey-(A.y-from.y)*ex)/den,u3=((A.x-from.x)*d.y-(A.y-from.y)*d.x)/den;if(u3<-.02||u3>1.02)continue;
      const qq={x:from.x+d.x*s,y:from.y+d.y*s},dd=dist(qq,pt);if(dd<bd){bd=dd;best=qq}}
    return best}
  function trPar(c,t,tol){const g=trGeo(t),d=g.d,h=g.h;let a=t.a,b=t.b;
    for(let i=0;i<c.n;i++){const A=c.P[i],B=c.P[(i+1)%c.n],len=dist(A,B)||1,e={x:(B.x-A.x)/len,y:(B.y-A.y)/len};
      if(Math.abs(d.x*e.y-d.y*e.x)>.06)continue;const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},sd=(m.x-A.x)*(-e.y)+(m.y-A.y)*e.x;
      const pa=(a.x-A.x)*e.x+(a.y-A.y)*e.y,pb=(b.x-A.x)*e.x+(b.y-A.y)*e.y,ov=Math.min(Math.max(pa,pb),len)-Math.max(Math.min(pa,pb),0);
      if(ov<=0)continue;const tg=(sd>=0?1:-1)*h,df=tg-sd;if(Math.abs(df)<tol&&Math.abs(df)>1e-6){a={x:a.x-e.y*df,y:a.y+e.x*df};b={x:b.x-e.y*df,y:b.y+e.x*df};t.a=a;t.b=b;return true}}
    return false}
  function trBody(c,t,tol){trPar(c,t,tol);let a=t.a,b=t.b;
    const qa=trWall(c,a,b,tol),qb=trWall(c,b,a,tol),sa=qa!==a,sb=qb!==b;
    if(sa&&sb){a=qa;b=qb}else if(sa){const dx=qa.x-a.x,dy=qa.y-a.y;a=qa;b={x:b.x+dx,y:b.y+dy}}else if(sb){const dx=qb.x-b.x,dy=qb.y-b.y;b=qb;a={x:a.x+dx,y:a.y+dy}}
    t.a={x:a.x,y:a.y};t.b={x:b.x,y:b.y}}
  function trHit(p){const R=cz.room,ts=R.tramos||[],k=cz.tr.k*cz.view.z;
    for(let i=ts.length-1;i>=0;i--){const A=S2(ts[i].a),B=S2(ts[i].b);if(dist(p,A)<20)return{i,k:'a'};if(dist(p,B)<20)return{i,k:'b'}}
    for(let i=ts.length-1;i>=0;i--){const t=ts[i],A=S2(t.a),B=S2(t.b),hp=(t.esp>0?t.esp:espDef('tab'))/2*k;if(ptSegDist(p,A,B)<Math.max(14,hp+4))return{i,k:'m'}}
    return null}
  function trMove(p){const tm=cz.tm,R=cz.room,c=compute(R),w=invScr(p);
    if(tm.k==='n'){tm.b=trAxis(c,tm.a,w);return}
    if(!tm.pushed){pushUndo();tm.pushed=true}
    const t=R.tramos[tm.i];
    if(tm.k==='m'){const dx=w.x-tm.w0.x,dy=w.y-tm.w0.y;t.a={x:tm.a0.x+dx,y:tm.a0.y+dy};t.b={x:tm.b0.x+dx,y:tm.b0.y+dy}}
    else{const o=tm.k==='a'?t.b:t.a;t[tm.k]=trAxis(c,o,w)}}
  function trUp(){const tm=cz.tm;cz.tm=null;const R=cz.room,c=compute(R),tol=trTol();
    if(!cz.moved){if(tm.k!=='n')openTrSheet(tm.i);draw();return}
    if(tm.k==='n'){if(dist(tm.a,tm.b)<15){draw();return}
      const b0=trAxis(c,tm.a,tm.b),ty=S.fmt.trT||'t';
      pushUndo();const t={id:uid(),tipo:ty,a:{x:tm.a.x,y:tm.a.y},b:{x:b0.x,y:b0.y},esp:ty==='b'?5:espDef('tab')};trPar(c,t,tol);{const a2=trWall(c,t.a,t.b,tol),b2=trWall(c,t.b,a2,tol);t.a={x:a2.x,y:a2.y};t.b={x:b2.x,y:b2.y}}(R.tramos=R.tramos||[]).push(t);cz.dirty=true;draw();openTrSheet(R.tramos.length-1);return}
    const t=R.tramos[tm.i];
    if(tm.k==='m')trBody(c,t,tol);else{const o=tm.k==='a'?t.b:t.a;t[tm.k]=trWall(c,t[tm.k],o,tol)}
    cz.dirty=true;draw()}
  function trTipoUI(){const tp=q('#czTrp').value;q('#czTrh').style.display=tp==='t'?'none':''}
  q('#czTrp').onchange=()=>{trTipoUI();q('#czTre').value=String(q('#czTrp').value==='b'?5:espDef('tab')).replace('.',',')};
  function openTrSheet(i){const t=cz.room.tramos[i],g=trGeo(t);cz.trSheet=i;cz.trSel=i;q('#czTrp').value=t.tipo;q('#czTrl').value=mG(g.L);q('#czTre').value=String(Math.round(g.h*20)/10).replace('.',',');q('#czTrh').value=t.alt>0?mG(t.alt):'';q('#czTrx').value=t.txt||'';trTipoUI();
    q('#czTr').style.display='block';setTimeout(()=>{q('#czTrl').focus();q('#czTrl').select()},50);draw()}
  function closeTrSheet(){cz.trSheet=null;q('#czTr').style.display='none';q('#czTrl').blur();q('#czTre').blur();draw()}
  function applyTr(){const i=cz.trSheet;if(i==null)return;const R=cz.room,t=R.tramos[i],c=compute(R),g0=trGeo(t);
    const Ln=parseM(q('#czTrl').value);if(Ln==null){toast('Longitud no válida');return}
    pushUndo();t.tipo=q('#czTrp').value;const e=parseFloat(String(q('#czTre').value).replace(',','.'));t.esp=e>0?e:(t.tipo==='b'?5:espDef('tab'));
    const a=parseM(q('#czTrh').value);if(t.tipo!=='t'&&a!=null)t.alt=a;else delete t.alt;const x=q('#czTrx').value.trim();if(x)t.txt=x;else delete t.txt;
    if(Math.abs(Ln-g0.L)>.05){const ta=ptDistPoly(t.a,c.P)<1.5,tb=ptDistPoly(t.b,c.P)<1.5;if(tb&&!ta)t.a={x:t.b.x-g0.d.x*Ln,y:t.b.y-g0.d.y*Ln};else t.b={x:t.a.x+g0.d.x*Ln,y:t.a.y+g0.d.y*Ln}}
    S.fmt.trT=t.tipo;cz.dirty=true;closeTrSheet()}
  q('#czTrf').addEventListener('submit',e=>{e.preventDefault();applyTr()});
  q('#czTrd').onclick=()=>{const i=cz.trSheet;if(i==null)return;pushUndo();cz.room.tramos.splice(i,1);cz.trSel=-1;cz.dirty=true;closeTrSheet()};
  q('#czTrk').onclick=closeTrSheet;

  const detHit=p=>(cz.room.dets||[]).findIndex(d=>dist(S2(d),p)<=24);
  const detPref=()=>{const e=C(),p=cz.planta,R=p.rooms.map(x=>x.id===cz.room.id?Object.assign({},x,{nombre:cz.nombre.trim()}):x);let me=R.find(x=>x.id===cz.room.id);if(!me){me={id:cz.room.id,nombre:cz.nombre.trim()};R.push(me)}return 'Det_'+fotoPref(e,p,me,R)};
  let dSel=-1;
  async function detImg(d){const im=q('#czDi');im.style.display='none';if(!d.f)return;const b=await fotoBlob(C(),{f:d.f});if(b&&dSel>=0){if(im._u)URL.revokeObjectURL(im._u);im._u=URL.createObjectURL(b);im.src=im._u;im.style.display='block'}}
  function detSheet(i){const d=cz.room.dets[i];if(!d)return;dSel=i;q('#czDn').textContent=d.n;q('#czdt').value=d.txt||'';q('#czD').style.display='block';detImg(d);draw()}
  function detClose(){q('#czD').style.display='none';q('#czdt').blur();dSel=-1;draw()}
  async function detFoto(d){const e=C(),nm=d.f||(detPref()+'_'+String(d.n).padStart(2,'0')+'.jpg');
    const b=await capturaUna('Detalle '+d.n+' · '+(cz.nombre||'Habitación'));if(!b)return false;
    const ok=DIR?await permisoDir():false;await fotoGuardar(e,b,nm,ok);d.f=nm;cz.dirty=true;return true}
  async function detAdd(w){const R=cz.room,c=compute(R);if(!(inPoly(w,c.P)||ptDistPoly(w,c.P)<=45)){toast('Toca dentro de la habitación');return}
    pushUndo();R.dn=(R.dn||0)+1;const d={id:uid(),n:R.dn,x:w.x,y:w.y,txt:'',f:null};(R.dets=R.dets||[]).push(d);cz.dirty=true;draw();
    await detFoto(d);draw();detSheet(R.dets.indexOf(d))}
  q('#czDy').onclick=()=>{const d=(cz.room.dets||[])[dSel];if(d){d.txt=q('#czdt').value.trim();cz.dirty=true}detClose()};
  q('#czDk').onclick=detClose;
  q('#czDm').onclick=()=>dictar('czdt');
  q('#czDf').onclick=async()=>{const d=(cz.room.dets||[])[dSel];if(!d)return;d.txt=q('#czdt').value.trim();if(await detFoto(d))detImg(d)};
  q('#czDe').onclick=async()=>{const d=(cz.room.dets||[])[dSel];if(!d||!confirm('¿Eliminar el detalle '+d.n+' y su foto?'))return;pushUndo();cz.room.dets=cz.room.dets.filter(x=>x!==d);cz.dirty=true;detClose();if(d.f)fotoBorrar(C(),d.f)};

  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='pen'){cz.penT=Date.now();cz.ptrs.clear();cz.pinching=false;cz.pid=null;cz.nPan=null;cz.stroke=null}else if(e.pointerType==='touch'&&Date.now()-(cz.penT||0)<600)return;cv.setPointerCapture(e.pointerId);cz.ptrs.set(e.pointerId,pos(e));if(cz.ptrs.size===2){cz.nSt=null;cz.nPan=null;startPinch();return}if(cz.pid!==null||cz.ptrs.size>2)return;
    if(cz.mode==='supr'&&cz.room&&cz.tr){cz.pid=e.pointerId;cz.start=pos(e);cz.moved=false;cz.hitV=-1;cz.stroke=null;cz.opI=-1;cz.piI=-1;cz.hI=-1;return}
    if(cz.mode==='nota'&&cz.room&&cz.tr){cz.pid=e.pointerId;cz.start=pos(e);if(e.pointerType==='pen')cz.penSeen=true;const al=e.pointerType==='pen'||!cz.penSeen;
      if(al){if(cz.room.nOff){cz.room.nOff=false;updN()}cz.nSt={pts:[invScr(cz.start)]};if(cz.nEr){pushUndo();if(noteErase(cz.room.notes||[],cz.nSt.pts[0],14/(cz.tr.k*cz.view.z)))cz.dirty=true}}else{cz.nSt=null;cz.nPan=cz.start}draw();return}
    if(cz.mode==='tramo'&&cz.room&&cz.tr){if(!compute(cz.room).hasScale){toast('Primero mide algún lado para tener escala');return}cz.pid=e.pointerId;cz.start=pos(e);cz.moved=false;cz.hitV=-1;cz.stroke=null;const th=trHit(cz.start);
      if(th){const t0=cz.room.tramos[th.i];cz.tm={i:th.i,k:th.k,a0:{x:t0.a.x,y:t0.a.y},b0:{x:t0.b.x,y:t0.b.y},w0:invScr(cz.start)};cz.trSel=th.i}else{const w0=invScr(cz.start);cz.tm={k:'n',a:w0,b:w0}}draw();return}
    if(cz.mode==='rec'&&cz.room&&cz.tr){cz.pid=e.pointerId;cz.start=pos(e);cz.moved=false;cz.stroke=null;cz.rcSt=[invScr(cz.start)];draw();return}
    if(cz.mode==='det'&&cz.room&&cz.tr){if(!compute(cz.room).hasScale){toast('Primero mide algún lado para tener escala');return}cz.pid=e.pointerId;cz.start=pos(e);cz.moved=false;cz.dI=detHit(cz.start);cz.dDrag=false;cz.stroke=null;return}
    cz.pid=e.pointerId;cz.start=pos(e);cz.moved=false;cz.hitV=-1;
    if(cz.room&&cz.tr&&(cz.mode==='n'||cz.mode==='nodo')){const Q=compute(cz.room).P.map(S2);let bd=22;Q.forEach((p,i)=>{const d=dist(p,cz.start);if(d<bd){bd=d;cz.hitV=i}})}
    cz.opI=-1;cz.opArm=false;cz.opDrag=false;clearTimeout(cz.opT);
    if(cz.room&&cz.tr&&(cz.mode==='n'||OPM.includes(cz.mode))){const oi=opHitIdx(cz.start);if(oi>=0){cz.opI=oi;cz.hitV=-1;cz.opT=setTimeout(()=>{if(cz.opI>=0&&!cz.moved){cz.opArm=true;if(navigator.vibrate)navigator.vibrate(20);draw()}},380)}}
    cz.piI=-1;cz.piArm=false;cz.piDrag=false;clearTimeout(cz.piT);
    if(cz.opI<0&&cz.room&&cz.tr&&(cz.mode==='n'||cz.mode==='pilar')){const pi=pilHitIdx(cz.start);if(pi>=0){cz.piI=pi;cz.hitV=-1;cz.piT=setTimeout(()=>{if(cz.piI>=0&&!cz.moved){cz.piArm=true;if(navigator.vibrate)navigator.vibrate(20);draw()}},380)}}
    cz.hI=-1;cz.hArm=false;cz.hDrag=false;clearTimeout(cz.hT);
    if(cz.opI<0&&cz.piI<0&&cz.room&&cz.tr&&(cz.mode==='n'||cz.mode==='hueco')){const hi=hueHitIdx(cz.start,cz.mode==='n');if(hi>=0){cz.hI=hi;cz.hitV=-1;cz.hT=setTimeout(()=>{if(cz.hI>=0&&!cz.moved){cz.hArm=true;if(navigator.vibrate)navigator.vibrate(20);draw()}},380)}}
    cz.stroke=(cz.hitV<0&&cz.opI<0&&cz.piI<0&&cz.hI<0)?[cz.start]:null;draw()});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='pen')cz.penT=Date.now();if(cz.ptrs.has(e.pointerId))cz.ptrs.set(e.pointerId,pos(e));if(cz.pinching){doPinch();return}if(e.pointerId!==cz.pid)return;const p=pos(e);
    if(cz.mode==='rec'){if(cz.rcSt){const w=invScr(p),l=cz.rcSt[cz.rcSt.length-1];if(dist(w,l)*cz.tr.k*cz.view.z>3)cz.rcSt.push(w)}draw();return}
    if(cz.mode==='nota'){if(cz.nSt){const w=invScr(p);if(cz.nEr){if(noteErase(cz.room.notes||[],w,14/(cz.tr.k*cz.view.z)))cz.dirty=true}else{const l=cz.nSt.pts[cz.nSt.pts.length-1];if(dist(w,l)*cz.tr.k*cz.view.z>2)cz.nSt.pts.push(w)}}else if(cz.nPan){cz.view.x+=p.x-cz.nPan.x;cz.view.y+=p.y-cz.nPan.y;cz.nPan=p}draw();return}
    if(cz.mode==='tramo'&&cz.tm){if(dist(p,cz.start)>8)cz.moved=true;if(cz.moved)trMove(p);draw();return}
    if(cz.mode==='det'){if(dist(p,cz.start)>10)cz.moved=true;if(cz.dI>=0&&cz.moved){if(!cz.dDrag){cz.dDrag=true;pushUndo()}const w=invScr(p),d=cz.room.dets[cz.dI];d.x=w.x;d.y=w.y;draw()}return}
    if(dist(p,cz.start)>(cz.hitV>=0?10:12))cz.moved=true;
    if(cz.opI>=0){if(!cz.opArm){if(dist(p,cz.start)>10){clearTimeout(cz.opT);cz.opI=-1}return}
      if(!cz.opDrag){if(dist(p,cz.start)<6)return;cz.opDrag=true;pushUndo();if(cz.room.openings[cz.opI].tipo==='ventana')startWinDrag(cz.start);else{const o=cz.room.openings[cz.opI];cz.opGrab=edgeProj(compute(cz.room),o.edge,cz.start).v-o.pos}}
      if(cz.wd)dragWin(p);else dragOp(p);draw();return}
    if(cz.piI>=0){if(!cz.piArm){if(dist(p,cz.start)>10){clearTimeout(cz.piT);cz.piI=-1}return}
      if(!cz.piDrag){if(dist(p,cz.start)<6)return;cz.piDrag=true;pushUndo();const q0=cz.room.pilares[cz.piI],w0=invScr(cz.start);cz.piGrab={x:w0.x-q0.x,y:w0.y-q0.y};if((q0.cons||[]).length)toast('Pilar movido: se han quitado sus medidas')}
      const pl=cz.room.pilares[cz.piI],w=invScr(p);pl.x=w.x-cz.piGrab.x;pl.y=w.y-cz.piGrab.y;pl.cons=[];draw();return}
    if(cz.hI>=0){if(!cz.hArm){if(dist(p,cz.start)>10){clearTimeout(cz.hT);cz.hI=-1}return}
      if(!cz.hDrag){if(dist(p,cz.start)<6)return;cz.hDrag=true;pushUndo();const h0=cz.room.huecos[cz.hI],w0=invScr(cz.start);cz.hGrab={x:w0.x-h0.x,y:w0.y-h0.y};cz.hPre={x:h0.x,y:h0.y,cons:JSON.stringify(h0.cons||[])};if((h0.cons||[]).length)toast('Movido: se han quitado sus distancias a paredes')}
      const hh=cz.room.huecos[cz.hI],w=invScr(p);hh.x=w.x-cz.hGrab.x;hh.y=w.y-cz.hGrab.y;hh.cons=[];draw();return}
    if(cz.hitV>=0){if(!cz.moved)return;if(!cz.drag)startDrag();dragTo(p);draw();return}
    if(cz.stroke&&dist(p,cz.stroke[cz.stroke.length-1])>2)cz.stroke.push(p);if(cz.moved)draw()});
  cv.addEventListener('pointerup',e=>{if(e.pointerType==='pen')cz.penT=Date.now();cz.ptrs.delete(e.pointerId);if(cz.pinching){if(cz.ptrs.size<2)cz.pinching=false;cz.pid=null;draw();return}if(e.pointerId!==cz.pid)return;cz.pid=null;
    if(cz.mode==='supr'){if(!cz.moved)quitarEn(cz.start);draw();return}
    if(cz.mode==='rec'){recUp();return}
    if(cz.mode==='tramo'&&cz.tm){trUp();return}
    if(cz.mode==='det'){const di=cz.dI,dr=cz.dDrag;cz.dI=-1;cz.dDrag=false;if(dr){cz.dirty=true;draw();return}if(cz.moved){draw();return}if(di>=0){detSheet(di);return}detAdd(invScr(cz.start));return}
    if(cz.mode==='nota'){if(cz.nSt&&!cz.nEr){const pts=noteSimp(cz.nSt.pts);pushUndo();(cz.room.notes=cz.room.notes||[]).push({c:cz.nCol,w:cz.nW,p:pts});cz.dirty=true}cz.nSt=null;cz.nPan=null;draw();return}
    if(cz.opI>=0){clearTimeout(cz.opT);const oi=cz.opI,arm=cz.opArm,dr=cz.opDrag;cz.wd=null;cz.opI=-1;cz.opArm=false;cz.opDrag=false;cz.stroke=null;
      if(dr){cz.dirty=true;draw();return}if(arm){openOpSheet(oi);draw();return}if(!cz.moved){tap(cz.start)}draw();return}
    if(cz.piI>=0){clearTimeout(cz.piT);const pi=cz.piI,arm=cz.piArm,dr=cz.piDrag;cz.piI=-1;cz.piArm=false;cz.piDrag=false;cz.stroke=null;
      if(dr){cz.dirty=true;draw();return}if(arm){openPilSheet(pi);draw();return}if(!cz.moved){tap(cz.start)}draw();return}
    if(cz.hI>=0){clearTimeout(cz.hT);const hi=cz.hI,arm=cz.hArm,dr=cz.hDrag;cz.hI=-1;cz.hArm=false;cz.hDrag=false;cz.stroke=null;
      if(dr){hueDrop(hi);cz.hSel=hi;cz.dirty=true;draw();return}if(arm){openHueSheet(hi);draw();return}if(!cz.moved){tap(cz.start)}draw();return}
    if(cz.drag){cz.drag=null;cz.hitV=-1;cz.dirty=true;draw();return}
    const s=cz.stroke;cz.stroke=null;
    if(!cz.moved){tap(cz.start);draw();return}
    if(!s){draw();return}
    if(cz.mode==='hueco'){newHueco(s);draw();return}
    if(cz.mode!=='n'){toast('Sal del modo actual para redibujar');draw();return}
    if(cz.room&&!confirm('¿Sustituir la habitación actual por este trazo?')){draw();return}
    const r=rectify(s);if(!r){toast('Trazo no válido, inténtalo de nuevo');draw();return}
    pushUndo();r.id=cz.room?cz.room.id:uid();r.link=cz.room?cz.room.link:undefined;r.longs=[];r.openings=[];r.pilares=[];r.huecos=[];r.tramos=[];cz.room=r;cz.view={z:1,x:0,y:0};cz.tr=null;cz.sel=-1;cz.dirty=true;draw();toast('Rectificada · toca los lados para medir')});
  cv.addEventListener('pointercancel',e=>{clearTimeout(cz.hT);cz.hI=-1;cz.hArm=false;cz.hDrag=false;cz.wd=null;clearTimeout(cz.piT);cz.piI=-1;cz.piArm=false;cz.piDrag=false;clearTimeout(cz.opT);cz.opI=-1;cz.opArm=false;cz.opDrag=false;cz.ptrs.delete(e.pointerId);cz.pinching=false;cz.tm=null;cz.pid=null;cz.stroke=null;cz.drag=null;cz.nSt=null;cz.nPan=null;cz.rcSt=null;draw()});
  function splitEdge(i,t){pushUndo();const cc0=compute(cz.room),cut0=cc0.hasScale?dist(cc0.P[i],cc0.P[(i+1)%cc0.n])*t:0;const R=cz.room,e=R.edges[i],e2=Object.assign({},e,{cm:null,lenPx:e.lenPx*(1-t)});const had=e.cm!=null;e.lenPx*=t;e.cm=null;R.edges.splice(i+1,0,e2);
    const m=x=>x>i?x+1:x,mc=ch=>{const o=[];(ch||[]).forEach(x=>{o.push(m(x));if(x===i)o.push(i+1)});return o};
    (R.longs||[]).forEach(lg=>{lg.a=m(lg.a);lg.b=m(lg.b);lg.c1=mc(lg.c1);lg.c2=mc(lg.c2)});
    (R.pilares||[]).forEach(pl=>(pl.cons||[]).forEach(k=>{if(k.edge>i)k.edge++}));(R.huecos||[]).forEach(h=>(h.cons||[]).forEach(k=>{if(k.edge>i)k.edge++}));
    (R.openings||[]).forEach(o=>{if(o.edge>i){o.edge++;return}if(o.edge<i)return;if(o.cid){if(o.cs==='e')o.edge=i+1;return}if(o.pos+o.w<=cut0+1)return;if(o.pos>=cut0-1){o.edge=i+1;o.pos=Math.round((o.pos-cut0)*10)/10;return}
      if(cut0-o.pos>=o.pos+o.w-cut0){o.pos=Math.max(0,Math.min(o.pos,cut0-o.w))}else{o.edge=i+1;o.pos=Math.max(0,o.pos-cut0)}});
    cz.dirty=true;toast(had?'Vértice añadido · el lado dividido queda sin medir: mide los dos tramos o usa «Medida total»':'Vértice añadido · arrástralo para colocarlo')}
  function removeVertex(v){const R=cz.room,n=R.edges.length;if(n<=3){toast('Mínimo 3 lados');return}
    pushUndo();    const c=compute(R),pi=(v-1+n)%n,ni=(v+1)%n,a=c.P[pi],b=c.P[ni],E=R.edges;
    const ang=snap(Math.atan2(b.y-a.y,b.x-a.x));const m=Object.assign({},E[pi],{ang,lenPx:dist(a,b)/c.s,cm:null});
    E[pi]=m;E.splice(v,1);const Lp=dist(c.P[pi],c.P[v]);(R.pilares||[]).forEach(pl=>(pl.cons||[]).forEach(k=>{let x=k.edge;if(x===v)x=pi;k.edge=x>v?x-1:x}));(R.huecos||[]).forEach(h=>(h.cons||[]).forEach(k=>{let x=k.edge;if(x===v)x=pi;k.edge=x>v?x-1:x}));R.openings=(R.openings||[]).filter(o=>!(o.cid&&((o.edge===pi&&o.cs==='e')||(o.edge===v&&o.cs==='s'))));(R.openings||[]).forEach(o=>{let x=o.edge;if(x===v){x=pi;o.pos=Math.round((o.pos+Lp)*10)/10}o.edge=x>v?x-1:x});if(R.longs&&R.longs.length){R.longs=[];toast('Vértice quitado · se han borrado las medidas totales')}else toast('Vértice quitado');cz.dirty=true}
  function quitarEn(p){const R=cz.room;if(!R||!cz.tr)return;
    const oi=opHitIdx(p);if(oi>=0){pushUndo();const o0=R.openings[oi];R.openings=R.openings.filter(x=>o0.cid?x.cid!==o0.cid:x!==o0);cz.dirty=true;toast('Elemento borrado · ↶ para recuperarlo');return}
    const pi=pilHitIdx(p);if(pi>=0){pushUndo();R.pilares.splice(pi,1);cz.pSel=-1;cz.dirty=true;toast('Pilar borrado · ↶ para recuperarlo');return}
    const hi=hueHitIdx(p,false);if(hi>=0){pushUndo();R.huecos.splice(hi,1);cz.hSel=-1;cz.dirty=true;toast('Escalera / hueco borrado · ↶ para recuperarlo');return}
    const th=trHit(p);if(th){pushUndo();R.tramos.splice(th.i,1);cz.trSel=-1;cz.dirty=true;toast('Tramo borrado · ↶ para recuperarlo');return}
    toast('No hay ningún elemento ahí')}
  function tap(p){if(!cz.room||!cz.tr)return;const c=compute(cz.room),Q=c.P.map(S2),md=cz.mode;
    let hv=-1,bv=20;Q.forEach((v,i)=>{const d=dist(v,p);if(d<bv){bv=d;hv=i}});
    if(md==='hueco'){if(!c.hasScale){toast('Primero mide algún lado para tener escala');return}
      const R=cz.room,hs=R.huecos||[],hi=hueHitIdx(p,false);
      if(cz.hSel>=0&&hs[cz.hSel]){const g=hueGeo(c,hs[cz.hSel]),Z=g.pts.map(S2);let bs=-1,ds=18;Z.forEach((a,i)=>{const d=ptSegDist(p,a,Z[(i+1)%Z.length]);if(d<ds){ds=d;bs=i}});
        if(bs>=0){openSheet({kind:'hlado',hi:cz.hSel,idx:bs});return}
        if(hi===cz.hSel){openHueSheet(hi);return}
        if(hi>=0){cz.hSel=hi;return}
        let b4=-1,d4=28;for(let i=0;i<c.n;i++){const d=ptSegDist(p,Q[i],Q[(i+1)%c.n]);if(d<d4){d4=d;b4=i}}
        if(b4>=0){openSheet({kind:'hdist',hi:cz.hSel,edge:b4});return}
        cz.hSel=-1;return}
      if(hi>=0){cz.hSel=hi;return}
      toast('Dibuja con el dedo el polígono dentro de la habitación');return}
    if(md==='n'&&(cz.room.huecos||[]).length){const hi=hueHitIdx(p,true);if(hi>=0){let dm=1e9;for(let i=0;i<c.n;i++)dm=Math.min(dm,ptSegDist(p,Q[i],Q[(i+1)%c.n]));if(dm>14){openHueSheet(hi);return}}}
    if(md==='pilar'){if(!c.hasScale){toast('Primero mide algún lado para tener escala');return}
      const hi=pilHitIdx(p);if(hi>=0){if(cz.pSel===hi)openPilSheet(hi);else cz.pSel=hi;return}
      if(cz.pSel>=0){let b3=-1,d3=28;for(let i=0;i<c.n;i++){const d=ptSegDist(p,Q[i],Q[(i+1)%c.n]);if(d<d3){d3=d;b3=i}}
        if(b3>=0)startPilMeasure(cz.pSel,b3);else cz.pSel=-1;return}
      addPilar(p);return}
    if(md==='n'||OPM.includes(md)){const R=cz.room,tt=R.edges.map(espOf),ops=R.openings||[];
      if(c.hasScale&&ops.length){const oi=opHitIdx(p);if(oi>=0){const o=ops[oi];if(o.tipo==='puerta'&&o.sub!=='cext'&&o.sub!=='hueco'){const mod=(o.sub==='corredera'||o.sub==='doble')?2:4,ns=((o.sw||0)+1)%mod;
          if(o.sub==='corredera'&&!opOk(ops,o.edge,{w:o.w,sub:o.sub,sw:ns},o.pos,dist(c.P[o.edge],c.P[(o.edge+1)%c.n]),o)){toast('No hay espacio al otro lado');return}
          pushUndo();o.sw=ns;cz.dirty=true}else openOpSheet(oi);return}
        const th=tramoHit(p,c,tt);if(th){openOpSheet(th.i,th.w);return}}
      if(md!=='n'){if(!c.hasScale){toast('Primero mide algún lado para tener escala');return}
        let b2=-1,d2=28;for(let i=0;i<c.n;i++){const d=ptSegDist(p,Q[i],Q[(i+1)%c.n]);if(d<d2){d2=d;b2=i}}
        if(b2>=0)addOpening(b2,p,(md==='armario'||md==='sanit')?'armario':md==='ventana'?'ventana':'puerta',md==='sanit'?cz.sSub:md==='pcorr'?'corredera':md==='pcext'?'cext':md==='phue'?'hueco':md==='pdoble'?'doble':'abatible');return}}
    if(md==='quitar'){if(hv>=0)removeVertex(hv);else toast('Toca un vértice');return}
    let best=-1,bd=28;for(let i=0;i<c.n;i++){const d=ptSegDist(p,Q[i],Q[(i+1)%c.n]);if(d<bd){bd=d;best=i}}
    if(md==='seq'){seqTap(best);return}
    if(md==='shu'){shuTap(best);return}
    if(md==='nodo'){if(best<0)return;const a=Q[best],b=Q[(best+1)%c.n],dx=b.x-a.x,dy=b.y-a.y;let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1);t=Math.max(.08,Math.min(.92,t));splitEdge(best,t);return}
    if(md==='muro'){if(best<0)return;pushUndo();const e=cz.room.edges[best];e.tipo=e.tipo==='muro'?'tab':'muro';delete e.esp;cz.dirty=true;toast('Lado '+(best+1)+': '+(e.tipo==='muro'?'muro ':'tabique ')+espOf(e)+' cm');return}
    if(md==='esp'){if(best<0)return;cz.sel=best;openSheet({kind:'esp',idx:best});return}
    if(md==='larga'){if(best<0)return;
      if(cz.longA<0){cz.longA=best;return}
      if(best===cz.longA){cz.longA=-1;return}
      const E=cz.room.edges;if(Math.abs(Math.sin(E[best].ang-E[cz.longA].ang))>.03){toast('Los dos lados deben ser paralelos');return}
      const a=cz.longA;cz.longA=-1;openSheet({kind:'long',idx:-1,a,b:best});return}
    for(let i=0;i<(cz.room.longs||[]).length;i++){const g=longGeom(c,cz.room.longs[i]);if(g&&ptSegDist(p,S2(g.p1),S2(g.p2))<16){openSheet({kind:'long',idx:i});return}}
    if(best<0){cz.sel=-1;return}cz.sel=best;openSheet({kind:'edge',idx:best})}
  function openSheet(sh){cz.sheet=sh;cz.skipBlur=false;const R=cz.room,esp=q('#cze'),tp=q('#czq');
    if(sh.kind==='hpos'){q('#czt').textContent=sh.t;q('#czm').textContent=sh.m;q('#czr1').style.display='flex';q('#czr2').style.display='none';q('#czd').style.display='none';q('#czv').value='';q('#czu').value='m'}
    else if(sh.kind==='hlado'){const h=R.huecos[sh.hi],e=h.edges[sh.idx];q('#czt').textContent='Escalera / hueco · lado '+(sh.idx+1);q('#czm').textContent='Medida de este lado del polígono; los demás se ajustan.';q('#czr1').style.display='flex';q('#czr2').style.display='none';q('#czd').style.display=e.cm!=null?'':'none';q('#czv').value=e.cm!=null?String(e.cm/100).replace('.',','):'';q('#czu').value='m'}
    else if(sh.kind==='hdist'){const h=R.huecos[sh.hi],k=(h.cons||[]).find(x=>x.edge===sh.edge);q('#czt').textContent='Escalera / hueco → pared (lado '+(sh.edge+1)+')';q('#czm').textContent='Distancia desde el hueco hasta la pared. 0 = pegado.';q('#czr1').style.display='flex';q('#czr2').style.display='none';q('#czd').style.display=k?'':'none';q('#czv').value=k?String(k.d/100).replace('.',','):'';q('#czu').value='m'}
    else if(sh.kind==='pdist'){const pl=R.pilares[sh.pi],k=(pl.cons||[]).find(x=>x.key===sh.key);q('#czt').textContent='Pilar → pared (lado '+(sh.edge+1)+')';q('#czm').textContent='Distancia desde la cara del pilar hasta la pared.';
      q('#czr1').style.display='flex';q('#czr2').style.display='none';q('#czd').style.display=k?'':'none';q('#czv').value=k?String(k.d/100).replace('.',','):'';q('#czu').value='m'}
    else if(sh.kind==='long'){const lg=sh.idx>=0?R.longs[sh.idx]:null,a=lg?lg.a:sh.a,b=lg?lg.b:sh.b;
      q('#czt').textContent='Medida total entre lados '+(a+1)+' y '+(b+1);q('#czm').textContent='Reparte proporcionalmente en los lados intermedios sin medir.';
      q('#czv').value=lg?String(lg.cm/100).replace('.',','):'';q('#czr1').style.display='flex';q('#czr2').style.display='none';q('#czd').style.display=lg?'':'none';q('#czu').value=q('#czu').value;if(lg)q('#czu').value='m'}
    else{const e=R.edges[sh.idx],ie=sh.kind==='esp';q('#czt').textContent=(ie?'Espesor del lado ':'Lado ')+(sh.idx+1);q('#czm').textContent=ie?'Actual: '+espOf(e)+' cm ('+(e.tipo==='muro'?'muro':'tabique')+'). Vacío = valor por defecto.':'';q('#czr1').style.display=ie?'none':'flex';q('#czr2').style.display='flex';q('#czd').style.display=ie?'none':'';
      q('#czv').value=e.cm!=null?String(e.cm/100).replace('.',','):'';q('#czu').value='m';tp.value=e.tipo==='muro'?'muro':'tab';esp.value=e.esp!=null?String(e.esp).replace('.',','):'';esp.placeholder='Espesor cm ('+espDef(tp.value)+')'}
    q('#czs').style.display='block';const fe=sh.kind==='esp'?q('#cze'):q('#czv');setTimeout(()=>{fe.focus();fe.select()},50)}
  function closeSheet(){cz.sheet=null;cz.sel=-1;q('#czs').style.display='none';q('#czv').blur();q('#cze').blur();draw()}
  q('#czq').onchange=()=>{q('#cze').value='';q('#cze').placeholder='Espesor cm ('+espDef(q('#czq').value)+')'};
  function apply(){const sh=cz.sheet;if(!sh)return;clearTimeout(cz.seqT);const pre=JSON.stringify(cz.room);
    const txt=q('#czv').value.trim();let v=null;
    if(txt){v=((sh.kind==='hdist'||sh.kind==='pdist'||sh.kind==='hpos')&&parseFloat(txt.replace(',','.'))===0)?0:parseVal(txt,q('#czu').value);if(v===null){toast('Medida no válida');return}if(v>10000){toast('Medida demasiado grande');return}}
    if(sh.kind==='hpos'){if(!shuApply(v))return;localStorage.setItem('planostest_unit',q('#czu').value);return}
    if(sh.kind==='hlado'){if(v===null){toast('Introduce la medida');return}cz.room.huecos[sh.hi].edges[sh.idx].cm=Math.round(v*10)/10}
    else if(sh.kind==='hdist'){if(v===null){toast('Introduce la distancia (0 = pegado)');return}const h=cz.room.huecos[sh.hi];h.cons=(h.cons||[]).filter(k=>k.edge!==sh.edge);h.cons.push({edge:sh.edge,d:Math.round(v*10)/10})}
    else if(sh.kind==='pdist'){if(v===null){toast('Introduce la distancia');return}
      const pl=cz.room.pilares[sh.pi];if(sh.rot!=null)pl.rot=sh.rot;pl.cons=(pl.cons||[]).filter(k=>k.key!==sh.key);pl.cons.push({edge:sh.edge,key:sh.key,d:Math.round(v*10)/10})}
    else if(sh.kind==='long'){if(v===null){toast('Introduce la medida total');return}
      const R=cz.room;R.longs=R.longs||[];
      if(sh.idx>=0)R.longs[sh.idx].cm=Math.round(v*10)/10;
      else{const n=R.edges.length;R.longs.push({a:sh.a,b:sh.b,cm:Math.round(v*10)/10,c1:chainIdx(sh.a,sh.b,n),c2:chainIdx(sh.b,sh.a,n)})}}
    else{const e=cz.room.edges[sh.idx];if(v!==null)e.cm=Math.round(v*10)/10;
      e.tipo=q('#czq').value;const et=q('#cze').value.trim();
      if(et){const x=parseFloat(et.replace(',','.'));if(!isFinite(x)||x<=0||x>200){toast('Espesor no válido');return}e.esp=x}else delete e.esp}
    localStorage.setItem('planostest_unit',q('#czu').value);cz.undo.push(pre);if(cz.undo.length>60)cz.undo.shift();updUndo();cz.dirty=true;if(sh.seq&&cz.seq&&cz.seq.run)seqAdvance(1,true);else closeSheet()}
  q('#czf').addEventListener('submit',e=>{e.preventDefault();apply()});
  ['#czv','#cze'].forEach(id=>q(id).addEventListener('keydown',e=>{if(e.key==='Enter'||e.keyCode===13){e.preventDefault();apply()}}));
  q('#czv').addEventListener('focus',()=>{cz.skipBlur=false});q('#cze').addEventListener('focus',()=>{cz.skipBlur=false});
  q('#cze').addEventListener('blur',()=>{setTimeout(()=>{if(cz&&cz.sheet&&cz.sheet.kind==='esp'&&!cz.skipBlur&&document.activeElement!==q('#czv'))apply()},120)});
  q('#czs').addEventListener('pointerdown',e=>{if(e.target.id!=='czv')cz.skipBlur=true});
  q('#czv').addEventListener('blur',e=>{setTimeout(()=>{if(cz&&cz.sheet&&!cz.skipBlur&&!(cz.seq&&cz.seq.run)&&!(cz.shu&&cz.shu.run)&&q('#czv').value.trim()&&document.activeElement!==q('#cze'))apply()},120)});
  q('#czd').onclick=()=>{const sh=cz.sheet;if(!sh)return;pushUndo();if(sh.kind==='hlado'){cz.room.huecos[sh.hi].edges[sh.idx].cm=null}else if(sh.kind==='hdist'){const h=cz.room.huecos[sh.hi];h.cons=(h.cons||[]).filter(k=>k.edge!==sh.edge)}else if(sh.kind==='pdist'){const pl=cz.room.pilares[sh.pi];pl.cons=(pl.cons||[]).filter(k=>k.key!==sh.key)}else if(sh.kind==='long')cz.room.longs.splice(sh.idx,1);else cz.room.edges[sh.idx].cm=null;cz.dirty=true;closeSheet()};
  q('#czk').onclick=closeSheet;
  q('#czn').addEventListener('input',()=>{cz.nombre=q('#czn').value;cz.dirty=true});
  q('#czh2').addEventListener('input',()=>{cz.alt=q('#czh2').value;cz.dirty=true});
  q('#czb').onclick=()=>{if(!cz.room||confirm('¿Borrar el dibujo y empezar de nuevo?')){pushUndo();cz.room=null;cz.dirty=true;draw()}};

  // ===== Secuencia de medidas (láser teclado Bluetooth) =====
  let seqAc=null;
  cz.sqB=document.createElement('div');cz.sqB.style.cssText='position:fixed;left:0;right:0;bottom:0;background:#fff;box-shadow:0 -4px 20px #0005;padding:10px;display:none;z-index:59';ov.appendChild(cz.sqB);
  cz.sqR=document.createElement('div');cz.sqR.style.cssText='display:none;margin-bottom:8px;padding:6px 8px;background:#fbe4ee;border-radius:8px';q('#czs').insertBefore(cz.sqR,q('#czs').firstChild);
  function seqBeep(k){try{if(!seqAc)seqAc=new (window.AudioContext||window.webkitAudioContext)();if(seqAc.state==='suspended')seqAc.resume();
      (k==='fin'?[[880,.12,0],[1175,.22,.17]]:[[988,.13,0]]).forEach(([f,d,t0])=>{const o=seqAc.createOscillator(),g=seqAc.createGain();o.frequency.value=f;g.gain.value=.3;o.connect(g);g.connect(seqAc.destination);o.start(seqAc.currentTime+t0);o.stop(seqAc.currentTime+t0+d)})}catch(_){}
    try{if(navigator.vibrate)navigator.vibrate(k==='fin'?[80,60,80]:60)}catch(_){}}
  function seqBar(){const s=cz.seq,B=cz.sqB;if(!s||s.run){B.style.display='none';return}B.style.display='block';
    B.innerHTML=`<div class="mut" style="margin-bottom:6px">${s.list.length?s.list.length+' lado'+(s.list.length>1?'s':'')+': '+s.list.map(i=>i+1).join(' → '):'Toca los lados en el orden en que vas a medirlos.'}</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button id="czQgo" ${s.list.length?'':'style="opacity:.4"'}>▶ Medir${s.list.length?' ('+s.list.length+')':''}</button><button class="sec" id="czQall">Todos</button><button class="sec" id="czQun">Sin medir</button><button class="sec" id="czQbk">↶ Quitar</button><button class="sec" id="czQx">✕ Salir</button></div>`;
    B.querySelector('#czQgo').onclick=seqStart;
    B.querySelector('#czQall').onclick=()=>{s.list=cz.room.edges.map((_,i)=>i);seqBar();draw()};
    B.querySelector('#czQun').onclick=()=>{s.list=cz.room.edges.map((e,i)=>e.cm==null?i:-1).filter(i=>i>=0);if(!s.list.length)toast('Todos los lados tienen medida');seqBar();draw()};
    B.querySelector('#czQbk').onclick=()=>{s.list.pop();seqBar();draw()};
    B.querySelector('#czQx').onclick=()=>setMode('seq')}
  function seqTap(best){const s=cz.seq;if(!s||best<0)return;
    if(s.run){const k=s.list.indexOf(best);if(k>=0){s.i=k;seqOpen()}else toast('Ese lado no está en la serie');return}
    const k=s.list.indexOf(best);if(k>=0)s.list.splice(k,1);else s.list.push(best);seqBar();draw()}
  function seqStart(){const s=cz.seq;if(!s||!s.list.length)return;try{if(!seqAc)seqAc=new (window.AudioContext||window.webkitAudioContext)();seqAc.resume()}catch(_){}
    s.run=true;s.i=0;seqBar();seqOpen()}
  function seqOpen(){const s=cz.seq;if(!s)return;const e=s.list[s.i];cz.sel=e;openSheet({kind:'edge',idx:e,seq:true});
    const R=cz.sqR;R.style.display='block';R.innerHTML=`<b>Medida ${s.i+1} de ${s.list.length}</b> · lado ${e+1}<div style="display:flex;gap:6px;margin-top:6px"><button class="sec" id="czQb">◀ Atrás</button><button class="sec" id="czQs">Saltar ▶</button><button class="sec" id="czQe">⏹ Terminar</button></div>`;
    R.querySelector('#czQb').onclick=()=>{s.i=Math.max(0,s.i-1);seqOpen()};R.querySelector('#czQs').onclick=()=>seqAdvance(1,false);R.querySelector('#czQe').onclick=()=>seqStop();draw()}
  function seqAdvance(d,beep){const s=cz.seq;if(!s)return;clearTimeout(cz.seqT);s.i+=d;
    if(s.i>=s.list.length){seqBeep('fin');const c=cz.room?compute(cz.room):null;seqStop();if(c&&c.hasScale&&c.known)toast('✔ Serie completada · error de cierre '+c.err.toFixed(1).replace('.',',')+' cm');else toast('✔ Serie completada');return}
    if(beep)seqBeep('ok');seqOpen()}
  function seqStop(){clearTimeout(cz.seqT);cz.sqR.style.display='none';if(cz.sheet)closeSheet();if(cz.mode==='seq')setMode('seq');else{cz.seq=null;seqBar()}}
  // ===== Posicionar huecos (láser teclado Bluetooth) =====
  function shuBar(){const s=cz.shu,B=cz.sqB;if(!s)return;if(s.run){B.style.display='none';return}B.style.display='block';
    B.innerHTML=`<div class="mut" style="margin-bottom:6px">Toca el lado cuyas puertas y ventanas vas a medir. El punto rojo marca la esquina de inicio. Mides al borde del hueco; en puertas, el paso libre (hoja). En cada hueco eliges desde dónde mides: esquina de inicio, hueco anterior o esquina final.</div><div style="display:flex;gap:6px"><button class="sec" id="czHx">✕ Salir</button></div>`;
    B.querySelector('#czHx').onclick=()=>setMode('shu')}
  function shuItems(i){return cz.room.openings.map((o,k)=>({o,k})).filter(x=>x.o.edge===i&&!x.o.cid&&(x.o.tipo==='puerta'||x.o.tipo==='ventana')).sort((a,b)=>a.o.pos-b.o.pos).map(x=>x.k)}
  function shuTap(best){const s=cz.shu;if(!s||best<0)return;
    if(s.run){if(best!==s.edge)toast('Termina la serie del lado '+(s.edge+1)+' o pulsa Terminar');return}
    const c=compute(cz.room);if(!c.hasScale){toast('Primero mide algún lado para tener escala');return}
    const its=shuItems(best);if(!its.length){toast('El lado '+(best+1)+' no tiene puertas ni ventanas');return}
    try{if(!seqAc)seqAc=new (window.AudioContext||window.webkitAudioContext)();seqAc.resume()}catch(_){}
    const steps=[];its.forEach((k,j)=>{steps.push({t:'p',j});steps.push({t:'w',j})});
    s.edge=best;s.its=its;s.steps=steps;s.ref=its.map((k,j)=>j?'prev':'ini');s.anc={};s.i=0;s.run=true;s.pushed=false;shuBar();shuOpen()}
  function shuOpen(){const s=cz.shu;if(!s)return;const R=cz.room,st=s.steps[s.i],o=R.openings[s.its[st.j]],nm='hueco '+(st.j+1)+' ('+(o.tipo==='ventana'?'ventana':'puerta')+')',rf=s.ref[st.j];let t,m;
    if(st.t==='p'){const pv=st.j?R.openings[s.its[st.j-1]]:null,c=compute(R),L=dist(c.P[s.edge],c.P[(s.edge+1)%c.n]);
      if(rf==='ini'){t='Esquina inicio (●) → '+nm;m='Hasta el borde del hueco más cercano a la esquina de inicio. Actual: '+m2(o.pos)+' m.'}
      else if(rf==='prev'){t='Hueco '+st.j+' → hueco '+(st.j+1);m='Distancia libre entre los dos huecos. Actual: '+m2(o.pos-(pv.pos+pv.w))+' m.'}
      else{t=nm+' → esquina final';m='Desde el borde del hueco hasta la esquina final del lado. Actual: '+m2(L-o.pos-o.w)+' m.'}}
    else{t='Ancho del '+nm;m=(o.tipo==='puerta'?'Paso libre (ancho de hoja)':'Ancho del hueco')+'. Actual: '+m2(o.w)+' m. Vacío = mantener.'}
    cz.sel=s.edge;openSheet({kind:'hpos',shu:true,t,m});
    const P=cz.sqR;P.style.display='block';
    const opt=(k,l)=>`<button class="${rf===k?'':'sec'}" data-rf="${k}" style="padding:7px 9px;font-size:14px">${l}</button>`;
    P.innerHTML=`<b>Medida ${s.i+1} de ${s.steps.length}</b> · lado ${s.edge+1}`+(st.t==='p'?`<div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap"><span class="mut" style="align-self:center">Desde:</span>${opt('ini','● Esquina inicio')}${st.j?opt('prev','Hueco anterior'):''}${opt('fin','Esquina final')}</div>`:'')+`<div style="display:flex;gap:6px;margin-top:6px"><button class="sec" id="czHb">◀ Atrás</button><button class="sec" id="czHs">Saltar ▶</button><button class="sec" id="czHe">⏹ Terminar</button></div>`;
    P.querySelectorAll('[data-rf]').forEach(bt=>bt.onclick=()=>{s.ref[st.j]=bt.dataset.rf;shuOpen()});
    P.querySelector('#czHb').onclick=()=>{s.i=Math.max(0,s.i-1);shuOpen()};P.querySelector('#czHs').onclick=()=>shuAdvance(1,false);P.querySelector('#czHe').onclick=()=>shuStop();draw()}
  function shuApply(v){const s=cz.shu,R=cz.room,st=s.steps[s.i],o=R.openings[s.its[st.j]],c=compute(R),L=dist(c.P[s.edge],c.P[(s.edge+1)%c.n]);
    if(v!==null){let pos=o.pos,w=o.w;
      if(st.t==='w'){if(v<20||v>L-10){toast('Ancho no válido (de 0,20 a '+m2(L-10)+' m)');return false}w=v;const an=s.anc[st.j];if(an&&an.r==='fin')pos=L-an.v-w}
      else{const rf=s.ref[st.j];if(rf==='ini')pos=v;else if(rf==='prev'){const p=R.openings[s.its[st.j-1]];pos=p.pos+p.w+v}else pos=L-v-w;s.anc[st.j]={r:rf,v}}
      pos=Math.max(5,pos);if(pos+w>L-5+.01){toast('No cabe: supera la longitud del lado ('+m2(L)+' m)');return false}
      if(!s.pushed){pushUndo();s.pushed=true}
      o.w=Math.round(w*10)/10;o.pos=Math.round(pos*10)/10;cz.dirty=true}
    shuAdvance(1,true);return true}
  function shuAdvance(d,beep){const s=cz.shu;if(!s)return;clearTimeout(cz.seqT);s.i+=d;
    if(s.i>=s.steps.length){const R=cz.room,c=compute(R),e=s.edge,L=dist(c.P[e],c.P[(e+1)%c.n]),os=s.its.map(k=>R.openings[k]);let ov=false;
      for(let j=1;j<os.length;j++)if(os[j].pos<os[j-1].pos+os[j-1].w-.01)ov=true;
      const l=os[os.length-1],rest=L-l.pos-l.w,fin=s.ref[s.ref.length-1]==='fin';seqBeep('fin');shuStop();
      toast(ov?'⚠ Lado '+(e+1)+': hay huecos solapados, revisa las medidas':'✔ Lado '+(e+1)+' posicionado'+(fin?'':' · resto hasta la esquina: '+m2(rest)+' m'));return}
    if(beep)seqBeep('ok');shuOpen()}
  function shuStop(){const s=cz.shu;if(!s)return;clearTimeout(cz.seqT);s.run=false;s.edge=-1;cz.sqR.style.display='none';if(cz.sheet)closeSheet();cz.sel=-1;shuBar();draw()}
  {let last=0,fast=0;q('#czv').addEventListener('input',()=>{const n=performance.now();fast=(n-last<90)?fast+1:1;last=n;clearTimeout(cz.seqT);
    if(((cz.seq&&cz.seq.run&&cz.sheet&&cz.sheet.seq)||(cz.shu&&cz.shu.run&&cz.sheet&&cz.sheet.shu))&&fast>=3)cz.seqT=setTimeout(()=>{if(cz&&cz.sheet&&(cz.sheet.seq||cz.sheet.shu))apply()},450)})}
  const cerrar=()=>{window.removeEventListener('resize',resize);if(cz&&cz.ro)cz.ro.disconnect();ov.remove();cz=null;render()};
  q('#czx').onclick=()=>{if(!cz.dirty||confirm('¿Salir sin guardar los cambios de esta habitación?'))cerrar()};
  q('#czok').onclick=()=>{if(!cz.room){if(cz.isNew||confirm('No hay dibujo: se borrará la habitación.')){if(!cz.isNew){const p=cz.planta;p.rooms=p.rooms.filter(x=>x.id!==rid)}save();cerrar()}return}
    const p=cz.planta,r=cz.room;r.nombre=cz.nombre.trim();{const hv=parseM(cz.alt);if(hv!=null){r.ht=hv;S.fmt.hT=hv}else delete r.ht}const i=p.rooms.findIndex(x=>x.id===r.id);if(i>=0)p.rooms[i]=r;else p.rooms.push(r);const askL=(i<0&&cz.linkTo)?r.id:null;if(askL&&!r.link)r.link={to:cz.linkTo,m:'none'};save();cerrar();if(askL)setTimeout(()=>abrirEnlace(askL),50)};
  updUndo();{let g0='h',f0=false;try{g0=localStorage.getItem('planostest_grp')||'h';f0=localStorage.getItem('planostest_fold')==='1'}catch(_){}showG(['h','o','e'].includes(g0)?g0:'h');setFold(f0)}window.addEventListener('resize',resize);setTimeout(resize,30);
  if(window.ResizeObserver){cz.ro=new ResizeObserver(()=>{if(cz&&document.body.contains(ov))resize()});cz.ro.observe(q('#czw'))}
}


