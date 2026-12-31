// « En ligne maintenant » (page Membres) : les membres validés voient les pseudos des joueurs connectés, sans autre détail.
// Collection à part, enligne/<uid> {n, at} : ni page, ni appareil, ni durée. Les règles vérifient le pseudo et ne laissent lire que les passages récents.
// Le détail (presence, connex) reste réservé à l'Admin.
(async()=>{
const FB=window.__FB;if(!FB)return;await FB.ready;
const {F,fs}=FB,box=document.getElementById('enLigne'),MIN=6e4,DUREE=5*MIN;
const moi=()=>{const a=window.__ACC&&window.__ACC.my;return FB.who?String(FB.who.name||''):a&&a.st==='ok'?String(a.name||''):''};
const vu=()=>document.visibilityState==='visible';
let dit=0,lu=0,noms=null;
async function signale(){const n=moi(),u=FB.uid();if(!n||!u||!vu()||Date.now()-dit<4*MIN-5000)return;dit=Date.now();
 try{await F.setDoc(F.doc(fs,'enligne/'+u),{n,at:dit})}catch{}}
function dessine(){if(!box)return;box.hidden=!noms;if(!noms)return;
 box.innerHTML='<h3>En ligne maintenant</h3><p class="enl"></p>';const p=box.lastChild;
 if(!noms.length){p.className='note';p.textContent='Personne en ce moment.';return}
 for(const n of noms){const s=document.createElement('span');s.className='enlp';s.translate=false;s.textContent=n;p.appendChild(s)}}
// Lecture seulement quand la page Membres est affichée, au plus une fois par minute (quota gratuit de Firestore)
async function lis(){if(!box||location.hash!=='#membres'||!vu()||!moi()||Date.now()-lu<MIN-2000)return;lu=Date.now();
 try{await signale();const t=Date.now()-DUREE,q=await F.getDocs(F.query(F.collection(fs,'enligne'),F.where('at','>',t),F.limit(100)));
  noms=[...new Set(q.docs.map(d=>String(d.data().n)))].sort((a,b)=>a.localeCompare(b));dessine()}catch{noms=null;dessine()}}
const tour=()=>{signale();lis()};
// __ACC (acces.js) arrive un peu après
for(let i=0;i<60&&!window.__ACC&&!FB.who;i++)await new Promise(r=>setTimeout(r,250));
tour();setInterval(()=>{signale();if(Date.now()-lu>3*MIN)lis()},MIN);addEventListener('hashchange',tour);document.addEventListener('visibilitychange',tour);
})();
