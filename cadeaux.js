// Mon compte > Mes cadeaux : historique des codes cadeaux échangés automatiquement pour le joueur.
// Données : data/cadeaux.json (copie de /mnt/project-files/gift-codes/history.json, mise à jour à chaque envoi), classé par ID de joueur.
(()=>{
const $=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RES={ok:['Reçu dans ta boîte aux lettres','ok'],deja:['Déjà échangé par toi','info'],type:['Code du même type déjà utilisé','info'],expire:['Code expiré','no'],limite:['Plus de place sur ce code','no'],nonvip:['Réservé à un niveau VIP plus haut','no']};
const tabs=$('pcTabs');if(!tabs)return;
const btn=document.createElement('button');btn.type='button';btn.id='pcGiftB';btn.setAttribute('aria-pressed','false');btn.textContent='🎁 Mes cadeaux';tabs.prepend(btn);
const box=document.createElement('div');box.id='pcGift';box.className='card';box.hidden=true;tabs.after(box);
const calc=tabs.nextElementSibling&&tabs.parentElement.querySelector('#pcIn')?tabs.parentElement.querySelector('#pcIn').closest('.calc'):null;
let H=null;
const load=async()=>{if(H)return H;try{H=await (await fetch('data/cadeaux.json?v='+Math.floor(Date.now()/6e5))).json()}catch{H={players:{}}}return H};
function myId(){try{const en=JSON.parse(localStorage.getItem('qg-gid')||localStorage.getItem('qg-entry')||'null');const v=typeof en==='string'?en:en&&en.id;if(v)return String(v)}catch{}
 try{const a=window.__ACC&&window.__ACC.my;if(a&&a.mid&&/^\d{6,12}$/.test(a.mid))return a.mid}catch{}
 try{const w=window.__FB&&window.__FB.who,m=w&&window.__QG&&window.__QG.members.find(x=>x.id===w.mid);if(m&&m.pid)return String(m.pid)}catch{}return ''}
const dt=s=>{const d=new Date(String(s).replace(/Z?$/,'Z'));return isNaN(d)?e(s):d.toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC'};
async function render(){const h=await load(),id=myId(),p=id&&h.players&&h.players[id];
 const ok=p?p.log.filter(x=>x.res==='ok').length:0;
 box.innerHTML=`<h3>Mes cadeaux reçus automatiquement</h3>
 <p class="note" style="margin:4px 0 12px">Les joueurs inscrits sur le site avec leur ID reçoivent les cadeaux automatiquement dans leur boîte aux lettres du jeu. Voici les codes que le QG a échangés pour toi.</p>
 <form id="pgF" class="pgf"><label>Mon ID de joueur<input id="pgId" inputmode="numeric" maxlength="12" value="${e(id)}" placeholder="Ex. 95424757"></label><button class="ghost" type="submit">Afficher</button></form>
 ${!id?'<p class="gst">Donne ton ID ci-dessus pour voir tes cadeaux. Tu le trouves sur ton profil dans le jeu (touche ton avatar).</p>'
 :!p?`<p class="gst">Aucun envoi pour l'ID ${e(id)} pour le moment. Ton ID sera ajouté au prochain envoi, dès qu'un nouveau code sort.</p>`
 :`<div class="pgsum"><b>${ok}</b><span>cadeau${ok>1?'x':''} reçu${ok>1?'s':''} · ${e(p.name)}${p.state?' · Région '+e(p.state):''}</span></div>
 <table class="pgt"><thead><tr><th>Date</th><th>Code</th><th>Résultat</th></tr></thead><tbody>${p.log.slice().reverse().map(x=>{const r=RES[x.res]||[x.res,'info'];return `<tr><td>${dt(x.at)}</td><td><b>${e(x.code)}</b></td><td><span class="pgr ${r[1]}">${e(r[0])}</span></td></tr>`}).join('')}</tbody></table>`}`;
 box.querySelector('#pgF').addEventListener('submit',ev=>{ev.preventDefault();const v=box.querySelector('#pgId').value.replace(/\D/g,'').slice(0,12);try{localStorage.setItem('qg-gid',JSON.stringify(v))}catch{}render()})}
function show(on){btn.setAttribute('aria-pressed',on?'true':'false');box.hidden=!on;if(calc)calc.hidden=!!on;if(calc)calc.style.display=on?'none':'';if(on){tabs.querySelectorAll('[data-pc]').forEach(b=>b.setAttribute('aria-pressed','false'));render()}}
btn.addEventListener('click',()=>show(true));
tabs.addEventListener('click',ev=>{if(ev.target.closest('[data-pc]'))show(false)});
if(location.hash==='#cadeaux'){const t=setInterval(()=>{if(window.__QG){clearInterval(t)}},200)}
window.qgGifts=()=>show(true);
})();
