// Demande de code officier par un R4, depuis le site.
// Le R4 choisit son pseudo et envoie la demande (offreq/<uid>). L'Admin ou l'Aide admin l'accepte dans Admin :
// le code est créé (newOfficer, rôle r4) et déposé dans la demande, lisible seulement par l'appareil qui a demandé.
// Cet appareil affiche le code, connecte le R4, puis efface la demande (le code n'y reste pas).
(async()=>{
const FB=window.__FB;if(!FB)return;await FB.ready;const {F,fs}=FB;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const mems=()=>{try{return window.__QG.members.filter(m=>!m._del&&!m.left)}catch{return []}};
let mine=null,unMine=null;
async function uid(){return (FB.auth.currentUser||(await F.signInAnonymously(FB.auth)).user).uid}
function watchMine(){if(unMine||!FB.uid())return;unMine=F.onSnapshot(F.doc(fs,'offreq/'+FB.uid()),s=>{mine=s.exists()?s.data():null;paint();if(mine&&mine.st==='ok'&&mine.code)showCode()},()=>{})}
if(!FB.who&&FB.uid())watchMine();
// ---------- côté R4 : section dans la fenêtre d'entrée / d'accès ----------
function sec(){if(FB.who)return '';const st=mine&&mine.st;
 if(st==='attente')return `<p class="gst wait">Demande de code officier envoyée pour <b>${e(mine.name)}</b>. L'Admin ou l'Aide admin va la valider : le code s'affichera ici tout seul, sur cet appareil.</p>`;
 if(st==='non')return `<p class="gst no">Ta demande de code officier a été refusée. Parles-en à l'Admin dans le jeu.</p><button type="button" class="ghost" id="orAgain">Refaire une demande</button>`;
 if(st==='ok')return `<p class="gst ok">Ton code officier est prêt.</p><button type="button" class="primary" id="orShow">Voir mon code</button>`;
 return `<button type="button" class="ghost" id="orOpen">Je suis R4 : demander mon code officier</button>
 <form id="orForm" class="gform" hidden><label>Mon pseudo dans le jeu (R4)<input id="orName" required maxlength="40" autocomplete="off" list="orMem"></label><datalist id="orMem">${mems().filter(m=>m.rank==='R4').map(m=>`<option value="${e(m.name)}">`).join('')}</datalist><button class="primary" type="submit">Envoyer ma demande de code</button><p class="note">L'Admin ou l'Aide admin vérifie que tu es bien R4, puis valide. Ton code s'affiche alors sur cet appareil.</p></form>`}
function paint(){const g=$('gate');if(!g||g.hidden||g.classList.contains('rec'))return;const box=g.querySelector('.gbox');if(!box)return;let s=box.querySelector('#orSec');
 if(FB.who){if(s)s.remove();return}
 if(!s){s=document.createElement('section');s.id='orSec';const ofc=box.querySelector('.gofc');ofc?box.insertBefore(s,ofc):box.appendChild(s)}
 s.innerHTML=`<h3>Officier R4</h3><p class="note">Les R4 peuvent avoir un code officier pour gérer la Fonderie, les batailles, les membres et les codes cadeaux sur le site.</p>${sec()}`;bindSec(s)}
function bindSec(s){const o=s.querySelector('#orOpen');if(o)o.addEventListener('click',()=>{s.querySelector('#orForm').hidden=false;o.hidden=true;s.querySelector('#orName').focus()});
 const a=s.querySelector('#orAgain');if(a)a.addEventListener('click',async()=>{try{await F.deleteDoc(F.doc(fs,'offreq/'+FB.uid()))}catch{}mine=null;paint()});
 const v=s.querySelector('#orShow');if(v)v.addEventListener('click',showCode);
 const f=s.querySelector('#orForm');if(f)f.addEventListener('submit',async ev=>{ev.preventDefault();const n=s.querySelector('#orName').value.trim().slice(0,40);if(!n)return;f.querySelector('button').disabled=true;
  const m=mems().find(x=>x.name.toLowerCase()===n.toLowerCase());
  try{const u=await uid();await F.setDoc(F.doc(fs,'offreq/'+u),{uid:u,name:n,mid:m?String(m.id).slice(0,40):'',st:'attente',at:Date.now()});watchMine()}catch{f.querySelector('button').disabled=false;let p=f.querySelector('.gerr');if(!p){p=document.createElement('p');p.className='gerr';f.appendChild(p)}p.textContent="L'envoi a échoué. Réessaie dans un moment."}})}
new MutationObserver(()=>{const g=$('gate');if(g&&!g.hidden&&!g.classList.contains('rec')&&!g.querySelector('#orSec'))paint()}).observe(document.body,{childList:true,subtree:true});
// code reçu : on l'affiche une fois, on connecte, puis on efface la demande
let shown=false;
function showCode(){if(shown||!mine||!mine.code)return;shown=true;let d=$('orDlg');if(!d){d=document.createElement('dialog');d.id='orDlg';d.className='pldlg';document.body.appendChild(d)}
 d.innerHTML=`<div class="plb"><h2>Ton code officier</h2><p>Bienvenue <b>${e(mine.name)}</b>. Voici ton code personnel :</p><p class="orcode"><code>${e(mine.code)}</code> <button type="button" class="ghost" id="orCp">Copier</button></p><p class="note">Note-le bien et ne le donne à personne : il te connecte comme officier sur tous tes appareils (bouton « Connexion officier »). Il ne sera plus affiché ensuite.</p><div class="tools"><button type="button" class="primary" id="orGo">Me connecter maintenant</button></div><p class="gerr" id="orErr"></p></div>`;
 d.showModal();d.querySelector('#orCp').addEventListener('click',ev=>navigator.clipboard?.writeText(mine.code).then(()=>{ev.target.textContent='Copié'}).catch(()=>{}));
 d.querySelector('#orGo').addEventListener('click',async()=>{const w=await FB.login(mine.code);if(!w){d.querySelector('#orErr').textContent="Connexion impossible. Le code a peut-être été désactivé : parles-en à l'Admin.";return}try{await F.deleteDoc(F.doc(fs,'offreq/'+FB.uid()))}catch{}location.reload()})}
// ---------- côté Admin / Aide admin ----------
let reqs={},unAll=null;
function adm(){let p=$('offReqPanel');const a=$('accPanel');if(!a)return null;if(!p){p=document.createElement('div');p.id='offReqPanel';p.className='card';a.after(p)}return p}
function render(){const p=adm();if(!p)return;p.hidden=!FB.adm;if(!FB.adm)return;const L=Object.values(reqs).filter(r=>r.st==='attente').sort((a,b)=>a.at-b.at);
 const fmt=t=>t?new Date(t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' UTC':'';
 const rk=r=>{const m=mems().find(x=>x.id===r.mid)||mems().find(x=>x.name.toLowerCase()===String(r.name).toLowerCase());return m?(m.rank==='R4'?'<span class="note">· R4 dans la liste des membres</span>':`<span class="gwarn">· rang ${e(m.rank||'?')} dans la liste</span>`):'<span class="gwarn">· pseudo absent de la liste des membres</span>'};
 p.innerHTML=`<h3>Demandes de code officier (${L.length})</h3><p class="note" style="margin-top:0">Un R4 demande son code depuis le site. Vérifie dans le jeu que c'est bien lui. « Accepter » crée un code Officier R4 et l'affiche sur son appareil uniquement.</p>
 ${L.length?`<table class="livet"><tbody>${L.map(r=>`<tr><td><b>${e(r.name)}</b> ${rk(r)}</td><td class="note">${fmt(r.at)}</td><td style="text-align:right;white-space:nowrap"><button type="button" class="primary" data-or="${e(r.uid)}" data-st="ok">Accepter</button> <button type="button" class="ghost" data-or="${e(r.uid)}" data-st="non">Refuser</button></td></tr>`).join('')}</tbody></table>`:'<p class="empty">Aucune demande.</p>'}`;
 p.querySelectorAll('[data-or]').forEach(b=>b.addEventListener('click',async()=>{const r=reqs[b.dataset.or];if(!r)return;b.disabled=true;
  try{if(b.dataset.st==='ok'){const m=mems().find(x=>x.id===r.mid)||mems().find(x=>x.name.toLowerCase()===String(r.name).toLowerCase());const code=await FB.newOfficer(m?m.name:r.name,m?m.id:'', 'r4');await F.setDoc(F.doc(fs,'offreq/'+r.uid),{st:'ok',code,by:FB.who?'o_'+FB.who.oid:'',dt:Date.now()},{merge:true})}
   else await F.setDoc(F.doc(fs,'offreq/'+r.uid),{st:'non',by:FB.who?'o_'+FB.who.oid:'',dt:Date.now()},{merge:true})}catch(err){b.disabled=false;b.textContent='Échec'}}))}
if(FB.adm){unAll=F.onSnapshot(F.collection(fs,'offreq'),q=>{reqs={};q.docs.forEach(d=>{reqs[d.id]=d.data()});render();const t=$('navAdmin');if(t){const n=Object.values(reqs).filter(r=>r.st==='attente').length;if(n)t.dataset.pending=(+t.dataset.pending||0)+n}},()=>{const p=adm();if(p)p.innerHTML='<h3>Demandes de code officier</h3><p class="note">Lecture impossible : les règles de la base ne sont pas encore publiées.</p>'});render()}
})();
