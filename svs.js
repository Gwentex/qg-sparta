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
function render(){
 const off=isOff(),st=S.state,en=S.enemy,ou=S.ours;
 let h=`<h3>Adversaire du SvS</h3>`;
 h+=off?`<form id="svF" class="g3" style="align-items:end;margin:8px 0 6px"><label>Région ennemie<input id="svSt" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="Ex. 815" value="${e(st)}"></label><label>Remarque<input id="svNote" maxlength="140" placeholder="Ex. alliance à surveiller" value="${e(S.note)}"></label><div><button class="primary" type="submit">Enregistrer</button> <span class="note" id="svMsg"></span></div></form>`
  :(st?`<p class="note" style="margin:4px 0 8px">Région ennemie : <b>#${e(st)}</b>${S.note?' · '+e(S.note):''}</p>`:'');
 if(!st){box.innerHTML=h+`<p class="note">${off?"Indique le numéro de la région ennemie : la liste de ses joueurs et leur puissance s'affichera ici après la prochaine mise à jour du QG.":"La région ennemie n'est pas encore connue. Un officier la renseignera dès l'annonce du SvS."}</p>`;bind();return}
 if(!en||String(en.state)!==String(st)){box.innerHTML=h+`<p class="note">Liste des joueurs de la région #${e(st)} en cours de récupération. Elle s'affichera à la prochaine mise à jour du QG (deux fois par jour).</p>`;bind();return}
 const a=stats(ou),b=stats(en),U=ou&&ou.allies||[],T=en.allies||[];
 const pct=(x,y)=>x+y>0?Math.round(x/(x+y)*1000)/10:50;
 const bar=(lbl,x,y,fmt=P)=>{const w=x>y?'us':y>x?'them':'';return `<div class="sbar"><div class="sbl"><b class="${w==='us'?'w':''}">${fmt(x)}</b><span>${lbl}</span><b class="${w==='them'?'w':''}">${fmt(y)}</b></div><div class="sbt"><i style="width:${pct(+x||0,+y||0)}%"></i></div></div>`};
 const now=Date.now(),nx=upcoming(now-5*36e5,now+28*864e5).find(x=>x.e.id==='a-svs'),live=nx&&nx.t<=now,G=a.t100-b.t100,
  hr=t=>{const d=new Date(+t);return d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric',timeZone:'UTC'})+', '+String(d.getUTCHours()).padStart(2,'0')+'h'+String(d.getUTCMinutes()).padStart(2,'0')+' UTC'},
nm=x=>x?'['+e(x.t)+'] '+e(x.n||'')+' en tête':'';
 h+=`<div class="svx">`+qgChamp({sc:'svs',us:{t:`<span class="srl">Région </span>#${OUR}`,s:nm(U[0]),cr:qgCrest('us','GRC',OUR)},them:{t:`<span class="srl">Région </span>#${e(st)}`,s:nm(T[0]),cr:qgCrest('them',T[0]?T[0].t:st,st)},
  seal:live?'fight':'wait',res:nx?(live?'combat en cours':'dans '+(nx.t-now>=864e5?Math.floor((nx.t-now)/864e5)+' j '+Math.floor((nx.t-now)%864e5/36e5)+' h':Math.floor((nx.t-now)/36e5)+' h '+String(Math.floor((nx.t-now)%36e5/6e4)).padStart(2,'0'))):'À venir',when:nx?hr(nx.t):'',bar:[P(a.t100),P(b.t100),'Puissance des 100 premiers',pct(a.t100||0,b.t100||0),a.t100&&b.t100?`${G>=0?'Avance de ':'Retard de '}${P(Math.abs(G))} (${(Math.abs(G)/b.t100*100).toLocaleString('fr-FR',{maximumFractionDigits:1})} %)`:''],
  pl:[['Notre plus puissant',a.top?pk(a.top.n,OUR):'—',a.top?P(a.top.p):''],['Leur plus puissant',b.top?pk(b.top.n,st):'—',b.top?(b.top.a?'['+e(b.top.a)+'] ':'')+P(b.top.p):'']]})+`</div>`;
 if(off)h+=`<p style="margin:10px 0"><a class="primary" href="#ennemis" style="display:inline-block;text-decoration:none;padding:11px 18px;border-radius:10px">Ouvrir la salle des opérations</a></p>`;
 h+=`<div class="svbars">${bar('Puissance des 10 premiers',a.t10,b.t10)}${bar('Chefs à 1 Md ou plus',a.md,b.md,v=>v==null?'—':String(v))}</div>`;
 if(CMP&&String(CMP.st)===String(st))h+=CMP.d?`<h4 class="svh">Leurs forces et les nôtres</h4><p class="note" style="margin:-4px 0 8px">${`Total des ${CMP.d.n} joueurs les plus puissants de chaque région.`} Touche un pseudo pour voir ses troupes et ses héros.</p><div class="svbars">${CMP.d.rows.map(([l,x,y])=>bar(l,x,y)).join('')}</div>`:'';
 else if(window.qgStatsCmp&&asked!==String(st)){asked=String(st);window.qgStatsCmp(OUR,st).then(d=>{CMP={st,d};if(!box.contains(document.activeElement)||!document.activeElement.matches('input,select'))render()}).catch(()=>{})}
 const mx=Math.max(1,...U.slice(0,6).map(x=>+x.p||0),...T.slice(0,6).map(x=>+x.p||0));
 const alr=(x,them)=>`<${them?'button type="button"':'div'} class="salr${them&&fAl===x.t?' on':''}"${them?` data-amap="${e(x.t)}" title="Voir où sont ses joueurs sur la carte"`:''}><span class="sat">[${e(x.t)}]</span><span class="san">${e(x.n||'')}</span><span class="sap">${P(x.p)}</span><i style="width:${Math.round((+x.p||0)/mx*100)}%"></i></${them?'button':'div'}>`;
 if(T.length)h+=`<h4 class="svh">Alliances les plus fortes</h4><p class="note" style="margin:-4px 0 8px">Touche une de leurs alliances pour voir où sont ses joueurs sur la carte. Touche un pseudo pour voir sa fiche.</p><div class="svals2"><div>${U.slice(0,6).map(x=>alr(x,0)).join('')}</div><div>${T.slice(0,6).map(x=>alr(x,1)).join('')}</div></div>`;
 const pl=(en.players||[]).map((x,i)=>({...x,r:i+1,vs:ou&&ou.players?ou.players[i]:null}));
 const q=fQ.trim().toLowerCase(),sh=pl.filter(x=>(!fAl||x.a===fAl)&&(!q||String(x.n||'').toLowerCase().includes(q)));
 h+=`<h4 class="svh">Duel rang par rang</h4><div class="svf"><label>Chercher un de leurs joueurs<input id="svQ" value="${e(fQ)}" autocomplete="off" placeholder="Pseudo"></label><label>Leur alliance<select id="svA"><option value="">Toutes</option>${[...new Set(pl.map(x=>x.a).filter(Boolean))].sort().map(t=>`<option${t===fAl?' selected':''}>${e(t)}</option>`).join('')}</select></label></div>`;
 h+=`<div class="svduel">`+(sh.length?sh.map(x=>{const v=x.vs,w=v?(v.p>=x.p?'us':'them'):'';return `<div class="sdr ${w}"><div class="sdu">${v?`<b>${pk(v.n,OUR)}</b><span>${P(v.p)}</span>`:'<span>—</span>'}</div><div class="sdk">${x.r}</div><div class="sdt"><b>${pk(x.n,st)}${x.a?` <em>[${e(x.a)}]</em>`:''}</b><span>${P(x.p)}</span></div>${v?`<div class="sdd">${w==='us'?'+':'−'}${P(Math.abs(v.p-x.p))}</div>`:''}</div>`}).join(''):`<p class="note">Aucun joueur ne correspond.</p>`)+`</div></div>`;
 h+=`<p class="note" style="margin:10px 0 0">Les 100 chefs les plus puissants de chaque région, d'après les classements publics.${(()=>{const f=v=>new Date(v).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' UTC';const a=S.ours&&S.ours.obs,b=en.obs;return a||b?' Classement mesuré : '+(a?'#'+OUR+' le '+f(a):'')+(a&&b?', ':'')+(b?'#'+e(st)+' le '+f(b):'')+'.':''})()}${S.upd?' Vérifié par le QG le '+new Date(S.upd).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' UTC.':''} Pendant le SvS, le QG vérifie toutes les 3 heures ; les classements publics sont mesurés environ une fois par jour.</p>`;
 box.innerHTML=h;bind();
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
