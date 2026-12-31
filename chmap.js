// Carte tactique du château (Batailles > Château SvS) : vraies cases du jeu, limites, et points posés à la main par les officiers.
// Relevé dans le jeu le 31/12/2026 (région 782), case par case. Le X/Y d'un bâtiment est sa case la plus basse à l'écran ;
// une ville fait 2×2 cases (X à X+1, Y à Y+1). 0,0 est en bas de l'écran : X monte vers la droite, Y monte vers la gauche.
// Points : document Firestore evtplan/chpts {id:'chpts', p:{<clé>:{k:'j'|'r',x,y,n,ro,note,at,by,d}}}. d:1 = supprimé.
// Aucune place n'est jamais proposée ni remplie d'avance : seul un officier pose et nomme un point.
(()=>{
const box=document.getElementById('chMap');if(!box)return;
const CAST={x:597,y:597,s:6,n:'Château solaire',img:'img/chateau.webp'};
const TOUR=[{x:594,y:594,s:2,n:'Tourelle Aile Sud'},{x:594,y:604,s:2,n:'Tourelle Plaine Ouest'},{x:604,y:604,s:2,n:'Tourelle Terre du Nord'},{x:604,y:594,s:2,n:'Tourelle Cour Est'}];
const BLD=[CAST,...TOUR],RED=[586,613],RUI=[552,647],LIM=[530,669];
const ROLE={lead:['Chef de rallye','#ffd23f'],join:['Rejoint les rallyes','#3fa9ff'],garn:['Renfort garnison','#45e08a'],sub:['Réserve','#c9b8a6'],'':['Sans rôle','#ff9b4a']};
const U=20,K=.69,MAXN=40;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const XY=(x,y)=>[(x-y)*U,-(x+y-1200)*U*K];
const INV=(sx,sy)=>{const a=sx/U,b=1200-sy/(U*K);return [(a+b)/2,(b-a)/2]};
const poly=(x,y,w,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>XY(...p).join(',')).join(' ');
const lev=()=>(window.__QG&&window.__QG.lvl)||0;
let P={},mode='',sel='',vb=null,msg='',undo=null,cur=null,drag=null,view='red',dirty=false;
const isTel=()=>innerWidth<700;
const ratio=()=>isTel()?.85:.6;
const size=p=>p.k==='r'?1:2;
const col=p=>p.k==='r'?'#ffffff':(ROLE[p.ro]||ROLE[''])[1];
const pts=()=>Object.entries(P).filter(([,p])=>p&&!p.d&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map(([id,p])=>({id,...p})).sort((a,b)=>(a.at||0)-(b.at||0)||(a.id<b.id?-1:1));
const hit=(a,s,b,t)=>a.x<b.x+t&&b.x<a.x+s&&a.y<b.y+t&&b.y<a.y+s;
// Pourquoi une place est impossible ('' si elle est bonne)
function bad(k,x,y,id){const s=k==='r'?1:2;
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<LIM[0]||y<LIM[0]||x+s-1>LIM[1]||y+s-1>LIM[1])return 'Cette place est en dehors de la carte du château (X et Y de 530 à 669).';
 if(k==='r')return '';
 const b=BLD.find(b=>hit({x,y},2,b,b.s));if(b)return 'Cette place est prise par un bâtiment du jeu.';
 const o=pts().find(p=>p.id!==id&&p.k!=='r'&&hit({x,y},2,p,2));if(o)return 'Cette place touche une autre ville déjà posée.';
 return ''}
const zone=(x,y,s)=>{const inn=([a,b])=>x+s-1>=a&&x<=b&&y+s-1>=a&&y<=b;return inn(RED)?'Zone rouge':inn(RUI)?'Ruines':'Terre fertile'};
async function write(id,p,ok){P={...P,[id]:{...(P[id]||{}),...p}};msg='Enregistrement…';render();
 try{const FB=window.__FB;await FB.F.setDoc(FB.F.doc(FB.fs,'evtplan/chpts'),{id:'chpts',p:{[id]:p},upd:Date.now()},{merge:true});msg=ok}catch{msg="Échec de l'enregistrement. Recharge la page avant de continuer."}
 render()}
const nid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const who=()=>String((window.__FB&&window.__FB.who&&window.__FB.who.name)||'').slice(0,MAXN);
function fitView(v){view=v;const lo=v==='rui'?RUI[0]:RED[0],hi=v==='rui'?RUI[1]:RED[1],w=(hi-lo+1)*2*U*(v==='rui'?1.08:1.16);const r=ratio();const W=Math.max(w,(hi-lo+1)*2*U*K*1.24/r);vb={x:-W/2,y:-W*r/2,w:W,h:W*r}}
function clampVb(){vb.w=Math.max(260,Math.min(6200,vb.w));vb.h=vb.w*ratio();const m=1700;vb.x=Math.max(-m-vb.w/2,Math.min(m-vb.w/2,vb.x));vb.y=Math.max(-m*K-vb.h/2,Math.min(m*K-vb.h/2,vb.y))}
const svgEl=()=>box.querySelector('#cqSvg');
const px=()=>{const s=svgEl();return vb.w/((s&&s.clientWidth)||box.clientWidth||(isTel()?340:1000))};
function scene(){const u=px(),fs=13*u,out=[];
 const step=u<1.7?1:u<3?5:10,far=u>=2.6;
 const line=(lo,hi,st)=>{let d='';for(let g=lo;g<=hi+1;g+=st){const a=XY(g,lo),b=XY(g,hi+1),c=XY(lo,g),f=XY(hi+1,g);d+=`M${a}L${b}M${c}L${f}`}return d};
 out.push(`<polygon points="${poly(LIM[0],LIM[0],140)}" fill="url(#cqTer)"/><polygon points="${poly(LIM[0],LIM[0],140)}" fill="rgba(20,34,52,.35)"/>`);
 out.push(`<polygon points="${poly(RUI[0],RUI[0],96)}" fill="rgba(12,12,22,.52)" stroke="#e9d9b8" stroke-width="${2*u}" stroke-dasharray="${9*u} ${6*u}"/>`);
 out.push(`<polygon points="${poly(RED[0],RED[0],28)}" fill="rgba(196,30,46,.26)" stroke="#ff4d5e" stroke-width="${3*u}"/>`);
 out.push(`<path d="${step===1?line(RED[0]-8,RED[1]+8,1):line(RUI[0]-2,RUI[1]+1,step)}" fill="none" stroke="rgba(230,238,255,${step===1?.13:.1})" stroke-width="${u}"/>`);
 // coordonnées le long des bords bas : X à droite, Y à gauche
 const tick=(lo,hi,st,c)=>{for(let g=lo;g<=hi;g+=st){const a=XY(g+.5,lo),b=XY(lo,g+.5);out.push(`<text x="${a[0]+5*u}" y="${a[1]+16*u}" style="font-size:${fs}px;fill:${c}">${g}</text><text x="${b[0]-5*u}" y="${b[1]+16*u}" text-anchor="end" style="font-size:${fs}px;fill:${c}">${g}</text>`)}};
 if(!far)tick(RED[0],RED[1],isTel()&&u>2?9:3,'#ffc2c8');tick(RUI[0],RUI[1],far&&isTel()?19:far?10:5,'#e9d9b8');
 const lab=(x,y,t,c,dy)=>{const [a,b]=XY(x,y);out.push(`<text x="${a}" y="${b+dy*u}" text-anchor="middle" class="cq-z" style="font-size:${14*u}px;fill:${c};stroke-width:${3.5*u}px">${e(t)}</text>`)};
 lab(RED[1]+1,RED[1]+1,'Zone rouge','#ff9aa4',-9);lab(RUI[1]+1,RUI[1]+1,'Ruines','#e9d9b8',-9);
 return out.join('')}
function things(){const u=px(),L=pts(),bl=[],out=[],lb=[];
 const items=[...BLD.map(b=>({b,d:b===CAST?1212:b.x+b.y+b.s})),...L.map((p,i)=>({p,i,d:p.x+p.y+size(p)}))].sort((a,b)=>b.d-a.d);
 for(const it of items){if(it.b){const b=it.b,[cx,by]=XY(b.x,b.y),w=b.s*2*U,iw=w*(b===CAST?.98:1.2);
   bl.push(`<g><title>${e(b.n)} · X ${b.x} Y ${b.y}</title><polygon points="${poly(b.x,b.y,b.s)}" fill="${b===CAST?'rgba(255,210,120,.22)':'rgba(255,154,92,.28)'}" stroke="${b===CAST?'#ffde46':'#ff9a5c'}" stroke-width="${1.6*u}"/><image href="${b.img||'img/tourelle.webp'}" x="${cx-iw/2}" y="${by-iw*(b===CAST?.93:.98)}" width="${iw}" height="${iw}" pointer-events="none"/></g>`);continue}
  const p=it.p,s=size(p),c=col(p),on=p.id===sel,[cx,cy]=XY(p.x+s/2,p.y+s/2),r=Math.max(9*u,U*.62*s);
  out.push(`<g class="cq-p" data-cp="${e(p.id)}" tabindex="0" role="button" aria-label="${e((p.n||'Point sans nom')+' X '+p.x+' Y '+p.y)}"><title>${e(p.n||'Point sans nom')} · X ${p.x} Y ${p.y}</title><circle cx="${cx}" cy="${cy}" r="${Math.max(18*u,r)}" fill="transparent"/><polygon points="${poly(p.x,p.y,s)}" fill="${c}" fill-opacity="${p.n?.5:.25}" stroke="${on?'#fff':c}" stroke-width="${(on?4:2)*u}"${p.n?'':` stroke-dasharray="${5*u} ${3*u}"`}/>`
   +(p.k==='r'?`<path d="M${cx} ${cy}v${-24*u}l${15*u} ${6*u}l${-15*u} ${6*u}" fill="${c}" stroke="#14100c" stroke-width="${1.2*u}"/>`:`<circle cx="${cx}" cy="${cy}" r="${9*u}" fill="${c}" stroke="#14100c" stroke-width="${1.5*u}"/>`)
   +(p.k==='r'?'':`<text x="${cx}" y="${cy+4*u}" text-anchor="middle" class="cq-n" style="font-size:${11*u}px">${it.i+1}</text>`)+`</g>`);
  lb.push([p,cx,cy-(p.k==='r'?30:13)*u,on])}
 const used=[],names=lb.sort((a,b)=>b[3]-a[3]).map(([p,x,y,on])=>{const t=p.n||(on?'Sans nom':'');if(!t)return '';const f=12.5*u,w=t.length*f*.56+f,h=f*1.45;if(!on&&used.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2&&Math.abs(q[1]-y)<h))return '';used.push([x,y,w]);
  return `<g pointer-events="none"><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" rx="${f*.4}" fill="rgba(15,10,7,.88)" stroke="${col(p)}" stroke-width="${1.2*u}"/><text x="${x}" y="${y-h*.28}" text-anchor="middle" class="cq-l" style="font-size:${f}px" translate="no">${e(t)}</text></g>`}).join('');
 const bn=BLD.map(b=>{const f=12*u,[x,y]=XY(b.x,b.y);if(u>2.6&&b!==CAST)return '';const t=b===CAST?b.n:isTel()&&u>1.5?`${b.x}·${b.y}`:b.n.replace('Tourelle ','')+` ${b.x}·${b.y}`;return `<text x="${x}" y="${b===CAST?y-U*3.2:y-b.s*2*U*1.18-3*u}" text-anchor="middle" class="cq-z" pointer-events="none" style="font-size:${f}px;fill:${b===CAST?'#ffe9a8':'#ffc9a3'};stroke-width:${3*u}px">${e(t)}</text>`}).join('');
 let gh='';if(mode&&cur){const k=mode==='move'?(P[sel]||{}).k:mode,s=k==='r'?1:2,no=bad(k,cur[0],cur[1],mode==='move'?sel:'');gh=`<polygon pointer-events="none" points="${poly(cur[0],cur[1],s)}" fill="${no?'rgba(255,60,70,.4)':'rgba(120,255,170,.4)'}" stroke="#fff" stroke-width="${2*u}"/>`}
 return bl.join('')+bn+out.join('')+names+gh}
function draw(){const s=svgEl();if(!s)return;s.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);s.style.aspectRatio='1/'+ratio();s.querySelector('#cqG').innerHTML=scene();s.querySelector('#cqT').innerHTML=things()}
function form(){const p=P[sel];if(!sel||!p||p.d)return '';const o=lev()>=1,rn=(ROLE[p.ro]||ROLE[''])[0];
 const head=`<p class="smi"><b translate="no">${e(p.n||'')}</b>${p.n?' · ':''}${p.n?'':'<b>Point sans nom</b> · '}X ${p.x} · Y ${p.y} · ${zone(p.x,p.y,size(p))}${p.k==='r'?'':` · ${e(rn)}`}${p.note?`<br><span class="note" translate="no">${e(p.note)}</span>`:''}</p>`;
 if(!o)return `<div class="smcard">${head}</div>`;
 return `<form class="smcard" id="cqF">${head}<div class="cq-f"><label>${p.k==='r'?'Nom du repère':'Pseudo du joueur'}<input id="cqN" maxlength="${MAXN}" value="${e(p.n||'')}" autocomplete="off"${p.k==='r'?'':' list="cqDl"'} placeholder="${p.k==='r'?'Ex. Limite à ne pas dépasser':'Pseudo dans le jeu'}"></label>${p.k==='r'?'':`<label>Rôle<select id="cqR">${Object.entries(ROLE).reverse().map(([k,[t]])=>`<option value="${k}"${k===(p.ro||'')?' selected':''}>${t}</option>`).join('')}</select></label>`}<label>X<input id="cqX" type="number" inputmode="numeric" value="${p.x}"></label><label>Y<input id="cqY" type="number" inputmode="numeric" value="${p.y}"></label></div><label>Consigne<input id="cqC" maxlength="120" value="${e(p.note||'')}" placeholder="Ex. renforce la tourelle Sud"></label><div class="tools" style="margin-top:10px"><button type="submit" class="primary">Enregistrer</button><button type="button" class="ghost" data-ca="move">Déplacer sur la carte</button><button type="button" class="ghost" data-ca="del">Supprimer</button><button type="button" class="ghost" data-ca="x">Fermer</button></div></form>`}
function list(){const L=pts();if(!L.length)return `<p class="note" style="margin:12px 0 0">${lev()>=1?"Aucun point pour l'instant. Choisis « Poser des joueurs », puis touche les cases.":"Aucun point posé pour l'instant."}</p>`;
 return `<div class="cq-list">${L.map((p,i)=>`<button type="button" data-cl="${e(p.id)}"${p.id===sel?' class="on"':''}><i style="background:${col(p)}">${p.k==='r'?'⚑':i+1}</i><span>${p.n?`<b translate="no">${e(p.n)}</b>`:'<b class="nn">Sans nom</b>'}<small>X ${p.x} · Y ${p.y}</small></span></button>`).join('')}</div>`}
function render(){if(!vb)fitView(view);const o=lev()>=1,L=pts(),nn=L.filter(p=>!p.n).length;if(!o){mode=''}
 const a=document.activeElement,typing=box.contains(a)&&a.matches('input,select')&&dirty;if(typing){draw();const m=box.querySelector('#cqMsg');if(m)m.textContent=msg;return}
 box.innerHTML=`<h3>Carte du château : qui se place où</h3><p class="note" style="margin:6px 0 10px">Les vraies cases du jeu, dans le même sens que sur ton écran. ${o?'Pose tes points, puis touche un point pour lui donner le nom du joueur.':'Touche un point pour voir le joueur et sa consigne.'}</p>
 <div class="tools cq-tools">${o?`<button type="button" class="${mode==='j'?'primary':'ghost'}" data-ca="j" aria-pressed="${mode==='j'}">${mode==='j'?'Terminer la pose':'Poser des joueurs'}</button><button type="button" class="${mode==='r'?'primary':'ghost'}" data-ca="r" aria-pressed="${mode==='r'}">${mode==='r'?'Terminer la pose':'Poser un repère'}</button>`:''}<button type="button" class="ghost" data-ca="red">Zone rouge</button><button type="button" class="ghost" data-ca="rui">Ruines</button>${L.length?'<button type="button" class="ghost" data-ca="copy">Copier la liste</button>':''}</div>
 <p class="note cq-msg" role="status"><span id="cqMsg">${e(mode==='move'?'Touche la nouvelle case de ce point.':mode==='j'?'Touche chaque case où tu veux une ville. Une ville prend 2 × 2 cases.':mode==='r'?'Touche la case du repère.':msg)}</span>${undo&&!mode?' <button type="button" class="ghost" data-ca="undo">Annuler la suppression</button>':''}${o&&nn?` <span class="cq-nn">${nn>1?nn+' points sans nom':'1 point sans nom'}</span>`:''}</p>
 <div class="smwrap cq-wrap${mode?' put':''}"><svg id="cqSvg" role="group" aria-label="Carte du château, vue comme dans le jeu"><defs><pattern id="cqTer" patternUnits="userSpaceOnUse" width="900" height="620"><image href="img/terrain.webp" width="900" height="620" preserveAspectRatio="none"/></pattern></defs><g id="cqG" class="cq-g"></g><g id="cqT"></g></svg><span class="cq-xy" id="cqXY">X · Y</span><div class="smzoom"><button type="button" class="ghost" data-ca="zi" aria-label="Zoomer">+</button><button type="button" class="ghost" data-ca="zo" aria-label="Dézoomer">−</button></div></div>
 <datalist id="cqDl"></datalist><div id="cqInfo">${form()}</div>${list()}
 <div class="smleg">${Object.values(ROLE).map(([t,c])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>
 <p class="note" style="margin:8px 0 0">Zone rouge : X et Y de 586 à 613. Une tempête y déplace toutes les villes au hasard 2 h avant la fin de la protection du château ; on peut y revenir quand elle s'arrête. Ruines : X et Y de 552 à 647, les marches y sont ralenties. Coordonnées relevées dans le jeu le 31 décembre 2026. Le X et le Y d'une ville sont ceux de sa case du bas.</p>`;
 dirty=false;draw();fill()}
// Pseudos proposés à la saisie : nos membres, puis les autres joueurs connus de notre région
function fill(){const d=box.querySelector('#cqDl');if(!d||!sel||lev()<1)return;const S=new Set(((window.__QG&&window.__QG.members)||[]).map(m=>m.name).filter(Boolean));const sm=window.SMAP0&&window.SMAP0.data();if(sm&&sm.rows)sm.rows.split('~').forEach(r=>{const n=r.split('|').slice(4).join('|');if(n)S.add(n)});d.innerHTML=[...S].map(n=>`<option value="${e(n)}">`).join('')}
function open(id,focus){sel=id;mode='';dirty=false;render();const i=box.querySelector('#cqInfo');if(i&&id){i.scrollIntoView({block:'nearest',behavior:'smooth'});const n=box.querySelector('#cqN');if(focus&&n)n.focus({preventScroll:true})}}
function center(p){const [x,y]=XY(p.x+1,p.y+1);if(x<vb.x||x>vb.x+vb.w||y<vb.y||y>vb.y+vb.h){vb.x=x-vb.w/2;vb.y=y-vb.h/2;clampVb()}}
const at=ev=>{const r=svgEl().getBoundingClientRect();return [vb.x+(ev.clientX-r.left)/r.width*vb.w,vb.y+(ev.clientY-r.top)/r.height*vb.h]};
// La case touchée : le milieu de la ville pour un joueur, la case elle-même pour un repère
const cell=(ev,k)=>{const [x,y]=INV(...at(ev));return k==='r'||!k?[Math.floor(x),Math.floor(y)]:[Math.round(x-1),Math.round(y-1)]};
const kind=()=>mode==='move'?(P[sel]||{}).k||'j':mode;
function zoom(f,cx,cy){if(cx==null){cx=vb.x+vb.w/2;cy=vb.y+vb.h/2}const w=Math.max(260,Math.min(6200,vb.w*f)),g=w/vb.w;vb={x:cx-(cx-vb.x)*g,y:cy-(cy-vb.y)*g,w,h:w*ratio()};clampVb();draw()}
async function put(c){const k=kind(),mv=mode==='move',no=bad(k,c[0],c[1],mv?sel:'');if(no){msg=no;const m=box.querySelector('#cqMsg');if(m)m.textContent=no;return}
 undo=null;if(mv){const id=sel;mode='';await write(id,{x:c[0],y:c[1]},'Point déplacé.');return}
 const p={k,x:c[0],y:c[1],n:'',ro:'',note:'',at:Date.now(),by:who()};await write(nid(),p,'Point posé. Touche-le pour lui donner un nom.')}
async function act(a){
 if(a==='j'||a==='r'){mode=mode===a?'':a;sel='';cur=null;msg='';render()}
 else if(a==='red'||a==='rui'){fitView(a);draw()}
 else if(a==='zi')zoom(.7);else if(a==='zo')zoom(1/.7);
 else if(a==='move'){mode='move';cur=null;dirty=false;render();svgEl().scrollIntoView({block:'nearest',behavior:'smooth'})}
 else if(a==='x'){sel='';dirty=false;msg='';render()}
 else if(a==='del'){const id=sel;sel='';dirty=false;undo=id;await write(id,{d:1},'Point supprimé.')}
 else if(a==='undo'){const id=undo;undo=null;const p=P[id];if(p&&p.k!=='r'&&bad(p.k,p.x,p.y,id)){msg='Impossible : une autre ville occupe déjà cette place.';render()}else await write(id,{d:0},'Point remis.')}
 else if(a==='copy'){const t=pts().map(p=>`${p.n||'?'} X:${p.x} Y:${p.y}${p.note?' · '+p.note:''}`).join('\n');try{await navigator.clipboard.writeText(t);msg='Liste copiée.'}catch{msg="La copie n'est pas possible sur cet appareil."}render()}}
box.addEventListener('click',ev=>{const b=ev.target.closest('[data-ca]');if(b){act(b.dataset.ca);return}const l=ev.target.closest('[data-cl]');if(l&&P[l.dataset.cl]){center(P[l.dataset.cl]);open(l.dataset.cl,false)}});
box.addEventListener('input',ev=>{if(ev.target.closest('#cqF'))dirty=true});
box.addEventListener('submit',async ev=>{if(ev.target.id!=='cqF')return;ev.preventDefault();const g=i=>box.querySelector('#'+i),p=P[sel],x=Number(g('cqX').value),y=Number(g('cqY').value),n=g('cqN').value.trim().slice(0,MAXN);
 const m=g('cqMsg'),no=bad(p.k,x,y,sel);if(no){msg=m.textContent=no;m.scrollIntoView({block:'nearest'});return}
 const dup=p.k!=='r'&&n&&pts().find(q=>q.id!==sel&&q.k!=='r'&&(q.n||'').toLowerCase()===n.toLowerCase());if(dup){msg=m.textContent=`Ce joueur a déjà un point en X ${dup.x} Y ${dup.y}.`;m.scrollIntoView({block:'nearest'});return}
 const v={x,y,n,note:g('cqC').value.trim().slice(0,120),by:who()};if(g('cqR'))v.ro=g('cqR').value;const id=sel;sel='';dirty=false;undo=null;await write(id,v,'Enregistré.')});
// Glisser, pincer, molette ; un appui court pose ou ouvre un point
const PT=new Map();let pin=null;const inS=ev=>ev.target.closest&&ev.target.closest('#cqSvg');
box.addEventListener('pointerdown',ev=>{if(!inS(ev))return;PT.set(ev.pointerId,[ev.clientX,ev.clientY]);if(PT.size===2){const [a,b]=[...PT.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null;return}
 const g=ev.target.closest('[data-cp]');drag={x:ev.clientX,y:ev.clientY,vx:vb.x,vy:vb.y,mv:false,id:g?g.dataset.cp:''};try{svgEl().setPointerCapture(ev.pointerId)}catch{}});
box.addEventListener('pointermove',ev=>{if(PT.has(ev.pointerId))PT.set(ev.pointerId,[ev.clientX,ev.clientY]);if(pin&&PT.size===2){const [a,b]=[...PT.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>10){const c=at({clientX:(a[0]+b[0])/2,clientY:(a[1]+b[1])/2});zoom(pin/d,...c);pin=d}return}
 if(!inS(ev)&&!drag)return;const c=cell(ev,mode?kind():''),t=box.querySelector('#cqXY');if(t)t.textContent=`X ${c[0]} · Y ${c[1]}`;
 if(drag){const s=svgEl().getBoundingClientRect();if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>7)drag.mv=true;if(drag.mv){vb.x=drag.vx-(ev.clientX-drag.x)/s.width*vb.w;vb.y=drag.vy-(ev.clientY-drag.y)/s.height*vb.h;clampVb();const v=svgEl();v.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`)}}
 else if(mode&&ev.pointerType==='mouse'&&(!cur||cur[0]!==c[0]||cur[1]!==c[1])){cur=c;box.querySelector('#cqT').innerHTML=things()}});
const end=ev=>{PT.delete(ev.pointerId);if(pin){if(!PT.size)pin=null;drag=null;return}const d=drag;drag=null;if(!d||d.mv||ev.type==='pointercancel')return;
 if(mode&&!(d.id&&mode!=='move')){put(cell(ev,kind()));return}
 if(d.id)open(d.id,ev.pointerType==='mouse');else if(!mode&&sel&&!dirty){sel='';render()}else{const c=cell(ev,''),t=box.querySelector('#cqXY');if(t)t.textContent=`X ${c[0]} · Y ${c[1]}`}};
box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
box.addEventListener('wheel',ev=>{if(!inS(ev)||!(ev.ctrlKey||mode||document.activeElement&&box.contains(document.activeElement)))return;ev.preventDefault();zoom(ev.deltaY>0?1.15:1/1.15,...at(ev))},{passive:false});
box.addEventListener('keydown',ev=>{const g=ev.target.closest&&ev.target.closest('[data-cp]');if(g&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();open(g.dataset.cp,true)}else if(ev.key==='Escape'&&mode){mode='';render()}});
let rz;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!vb||box.hidden||!box.clientWidth)return;if(Math.abs(vb.h/vb.w-ratio())>.01)fitView(view);draw()},80)}).observe(box);
window.chmapSet=d=>{P={...(d.p||{})};if(sel&&(!P[sel]||P[sel].d))sel='';render()};
window.chmapRender=render;
render();
})();
