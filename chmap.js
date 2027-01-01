// Carte tactique du château (Batailles > Château SvS) : vraies cases du jeu, limites, et points posés à la main par les officiers et les invités du SvS.
// Relevé dans le jeu le 31/12/2026 (région 782), case par case. Le X/Y d'un bâtiment est sa case la plus basse à l'écran ;
// une ville fait 2×2 cases (X à X+1, Y à Y+1). 0,0 est en bas de l'écran : X monte vers la droite, Y monte vers la gauche.
// Une zone (k:'z') est un rectangle de cases : x,y = case du bas, w cases en X, h cases en Y, c = couleur.
// Points : document Firestore evtplan/chpts {id:'chpts', p:{<clé>:{k:'j'|'r'|'z',x,y,n,ro,note,at,by,d}}, last:<clé modifiée>}. d:1 = supprimé.
// Carte vidée : evtplan/chrz {id:'chrz', j:[joueurs effacés], z:[zones effacées], at, by}, pour pouvoir les remettre.
// Un invité n'a le droit que d'un point par écriture (règles) : ses effacements partent l'un après l'autre.
// Aucune place n'est jamais proposée ni remplie d'avance : seul un officier ou un invité pose et nomme un point.
(()=>{
const box=document.getElementById('chMap');if(!box)return;
const CAST={x:597,y:597,s:6,n:'Château solaire',img:'img/chateau.webp'};
const TOUR=[{x:594,y:594,s:2,n:'Tourelle Aile Sud'},{x:594,y:604,s:2,n:'Tourelle Plaine Ouest'},{x:604,y:604,s:2,n:'Tourelle Terre du Nord'},{x:604,y:594,s:2,n:'Tourelle Cour Est'}];
const BLD=[CAST,...TOUR],RED=[586,613],LIM=[578,621];// ruines du jeu : 552 à 647, non dessinées (choix de l'utilisateur)
const ROLE={lead:['Chef de rallye','#ffd23f'],join:['Rejoint les rallyes','#c58bff'],garn:['Renfort garnison','#45e08a'],sub:['Réserve','#c9b8a6'],'':['Sans rôle','#3fa9ff']};
const ZC={v:['Vert','#3ee04f'],b:['Bleu','#4db4ff'],j:['Jaune','#ffd23f'],o:['Orange','#ff9b4a'],p:['Violet','#c58bff'],w:['Blanc','#ffffff']};
const U=20,K=.69,MAXN=40;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const XY=(x,y)=>[(x-y)*U,-(x+y-1200)*U*K];
const INV=(sx,sy)=>{const a=sx/U,b=1200-sy/(U*K);return [(a+b)/2,(b-a)/2]};
const poly=(x,y,w,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>XY(...p).join(',')).join(' ');
// Officiers, et invités du SvS pendant la durée de leur code (règles : evtplan/chpts)
const gst=()=>window.__INV&&window.__INV.ok?window.__INV:null;
const lev=()=>(window.__QG&&window.__QG.lvl)||(gst()?1:0);
let P={},mode='',sel='',vb=null,msg='',undo=null,cur=null,drag=null,view='cas',dirty=false,zs=null,RZ=null,ask='',busy=false;// zs : zone en cours de tracé {a:[x,y],b:[x,y],id}
const isTel=()=>innerWidth<700;
// Hauteur de la carte : elle tient toujours à l'écran avec la barre des choix (et, au téléphone, le haut de la fiche)
const nav=document.querySelector('nav.tabs'),navH=()=>nav&&getComputedStyle(nav).position==='sticky'?nav.offsetHeight:0;
let R=0;const mesure=()=>{const w=Math.max(260,(box.clientWidth||innerWidth)-36);R=isTel()?Math.max(.6,Math.min(.85,(innerHeight-(lev()>=1?408:360))/w)):Math.max(.36,Math.min(.6,(innerHeight-navH()-96)/w));return R};
const ratio=()=>R||mesure();
// Dessin des zones sans superposition : chaque case n'est peinte qu'une fois. La zone la plus petite passe devant ;
// les zones de même couleur qui se touchent ou se croisent forment une seule forme, sans trait à l'intérieur.
function trace(own,is,X0,Y0,W,H){const E=new Map(),on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&is(own[y*W+x]),ad=(a,b,c,d)=>{const k=a+','+b;(E.get(k)||E.set(k,[]).get(k)).push([c,d])};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(on(x,y)){if(!on(x,y-1))ad(x,y,x+1,y);if(!on(x+1,y))ad(x+1,y,x+1,y+1);if(!on(x,y+1))ad(x+1,y+1,x,y+1);if(!on(x-1,y))ad(x,y+1,x,y)}
 let d='';for(const k0 of E.keys())while(E.get(k0).length){const L=[];let c=k0.split(',').map(Number);do{L.push(c);c=E.get(c.join()).pop()}while(c.join()!==k0);
  const C=L.filter((q,i)=>{const a=L[(i||L.length)-1],b=L[(i+1)%L.length];return !(a[0]===q[0]&&q[0]===b[0]||a[1]===q[1]&&q[1]===b[1])});d+='M'+C.map(q=>XY(q[0]+X0,q[1]+Y0).join()).join('L')+'Z'}
 return d}
function zones(Z,u){if(!Z.length)return '';const X0=LIM[0],Y0=LIM[0],W=LIM[1]-X0+1,H=W,own=new Int16Array(W*H).fill(-1);
 Z.map((z,i)=>i).sort((a,b)=>Z[b].w*Z[b].h-Z[a].w*Z[a].h||a-b).forEach(i=>{const z=Z[i];for(let y=Math.max(0,z.y-Y0);y<Math.min(H,z.y-Y0+z.h);y++)for(let x=Math.max(0,z.x-X0);x<Math.min(W,z.x-X0+z.w);x++)own[y*W+x]=i});
 let n=0;
 return `<g pointer-events="none">${[...new Set(Z.map(col))].map(c=>{const d=trace(own,i=>i>=0&&col(Z[i])===c,X0,Y0,W,H),id='cqC'+n++;return d?`<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" clip-path="url(#${id})" fill="${c}" fill-opacity=".24" fill-rule="evenodd" stroke="${c}" stroke-width="${5*u}" stroke-linejoin="round"/>`:''}).join('')}</g>`}
const size=p=>p.k==='r'?1:2,wh=p=>p.k==='z'?[p.w||1,p.h||1]:[size(p),size(p)];
const span=(x,y,w,h)=>`X\u00a0${x}${w>1?'-'+(x+w-1):''} · Y\u00a0${y}${h>1?'-'+(y+h-1):''}`;
const col=p=>p.k==='z'?(ZC[p.c]||ZC.v)[1]:p.k==='r'?'#ffffff':(ROLE[p.ro]||ROLE[''])[1];
const pts=()=>Object.entries(P).filter(([,p])=>p&&!p.d&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map(([id,p])=>({id,...p})).sort((a,b)=>(a.at||0)-(b.at||0)||(a.id<b.id?-1:1));
const hit=(a,s,b,t)=>a.x<b.x+t&&b.x<a.x+s&&a.y<b.y+t&&b.y<a.y+s;
// Pourquoi une place est impossible ('' si elle est bonne)
function bad(k,x,y,id,w,h){if(k!=='z')w=h=k==='r'?1:2;
 if(![x,y,w,h].every(Number.isInteger)||w<1||h<1||x<LIM[0]||y<LIM[0]||x+w-1>LIM[1]||y+h-1>LIM[1])return 'Cette place est en dehors de la carte du château (X et Y de 578 à 621).';
 if(k!=='j')return '';
 const b=BLD.find(b=>hit({x,y},2,b,b.s));if(b)return 'Cette place est prise par un bâtiment du jeu.';
 const o=pts().find(p=>p.id!==id&&p.k==='j'&&hit({x,y},2,p,2));if(o)return 'Cette place touche une autre ville déjà posée.';
 return ''}
const zone=(x,y,s,t=s)=>{const inn=([a,b])=>x+s-1>=a&&x<=b&&y+t-1>=a&&y<=b;return inn(RED)?'Zone rouge':'Hors de la zone rouge'};
async function write(id,p,ok){p={...p,by:who()};P={...P,[id]:{...(P[id]||{}),...p}};msg='Enregistrement…';render();
 try{const FB=window.__FB;await FB.F.setDoc(FB.F.doc(FB.fs,'evtplan/chpts'),{id:'chpts',p:{[id]:p},last:id,upd:Date.now()},{merge:true});msg=ok}catch{msg="Échec de l'enregistrement. Recharge la page avant de continuer."}
 render()}
// Retirer d'un coup tous les joueurs ('j') ou toutes les zones et repères ('z'), ou remettre ce que le dernier retrait a effacé
const tas=k=>pts().filter(p=>(p.k==='j')===(k==='j'));
const old=k=>((RZ&&RZ[k])||[]).filter(id=>P[id]&&P[id].d);
const rzT={j:['Retirer tous les joueurs',"Remettre les joueurs d'avant",'Retirer tous les joueurs de la carte ?','Joueurs retirés.','Joueurs remis.'],z:['Retirer toutes les zones',"Remettre les zones d'avant",'Retirer toutes les zones de la carte ?','Zones retirées.','Zones remises.']};
async function many(k,ids,d,rz,ok){if(busy)return;busy=true;undo=null;msg='Enregistrement…';render();const by=who();
 try{const {F,fs}=window.__FB,set=(n,v)=>F.setDoc(F.doc(fs,'evtplan/'+n),{id:n,...v},{merge:true}),note=()=>set('chrz',{[k]:rz,at:Date.now(),by});
  if(d)await note();
  const lots=gst()?ids.map(id=>[id]):ids.length?[ids]:[];let n=0;
  for(const l of lots){await set('chpts',{p:Object.fromEntries(l.map(id=>[id,{d,by}])),last:l[0],upd:Date.now()});for(const id of l)P[id]={...P[id],d,by};n+=l.length;if(lots.length>1){const m=box.querySelector('#cqMsg');if(m)m.textContent=`${n} / ${ids.length}`}}
  if(!d)await note();
  RZ={...RZ,[k]:rz,at:Date.now()};msg=ok}catch{msg="Échec de l'enregistrement. Recharge la page avant de continuer."}
 busy=false;render()}
// Deux retraits à moins d'une minute (échec au milieu, deux personnes à la fois) se remettent ensemble
async function vider(k){const ids=tas(k).map(p=>p.id),av=RZ&&Date.now()-RZ.at<6e4?old(k):[];ask='';sel='';mode='';dirty=false;if(ids.length)await many(k,ids,1,[...new Set([...av,...ids])].slice(-500),rzT[k][3]);else render()}
async function remettre(k){const J=tas('j'),ids=[],no=[];for(const id of old(k)){const p=P[id];if(p.k==='j'){if(J.some(q=>hit(p,2,q,2))){no.push(id);continue}J.push(p)}ids.push(id)}
 await many(k,ids,0,no,no.length?'Joueurs remis, sauf ceux dont la place est prise depuis.':rzT[k][4])}
const rb=(a,t)=>`<button type="button" class="ghost" data-ca="${a}"${busy?' disabled':''}>${t}</button>`;
// En haut : retirer, ou remettre quand il n'y a plus rien à retirer. Sous la carte : remettre, si de nouveaux points ont été posés depuis
const retraits=()=>['j','z'].map(k=>tas(k).length?rb('raz'+k,rzT[k][0]):old(k).length?rb('rzu'+k,rzT[k][1]):'').join('');
function confirme(){const n=ask&&lev()>=1?tas(ask).length:0;return n?`<div class="cq-ask" role="alertdialog" aria-labelledby="cqAsk"><p id="cqAsk"><b>${rzT[ask][2]}</b> <span>${ask==='j'?(n>1?n+' joueurs':'1 joueur'):(n>1?n+' zones':'1 zone')}</span> · <span>Le retrait vaut pour tout le monde. Tu pourras les remettre ensuite.</span></p><div class="tools"><button type="button" class="primary" data-ca="razo">Oui, retirer</button><button type="button" class="ghost" data-ca="razn">Annuler</button></div></div>`:''}
function barre(L,o,nn){return L.length?`<div class="tools cq-lt">${rb('copy','Copier la liste')}${o?['j','z'].map(k=>tas(k).length&&old(k).length?rb('rzu'+k,rzT[k][1]):'').join(''):''}${o&&nn?`<span class="cq-nn">${nn>1?nn+' points sans nom':'1 point sans nom'}</span>`:''}</div>`:''}
const inZ=z=>pts().filter(p=>p.k==='j'&&p.x<z.x+z.w&&z.x<p.x+2&&p.y<z.y+z.h&&z.y<p.y+2);
// Numéros des joueurs seulement : une zone ne prend pas de numéro
const nums=()=>{const m={};let i=0;for(const p of pts())if(p.k==='j')m[p.id]=++i;return m};
const rect=({a,b})=>({x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),w:Math.abs(a[0]-b[0])+1,h:Math.abs(a[1]-b[1])+1});
const nid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const who=()=>String((gst()&&gst().d.n)||(window.__FB&&window.__FB.who&&window.__FB.who.name)||'').slice(0,MAXN);
// 'cas' : château, tourelles et places autour ; 'red' : toute la zone rouge
function fitView(v){view=v;const n=v==='red'?28:20,r=ratio(),W=Math.max(n*2*U*(v==='red'?1.12:1),n*2*U*K*(v==='red'?1.24:1.06)/r);vb={x:-W/2,y:-W*r/2-(v==='red'?0:12),w:W,h:W*r}}
function clampVb(){vb.w=Math.max(260,Math.min(1900,vb.w));vb.h=vb.w*ratio();const m=Math.max(620,900-vb.w/2);vb.x=Math.max(-m-vb.w/2,Math.min(m-vb.w/2,vb.x));vb.y=Math.max(-m*K-vb.h/2,Math.min(m*K-vb.h/2,vb.y))}
const svgEl=()=>box.querySelector('#cqSvg');
const px=()=>{const s=svgEl();return vb.w/((s&&s.clientWidth)||box.clientWidth||(isTel()?340:1000))};
function scene(){const u=px(),fs=13*u,out=[];
 const line=(lo,hi)=>{let d='';for(let g=lo;g<=hi+1;g++){const a=XY(g,lo),b=XY(g,hi+1),c=XY(lo,g),f=XY(hi+1,g);d+=`M${a}L${b}M${c}L${f}`}return d};
 out.push(`<polygon points="${poly(LIM[0]-30,LIM[0]-30,LIM[1]-LIM[0]+61)}" fill="url(#cqTer)"/><polygon points="${poly(LIM[0]-30,LIM[0]-30,LIM[1]-LIM[0]+61)}" fill="rgba(16,20,34,.55)"/>`);
 out.push(`<polygon points="${poly(RED[0],RED[0],28)}" fill="rgba(196,30,46,.26)" stroke="#ff4d5e" stroke-width="${3*u}"/>`);
 out.push(`<path d="${line(LIM[0],LIM[1])}" fill="none" stroke="rgba(230,238,255,.15)" stroke-width="${u}"/>`);
 // coordonnées le long des bords bas de la zone rouge : X à droite, Y à gauche
 const st=u>1.8?9:3;for(let g=RED[0];g<=RED[1];g+=st){const a=XY(g+.5,RED[0]),b=XY(RED[0],g+.5);out.push(`<text x="${a[0]+5*u}" y="${a[1]+16*u}" style="font-size:${fs}px;fill:#ffc2c8">${g}</text><text x="${b[0]-5*u}" y="${b[1]+16*u}" text-anchor="end" style="font-size:${fs}px;fill:#ffc2c8">${g}</text>`)}
 const lab=(x,y,t,c,dy)=>{const [a,b]=XY(x,y);out.push(`<text x="${a}" y="${b+dy*u}" text-anchor="middle" class="cq-z" style="font-size:${14*u}px;fill:${c};stroke-width:${3.5*u}px">${e(t)}</text>`)};
 lab(RED[1]+1,RED[1]+1,'Zone rouge','#ff9aa4',-9);
 return out.join('')}
function things(){const u=px(),A=pts(),L=A.filter(p=>p.k!=='z'),Z=A.filter(p=>p.k==='z').map(p=>zs&&zs.id===p.id?{...p,...rect(zs)}:p),N=nums(),bl=[],out=[],lb=[];
 const items=[...BLD.map(b=>({b,d:b===CAST?1212:b.x+b.y+b.s})),...L.map(p=>({p,d:p.x+p.y+size(p)}))].sort((a,b)=>b.d-a.d);
 for(const it of items){if(it.b){const b=it.b,[cx,by]=XY(b.x,b.y),w=b.s*2*U,iw=w*(b===CAST?.98:1.2);
   bl.push(`<g><title>${e(b.n)} · X ${b.x} Y ${b.y}</title><polygon points="${poly(b.x,b.y,b.s)}" fill="${b===CAST?'rgba(255,210,120,.22)':'rgba(255,154,92,.28)'}" stroke="${b===CAST?'#ffde46':'#ff9a5c'}" stroke-width="${1.6*u}"/><image href="${b.img||'img/tourelle.webp'}" x="${cx-iw/2}" y="${by-iw*(b===CAST?.93:.98)}" width="${iw}" height="${iw}" pointer-events="none"/></g>`);continue}
  const p=it.p,s=size(p),c=col(p),on=p.id===sel,[cx,cy]=XY(p.x+s/2,p.y+s/2),r=Math.max(9*u,U*.62*s);
  out.push(`<g class="cq-p" data-cp="${e(p.id)}" tabindex="0" role="button" aria-label="${e((p.n||'Point sans nom')+' X '+p.x+' Y '+p.y)}"><title>${e(p.n||'Point sans nom')} · X ${p.x} Y ${p.y}</title><circle cx="${cx}" cy="${cy}" r="${Math.max(18*u,r)}" fill="transparent"/><polygon points="${poly(p.x,p.y,s)}" fill="${c}" fill-opacity="${p.n?.5:.25}" stroke="${on?'#fff':c}" stroke-width="${(on?4:2)*u}"${p.n?'':` stroke-dasharray="${5*u} ${3*u}"`}/>`
   +(p.k==='r'?`<path d="M${cx} ${cy}v${-24*u}l${15*u} ${6*u}l${-15*u} ${6*u}" fill="${c}" stroke="#14100c" stroke-width="${1.2*u}"/>`:`<circle cx="${cx}" cy="${cy}" r="${9*u}" fill="${c}" stroke="#14100c" stroke-width="${1.5*u}"/>`)
   +(p.k==='r'?'':`<text x="${cx}" y="${cy+4*u}" text-anchor="middle" class="cq-n" style="font-size:${11*u}px">${N[p.id]}</text>`)+`</g>`);
  lb.push([p,cx,cy-(p.k==='r'?30:13)*u,on])}
 const used=[],names=lb.sort((a,b)=>b[3]-a[3]).map(([p,x,y,on])=>{const t=p.n||(on?'Sans nom':'');if(!t)return '';const f=12.5*u,w=t.length*f*.56+f,h=f*1.45;if(!on&&used.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2&&Math.abs(q[1]-y)<h))return '';used.push([x,y,w]);
  return `<g pointer-events="none"><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" rx="${f*.4}" fill="rgba(15,10,7,.88)" stroke="${col(p)}" stroke-width="${1.2*u}"/><text x="${x}" y="${y-h*.28}" text-anchor="middle" class="cq-l" style="font-size:${f}px" translate="no">${e(t)}</text></g>`}).join('');
 const bn=BLD.map(b=>{const f=12*u,[x,y]=XY(b.x,b.y);if(u>2.6&&b!==CAST)return '';const t=b===CAST?b.n:isTel()&&u>1.5?`${b.x}·${b.y}`:b.n.replace('Tourelle ','')+` ${b.x}·${b.y}`;return `<text x="${x}" y="${b===CAST?y-U*3.2:y-b.s*2*U*1.18-3*u}" text-anchor="middle" class="cq-z" pointer-events="none" style="font-size:${f}px;fill:${b===CAST?'#ffe9a8':'#ffc9a3'};stroke-width:${3*u}px">${e(t)}</text>`}).join('');
 const nz=zs&&!zs.id?{...rect(zs),k:'z',c:'v'}:null,box4=z=>`<polygon pointer-events="none" points="${poly(z.x,z.y,z.w,z.h)}" fill="none" stroke="${col(z)}" stroke-width="${4.5*u}" stroke-linejoin="round"/>`;
 const zt=[...Z].sort((a,b)=>b.w*b.h-a.w*a.h).map(z=>`<g class="cq-p cq-zone" data-cp="${e(z.id)}" tabindex="0" role="button" aria-label="${e((z.n||'Zone sans nom')+' '+span(z.x,z.y,z.w,z.h))}"><title>${e(z.n||'Zone sans nom')} · ${span(z.x,z.y,z.w,z.h)}</title><polygon points="${poly(z.x,z.y,z.w,z.h)}" fill="transparent" stroke-width="${3*u}"/></g>`).join('');
 const zo=Z.find(z=>z.id===sel),zg=zones(nz?[...Z,nz]:Z,u)+zt+(zo&&!nz?box4(zo):'');
 // Nom d'une zone : au milieu, sinon vers un bout, sinon à un coin, pour ne pas couvrir le nom d'un joueur
 const zl=Z.map(z=>{const t=z.n||(z.id===sel?'Zone sans nom':'');if(!t)return '';const f=13*u,w=t.length*f*.56+f*1.2,h=f*1.5,at=(i,j)=>{const q=XY(z.x+z.w*i,z.y+z.h*j);return [q[0],q[1]+h/2]};
  const c=[[.5,.5],[.5,.25],[.5,.75],[.25,.5],[.75,.5],[0,0],[1,1],[0,1],[1,0]].map(a=>at(...a)),free=q=>!used.some(o=>Math.abs(o[0]-q[0])<(o[2]+w)/2&&Math.abs(o[1]-q[1])<h)&&!L.some(p=>{const m=XY(p.x+size(p)/2,p.y+size(p)/2);return Math.abs(m[0]-q[0])<w/2+9*u&&Math.abs(m[1]-q[1]+h/2)<h/2+9*u}),[x,y]=c.find(free)||c[0];used.push([x,y,w]);
  return `<g pointer-events="none"><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" rx="${f*.3}" fill="${col(z)}" stroke="#14100c" stroke-width="${1.2*u}"/><text x="${x}" y="${y-h*.3}" text-anchor="middle" class="cq-l" style="font-size:${f}px;fill:#14100c" ${z.n?'translate="no"':''}>${e(t)}</text></g>`}).join('');
 // Zone choisie : quatre coins à tirer pour l'agrandir ou la réduire
 const zsl=lev()>=1&&!mode&&Z.find(z=>z.id===sel),hd=zsl?[[0,0],[1,0],[1,1],[0,1]].map(([i,j],n)=>{const [x,y]=XY(zsl.x+zsl.w*i,zsl.y+zsl.h*j);return `<g class="cq-h" data-ch="${n}"><circle cx="${x}" cy="${y}" r="${20*u}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${8*u}" fill="#fff" stroke="${col(zsl)}" stroke-width="${3.5*u}"/></g>`}).join(''):'';
 if(zs&&!zs.id)return zg+bl.join('')+bn+out.join('')+names+zl+box4(nz);
 let gh='';if(mode&&mode!=='z'&&cur){const k=mode==='move'?(P[sel]||{}).k:mode,[s,t]=mode==='move'?wh(P[sel]||{}):k==='r'?[1,1]:[2,2],no=bad(k,cur[0],cur[1],mode==='move'?sel:'',s,t);gh=`<polygon pointer-events="none" points="${poly(cur[0],cur[1],s,t)}" fill="${no?'rgba(255,60,70,.4)':'rgba(120,255,170,.4)'}" stroke="#fff" stroke-width="${2*u}"/>`}
 return zg+bl.join('')+bn+out.join('')+names+zl+hd+gh}
function draw(){const s=svgEl();if(!s)return;s.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);s.style.aspectRatio='1/'+ratio();s.querySelector('#cqG').innerHTML=scene();s.querySelector('#cqT').innerHTML=things()}
const KEYS=matchMedia('(hover:hover) and (pointer:fine)').matches?'<p class="note cq-k" style="margin:6px 0 0">Échap retire la sélection, Suppr la supprime.</p>':'';
function zform(z,o){const J=inZ(z).map(p=>p.n).filter(Boolean),t=`${span(z.x,z.y,z.w,z.h)} · ${z.w} × ${z.h}`;
 const head=`<p class="smi"><b${z.n?' translate="no"':''}>${e(z.n||'Zone sans nom')}</b> · ${t}${z.note?`<br><span class="note" translate="no">${e(z.note)}</span>`:''}${J.length?`<br><span class="note"><span>Joueurs dans la zone :</span> <span translate="no">${e(J.join(', '))}</span></span>`:''}</p>`;
 if(!o)return `<div class="smcard">${head}</div>`;const num=(id,l,v)=>`<label>${l}<input id="${id}" type="number" inputmode="numeric" min="${LIM[0]}" max="${LIM[1]}" value="${v}"></label>`;
 return `<form class="smcard" id="cqF">${head}<div class="cq-f"><label class="cq-w">Nom de la zone<input id="cqN" maxlength="${MAXN}" value="${e(z.n||'')}" autocomplete="off" placeholder="Ex. Rallyes tourelle Sud"></label><fieldset class="cq-w cq-c"><legend>Couleur</legend>${Object.entries(ZC).map(([k,[n,c]])=>`<label title="${n}"><input type="radio" name="cqK" value="${k}" aria-label="${n}"${k===(ZC[z.c]?z.c:'v')?' checked':''}><i style="background:${c}"></i></label>`).join('')}</fieldset>${num('cqX','X du début',z.x)}${num('cqX2','X de fin',z.x+z.w-1)}${num('cqY','Y du début',z.y)}${num('cqY2','Y de fin',z.y+z.h-1)}</div><label>Consigne<input id="cqC" maxlength="120" value="${e(z.note||'')}" placeholder="Ex. garder ces places pour les chefs de rallye"></label><div class="tools" style="margin-top:10px"><button type="submit" class="primary">Enregistrer</button><button type="button" class="ghost" data-ca="move">Déplacer sur la carte</button><button type="button" class="ghost" data-ca="del">Supprimer</button><button type="button" class="ghost" data-ca="x">Fermer</button></div><p class="note" style="margin:8px 0 0">Tire un coin blanc sur la carte pour changer la taille.</p>${KEYS}</form>`}
function form(){const p=P[sel];if(!sel||!p||p.d)return '';const o=lev()>=1,rn=(ROLE[p.ro]||ROLE[''])[0];
 if(p.k==='z')return zform(p,o);
 const head=`<p class="smi"><b translate="no">${e(p.n||'')}</b>${p.n?' · ':''}${p.n?'':'<b>Point sans nom</b> · '}X ${p.x} · Y ${p.y} · ${zone(p.x,p.y,size(p))}${p.k==='r'?'':` · ${e(rn)}`}${p.note?`<br><span class="note" translate="no">${e(p.note)}</span>`:''}</p>`;
 if(!o)return `<div class="smcard">${head}</div>`;
 return `<form class="smcard" id="cqF">${head}<div class="cq-f"><label>${p.k==='r'?'Nom du repère':'Pseudo du joueur'}<input id="cqN" maxlength="${MAXN}" value="${e(p.n||'')}" autocomplete="off"${p.k==='r'?'':' list="cqDl"'} placeholder="${p.k==='r'?'Ex. Limite à ne pas dépasser':'Pseudo dans le jeu'}"></label>${p.k==='r'?'':`<label>Rôle<select id="cqR">${Object.entries(ROLE).reverse().map(([k,[t]])=>`<option value="${k}"${k===(p.ro||'')?' selected':''}>${t}</option>`).join('')}</select></label>`}<label>X<input id="cqX" type="number" inputmode="numeric" value="${p.x}"></label><label>Y<input id="cqY" type="number" inputmode="numeric" value="${p.y}"></label></div><label>Consigne<input id="cqC" maxlength="120" value="${e(p.note||'')}" placeholder="Ex. renforce la tourelle Sud"></label><div class="tools" style="margin-top:10px"><button type="submit" class="primary">Enregistrer</button><button type="button" class="ghost" data-ca="move">Déplacer sur la carte</button><button type="button" class="ghost" data-ca="del">Supprimer</button><button type="button" class="ghost" data-ca="x">Fermer</button></div>${KEYS}</form>`}
function list(){const A=pts(),N=nums(),L=[...A.filter(p=>p.k!=='z'),...A.filter(p=>p.k==='z')];if(!L.length)return `<p class="note" style="margin:12px 0 0">${lev()>=1?"Aucun point pour l'instant. Choisis « Poser des joueurs », puis touche les cases.":"Aucun point posé pour l'instant."}</p>`;
 return `<div class="cq-list">${L.map(p=>`<button type="button" data-cl="${e(p.id)}"${p.id===sel?' class="on"':''}><i style="background:${col(p)}${p.k==='z'?';border-radius:6px':''}">${p.k==='z'?'':p.k==='r'?'⚑':N[p.id]}</i><span>${p.n?`<b translate="no">${e(p.n)}</b>`:`<b class="nn">${p.k==='z'?'Zone sans nom':'Sans nom'}</b>`}<small>${p.k==='z'?span(p.x,p.y,...wh(p)):`X ${p.x} · Y ${p.y}`}</small></span></button>`).join('')}</div>`}
const TZ="Glisse d'un coin à l'autre de la zone.";
const bt=(a,on,t1,t2)=>`<button type="button" class="${on?'primary':'ghost'}" data-ca="${a}" aria-pressed="${!!on}">${on?t1:t2}</button>`;
function render(){if(zs&&svgEl()){svgEl().querySelector('#cqT').innerHTML=things();return}if(!vb)fitView(view);const o=lev()>=1,L=pts(),nn=L.filter(p=>p.k!=='z'&&!p.n).length;if(!o){mode=''}
 const a=document.activeElement,fid=box.contains(a)&&/^cq/.test(a.id)?a.id:'',typing=box.contains(a)&&a.matches('input,select')&&dirty;if(typing){draw();const m=box.querySelector('#cqMsg');if(m)m.textContent=msg;return}
 box.innerHTML=`<h3>Carte du château : qui se place où</h3><p class="note" style="margin:6px 0 10px">Les vraies cases du jeu, dans le même sens que sur ton écran. ${o?'Pose tes points, puis touche un point pour lui donner le nom du joueur.':'Touche un point pour voir le joueur et sa consigne.'}</p>
 <div class="cq-stage" style="--cqt:${navH()}px"><div class="tools cq-tools">${o?`${bt('j',mode==='j','Terminer la pose','Poser des joueurs')}${mode==='move'?bt('stop',1,'Annuler le déplacement'):bt('z',mode==='z','Arrêter le tracé','Tracer une zone')}`:''}<button type="button" class="ghost" data-ca="cas">Château et tourelles</button><button type="button" class="ghost" data-ca="red">Toute la zone rouge</button>${o?retraits():''}</div>
 <div class="cq-mz">${confirme()}<div class="smwrap cq-wrap${mode?' put':''}"><svg id="cqSvg" role="group" aria-label="Carte du château, vue comme dans le jeu"><defs><pattern id="cqTer" patternUnits="userSpaceOnUse" width="900" height="620"><image href="img/terrain.webp" width="900" height="620" preserveAspectRatio="none"/></pattern></defs><g id="cqG" class="cq-g"></g><g id="cqT"></g></svg><span class="cq-xy" id="cqXY">X · Y</span><div class="smzoom"><button type="button" class="ghost" data-ca="zi" aria-label="Zoomer">+</button><button type="button" class="ghost" data-ca="zo" aria-label="Dézoomer">−</button></div>
 <p class="cq-msg" role="status"><span id="cqMsg">${e(mode==='move'?((P[sel]||{}).k==='z'?'Touche le milieu de la nouvelle place.':'Touche la nouvelle case de ce point.'):mode==='j'?'Touche chaque case où tu veux une ville. Une ville prend 2 × 2 cases.':mode==='z'?(msg||TZ):msg)}</span>${undo&&!mode?' <button type="button" class="ghost" data-ca="undo">Annuler la suppression</button>':''}</p></div>
 <datalist id="cqDl"></datalist><div id="cqInfo">${mode?'':form()}</div></div></div>
 ${barre(L,o,nn)}${list()}
 <div class="smleg">${Object.values(ROLE).map(([t,c])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>
 <p class="note" style="margin:8px 0 0">Zone rouge : X et Y de 586 à 613. Une tempête y déplace toutes les villes au hasard 2 h avant la fin de la protection du château ; on peut y revenir quand elle s'arrête. Coordonnées relevées dans le jeu le 31 décembre 2026. Le X et le Y d'une ville sont ceux de sa case du bas.</p>`;
 dirty=false;draw();fill();const fe=fid&&box.querySelector('#cqF #'+fid);if(fe)fe.focus({preventScroll:true})}
// Pseudos proposés à la saisie : nos membres, puis les autres joueurs connus de notre région
function fill(){const d=box.querySelector('#cqDl');if(!d||!sel||lev()<1)return;const S=new Set(((window.__QG&&window.__QG.members)||[]).map(m=>m.name).filter(Boolean));const sm=window.SMAP0&&window.SMAP0.data();if(sm&&sm.rows)sm.rows.split('~').forEach(r=>{const n=r.split('|').slice(4).join('|');if(n)S.add(n)});d.innerHTML=[...S].map(n=>`<option value="${e(n)}">`).join('')}
// Ramène à l'écran la barre des choix, la carte et le début de la fiche
function scene1(){const st=box.querySelector('.cq-stage');if(!st)return;const q=st.getBoundingClientRect(),h=navH(),bas=innerHeight-(h?0:nav?nav.offsetHeight:0);if(q.top<h-1||q.bottom>bas)scrollBy({top:q.top-h-4,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function open(id,focus){sel=id;mode='';dirty=false;msg='';if(P[id])center(P[id]);render();if(id){scene1();const n=box.querySelector('#cqN');if(focus&&n&&!n.value)n.focus({preventScroll:true})}}
// Garde le point ou la zone visible, à gauche de la fiche quand elle est posée sur la carte (ordinateur)
function center(p){const [w,h]=wh(p),[x,y]=XY(p.x+w/2,p.y+h/2);if(x<vb.x||x>vb.x+vb.w||y<vb.y||y>vb.y+vb.h){vb.x=x-vb.w/2;vb.y=y-vb.h/2;clampVb()}
 if(!isTel()){const lim=vb.x+vb.w-380*px(),d=XY(p.x+w,p.y)[0]-lim;if(d>0){vb.x+=d;clampVb()}}}
const at=ev=>{const r=svgEl().getBoundingClientRect();return [vb.x+(ev.clientX-r.left)/r.width*vb.w,vb.y+(ev.clientY-r.top)/r.height*vb.h]};
// La case touchée : le milieu de la ville pour un joueur, la case elle-même pour un repère
const cell=(ev,k)=>{const [x,y]=INV(...at(ev));if(k==='z'){const [w,h]=wh(P[sel]||{});return [Math.round(x-w/2),Math.round(y-h/2)]}return k==='r'||!k?[Math.floor(x),Math.floor(y)]:[Math.round(x-1),Math.round(y-1)]};
const lim=c=>c.map(v=>Math.max(LIM[0],Math.min(LIM[1],v)));
const kind=()=>mode==='move'?(P[sel]||{}).k||'j':mode;
function zoom(f,cx,cy){if(cx==null){cx=vb.x+vb.w/2;cy=vb.y+vb.h/2}const w=Math.max(260,Math.min(1900,vb.w*f)),g=w/vb.w;vb={x:cx-(cx-vb.x)*g,y:cy-(cy-vb.y)*g,w,h:w*ratio()};clampVb();draw()}
async function put(c){const k=kind(),mv=mode==='move',no=bad(k,c[0],c[1],mv?sel:'',...(mv?wh(P[sel]||{}):[]));if(no){msg=no;const m=box.querySelector('#cqMsg');if(m)m.textContent=no;return}
 undo=null;if(mv){const id=sel;mode='';await write(id,{x:c[0],y:c[1]},k==='z'?'Zone déplacée.':'Point déplacé.');return}
 const p={k,x:c[0],y:c[1],n:'',ro:'',note:'',at:Date.now(),by:who()};await write(nid(),p,'Point posé. Touche-le pour lui donner un nom.')}
async function act(a){
 if(a==='j'||a==='z'){mode=mode===a?'':a;sel='';cur=null;msg='';dirty=false;render();if(mode)scene1()}
 else if(a==='stop'){mode='';cur=null;msg='';render()}
 else if(a==='red'||a==='cas'){fitView(a);draw()}
 else if(a==='zi')zoom(.7);else if(a==='zo')zoom(1/.7);
 else if(a==='move'){mode='move';cur=null;dirty=false;render();scene1()}
 else if(a==='razj'||a==='razz'){ask=a[3];sel='';mode='';dirty=false;msg='';render();const b=box.querySelector('[data-ca=razn]');if(b){b.focus({preventScroll:true});scene1()}}
 else if(a==='razn'){ask='';render()}
 else if(a==='razo'&&ask&&lev()>=1){await vider(ask);scene1()}
 else if((a==='rzuj'||a==='rzuz')&&lev()>=1){await remettre(a[3]);scene1()}
 else if(a==='x'){sel='';dirty=false;msg='';render()}
 else if(a==='del'){const id=sel;sel='';dirty=false;undo=id;await write(id,{d:1},P[id].k==='z'?'Zone supprimée.':'Point supprimé.')}
 else if(a==='undo'){const id=undo;undo=null;const p=P[id];if(p&&p.k==='j'&&bad(p.k,p.x,p.y,id)){msg='Impossible : une autre ville occupe déjà cette place.';render()}else await write(id,{d:0},p&&p.k==='z'?'Zone remise.':'Point remis.')}
 else if(a==='copy'){const t=pts().map(p=>`${p.n||'?'} ${p.k==='z'?span(p.x,p.y,...wh(p)):`X:${p.x} Y:${p.y}`}${p.note?' · '+p.note:''}`).join('\n');try{await navigator.clipboard.writeText(t);msg='Liste copiée.'}catch{msg="La copie n'est pas possible sur cet appareil."}render()}}
box.addEventListener('click',ev=>{const b=ev.target.closest('[data-ca]');if(b){act(b.dataset.ca);return}const l=ev.target.closest('[data-cl]');if(l&&P[l.dataset.cl]){open(l.dataset.cl,false)}});
box.addEventListener('input',ev=>{if(ev.target.closest('#cqF'))dirty=true});
box.addEventListener('submit',async ev=>{if(ev.target.id!=='cqF')return;ev.preventDefault();const g=i=>box.querySelector('#'+i),p=P[sel],x=Number(g('cqX').value),y=Number(g('cqY').value),n=g('cqN').value.trim().slice(0,MAXN);
 const Zn=p.k==='z',x2=Zn&&Number(g('cqX2').value),y2=Zn&&Number(g('cqY2').value),X=Zn?Math.min(x,x2):x,Y=Zn?Math.min(y,y2):y,W=Zn?Math.abs(x2-x)+1:0,H=Zn?Math.abs(y2-y)+1:0;
 const m=g('cqMsg'),no=bad(p.k,X,Y,sel,W,H);if(no){msg=m.textContent=no;return}
 const dup=p.k==='j'&&n&&pts().find(q=>q.id!==sel&&q.k==='j'&&(q.n||'').toLowerCase()===n.toLowerCase());if(dup){msg=m.textContent=`Ce joueur a déjà un point en X ${dup.x} Y ${dup.y}.`;return}
 const v={x:X,y:Y,n,note:g('cqC').value.trim().slice(0,120),by:who()};if(g('cqR'))v.ro=g('cqR').value;if(Zn){v.w=W;v.h=H;v.c=(box.querySelector('[name=cqK]:checked')||{}).value||'v'}const id=sel;sel='';dirty=false;undo=null;await write(id,v,'Enregistré.')});
// Tracé ou changement de taille : près du bord de la carte, elle avance toute seule dans le sens du geste
let raf=0;const BORD=44;
function suite(ev){const c=lim(cell(ev,''));if(c[0]!==zs.b[0]||c[1]!==zs.b[1]){zs.b=c;zs.mv=true;box.querySelector('#cqT').innerHTML=things()}const z=rect(zs),t=box.querySelector('#cqXY');if(t)t.textContent=`${span(z.x,z.y,z.w,z.h)} · ${z.w} × ${z.h}`}
function avance(){raf=0;if(!zs||!zs.pt)return;const s=svgEl();if(!s)return;const r=s.getBoundingClientRect(),[x,y]=zs.pt,[x0,y0]=zs.p0,f=(v,a,b,o)=>{const d=v<a+BORD&&v<o-12?v-a-BORD:v>b-BORD&&v>o+12?v-b+BORD:0;return Math.max(-1,Math.min(1,d/BORD))*9};
 const dx=f(x,r.left,r.right,x0),dy=f(y,r.top,r.bottom,y0);if(!dx&&!dy)return;const a=[vb.x,vb.y];vb.x+=dx*px();vb.y+=dy*px();clampVb();if(vb.x===a[0]&&vb.y===a[1])return;
 s.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);suite({clientX:x,clientY:y});raf=requestAnimationFrame(avance)}
// Glisser, pincer, molette ; un appui court pose ou ouvre un point
const PT=new Map();let pin=null;const inS=ev=>ev.target.closest&&ev.target.closest('#cqSvg');
box.addEventListener('pointerdown',ev=>{if(!inS(ev))return;PT.set(ev.pointerId,[ev.clientX,ev.clientY]);if(PT.size===2){const [a,b]=[...PT.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null;if(zs){zs=null;draw()}return}
 if(ev.button)return;const hn=ev.target.closest('[data-ch]');if(mode==='z'||hn){const c=lim(cell(ev,''));if(hn){const z=P[sel],n=+hn.dataset.ch,i=n===1||n===2,j=n>1,o=[i?z.x:z.x+z.w-1,j?z.y:z.y+z.h-1];zs={a:o,b:[i?z.x+z.w-1:z.x,j?z.y+z.h-1:z.y],id:sel,mv:false}}else zs={a:c,b:c,mv:false};zs.p0=[ev.clientX,ev.clientY];try{svgEl().setPointerCapture(ev.pointerId)}catch{}ev.preventDefault();return}
 const g=ev.target.closest('[data-cp]');drag={x:ev.clientX,y:ev.clientY,vx:vb.x,vy:vb.y,mv:false,id:g&&!(mode&&(P[g.dataset.cp]||{}).k==='z')?g.dataset.cp:''};try{svgEl().setPointerCapture(ev.pointerId)}catch{}});
box.addEventListener('pointermove',ev=>{if(PT.has(ev.pointerId))PT.set(ev.pointerId,[ev.clientX,ev.clientY]);if(pin&&PT.size===2){const [a,b]=[...PT.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>10){const c=at({clientX:(a[0]+b[0])/2,clientY:(a[1]+b[1])/2});zoom(pin/d,...c);pin=d}return}
 if(zs){zs.pt=[ev.clientX,ev.clientY];suite(ev);if(!raf)raf=requestAnimationFrame(avance);return}
 if(!inS(ev)&&!drag)return;const c=cell(ev,mode?kind():''),t=box.querySelector('#cqXY');if(t)t.textContent=`X ${c[0]} · Y ${c[1]}`;
 if(drag){const s=svgEl().getBoundingClientRect();if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>7)drag.mv=true;if(drag.mv){vb.x=drag.vx-(ev.clientX-drag.x)/s.width*vb.w;vb.y=drag.vy-(ev.clientY-drag.y)/s.height*vb.h;clampVb();const v=svgEl();v.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`)}}
 else if(mode&&mode!=='z'&&ev.pointerType==='mouse'&&(!cur||cur[0]!==c[0]||cur[1]!==c[1])){cur=c;box.querySelector('#cqT').innerHTML=things()}});
const end=ev=>{PT.delete(ev.pointerId);if(pin){if(!PT.size)pin=null;drag=null;return}if(zs){const z=zs;zs=null;if(ev.type==='pointercancel'||!z.mv){if(!z.id)msg=TZ;render();return}const q=rect(z);
  if(z.id){const g=i=>box.querySelector('#'+i);if(dirty&&g('cqN'))Object.assign(q,{n:g('cqN').value.trim().slice(0,MAXN),note:g('cqC').value.trim().slice(0,120),c:(box.querySelector('[name=cqK]:checked')||{}).value||'v'});dirty=false;write(z.id,q,'Taille changée.');return}
  const id=nid();mode='';undo=null;sel=id;write(id,{k:'z',...q,n:'',ro:'',c:'v',note:'',at:Date.now()},'Zone tracée. Donne-lui un nom.');open(id,ev.pointerType==='mouse');return}
 const d=drag;drag=null;if(!d||d.mv||ev.type==='pointercancel')return;
 if(mode&&!(d.id&&mode!=='move')){put(cell(ev,kind()));return}
 if(d.id)open(d.id,ev.pointerType==='mouse');else if(!mode&&sel&&!dirty){sel='';render()}else{const c=cell(ev,''),t=box.querySelector('#cqXY');if(t)t.textContent=`X ${c[0]} · Y ${c[1]}`}};
box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
box.addEventListener('wheel',ev=>{if(!inS(ev)||!(ev.ctrlKey||mode||document.activeElement&&box.contains(document.activeElement)))return;ev.preventDefault();zoom(ev.deltaY>0?1.15:1/1.15,...at(ev))},{passive:false});
box.addEventListener('keydown',ev=>{const g=ev.target.closest&&ev.target.closest('[data-cp]');if(g&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();open(g.dataset.cp,true)}});
// Échap quitte la pose ou le tracé et retire la sélection ; Suppr supprime la sélection (jamais pendant la saisie d'un texte)
document.addEventListener('keydown',ev=>{const t=ev.target,ici=box.contains(t);if(!box.offsetParent||!(ici||t===document.body)||ev.defaultPrevented)return;const txt=ici&&t.matches('input,select,textarea');
 if(ev.key==='Escape'){if(!(zs||mode||sel||ask))return;ev.preventDefault();ask='';if(txt&&dirty){t.blur();return}zs=null;mode='';sel='';cur=null;dirty=false;msg='';render()}
 else if(ev.key==='Delete'&&!ev.repeat&&!zs&&!mode&&sel&&P[sel]&&!P[sel].d&&lev()>=1){if(dirty||txt&&!(t.id==='cqN'&&!t.value))return;ev.preventDefault();act('del')}});
// La largeur compte toujours ; la hauteur seulement sur ordinateur (au téléphone elle bouge avec la barre d'adresse et le clavier)
let rz,lw=0;const taille=()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!vb||box.hidden||!box.clientWidth)return;const a=document.activeElement;if(box.clientWidth===lw&&(isTel()||box.contains(a)&&a.matches('input,select')))return;lw=box.clientWidth;const r0=R;mesure();const st=box.querySelector('.cq-stage');if(st)st.style.setProperty('--cqt',navH()+'px');if(Math.abs(r0-R)>.005||Math.abs(vb.h/vb.w-R)>.005)fitView(view);draw()},80)};new ResizeObserver(taille).observe(box);addEventListener('resize',taille);
window.chmapSet=d=>{P={...(d.p||{})};if(sel&&(!P[sel]||P[sel].d))sel='';render()};
window.chmapRz=d=>{RZ=d;if(!zs)render()};
window.chmapRender=render;
render();
})();
