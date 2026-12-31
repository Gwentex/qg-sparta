// Historique des connexions au QG : une fiche connex/<id> par visite, lisible par l'Admin seul (pas l'Aide admin, ni le Chef d'alliance, ni les R4).
// La restriction est dans firestore.rules (owner()). Les noms y sont vérifiés aussi : pseudo de la demande d'accès, ou nom de l'officier connecté.
// Une visite se termine après 30 minutes sans activité. Pas d'adresse IP ni de position. Gardé 90 jours.
(async()=>{
const FB=window.__FB;if(!FB)return;await FB.ready;
const {F,fs}=FB,MIN=6e4,PAUSE=30*MIN,GARDE=90*864e5;
// ---------- enregistrement ----------
const ua=navigator.userAgent;
const sys=/iPhone|iPod/.test(ua)?'iPhone':/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/CrOS/.test(ua)?'Chromebook':/Mac/.test(ua)?'Mac':/Linux/.test(ua)?'Linux':'Autre';
const nav=/Edg/.test(ua)?'Edge':/SamsungBrowser/.test(ua)?'Samsung Internet':/OPR|Opera/.test(ua)?'Opera':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Autre';
const lire=()=>{try{return JSON.parse(localStorage.getItem('qg-cx')||'null')}catch{return null}},garder=v=>{try{localStorage.setItem('qg-cx',JSON.stringify(v))}catch{}};
const page=()=>((location.hash||'#planning').slice(1).match(/^[a-z0-9-]{1,20}/)||['planning'])[0];
let ecrit=0,acc,enCours=false;
async function note(force){
 const uid=FB.uid();if(!uid||enCours)return;enCours=true;
 try{
  // __ACC (acces.js) suit la demande d'accès en direct ; tant qu'il n'est pas chargé, une seule lecture
  if(!window.__ACC&&acc===undefined)acc=await FB.myAccess();
  const a=window.__ACC?window.__ACC.my:acc,w=FB.who,now=Date.now(),o=w?String(w.name||''):'';
  let v=lire(),neuf=!v||v.uid!==uid||v.o!==o||now-v.at>PAUSE||now<v.at;
  if(neuf)v={id:now.toString(36)+Math.random().toString(36).slice(2,10),uid,o,s:now,pg:[]};
  const p=page(),np=!v.pg.includes(p)&&v.pg.length<20;if(np)v.pg.push(p);
  v.at=now;garder(v);
  if(!(neuf||np||force||now-ecrit>10*MIN))return;
  ecrit=now;
  await F.setDoc(F.doc(fs,'connex/'+v.id),{id:v.id,uid,n:a?String(a.name||''):'',st:a?String(a.st||''):'',o,r:w?String(w.role||''):'',s:v.s,at:now,pg:v.pg,sys,nav,app:matchMedia('(display-mode:standalone)').matches,lg:String(window.QG_LANG||'fr').slice(0,5)});
 }catch{}finally{enCours=false}}
const vu=()=>document.visibilityState==='visible';
if(vu())note();
setInterval(()=>{if(vu())note()},MIN);
addEventListener('hashchange',()=>setTimeout(note,400));
document.addEventListener('visibilitychange',()=>{if(vu())note();else if(Date.now()-ecrit>30000)note(true)});
// ---------- page de l'Admin ----------
const pan=document.getElementById('cxPanel'),box=document.getElementById('cxBox');if(!pan||!box)return;
const moi=()=>!!FB.who&&FB.who.role==='chef';
const PG={planning:'Planning',evts:'Événements',batailles:'Batailles',codes:'Codes cadeaux',compte:'Mon compte',espace:'Mon Espace',experts:'Guide des experts',calculs:'Calculateur de points',ministeres:'Ministères',membres:'Membres',etat:'Région 782',liens:'Liens utiles',admin:'Admin',recrutement:'Recrutement',ennemis:'Ennemis'};
const RO={chef:'Admin',aide:'Aide admin',ca:"Chef d'alliance",r4:'Officier R4'},ST={ok:'Membre validé',attente:'Accès en attente',non:'Accès refusé ou retiré'};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const jour=t=>new Date(t).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}),heure=t=>new Date(t).toISOString().slice(11,16);
const court=t=>new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short',timeZone:'UTC'})+' à '+heure(t);
const duree=ms=>{const m=Math.round(ms/MIN);return m<1?"moins d'1 min":m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')};
const qui=d=>d.o||d.n||'Visiteur sans pseudo',titre=d=>d.o?(RO[d.r]||'Officier'):ST[d.st]||"Sans demande d'accès";
const MAX=500;let L=[],plein=false,mode='v',charge=0;
async function lireTout(){
 const n=++charge;box.innerHTML='<p class="note">Lecture…</p>';
 try{const q=await F.getDocs(F.query(F.collection(fs,'connex'),F.where('s','>',Date.now()-$('cxJ').value*864e5),F.orderBy('s','desc'),F.limit(MAX)));
  if(n!==charge)return;L=q.docs.map(d=>d.data());plein=L.length>=MAX;dessine()}
 catch{if(n===charge)box.innerHTML='<p class="note">Lecture impossible pour le moment.</p>'}}
function dessine(){
 const t=$('cxQ').value.trim().toLowerCase(),R=L.filter(d=>!t||qui(d).toLowerCase().includes(t)||String(d.n).toLowerCase().includes(t));
 const gens=new Map();for(const d of R){const k=d.o?'o'+d.o:d.n?'n'+d.n:'u'+d.uid;(gens.get(k)||gens.set(k,[]).get(k)).push(d)}
 const nom=d=>`<b>${e(qui(d))}</b><br><span class="note">${e(titre(d))}</span>`,app=d=>e(d.sys)+`<br><span class="note">${e(d.nav)}${d.app?', installé':''} · ${e(String(d.lg).toUpperCase())}</span>`;
 let h=`<p class="note" style="margin:0 0 10px">${R.length} visite${R.length>1?'s':''} · ${gens.size} personne${gens.size>1?'s':''}${plein?` · seules les ${MAX} visites les plus récentes sont affichées`:''}</p>`;
 if(!R.length)h+='<p class="empty">Aucune connexion sur cette période.</p>';
 else if(mode==='v'){let j='';h+='<div class="scroll"><table class="livet"><thead><tr><th>Heure (UTC)</th><th>Qui</th><th>Durée</th><th>Appareil</th><th>Pages ouvertes</th></tr></thead><tbody>'+R.map(d=>{const x=jour(d.s),t=x!==j?`<tr><td colspan="5"><b>${e(x)}</b></td></tr>`:'';j=x;
   return t+`<tr><td>${heure(d.s)}</td><td>${nom(d)}</td><td style="white-space:nowrap">${duree(d.at-d.s)}</td><td>${app(d)}</td><td>${(d.pg||[]).map(p=>e(PG[p]||p)).join(', ')}</td></tr>`}).join('')+'</tbody></table></div>'}
 else h+='<div class="scroll"><table class="livet"><thead><tr><th>Qui</th><th>Visites</th><th>Dernière visite (UTC)</th><th>Temps total</th><th>Appareils</th></tr></thead><tbody>'+[...gens.values()].map(v=>`<tr><td>${nom(v[0])}</td><td>${v.length}</td><td>${court(v[0].s)}</td><td style="white-space:nowrap">${duree(v.reduce((a,d)=>a+d.at-d.s,0))}</td><td>${e([...new Set(v.map(d=>d.sys))].join(', '))}</td></tr>`).join('')+'</tbody></table></div>';
 box.innerHTML=h}
// Les visites de plus de 90 jours sont effacées quand l'Admin ouvre la page
async function menage(){try{const q=await F.getDocs(F.query(F.collection(fs,'connex'),F.where('s','<',Date.now()-GARDE),F.limit(300)));for(const d of q.docs)await F.deleteDoc(F.doc(fs,'connex/'+d.id))}catch{}}
let ouvert=false,propre=false;
function voir(){const ici=moi()&&location.hash==='#admin';pan.hidden=!moi();if(ici&&!ouvert){lireTout();if(!propre){propre=true;menage()}}ouvert=ici}
$('cxJ').addEventListener('change',lireTout);$('cxR').addEventListener('click',lireTout);$('cxQ').addEventListener('input',dessine);
$('cxM').addEventListener('change',()=>{mode=$('cxM').value;dessine()});
voir();addEventListener('hashchange',voir);
})();
