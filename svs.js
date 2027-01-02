// Héros et ratios pour rejoindre au SvS : consignes de Tzuh (R4) du 02/01/2027, infanterie / lanciers / tireurs.
{const b=document.getElementById('svHer');
if(b){const h=(f,n,ou)=>`<figure><img src="img/heros/${f}.webp" alt="" width="160" height="160" loading="lazy">${ou?'<small>ou</small>':''}<span translate="no">${n}</span></figure>`,
r=a=>`<div><div class="shn">${a.map((v,i)=>`<span class="sh${i}">${v}</span>`).join('<i>/</i>')}</div><div class="shb" aria-hidden="true">${a.map((v,i)=>`<i class="sh${i}" style="flex:${v}"></i>`).join('')}</div></div>`;
b.innerHTML=`<h3>Héros et ratios du SvS</h3><div class="shg"><section class="shp"><h4>Attaque</h4><p>Héros pour rejoindre</p><div class="shh">${h('jessie','Jessie')+h('blanchette','Blanchette')+h('hendrik','Hendrik')+h('elif','Elif')+h('magnus','Magnus')}</div><div class="shr">${r([50,15,35])}<b>ou</b>${r([50,5,45])}</div></section>`
+`<section class="shp d"><h4>Défense</h4><p>Héros pour rejoindre</p><div class="shh">${h('patrick','Patrick')+h('elif','Elif')+h('gatot','Gatot')+h('wu-ming','Wu Ming')+h('ahmose','Ahmose',1)}</div><div class="shr">${r([55,10,35])}</div></section></div>`
+`<div class="shl"><span class="sh0">Infanterie</span><span class="sh1">Lanciers</span><span class="sh2">Tireurs</span></div><p class="note" style="margin:6px 0 0">Consignes de Tzuh.</p>`}}
// Adversaire du SvS (onglet Batailles > Château du Feu solaire). Données : document Firestore evtplan/svs,
// rempli depuis les classements publics de wosatlas (100 chefs les plus puissants de chaque région + alliances).
{
const box=document.getElementById('svsEn');
if(box){
let S={id:'svs',state:'',note:'',upd:0,ours:null,enemy:null},fAl='',fQ='',CMP=null,asked='';
const OUR=782;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=v=>v==null?'—':v>=1000?(v/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Md':v.toLocaleString('fr-FR',{maximumFractionDigits:1})+' M';
const pk=(n,s)=>`<button type="button" class="plk" data-pl="n:${e(s)}:${e(n)}">${e(n)}</button>`;
const sum=a=>a.reduce((s,x)=>s+(+x.p||0),0);
const isOff=()=>{try{return lvl>=1}catch{return false}};
const stats=d=>{const p=(d&&d.players)||[];return {t100:sum(p),t10:sum(p.slice(0,10)),md:p.filter(x=>x.p>=1000).length,top:p[0]}};
function row(lbl,a,b,fmt=P){const w=a!=null&&b!=null&&a!==b?(a>b?'us':'them'):'';return `<tr><th>${lbl}</th><td class="${w==='us'?'win':''}">${fmt(a)}</td><td class="${w==='them'?'win':''}">${fmt(b)}</td></tr>`}
// Ligne de front : une ligne par force. L'écart entre les deux régions pousse la ligne chez celle qui est dominée ;
// un écart de FMAX % ou plus la mène au bord. L'animation ne joue qu'une fois par relevé, quand le graphique est à l'écran.
const FMAX=10,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let FR=[],frSig='',frT=0,frAn=0,frIo=null,frRo=null;
const frIco={top:1,md:1,troop:1,research:1,hero:1,hero_gear:1,chief_gear:1,chief_charm:1,pet:1,expert:1};
function frHtml(rows,st){
 FR=rows.map(([l,x,y,k])=>({l,x:+x||0,y:+y||0,k,g:x&&y?(x-y)/Math.min(x,y)*100:0,w:x>y?'us':y>x?'them':''}));
 const sig=st+JSON.stringify(FR.map(r=>[r.x,r.y]));if(sig!==frSig){frSig=sig;frT=calm?1:0;cancelAnimationFrame(frAn);frAn=0}
 const V=(r,v)=>r.k==='md'?String(v):v?P(v):'—',n=w=>FR.filter(r=>r.w===w).length,
  gap=r=>!r.x||!r.y?'':r.w?(r.w==='us'?'Nous':'Eux')+' +'+Math.abs(r.g).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %':'Égalité';
 const pt=Array.from({length:18},(_,i)=>{const s=i%2===0;return `<i class="sfp ${s?'n':'b'}" style="left:${s?(i*37)%44:56+(i*29)%42}%;animation-duration:${9+(i*7)%9}s;animation-delay:-${(i*13)%17}s"></i>`}).join('');
 return `<section class="sfr"><div class="chfr"><div class="chin"><div class="sfc"><div><img src="img/bataille/bouclier-nous.webp" alt="" width="380" height="380"><b><span class="srl">Région </span>#${OUR}</b></div><div class="sfs"><b>${n('us')} – ${n('them')}</b><span>avantages</span></div><div><b><span class="srl">Région </span>#${e(st)}</b><img src="img/bataille/bouclier-eux.webp" alt="" width="380" height="380"></div></div>`
  +`<div class="sff"><svg aria-hidden="true"><defs><linearGradient id="sfb"><stop stop-color="#0b3f86" stop-opacity=".82"/><stop offset="1" stop-color="#3d95ea" stop-opacity=".5"/></linearGradient><linearGradient id="sfo"><stop stop-color="#e8492f" stop-opacity=".5"/><stop offset="1" stop-color="#7d0f14" stop-opacity=".85"/></linearGradient></defs><path class="b" fill="url(#sfb)"/><path class="r" fill="url(#sfo)"/><line stroke="#ffe7c4" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 9"/><path class="l" stroke="#ff9b4a" stroke-opacity=".35" stroke-width="14"/><path class="l" stroke="#ffe3a0" stroke-width="4"/><path class="l run" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>${pt}`
  +FR.map(r=>`<div class="sfl"><b class="${r.w==='us'?'w':''}">${V(r,r.x)}</b><b class="${r.w==='them'?'w':''}">${V(r,r.y)}</b><div class="sfm ${r.w}"${frIco[r.k]?` style="background-image:url(img/front/${r.k}.webp)"`:''}></div><p><span>${r.l}</span><em class="${r.w}">${gap(r)}</em></p></div>`).join('')
  +`</div><p class="sfk">Le pointillé marque l'égalité. Au bord, l'écart est de 10 % ou plus.</p></div></div></section>`}
const frEase=t=>1+2.9*(t-1)**3+1.9*(t-1)**2;
function frDraw(){const f=box.querySelector('.sff');if(!f)return;const W=f.clientWidth,H=f.clientHeight;if(!W)return;
 const ph=W<620,rows=[...f.querySelectorAll('.sfl')],h=H/rows.length,amp=W*(ph?.17:.27),my=ph?21:27;
 const p=rows.map((el,i)=>{const q=Math.max(0,Math.min(1,frT*1.7-i*.7/rows.length)),x=Math.max(-1,Math.min(1,FR[i].g/FMAX))*amp*(q?frEase(q):0);
  el.querySelector('.sfm').style.transform=`translateX(${x}px)`;el.querySelector('p').style.transform=`translateX(${ph?x*.3:x}px)`;return [W/2+x,i*h+my]});
 let d=`M${p[0][0]} 0L${p[0]}`;for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,g]=p[i],m=(b+g)/2;d+=`C${a} ${m} ${c} ${m} ${c} ${g}`}d+=`L${p[p.length-1][0]} ${H}`;
 f.querySelector('.b').setAttribute('d',d+`L0 ${H}L0 0Z`);f.querySelector('.r').setAttribute('d',d+`L${W} ${H}L${W} 0Z`);f.querySelectorAll('.l').forEach(x=>x.setAttribute('d',d));
 const a=f.querySelector('line');a.setAttribute('x1',W/2);a.setAttribute('x2',W/2);a.setAttribute('y2',H)}
function frPlay(){if(frAn||frT>=1)return;const t0=performance.now()-frT*2300,s=n=>{frT=Math.min(1,Math.max(0,(n-t0)/2300));frDraw();frAn=frT<1?requestAnimationFrame(s):0};frAn=requestAnimationFrame(s)}
function frRun(){const f=box.querySelector('.sff');if(frIo)frIo.disconnect();if(frRo)frRo.disconnect();if(!f)return;frDraw();
 frRo=new ResizeObserver(frDraw);frRo.observe(f);
 frIo=new IntersectionObserver(([x])=>{f.classList.toggle('off',!x.isIntersecting);if(x.isIntersecting)frPlay()},{rootMargin:'-12% 0px'});frIo.observe(f)}
function render(){
 const off=isOff(),st=S.state,en=S.enemy,ou=S.ours;
 let h=`<h3>Adversaire du SvS</h3>`;
 h+=off?`<form id="svF" class="g3" style="align-items:end;margin:8px 0 6px"><label>Région ennemie<input id="svSt" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="Ex. 815" value="${e(st)}"></label><label>Remarque<input id="svNote" maxlength="140" placeholder="Ex. alliance à surveiller" value="${e(S.note)}"></label><div><button class="primary" type="submit">Enregistrer</button> <span class="note" id="svMsg"></span></div></form>`
  :(st?`<p class="note" style="margin:4px 0 8px">Région ennemie : <b>#${e(st)}</b>${S.note?' · '+e(S.note):''}</p>`:'');
 if(!st){box.innerHTML=h+`<p class="note">${off?"Indique le numéro de la région ennemie : la liste de ses joueurs et leur puissance s'affichera ici après la prochaine mise à jour du QG.":"La région ennemie n'est pas encore connue. Un officier la renseignera dès l'annonce du SvS."}</p>`;bind();return}
 if(!en||String(en.state)!==String(st)){box.innerHTML=h+`<p class="note">Liste des joueurs de la région #${e(st)} en cours de récupération. Elle s'affichera à la prochaine mise à jour du QG (deux fois par jour).</p>`;bind();return}
 const a=stats(ou),b=stats(en),U=ou&&ou.allies||[],T=en.allies||[];
 const pct=(x,y)=>x+y>0?Math.round(x/(x+y)*1000)/10:50;
 const now=Date.now(),nx=upcoming(now-5*36e5,now+28*864e5).find(x=>x.e.id==='a-svs'),live=nx&&nx.t<=now,G=a.t100-b.t100,
  hr=t=>{const d=new Date(+t);return d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric',timeZone:'UTC'})+', '+String(d.getUTCHours()).padStart(2,'0')+'h'+String(d.getUTCMinutes()).padStart(2,'0')+' UTC'},
nm=x=>x?'['+e(x.t)+'] '+e(x.n||'')+' en tête':'';
 h+=`<div class="svx">`+qgChamp({us:{t:`<span class="srl">Région </span>#${OUR}`,s:nm(U[0]),cr:qgCrest('us','GRC',OUR)},them:{t:`<span class="srl">Région </span>#${e(st)}`,s:nm(T[0]),cr:qgCrest('them',T[0]?T[0].t:st,st)},
  seal:live?'fight':'wait',res:nx?(live?'combat en cours':'dans '+(nx.t-now>=864e5?Math.floor((nx.t-now)/864e5)+' j '+Math.floor((nx.t-now)%864e5/36e5)+' h':Math.floor((nx.t-now)/36e5)+' h '+String(Math.floor((nx.t-now)%36e5/6e4)).padStart(2,'0'))):'À venir',when:nx?hr(nx.t):'',bar:[P(a.t100),P(b.t100),'Puissance des 100 premiers',pct(a.t100||0,b.t100||0),a.t100&&b.t100?`${G>=0?'Avance de ':'Retard de '}${P(Math.abs(G))} (${(Math.abs(G)/b.t100*100).toLocaleString('fr-FR',{maximumFractionDigits:1})} %)`:''],
  pl:[['Notre plus puissant',a.top?pk(a.top.n,OUR):'—',a.top?P(a.top.p):''],['Leur plus puissant',b.top?pk(b.top.n,st):'—',b.top?(b.top.a?'['+e(b.top.a)+'] ':'')+P(b.top.p):'']]});
 if(off)h+=`<p style="margin:10px 0"><a class="primary" href="#ennemis" style="display:inline-block;text-decoration:none;padding:11px 18px;border-radius:10px">Ouvrir la salle des opérations</a></p>`;
 const same=CMP&&String(CMP.st)===String(st),cmp=same&&CMP.d;
 h+=`<h4 class="svh">Leurs forces et les nôtres</h4>${cmp?`<p class="note" style="margin:-4px 0 8px">${`Total des ${cmp.n} joueurs les plus puissants de chaque région.`} Touche un pseudo pour voir ses troupes et ses héros.</p>`:''}`
  +frHtml([['Puissance des 10 premiers',a.t10,b.t10,'top'],['Chefs à 1 Md ou plus',a.md,b.md,'md'],...(cmp?cmp.rows:[])],st);
 if(!same&&window.qgStatsCmp&&asked!==String(st)){asked=String(st);window.qgStatsCmp(OUR,st).then(d=>{CMP={st,d};if(!box.contains(document.activeElement)||!document.activeElement.matches('input,select'))render()}).catch(()=>{})}
 const mx=Math.max(1,...U.slice(0,6).map(x=>+x.p||0),...T.slice(0,6).map(x=>+x.p||0));
 const alr=(x,them)=>`<${them?'button type="button"':'div'} class="salr${them&&fAl===x.t?' on':''}"${them?` data-amap="${e(x.t)}" title="Voir où sont ses joueurs sur la carte"`:''}><span class="sat">[${e(x.t)}]</span><span class="san">${e(x.n||'')}</span><span class="sap">${P(x.p)}</span><i style="width:${Math.round((+x.p||0)/mx*100)}%"></i></${them?'button':'div'}>`;
 if(T.length)h+=`<h4 class="svh">Alliances les plus fortes</h4><p class="note" style="margin:-4px 0 8px">Touche une de leurs alliances pour voir où sont ses joueurs sur la carte. Touche un pseudo pour voir sa fiche.</p><div class="svals2"><div>${U.slice(0,6).map(x=>alr(x,0)).join('')}</div><div>${T.slice(0,6).map(x=>alr(x,1)).join('')}</div></div>`;
 const pl=(en.players||[]).map((x,i)=>({...x,r:i+1,vs:ou&&ou.players?ou.players[i]:null}));
 const q=fQ.trim().toLowerCase(),sh=pl.filter(x=>(!fAl||x.a===fAl)&&(!q||String(x.n||'').toLowerCase().includes(q)));
 h+=`<h4 class="svh">Duel rang par rang</h4><div class="svf"><label>Chercher un de leurs joueurs<input id="svQ" value="${e(fQ)}" autocomplete="off" placeholder="Pseudo"></label><label>Leur alliance<select id="svA"><option value="">Toutes</option>${[...new Set(pl.map(x=>x.a).filter(Boolean))].sort().map(t=>`<option${t===fAl?' selected':''}>${e(t)}</option>`).join('')}</select></label></div>`;
 h+=`<div class="svduel">`+(sh.length?sh.map(x=>{const v=x.vs,w=v?(v.p>=x.p?'us':'them'):'';return `<div class="sdr ${w}"><div class="sdu">${v?`<b>${pk(v.n,OUR)}</b><span>${P(v.p)}</span>`:'<span>—</span>'}</div><div class="sdk">${x.r}</div><div class="sdt"><b>${pk(x.n,st)}${x.a?` <em>[${e(x.a)}]</em>`:''}</b><span>${P(x.p)}</span></div>${v?`<div class="sdd">${w==='us'?'+':'−'}${P(Math.abs(v.p-x.p))}</div>`:''}</div>`}).join(''):`<p class="note">Aucun joueur ne correspond.</p>`)+`</div></div>`;
 h+=`<p class="note" style="margin:10px 0 0">Les 100 chefs les plus puissants de chaque région, d'après les classements publics.${(()=>{const f=v=>new Date(v).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' UTC';const a=S.ours&&S.ours.obs,b=en.obs;return a||b?' Classement mesuré : '+(a?'#'+OUR+' le '+f(a):'')+(a&&b?', ':'')+(b?'#'+e(st)+' le '+f(b):'')+'.':''})()}${S.upd?' Vérifié par le QG le '+new Date(S.upd).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' UTC.':''} Pendant le SvS, le QG vérifie toutes les 3 heures ; les classements publics sont mesurés environ une fois par jour.</p>`;
 box.innerHTML=h;bind();frRun();
}
function bind(){
 const f=document.getElementById('svF');
 if(f)f.addEventListener('submit',async ev=>{ev.preventDefault();const st=document.getElementById('svSt').value.replace(/\D/g,''),note=document.getElementById('svNote').value.trim();
  S={...S,id:'svs',state:st,note};const m=document.getElementById('svMsg');
  try{if(typeof db!=='undefined'&&db){await db.doc('evtplan/svs').set(S);m.textContent='Enregistré.'}else{localStorage.setItem('qg-evt-svs',JSON.stringify(S));m.textContent='Enregistré sur cet appareil.'}}catch{m.textContent="Échec de l'enregistrement."}render()});
 const q=document.getElementById('svQ');if(q)q.addEventListener('input',()=>{fQ=q.value;render();const n=document.getElementById('svQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 const a=document.getElementById('svA');if(a)a.addEventListener('change',()=>{fAl=a.value;render()});
 
}
// joueur.js est chargé après ce fichier
addEventListener('load',()=>render());
window.svsSet=d=>{S={...S,...d};if(!box.contains(document.activeElement)||!document.activeElement.matches('#svSt,#svNote'))render()};
window.svsRender=render;window.svsData=()=>S;
try{const v=JSON.parse(localStorage.getItem('qg-evt-svs')||'null');if(v)S={...S,...v}}catch{}
render();
}
}
