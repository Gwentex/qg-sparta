// Mon compte > Mes cadeaux : historique des codes cadeaux échangés automatiquement pour le joueur.
// Données : Firestore gifts/<ID de joueur> {name,state,log:[{code,at,res}]}, écrit par les officiers (envois automatiques).
(()=>{
const $=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RES={ok:['Reçu dans ta boîte aux lettres','ok'],deja:['Déjà échangé par toi','info'],type:['Code du même type déjà utilisé','info'],expire:['Code expiré','no'],limite:['Plus de place sur ce code','no'],nonvip:['Réservé à un niveau VIP plus haut','no']};
const tabs=$('pcTabs');if(!tabs)return;
const btn=document.createElement('button');btn.type='button';btn.id='pcGiftB';btn.setAttribute('aria-pressed','false');btn.textContent='🎁 Mes cadeaux';tabs.prepend(btn);
const box=document.createElement('div');box.id='pcGift';box.className='card';box.hidden=true;tabs.after(box);
const calc=tabs.nextElementSibling&&tabs.parentElement.querySelector('#pcIn')?tabs.parentElement.querySelector('#pcIn').closest('.calc'):null;
// Qui voit quoi (règles Firestore gifts/<ID>) : l'Admin et l'Aide admin voient tout ; un joueur voit le sien une fois son accès validé
// par un officier (ID donné à l'entrée) ; un officier voit celui du joueur auquel son code est lié.
const FB=()=>window.__FB;
const dt=s=>{const d=new Date(String(s).replace(/Z?$/,'Z'));return isNaN(d)?e(s):d.toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC'};
const offPid=()=>{try{const w=FB().who,m=w&&window.__QG.members.find(x=>x.id===w.mid);return m&&m.pid?String(m.pid):''}catch{return ''}};
let pick='';
async function get(id){const {F,fs}=FB();try{const s=await F.getDoc(F.doc(fs,'gifts/'+id));return s.exists()?s.data():null}catch{return undefined}}
async function list(){const {F,fs}=FB();try{const q=await F.getDocs(F.collection(fs,'gifts'));return q.docs.map(d=>({id:d.id,...d.data()}))}catch{return []}}
const head=`<h3>Mes cadeaux reçus automatiquement</h3><p class="note" style="margin:4px 0 12px">Les joueurs inscrits sur le site avec leur ID reçoivent les cadeaux automatiquement dans leur boîte aux lettres du jeu. Ici, chacun ne voit que son propre historique (l'Admin et l'Aide admin voient ceux de tous).</p>`;
function table(id,p){if(p===undefined)return '<p class="gst no">Lecture impossible pour le moment. Réessaie plus tard.</p>';if(!p)return `<p class="gst">Aucun envoi pour l'ID ${e(id)} pour le moment. Ton ID sera ajouté au prochain envoi, dès qu'un nouveau code sort.</p>`;
 const L=p.log||[],ok=L.filter(x=>x.res==='ok').length;
 return `<div class="pgsum"><b>${ok}</b><span>cadeau${ok>1?'x':''} reçu${ok>1?'s':''} · ${e(p.name||'')} · ID ${e(id)}${p.state?' · Région '+e(p.state):''}</span></div>
 <table class="pgt"><thead><tr><th>Date</th><th>Code</th><th>Résultat</th></tr></thead><tbody>${L.slice().sort((a,b)=>String(b.at).localeCompare(String(a.at))).map(x=>{const r=RES[x.res]||[x.res,'info'];return `<tr><td>${dt(x.at)}</td><td><b>${e(x.code)}</b></td><td><span class="pgr ${r[1]}">${e(r[0])}</span></td></tr>`}).join('')}</tbody></table>`}
async function render(){box.innerHTML=head+'<p class="note">Chargement…</p>';const fb=FB();if(!fb){box.innerHTML=head+'<p class="gst">Indisponible.</p>';return}await fb.ready;
 if(fb.adm){const all=await list();const id=pick||offPid()||(all[0]&&all[0].id)||'';
  box.innerHTML=head+`<form id="pgF" class="pgf"><label>Joueur<select id="pgSel">${all.sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(p=>`<option value="${e(p.id)}"${p.id===id?' selected':''}>${e(p.name)} · ${e(p.id)}</option>`).join('')}</select></label></form>`+(id?table(id,all.find(p=>p.id===id)||null):'<p class="gst">Aucun historique pour le moment.</p>');
  box.querySelector('#pgSel')&&box.querySelector('#pgSel').addEventListener('change',ev=>{pick=ev.target.value;render()});return}
 if(fb.who){const id=offPid();box.innerHTML=head+(id?table(id,await get(id)):'<p class="gst">Ton code officier n\'est lié à aucun ID de joueur. Demande à l\'Admin de compléter ta fiche dans Membres.</p>');return}
 let t=0;while(!window.__ACC&&t++<40)await new Promise(r=>setTimeout(r,150));const my=window.__ACC&&window.__ACC.my;
 if(!my){box.innerHTML=head+'<p class="gst">Entre d\'abord sur le site avec ton pseudo (et ton ID) : ton historique apparaîtra ici une fois ton accès validé.</p>';return}
 if(my.st!=='ok'){box.innerHTML=head+`<p class="gst wait">Ton historique s'affichera ici dès qu'un officier aura validé ton accès (il vérifie que c'est bien toi, ${e(my.name)}).</p>`;return}
 if(!my.mid){box.innerHTML=head+`<p class="gst">Tu n'as pas encore donné ton ID de joueur. Ajoute-le pour recevoir les cadeaux automatiquement (une seule fois, tu ne pourras plus le changer).</p><form id="pgF" class="pgf"><label>Mon ID de joueur<input id="pgId" inputmode="numeric" maxlength="12" placeholder="Ex. 95424757" required pattern="[0-9]{6,12}"></label><button class="primary" type="submit">Enregistrer mon ID</button></form><p class="gerr" id="pgErr"></p>`;
  box.querySelector('#pgF').addEventListener('submit',async ev=>{ev.preventDefault();const v=box.querySelector('#pgId').value.replace(/\D/g,'').slice(0,12);if(v.length<6)return;const {F,fs}=fb;try{await F.setDoc(F.doc(fs,'acces/'+fb.uid()),{mid:v},{merge:true});my.mid=v;render()}catch{box.querySelector('#pgErr').textContent="L'enregistrement a échoué. Réessaie dans un moment."}});return}
 box.innerHTML=head+table(my.mid,await get(my.mid))}
function show(on){btn.setAttribute('aria-pressed',on?'true':'false');box.hidden=!on;if(calc)calc.hidden=!!on;if(calc)calc.style.display=on?'none':'';if(on){tabs.querySelectorAll('[data-pc]').forEach(b=>b.setAttribute('aria-pressed','false'));render()}}
btn.addEventListener('click',()=>show(true));
tabs.addEventListener('click',ev=>{if(ev.target.closest('[data-pc]'))show(false)});
window.qgGifts=()=>show(true);
})();
