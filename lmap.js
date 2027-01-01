// Carte en lecture seule d'une région (alliance ennemie, position d'une ville), construite sur Leaflet (vendor/leaflet.js).
// Zoom fluide (molette, pincement, double-clic), villes cliquables avec une fiche courte dans la carte,
// noms affichés de près sans chevauchement. Mêmes données que smap.js : {rows:"x|y|pM|alliance|nom~…", al:[{t,n,p,m}], scan}.
// LMAP(box,cfg) : cfg.id, cfg.st (région), cfg.data, cfg.sel (index d'alliance), cfg.mark {x,y,n,c}, cfg.note(R,D).
{
const K=.5,COL=['#ff9b4a','#3fa9ff','#ffd23f','#ff4d5e','#45e08a','#b46bff','#ff6fd0','#22d6c8','#f4f1e8','#8f9bff'];
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=v=>v>=1000?(v/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Md':Math.round(v)+' M';
// jeu (x,y) -> Leaflet [lat,lng] en vue isométrique (losange comme dans le jeu)
// Même sens que le jeu : X 0 Y 0 en bas, X 1200 Y 1200 en haut
const LL=(x,y)=>[(x+y-2400)*K,x-y];
const ISO=(x,y)=>[x-y,(2400-x-y)*K];
const CPX='590:328:4 818:718:4 389:718:4 389:487:4 818:487:4 590:868:4 488:868:3 329:568:3 770:328:3 869:667:3 329:868:3 329:328:3 869:328:3 869:868:3 329:667:3 488:328:3 869:568:3 770:868:3 770:1039:2 488:958:2 140:748:2 239:487:2 488:139:2 770:238:2 1070:487:2 959:748:2 740:958:2 539:1039:2 239:769:2 140:538:2 440:268:2 668:139:2 959:439:2 1070:667:2 869:1069:2 440:1069:2 140:868:2 140:439:2 368:139:2 869:139:2 1070:328:2 1070:868:2 668:1069:1 140:1039:1 140:667:1 140:139:1 539:139:1 1070:139:1 1070:568:1 1070:1069:1 539:937:1 239:958:1 269:538:1 239:238:1 668:268:1 959:238:1 938:538:1 959:958:1 269:1069:1 89:667:1 140:238:1 539:88:1 959:139:1 1139:568:1 1070:937:1 638:1138:1 329:1039:1 140:958:1 140:328:1 239:139:1 770:139:1 1070:238:1 1070:748:1 959:1069:1'.split(' ').map(t=>{const [x,y,l]=t.split(':').map(Number);return {x,y,l,kind:'cpx',n:'Complexe niv. '+l}});
const B=[...CPX,
 ...[[237,828],[237,606],[237,348],[366,237],[588,237],[846,237],[957,348],[957,606],[957,828],[846,957],[606,957],[366,957]].map(([x,y],i)=>({x,y,kind:'fort',n:'Fort n° '+(i+1)})),
 ...[[597,800],[400,597],[597,400],[800,597]].map(([x,y],i)=>({x,y,kind:'bast',n:'Bastion n° '+(i+1)})),
 ...[[560,560,594,594,'Aile Sud'],[640,560,604,594,'Cour Est'],[640,640,604,604,'Terre du Nord'],[560,640,594,604,'Plaine Ouest']].map(([x,y,gx,gy,n])=>({x,y,gx,gy,kind:'tour',n:'Tourelle '+n})),
 {x:600,y:600,gx:597,gy:597,kind:'cast',n:'Château du Feu solaire'}];
const IMG={cpx:'img/complexe.webp',fort:'img/forteresse.webp',bast:'img/bastion.webp',tour:'img/tourelle.webp',cast:'img/chateau.webp'};
const SZ={cpx:l=>46+l*12,fort:()=>92,bast:()=>116,tour:()=>52,cast:()=>230};

function ground(I){
 // fond dessiné une fois en coordonnées écran isométriques : x de -1200 à 1200, y de 0 à 1200
 const zones=[150,300,450].map((d,i)=>`<rect x="${600-d}" y="${600-d}" width="${2*d}" height="${2*d}" fill="rgba(255,236,190,${.05-i*.012})" stroke="rgba(255,236,190,.16)" stroke-width="2"/>`).join('');
 let grid='';for(let g=100;g<1200;g+=100)grid+=`<line x1="${g}" y1="0" x2="${g}" y2="1200"/><line x1="0" y1="${g}" x2="1200" y2="${g}"/>`;
 const bl=B.slice().sort((a,b)=>(b.x+b.y)-(a.x+a.y)).map(b=>{const [cx,cy]=ISO(b.x,b.y),w=SZ[b.kind](b.l||0)*.34;return `<image href="${IMG[b.kind]}" x="${cx+1200-w/2}" y="${cy-w*.72}" width="${w}" height="${w}" opacity=".92"><title>${e(b.n)} · X ${b.gx||b.x} Y ${b.gy||b.y}</title></image>`}).join('');
 const tk=[0,200,400,600,800,1000,1200].map(g=>{const [ax,ay]=ISO(g,0),[bx,by]=ISO(0,g);return `<text x="${ax+1200+12}" y="${ay+24}">${g}</text><text x="${bx+1200-12}" y="${by+24}" text-anchor="end">${g}</text>`}).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -40 2400 1280"><defs><pattern id="${I}LTer" patternUnits="userSpaceOnUse" width="400" height="400"><image href="img/terrain.webp" width="400" height="400"/></pattern><radialGradient id="${I}LGl"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient></defs>
 <g transform="translate(1200 0) matrix(1 ${-K} -1 ${-K} 0 ${2400*K})"><rect x="0" y="0" width="1200" height="1200" fill="url(#${I}LTer)"/><rect x="0" y="0" width="1200" height="1200" fill="rgba(10,26,44,.3)" stroke="rgba(220,240,255,.6)" stroke-width="3"/>${zones}<g stroke="rgba(220,240,255,.08)" stroke-width="1.2">${grid}</g><circle cx="600" cy="600" r="260" fill="url(#${I}LGl)"/></g>
 <g class="lmtk" font-size="22" fill="rgba(220,240,255,.55)" font-family="Barlow,sans-serif">${tk}</g>${bl}</svg>`;
}

function LMAP(box,cfg){cfg=cfg||{};const I=cfg.id||'lm',D=cfg.data||{rows:'',al:[]};
 if(!window.L){box.innerHTML='<p class="note">La carte n\'a pas pu se charger.</p>';return}
 const A=D.al||[];const R=(D.rows||'').split('~').filter(Boolean).map((s,i)=>{const [x,y,p,a,...n]=s.split('|');return {i,x:+x,y:+y,p:+p,a:+a,n:n.join('|')}});
 const col=a=>{const t=A[a]&&A[a].t;return t==='GRC'?'#ff9b4a':a>=0&&a<COL.length?COL[a]:'#8a9bab'};
 const tag=a=>A[a]?A[a].t:'';
 let sel=cfg.sel==null?'':String(cfg.sel),q='';
 box.innerHTML=`<div class="lmtools"><label>Chercher un joueur<input id="${I}Q" placeholder="Pseudo" autocomplete="off"></label><label>Alliance<select id="${I}A"><option value="">Toutes</option>${A.map((a,i)=>`<option value="${i}"${String(i)===sel?' selected':''}>[${e(a.t)}] ${e(a.n&&a.n!=='null'?a.n:'')}</option>`).join('')}</select></label><div class="tools"><button type="button" class="ghost" id="${I}All">Toute la région</button><button type="button" class="ghost" id="${I}Al">Leur alliance</button><button type="button" class="ghost" id="${I}K">Château</button></div></div>
 <p class="note lmhit" id="${I}H" hidden></p>
 <div class="lmwrap"><div class="lmap" id="${I}Map" role="application" aria-label="Carte de la région ${e(cfg.st||'')}"></div></div>
 <div class="smleg">${A.slice(0,10).map((a,i)=>`<button type="button" data-la="${i}" class="${String(i)===sel?'on':''}"><i style="background:${col(i)}"></i>[${e(a.t)}] ${P(a.p)}</button>`).join('')}<span><i style="background:#8a9bab"></i>Autres alliances</span></div>
 <p class="note" style="margin:8px 0 0">${cfg.note?cfg.note(R,D):''}</p>`;
 const $=id=>box.querySelector('#'+I+id);
 const map=L.map($('Map'),{crs:L.CRS.Simple,zoomSnap:.25,zoomDelta:.5,wheelPxPerZoomLevel:80,minZoom:-2,maxZoom:5,attributionControl:false,zoomControl:true,preferCanvas:true,bounceAtZoomLimits:false,tap:true});
 map.zoomControl.setPosition('topright');map.setView(LL(600,600),-1,{animate:false});
 const bounds=L.latLngBounds([[-1240,-1230],[40,1230]]);
 map.createPane('ground').style.zIndex=250;L.svgOverlay(new DOMParser().parseFromString(ground(I),'image/svg+xml').documentElement,L.latLngBounds([[-(1240)*1,-1200],[40,1200]]),{interactive:false,pane:'ground'}).addTo(map);
 map.setMaxBounds(bounds.pad(.25));
 const rnd=L.canvas({padding:.3,tolerance:10});
 const layer=L.layerGroup().addTo(map),labs=L.layerGroup().addTo(map);
 const base=p=>2.6+Math.sqrt(p)/16;
 // de loin : taille selon la puissance ; de près : la ville occupe ses 2×2 cases comme dans le jeu
 const rad=p=>{const s=Math.pow(2,map.getZoom());return Math.max(base(p)*(s<1?.8:1),s*.78*(.85+Math.min(.3,Math.sqrt(p)/140)))};
 let marks=[];
 const card=r=>{const t=tag(r.a),an=A[r.a]&&A[r.a].n&&A[r.a].n!=='null'?A[r.a].n:'';return `<div class="lmcard"><b class="lmn">${e(r.n)}</b><span class="lmt" style="color:${col(r.a)}">${t?'['+e(t)+'] '+e(an):'Sans alliance connue'}</span><div class="lmg"><span>Puissance</span><b>${P(r.p)}</b><span>Position</span><b>X ${r.x} · Y ${r.y}</b>${cfg.st?`<span>Région</span><b>#${e(cfg.st)}</b>`:''}</div><div class="lmb"><button type="button" class="primary" data-lmf="${r.i}">Fiche complète</button><button type="button" class="ghost" data-lmc="${r.i}">Copier X Y</button></div></div>`};
 function draw(){layer.clearLayers();marks=[];const qq=q.trim().toLowerCase();
  R.slice().sort((a,b)=>a.p-b.p).forEach(r=>{const dim=(sel!==''&&String(r.a)!==sel)||(qq&&!r.n.toLowerCase().includes(qq))||(cfg.mark&&!(r.x===cfg.mark.x&&r.y===cfg.mark.y)&&false);
   const m=L.circleMarker(LL(r.x,r.y),{renderer:rnd,radius:rad(r.p),color:'#fff',weight:dim?.6:1.4,opacity:dim?.35:.95,fillColor:col(r.a),fillOpacity:dim?.22:.95,bubblingMouseEvents:false});
   m.bindTooltip(`<b>${e(r.n)}</b> ${tag(r.a)?'['+e(tag(r.a))+'] ':''}· ${P(r.p)}`,{direction:'top',offset:[0,-6],className:'lmtip'});
   m.bindPopup(card(r),{className:'lmpop',maxWidth:280,autoPanPadding:[30,30]});
   m._r=r;m._dim=dim;m.addTo(layer);marks.push(m)});
  labels()}
 function resize(){marks.forEach(m=>m.setRadius(rad(m._r.p)))}
 // noms : de près, les plus puissants d'abord, sans se chevaucher
 function labels(){labs.clearLayers();const z=map.getZoom();if(z<1.5)return;const b=map.getBounds().pad(.05),placed=[],qq=q.trim().toLowerCase();
  const vis=marks.filter(m=>!m._dim&&b.contains(m.getLatLng())).sort((a,c)=>c._r.p-a._r.p);let n=0;
  for(const m of vis){if(n>=140)break;const pt=map.latLngToContainerPoint(m.getLatLng()),r=m.getRadius(),t=m._r.n,w=Math.min(150,t.length*7.2+10)+(z>=3?52:0),h=z>=3?30:17,x0=pt.x+r+3,y0=pt.y-h/2;
   if(placed.some(q=>x0<q[2]&&x0+w>q[0]&&y0<q[3]&&y0+h>q[1]))continue;placed.push([x0,y0,x0+w,y0+h]);n++;
   labs.addLayer(L.marker(m.getLatLng(),{interactive:false,keyboard:false,icon:L.divIcon({className:'lmlab',iconSize:null,iconAnchor:[-(r+4),h/2],html:`<span${qq&&t.toLowerCase().includes(qq)?' class="hit"':''}>${e(t)}${z>=3?`<small>${tag(m._r.a)?'['+e(tag(m._r.a))+'] ':''}${P(m._r.p)}</small>`:''}</span>`})}))}}
 map.on('zoomend',()=>{resize();labels()});map.on('moveend',labels);
 box.addEventListener('click',ev=>{const f=ev.target.closest('[data-lmf]');if(f){const r=R[+f.dataset.lmf];window.qgPlayer&&window.qgPlayer('n:'+(cfg.st||'')+':'+r.n,{p:r.p,x:r.x,y:r.y,at:tag(r.a),an:A[r.a]&&A[r.a].n,st:cfg.st});return}
  const c=ev.target.closest('[data-lmc]');if(c){const r=R[+c.dataset.lmc];navigator.clipboard?.writeText(`X:${r.x} Y:${r.y}`).then(()=>{c.textContent='Copié'}).catch(()=>{});return}
  const lg=ev.target.closest('[data-la]');if(lg){sel=sel===lg.dataset.la?'':lg.dataset.la;$('A').value=sel;sync();if(sel!=='')fitAl()}});
 const core=rs=>{if(!rs.length)return rs;const med=v=>{const s=v.slice().sort((a,b)=>a-b);return s[s.length>>1]};const mx=med(rs.map(r=>r.x)),my=med(rs.map(r=>r.y));const c=rs.filter(r=>Math.abs(r.x-mx)+Math.abs(r.y-my)<90);return c.length>=3?c:rs};
 const fit=rs=>{if(!rs.length)return;map.fitBounds(L.latLngBounds(rs.map(r=>LL(r.x,r.y))).pad(.25),{maxZoom:3.5,animate:map._loaded&&!!fit.done});fit.done=1};
 function fitAl(){fit(core(R.filter(r=>sel===''||String(r.a)===sel)))}
 function sync(){box.querySelectorAll('[data-la]').forEach(b=>b.classList.toggle('on',b.dataset.la===sel));draw();
  const qq=q.trim().toLowerCase(),hit=qq?R.filter(r=>r.n.toLowerCase().includes(qq)):[],H=$('H');H.hidden=!qq;
  if(qq)H.textContent=hit.length?hit.length+' joueur'+(hit.length>1?'s':'')+' trouvé'+(hit.length>1?'s':'')+(hit.length<=5?' : '+hit.map(r=>`${r.n} (X ${r.x} Y ${r.y})`).join(', '):''):'Aucun joueur trouvé sur cette carte.';return hit}
 $('A').addEventListener('change',ev=>{sel=ev.target.value;sync();fitAl()});
 let qt;$('Q').addEventListener('input',ev=>{q=ev.target.value;clearTimeout(qt);qt=setTimeout(()=>{const h=sync();if(h.length&&h.length<=8){fit(h);if(h.length===1){const m=marks.find(m=>m._r===h[0]);setTimeout(()=>m&&m.openPopup(),400)}}},250)});
 $('All').addEventListener('click',()=>map.fitBounds(L.latLngBounds([[-1200,-1200],[0,1200]]),{animate:true}));
 $('Al').addEventListener('click',fitAl);
 $('K').addEventListener('click',()=>map.setView(LL(600,600),.75,{animate:true}));
 draw();
 if(cfg.mark){const M=cfg.mark,c=M.c||'#ff3b3b';
  L.marker(LL(M.x,M.y),{interactive:false,zIndexOffset:1000,icon:L.divIcon({className:'lmpin',iconSize:[44,60],iconAnchor:[22,56],html:`<i class="lmpulse" style="--c:${c}"></i><svg viewBox="0 0 44 60" width="44" height="60"><path d="M22 58C22 58 4 34 4 21a18 18 0 1 1 36 0c0 13-18 37-18 37z" fill="${c}" stroke="#fff" stroke-width="3"/><circle cx="22" cy="21" r="7" fill="#fff"/></svg>${M.n?`<b>${e(M.n)}</b>`:''}`})}).addTo(map);
  map.setView(LL(M.x,M.y),3.5,{animate:false})}
 else fitAl();
 setTimeout(()=>map.invalidateSize(),60);
 const ro=new ResizeObserver(()=>map.invalidateSize());ro.observe($('Map'));
 const api={map,refresh:sync,pt:i=>map.latLngToContainerPoint(LL(R[i].x,R[i].y))};window.__LM=api;return api;
}
window.LMAP=LMAP;
}
