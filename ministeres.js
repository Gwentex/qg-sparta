// Planning des ministères pour la préparation du SvS.
// Le joueur envoie sa demande (accélérateurs et heures) : mindem/<uid>, lue par lui et par les officiers seulement.
// Le QG propose une répartition, un officier la corrige puis la valide : elle remplit alors les créneaux (slots), visibles de tous.
(()=>{
const $=id=>document.getElementById(id),FB=window.__FB,Q=window.__MIN,box=$('mpBox');if(!FB||!Q||!box)return;const {F,fs}=FB,{POS,slMoi,wall,ymd,dayLabel,esc,logW,CAL_W1}=Q,DAY=864e5,niv=()=>window.__QG.lvl;
// Postes utiles par jour de préparation (lundi = 0). Jour 4 : l'Éducation d'abord, puis le Vice-Président quand elle est pleine.
const J=[{k:'c',d:0,n:'Jour 1 · Construction',pos:['vp'],a:'Construction'},{k:'r',d:1,n:'Jour 2 · Recherche',pos:['vp'],a:'Recherche'},{k:'e',d:3,n:'Jour 4 · Entraînement',pos:['edu','vp'],a:'Entraînement'}];
const PN=k=>POS.find(p=>p.k===k).n,H48=Array.from({length:48},(_,i)=>String(i>>1).padStart(2,'0')+(i%2?':30':':00'));
const sid=(d,p,t)=>`${d}_${p}_${t.replace(':','')}`,fin=t=>H48[(H48.indexOf(t)+1)%48];
// Lundi de la préparation en cours ou à venir (semaine 4 du cycle) ; après le jeudi, on passe à la suivante
function semaine(){let m=wall(CAL_W1,'00:00')+((+Q.cal.shift||0)*7+21)*DAY;while(m>Date.now())m-=28*DAY;while(m+4*DAY<=Date.now())m+=28*DAY;return m}
const jour=(m,j)=>ymd(m+j.d*DAY),nb=v=>(+v||0).toLocaleString('fr-FR',{maximumFractionDigits:1});
const moi=()=>FB.who?String(FB.who.name||''):slMoi();
let dem,charge=false,all=null,prop=null,msg='',omsg='',vu='';
const libre=(d,p,t)=>!Q.slots.some(s=>s.date===d&&s.pos===p&&s.t===t);

// ---------- répartition ----------
// Les plus gros stocks d'abord. Un joueur déjà placé peut changer d'heure pour faire entrer un autre, mais ne perd jamais sa place.
function repartir(L,places){const pris={};
 const cherche=(x,vus)=>{for(const p of places){if(vus.has(p)||x.h[+p.slice(0,2)]!=='1')continue;vus.add(p);if(!pris[p]||cherche(pris[p],vus)){pris[p]=x;return true}}return false};
 const reste=[];for(const x of L)if(!cherche(x,new Set()))reste.push(x);return {pris,reste}}
function proposer(){const m=semaine(),now=Date.now(),out=[];
 for(const j of J){const d=jour(m,j),R={j,d,L:[],reste:[]};out.push(R);if(wall(d,'00:00')+DAY<=now)continue;
  const deja=new Set(Q.slots.filter(s=>s.date===d&&j.pos.includes(s.pos)).map(s=>s.name));
  let C=all.filter(x=>x[j.k]>0&&!deja.has(x.n)).sort((a,b)=>b[j.k]-a[j.k]||a.n.localeCompare(b.n));
  for(const p of j.pos){const {pris,reste}=repartir(C,H48.filter(t=>libre(d,p,t)&&wall(d,t)>now));
   for(const [t,x] of Object.entries(pris))R.L.push({t,p,n:x.n,v:x[j.k],h:x.h});C=reste}
  R.L.sort((a,b)=>j.pos.indexOf(a.p)-j.pos.indexOf(b.p)||a.t.localeCompare(b.t));R.reste=C}
 return out}

// ---------- affichage ----------
const mesCreneaux=m=>{const n=moi();return n?Q.slots.filter(s=>s.name===n&&s.date>=ymd(m)&&s.date<=ymd(m+3*DAY)&&wall(s.date,s.t)+18e5>Date.now()).sort((a,b)=>(a.date+a.t).localeCompare(b.date+b.t)):[]};
function carte(m){const x=dem||{},h=x.h||'0'.repeat(24),S=mesCreneaux(m);
 return `<div class="card mpc"><h3>Ma demande pour le SvS</h3><p class="note">Indique ce que tu as et quand tu es là. Le QG prépare le planning, puis un R4 le valide. Seuls les officiers voient ta demande.</p>
 ${S.length?`<div class="mpmy"><b>Mes créneaux</b>${S.map(s=>`<span>${dayLabel(wall(s.date,s.t))} · ${s.t} – ${fin(s.t)} UTC · <em>${PN(s.pos)}</em></span>`).join('')}</div>`:''}
 <form id="mpDem"><div class="mpg">${J.map(j=>`<label><span>${j.a}</span><small>${dayLabel(m+j.d*DAY)}</small><input id="mp_${j.k}" type="number" inputmode="decimal" min="0" max="100000" step="0.1" value="${x[j.k]?esc(x[j.k]):''}" placeholder="0"></label>`).join('')}</div>
 <p class="note">En jours d'accélérateurs. Ajoute tes accélérateurs généraux là où tu comptes les utiliser.</p>
 <button type="button" class="ghost" id="mpEsp">Reprendre depuis Mon Espace</button>
 <fieldset><legend>Mes heures possibles (UTC)</legend><div class="mph">${[...h].map((v,i)=>`<label><input type="checkbox" data-h="${i}"${v==='1'?' checked':''}><span>${String(i).padStart(2,'0')}h</span></label>`).join('')}</div><button type="button" class="ghost" id="mpTout">Toute la journée</button></fieldset>
 <div class="drow" style="justify-content:flex-start"><button type="submit" class="primary">${dem?'Mettre à jour ma demande':'Envoyer ma demande'}</button>${dem?'<button type="button" class="ghost del" id="mpDel">Retirer ma demande</button>':''}</div><p class="note" id="mpMsg" role="status">${esc(msg)}</p></form></div>`}
function officiers(m){const P=prop;
 return `<div class="card mpc"><h3>Planning proposé</h3><p class="note">Les plus gros stocks passent d'abord, à une heure où le joueur est là. Les créneaux déjà réservés ne bougent pas.</p>
 <div class="mpk"><b>${all?all.length:'…'}</b><span>demandes reçues</span></div>
 <div class="drow" style="justify-content:flex-start"><button type="button" class="${P?'ghost':'primary'}" id="mpGo"${all&&all.length?'':' disabled'}>${P?'Recalculer':'Proposer un planning'}</button><button type="button" class="ghost" id="mpAct">Actualiser</button></div>
 ${P?P.map((R,ri)=>`<section class="mpj"><h4>${R.j.n}</h4><small>${dayLabel(wall(R.d,'00:00'))}</small>${R.L.length?`<ul>${R.L.map((x,i)=>{const T=H48.filter(t=>t===x.t||(libre(R.d,x.p,t)&&!R.L.some(y=>y.p===x.p&&y.t===t)&&wall(R.d,t)>Date.now()));
  return `<li><select data-mt="${ri},${i}" aria-label="Heure">${T.map(t=>`<option value="${t}"${t===x.t?' selected':''}>${t}${x.h[+t.slice(0,2)]==='1'?'':' ⚠'}</option>`).join('')}</select><span><b translate="no">${esc(x.n)}</b><small>${PN(x.p)}</small></span><i>${nb(x.v)} j</i><button type="button" class="ghost" data-mx2="${ri},${i}" aria-label="Retirer">✕</button></li>`}).join('')}</ul>`:'<p class="note">Personne à placer.</p>'}
  ${R.reste.length?`<p class="note mpr"><b>Sans créneau :</b> ${R.reste.map(x=>`<span class="mpn"><span translate="no">${esc(x.n)}</span> <i>${nb(x[R.j.k])} j</i></span>`).join(' ')}</p>`:''}</section>`).join('')+(P.some(R=>R.L.length)?`<p class="note">⚠ = heure que le joueur n'a pas cochée.</p><button type="button" class="primary" id="mpOk">Valider et remplir les créneaux</button>`:''):''}
 <p class="note" id="mpOmsg" role="status">${esc(omsg)}</p></div>`}
function render(){if($('v-ministeres').hidden)return;const m=semaine();
 if(!moi()){box.innerHTML='';return}
 // Ne pas effacer ce que le joueur est en train de taper
 const a=document.activeElement;if(sale&&a&&$('mpDem')&&vu===String(m)){const o=$('mpPlan');if(o&&niv()>=1)o.innerHTML=officiers(m);return}
 vu=String(m);box.innerHTML=`<p class="mpt"><span>Préparation du SvS</span> · ${dayLabel(m)} – ${dayLabel(m+3*DAY)}</p><div class="mpw${niv()>=1?' two':''}">${carte(m)}${niv()>=1?`<div id="mpPlan">${officiers(m)}</div>`:''}</div>`}
let sale=false;
async function lireTout(){const sem=ymd(semaine());try{const q=await F.getDocs(F.query(F.collection(fs,'mindem'),F.where('sem','==',sem)));const M={};
  // Même joueur sur deux appareils : la demande la plus récente compte
  for(const d of q.docs){const x=d.data();if(!M[x.n]||M[x.n].at<x.at)M[x.n]=x}all=Object.values(M);omsg=''}catch{omsg='Demandes illisibles pour le moment.'}}
async function ouvrir(){if($('v-ministeres').hidden||!moi())return;const sem=ymd(semaine());if(charge!==sem){charge=sem;prop=null;
  try{const s=await F.getDoc(F.doc(fs,'mindem/'+FB.uid()));dem=s.exists()&&s.data().sem===sem?s.data():null}catch{dem=null}if(niv()>=1)await lireTout()}render()}
const lu=()=>({...Object.fromEntries(J.map(j=>[j.k,Math.max(0,Math.min(1e5,+$('mp_'+j.k).value||0))])),h:[...box.querySelectorAll('[data-h]')].map(i=>i.checked?'1':'0').join('')});
const dit=t=>{msg=t;if($('mpMsg'))$('mpMsg').textContent=t};
box.addEventListener('input',e=>{if(e.target.closest('#mpDem'))sale=true});
box.addEventListener('submit',async e=>{if(e.target.id!=='mpDem')return;e.preventDefault();const v=lu();
 if(!J.some(j=>v[j.k]>0)){dit('Indique au moins un nombre de jours.');return}if(!v.h.includes('1')){dit('Coche au moins une heure.');return}
 const id=FB.uid(),d={id,n:moi(),sem:ymd(semaine()),...v,at:Date.now()};
 try{await F.setDoc(F.doc(fs,'mindem/'+id),d);dem=d;sale=false;msg='Demande envoyée. Ton créneau apparaîtra ici une fois validé.';if(niv()>=1)await lireTout();render()}catch{dit("Échec de l'envoi. Réessaie.")}});
box.addEventListener('change',e=>{const s=e.target.closest('[data-mt]');if(!s)return;const [r,i]=s.dataset.mt.split(',');prop[r].L[i].t=s.value;render()});
box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='mpTout'){const C=[...box.querySelectorAll('[data-h]')],on=!C.every(c=>c.checked);C.forEach(c=>{c.checked=on});sale=true}
 else if(b.id==='mpEsp'){dit('Lecture de ton espace…');try{await window.ESP_LIRE();const r=window.ESPDB&&ESPDB.st&&ESPDB.st.data&&ESPDB.st.data.res||{};let n=0;for(const [k,c] of [['aco','c'],['aen','e']])if(+r[k]>0){$('mp_'+c).value=+r[k];n++}if(n)sale=true;dit(n?"Rempli depuis ton espace. Rien n'est envoyé tant que tu n'as pas validé.":"Aucun accélérateur enregistré dans Mon Espace.")}catch{dit('Ton espace ne se charge pas pour le moment.')}}
 else if(b.id==='mpDel'){try{await F.deleteDoc(F.doc(fs,'mindem/'+FB.uid()));dem=null;sale=false;msg='Demande retirée.';if(niv()>=1)await lireTout();render()}catch{dit('Échec de la suppression')}}
 else if(b.id==='mpAct'){await lireTout();render()}
 else if(b.id==='mpGo'){prop=proposer();omsg='';render()}
 else if(b.dataset.mx2){const [r,i]=b.dataset.mx2.split(',');prop[r].L.splice(i,1);render()}
 else if(b.id==='mpOk'){
  // On saute les créneaux pris depuis le calcul
  const L=prop.flatMap(R=>R.L.map(x=>({...x,d:R.d}))),ok=L.filter(x=>libre(x.d,x.p,x.t)),rate=L.length-ok.length;b.disabled=true;
  try{const w=F.writeBatch(fs),at=Date.now();for(const x of ok){const id=sid(x.d,x.p,x.t);w.set(F.doc(fs,'slots/'+id),{id,date:x.d,pos:x.p,t:x.t,name:x.n,note:'',at,_t:at})}await w.commit();
   prop=null;omsg=ok.length+' créneaux remplis.'+(rate?' '+rate+' déjà pris entre-temps : relance le calcul.':'');logW('slots/planning-svs','set',{name:ok.length+' créneaux'})}
  catch{omsg="Échec de l'enregistrement"}render()}});
window.minRender=render;
addEventListener('hashchange',()=>setTimeout(ouvrir));
(async()=>{await FB.ready;for(let i=0;i<80&&!moi();i++)await new Promise(r=>setTimeout(r,250));ouvrir()})();
window.minLvl=()=>{if(charge&&niv()>=1&&!all)lireTout().then(render);else ouvrir()};
})();
