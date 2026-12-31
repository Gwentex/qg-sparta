// Qui est sur le site en ce moment (onglet Admin, visible de l'Admin seul, pas de l'Aide admin ; règles Firestore : presence lisible par owner()).
// Chaque appareil écrit presence/<id> toutes les 2 minutes tant que la page est affichée.
(async()=>{
const FB=window.__FB;if(!FB)return;await FB.ready;
const {F,fs}=FB;
let pid=localStorage.getItem('qg-pid');if(!pid){pid='v'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{localStorage.setItem('qg-pid',pid)}catch{}}
const pseudo=()=>{try{return (localStorage.getItem('qg-pseudo')||'').slice(0,40)}catch{return ''}};
document.addEventListener('submit',e=>{const i=e.target.querySelector('#fsName,#bsName');if(i&&i.value.trim())try{localStorage.setItem('qg-pseudo',i.value.trim().slice(0,40))}catch{}},true);
let last=0;
async function beat(force){if(document.visibilityState!=='visible')return;const now=Date.now();if(!force&&now-last<20000)return;last=now;const w=FB.who;
 try{await F.setDoc(F.doc(fs,'presence/'+pid),{id:pid,n:pseudo(),o:w?String(w.name||'').slice(0,40):'',r:w?w.role:'',p:(location.hash||'#planning').slice(1,20),m:matchMedia('(max-width:760px)').matches,at:now})}catch{}}
beat(true);setInterval(()=>beat(true),120000);
document.addEventListener('visibilitychange',()=>beat(false));addEventListener('hashchange',()=>beat(false));
// Panneau du Chef
const box=document.getElementById('liveBox');if(!box)return;
const PG={planning:'Planning',evts:'Événements',batailles:'Batailles',codes:'Codes cadeaux',compte:'Mon compte',experts:'Guide des experts',calculs:'Calculateur de points',ministeres:'Ministères',membres:'Membres',etat:'Région 782',liens:'Liens utiles',admin:'Admin'};
let docs={},un=null;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function draw(){const now=Date.now(),L=Object.values(docs).filter(d=>now-d.at<5*60000).sort((a,b)=>(b.r?1:0)-(a.r?1:0)||b.at-a.at),day=Object.values(docs).filter(d=>now-d.at<864e5).length;
 const ago=t=>{const s=Math.round((now-t)/1000);return s<60?"à l'instant":'il y a '+Math.round(s/60)+' min'};
 box.innerHTML=`<p class="note" style="margin:0 0 10px"><b style="color:var(--ember);font-size:20px">${L.length}</b> en ligne maintenant · ${day} appareil${day>1?'s':''} venu${day>1?'s':''} en 24 h</p>`+(L.length?`<div class="scroll"><table class="livet"><thead><tr><th>Qui</th><th>Page</th><th>Appareil</th><th>Vu</th></tr></thead><tbody>${L.map(d=>`<tr><td>${d.o?`<b>${e(d.o)}</b> <span class="note">${d.r==='chef'?'Admin':d.r==='aide'?'Aide admin':'Officier'}</span>`:d.n?`${e(d.n)} <span class="note">joueur (pseudo déclaré)</span>`:'<span class="note">Visiteur sans pseudo</span>'}${d.id===pid?' <span class="note">(toi)</span>':''}</td><td>${e(PG[d.p]||d.p)}</td><td>${d.m?'Téléphone':'Ordinateur'}</td><td>${ago(d.at)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Personne en ce moment.</p>')
  +`<p class="note" style="margin:8px 0 0">Les officiers apparaissent avec leur nom. Un joueur apparaît avec son pseudo dès qu'il a demandé l'accès au site ou s'est inscrit à une bataille sur cet appareil. Sinon, il apparaît comme visiteur sans pseudo.</p>`;}
// Lu seulement quand le Chef est sur la page Admin, et seulement les appareils vus dans les dernières 24 h (quota gratuit de Firestore).
let tick=null;
function start(){const chef=!!FB.who&&FB.who.role==='chef';document.getElementById('livePanel').hidden=!chef;const here=location.hash==='#admin';
 if(!chef||!here){if(un){un();un=null;clearInterval(tick)}return}if(un)return;
 const q0=F.query?F.query(F.collection(fs,'presence'),F.where('at','>',Date.now()-864e5)):F.collection(fs,'presence');
 un=F.onSnapshot(q0,q=>{docs={};q.docs.forEach(d=>{docs[d.id]=d.data()});draw()},()=>{box.innerHTML='<p class="note">Lecture impossible pour le moment.</p>'});
 tick=setInterval(draw,30000);}
start();addEventListener('hashchange',start);
})();
