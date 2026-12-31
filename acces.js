// Accès réservé aux membres de SPARTA : un joueur demande l'accès (pseudo), un officier valide d'un clic.
// Quand le Chef verrouille le site (meta/lock), un visiteur non validé ne voit que l'entrée : demande d'accès et candidature (recrutement).
// Le blocage réel est dans firestore.rules (fonctions member(), locked(), pub()).
(async()=>{
const FB=window.__FB;if(!FB)return;await FB.ready;
const {F,fs}=FB;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
await window.__INV?.ready;
let locked=false,my=await FB.myAccess(),reqs={},unReq=null,unMy=null;
window.__ACC={get my(){return my},get locked(){return locked},preview:()=>{showGate(false);const x=document.createElement('button');x.type='button';x.className='primary';x.textContent="Fermer l'aperçu";x.style.cssText='position:fixed;top:12px;right:12px;z-index:950';x.addEventListener('click',()=>{x.remove();refresh()});document.body.appendChild(x)}};
const isOff=()=>!!FB.who;
// Invité du SvS (invites.js) : son code ouvre trois pages, les règles de la base décident de ce qu'il lit
const inv=()=>!!(window.__INV&&window.__INV.ok);
const allowed=()=>isOff()||(my&&my.st==='ok')||inv();
// ---------- entrée (gate) ----------
const gate=document.createElement('div');gate.id='gate';gate.hidden=true;document.body.appendChild(gate);
const IDTXT="Facultatif. Si tu le donnes, le QG réclame pour toi chaque nouveau code cadeau sur le site officiel du jeu : les récompenses arrivent toutes seules dans ta boîte aux lettres du jeu, en général le jour où le code sort. Ton ID est sur ton profil dans le jeu (touche ton avatar).";
// ask = site ouvert, mais pseudo obligatoire avant d'entrer
const CANDF=`<form id="gCand" class="gform g2"><label>Pseudo<input id="cName" required maxlength="40" autocomplete="off"></label><label>ID de joueur<input id="cId" inputmode="numeric" maxlength="12"></label><label>Région actuelle<input id="cSt" inputmode="numeric" maxlength="4"></label><label>Puissance (M)<input id="cPow" type="number" min="0" step="0.1"></label><label>Fourneau<input id="cFc" maxlength="8" placeholder="FC8"></label><label>Langue(s) parlée(s)<input id="cLang" maxlength="20" placeholder="FR, EN, DE"></label><label>Message<input id="cMsg" maxlength="200"></label><label class="hp" aria-hidden="true">Site web<input id="cWeb" tabindex="-1" autocomplete="off"></label><button class="primary" type="submit">Envoyer ma candidature</button></form><p class="note" id="cOk" role="status"></p>`;
// Page publique de recrutement : https://qg-sparta.web.app/#recrutement (sans pseudo, sans accès au reste du site)
const isRec=()=>location.hash==='#recrutement';
function recHtml(){const L=window.QG_LANG||'fr';return `<div class="gbox grec"><p class="grl" translate="no">${['fr','en','de'].map(l=>`<button type="button" class="ghost" data-rl="${l}"${l===L?' aria-pressed="true"':''}>${l.toUpperCase()}</button>`).join('')}</p>
 <img class="gporte" src="img/salles/porte-1000.webp" alt="" width="1000" height="429">
 <img class="grlogo" src="img/grc-rond-256.webp" alt="">
 <h2>Rejoins [GRC] SPARTA</h2>
 <p class="grlead">Alliance n° 1 de la Région 782 dans Whiteout Survival.</p><p class="grsite" translate="no">QG GRC SPARTA</p>
 <ul class="grpts"><li>Une alliance active et internationale, qui parle français, anglais et allemand.</li><li>Des stratégies préparées pour chaque bataille : Fonderie, Canyon et SvS.</li><li>Notre propre QG en ligne pour s'organiser, avec les codes cadeaux envoyés automatiquement dans ta boîte aux lettres du jeu.</li></ul>
 <section><h3>Ma candidature</h3><p class="note">Remplis ce formulaire. Un officier te contactera dans le jeu.</p>${CANDF}</section>
 <p class="gofc">${allowed()?'<button type="button" class="ghost" id="gRecX">Voir le reste du QG</button>':'<button type="button" class="ghost" id="gRecM">Je suis déjà membre de SPARTA</button>'}</p></div>`}
const DEJA='<p class="gdeja"><button type="button" class="ghost" id="gDeja">J\'ai déjà un espace sur un autre appareil</button></p>';
const lien=c=>window.ESP_LIEN().then(()=>ESPLIEN.arrive(c)).catch(x=>console.warn('lien',x));
function gateHtml(closable,ask,rec){
 if(rec)return recHtml();
 if(ask)return `<div class="gbox gask"><img class="gporte" src="img/salles/porte-1000.webp" alt="" width="1000" height="429"><h2>Bienvenue au QG GRC SPARTA</h2>
 <p class="note">Avant d'entrer, dis-nous qui tu es. C'est à faire une seule fois sur cet appareil.</p>
 <form id="gReq" class="gform"><label>Mon pseudo dans le jeu<input id="gName" required maxlength="40" autocomplete="off" list="gMem"></label><datalist id="gMem">${memOpts()}</datalist>
 <label>Mon ID de joueur (facultatif)<input id="gId" inputmode="numeric" maxlength="12" placeholder="Ex. 95424757" pattern="[0-9]{6,12}" title="6 à 12 chiffres"></label><p class="note gidx">🎁 ${IDTXT}</p>
 <button class="primary" type="submit">Entrer dans le QG</button></form>${DEJA}
 <section><h3>Tu veux rejoindre SPARTA ?</h3><p class="note">Pas besoin d'entrer dans le QG : laisse ta candidature sur notre page de recrutement.</p><button type="button" class="ghost" id="gToRec">Poser ma candidature</button></section>
 <p class="gofc"><button type="button" class="ghost" id="gOff">Connexion officier</button></p></div>`;
 const st=my&&my.st;
 const req=st==='attente'?`<p class="gst wait">Ta demande est envoyée (pseudo : <b>${e(my.name)}</b>). Un officier va la valider. Cette page s'ouvrira toute seule.</p>${DEJA}`
  :st==='ok'?`<p class="gst ok">Ton accès est validé. Bienvenue !</p>`
  :`${st==='non'?'<p class="gst no">Ta demande a été refusée. Vérifie ton pseudo et redemande, ou parle à un officier dans le jeu.</p>':''}
   <form id="gReq" class="gform"><label>Mon pseudo dans le jeu<input id="gName" required maxlength="40" autocomplete="off" list="gMem"></label><datalist id="gMem">${memOpts()}</datalist><label>Mon ID de joueur (facultatif)<input id="gId" inputmode="numeric" maxlength="12"></label><p class="note gidx">🎁 ${IDTXT}</p><button class="primary" type="submit">Demander l'accès</button></form>${DEJA}
   <p class="note">Un officier vérifie dans le jeu que c'est bien toi, puis valide. Ensuite, c'est bon pour toujours sur cet appareil.</p>`;
 return `<div class="gbox">${closable?'<button type="button" class="ghost gx" id="gClose" aria-label="Fermer">✕</button>':''}
 <img class="gporte" src="img/salles/porte-1000.webp" alt="" width="1000" height="429">
 <h2>QG GRC SPARTA</h2>
 ${closable?'':'<p class="note">Le QG GRC SPARTA est réservé aux membres de l\'alliance.</p>'}
 <section><h3>Je suis membre de SPARTA</h3>${req}</section>
 ${closable?'':`<section><h3>Je veux rejoindre SPARTA</h3><p class="note">Région 782, alliance n° 1 de la région. Laisse ta candidature, un officier te contactera dans le jeu.</p>
 ${CANDF}</section>
 <p class="gofc"><button type="button" class="ghost" id="gOff">Connexion officier</button></p>`}</div>`;
}
function memOpts(){try{return window.__QG.members.filter(m=>!m._del).map(m=>`<option value="${e(m.name)}">`).join('')}catch{return ''}}
let gateOpen=false;
let asking=false,recOn=false;
function showGate(closable,ask,rec){asking=!!ask;recOn=!!rec;gate.innerHTML=gateHtml(closable,ask,rec);gate.hidden=false;gate.className=closable?'closable':rec?'rec':ask?'ask':'';document.documentElement.classList.remove('recpre');document.body.classList.toggle('gated',!closable);gateOpen=true;bindGate()}
function hideGate(){asking=false;recOn=false;document.documentElement.classList.remove('recpre');gate.hidden=true;document.body.classList.remove('gated');gateOpen=false}
function bindGate(){
 const r=$('gReq');if(r)r.addEventListener('submit',async ev=>{ev.preventDefault();const n=$('gName').value.trim();if(!n)return;r.querySelector('button').disabled=true;try{localStorage.setItem('qg-pseudo',n.slice(0,40))}catch{};const gid=$('gId').value.replace(/\D/g,'').slice(0,12);try{localStorage.setItem('qg-entry',JSON.stringify({n:n.slice(0,40),id:gid}))}catch{};const wasAsk=asking;try{await FB.reqAccess(n,gid);my=await FB.myAccess();watchMy()}catch{if(!wasAsk)alertMsg(r,"L'envoi a échoué. Réessaie dans un moment.")}if(wasAsk){hideGate();refresh()}else refresh(true)});
 const c=$('gCand');if(c)c.addEventListener('submit',async ev=>{ev.preventDefault();if($('cWeb').value){c.reset();return}let u;try{u=FB.auth.currentUser||(await F.signInAnonymously(FB.auth)).user}catch{$('cOk').textContent="L'envoi a échoué. Réessaie dans un moment.";return}const id='w'+u.uid;
  if(localStorage.getItem('qg-cand')){$('cOk').textContent='Ta candidature est déjà envoyée. Un officier te contactera dans le jeu.';return}
  try{await F.setDoc(F.doc(fs,'recrues/'+id),{id,name:$('cName').value.trim().slice(0,40),pid:$('cId').value.replace(/\D/g,'').slice(0,12),state:$('cSt').value.replace(/\D/g,'').slice(0,4),power:String($('cPow').value||'').slice(0,10),fc:$('cFc').value.trim().toUpperCase().slice(0,8),lang:$('cLang').value.trim().slice(0,20),note:$('cMsg').value.trim().slice(0,200),status:'Candidature',src:'web',at:Date.now()});c.reset();localStorage.setItem('qg-cand','1');$('cOk').textContent='Candidature envoyée. Merci !'}catch{$('cOk').textContent=localStorage.getItem('qg-cand')?'Ta candidature est déjà envoyée. Un officier te contactera dans le jeu.':"L'envoi a échoué. Réessaie dans un moment."}});
 const o=$('gOff');if(o)o.addEventListener('click',()=>{$('loMsg').textContent='';$('loCode').value='';$('loDlg').showModal()});
 const dj=$('gDeja');if(dj)dj.addEventListener('click',()=>lien());
 const x=$('gClose');if(x)x.addEventListener('click',hideGate);
 const tr=$('gToRec');if(tr)tr.addEventListener('click',()=>{location.hash='#recrutement'});
 const rm=$('gRecM');if(rm)rm.addEventListener('click',()=>{history.replaceState(null,'',location.pathname+location.search+'#planning');hideGate();refresh();dispatchEvent(new HashChangeEvent('hashchange'))});
 const rx=$('gRecX');if(rx)rx.addEventListener('click',()=>{location.hash='#planning'});
 gate.querySelectorAll('[data-rl]').forEach(b=>b.addEventListener('click',()=>{const l=b.dataset.rl;try{localStorage.setItem('qg-lang',l)}catch{}const u=new URL(location.href);u.searchParams.set('lang',l);location.replace(u.href);setTimeout(()=>location.reload(),50)}));
}
function alertMsg(form,t){let p=form.querySelector('.gerr');if(!p){p=document.createElement('p');p.className='gerr';form.appendChild(p)}p.textContent=t}
const needName=()=>!isOff()&&!my&&!entry()&&!inv();
function entry(){try{return JSON.parse(localStorage.getItem('qg-entry')||'null')}catch{return null}}
function refresh(keep){
 if(isRec()){if(!gateOpen||!recOn)showGate(false,false,true);badge();return}
 if(recOn)hideGate();
 if(!locked&&needName()){if(!gateOpen||!asking)showGate(false,true);badge();return}
 if(asking&&!needName()){hideGate()}
 if(locked&&!allowed()){if(!gateOpen||gate.classList.contains('closable')||keep)showGate(false)}
 else if(gateOpen&&!gate.classList.contains('closable'))hideGate();
 else if(gateOpen&&keep)showGate(true);
 badge();
}
function watchMy(){if(unMy||!FB.uid())return;unMy=F.onSnapshot(F.doc(fs,'acces/'+FB.uid()),s=>{const was=my&&my.st;my=s.exists()?s.data():null;if(my&&my.name)try{localStorage.setItem('qg-pseudo',String(my.name).slice(0,40))}catch{};if(my&&my.st==='ok'&&was!=='ok'&&locked)location.reload();refresh(gateOpen)},()=>{})}
if(FB.uid())watchMy();
{const en=entry();if(en&&!my&&!isOff())FB.reqAccess(en.n,en.id).then(async()=>{my=await FB.myAccess();watchMy();badge()}).catch(()=>{})}
// QR code ou lien d'un autre appareil (#lien=CODE) : le code disparaît tout de suite de l'adresse
const parLien=()=>{const m=/^#lien=([A-Z2-9]{10})$/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+location.search);lien(m[1])};
addEventListener('hashchange',()=>{refresh();parLien()});parLien();
// Fermeture programmée (meta/lock.from) : le site se ferme tout seul à l'heure dite ; un bandeau prévient avant
let lockFrom=0,lockT=null;
function lockCalc(){const was=locked;locked=lockOn||(lockFrom>0&&Date.now()>=lockFrom);if(was!==locked){refresh();renderAdm()}warn()}
let lockOn=false;
F.onSnapshot(F.doc(fs,'meta/lock'),s=>{const d=s.exists()?s.data():{};lockOn=d.on===true;lockFrom=+d.from||0;locked=lockOn||(lockFrom>0&&Date.now()>=lockFrom);clearTimeout(lockT);if(lockFrom>Date.now()&&lockFrom-Date.now()<864e5)lockT=setTimeout(()=>{lockCalc();setTimeout(()=>location.reload(),1500)},lockFrom-Date.now()+500);refresh();renderAdm();warn()},()=>{});
const hm=t=>{const d=new Date(t);return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')+' UTC'};
const dayTxt=t=>{const d=new Date(t),n=new Date();return d.toISOString().slice(0,10)===n.toISOString().slice(0,10)?"aujourd'hui":'le '+d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'})};
function warn(){let w=$('lockWarn');const soon=!locked&&lockFrom>Date.now();if(!soon||isRec()){if(w)w.remove();return}
 if(!w){w=document.createElement('div');w.id='lockWarn';w.setAttribute('role','status');document.body.prepend(w);w.addEventListener('click',ev=>{if(ev.target.closest('[data-lwgo]'))showGate(true);if(ev.target.closest('[data-lwx]')){w.classList.toggle('mini');try{sessionStorage.setItem('qg-lwmini',w.classList.contains('mini')?'1':'')}catch{}}})}
 const st=my&&my.st,off=isOff(),ok=st==='ok',left=lockFrom-Date.now(),hh=Math.floor(left/36e5),mn=Math.floor(left%36e5/6e4);
 const cd=hh>0?hh+' h '+String(mn).padStart(2,'0'):mn+' min';
 const home=!location.hash||location.hash==='#planning';let mini=false;try{mini=sessionStorage.getItem('qg-lwmini')==='1'}catch{}
 w.className=(ok?'lwok':off?'lwoff':'')+(mini||!home?' mini':'');
 const key=[st,off,cd,hm(lockFrom),w.className].join('|');if(w._k===key)return;w._k=key;
 if(ok&&!off){w.innerHTML=`<div class="lwh"><span class="lwi" aria-hidden="true">✅</span><div><span class="lwt"><span>Ton accès est validé : tu gardes le QG après la fermeture au public de</span> <b>${hm(lockFrom)}</b><span>.</span></span></div></div>`;return}
 const s1=!!(st==='attente'||st==='ok'),s2=st==='ok';
 w.innerHTML=`<div class="lwh"><span class="lwi" aria-hidden="true">🔒</span><div class="lwx"><span class="lwt"><span>Le QG ferme au public à</span> <b>${hm(lockFrom)}</b> <span>${dayTxt(lockFrom)}</span></span> <span class="lwc"><span>dans</span> <b>${cd}</b></span>
  <p><span>Après cette heure, seuls les membres de SPARTA validés par un officier pourront voir le QG. Fais-le maintenant, c'est rapide :</span></p></div>
  ${s1?'':`<button type="button" class="primary" data-lwgo>Demander mon accès</button>`}<button type="button" class="ghost lwm" data-lwx aria-label="Réduire ou ouvrir">${mini||!home?'▾':'▴'}</button></div>
  <ol class="lws">
   <li class="${s1?'done':'now'}"><i>${s1?'✓':'1'}</i><span>${s1?'Demande envoyée':'Clique sur « Demander mon accès »'}</span><small>${s1?(my&&my.name?'Pseudo : '+e(my.name):''):'Ou sur « Mon accès au QG », en haut de la page.'}</small></li>
   <li class="${s1?'done':''}"><i>${s1?'✓':'2'}</i><span>Écris ton pseudo exactement comme dans le jeu</span><small>Ajoute ton ID de joueur si tu veux recevoir les codes cadeaux tout seuls.</small></li>
   <li class="${s1?'now':''}"><i>3</i><span>Un officier (R4 ou R5) valide ta demande</span><small>${s1?'Préviens un R4 dans le chat de l\'alliance pour aller plus vite.':'Il vérifie dans le jeu que c\'est bien toi.'}</small></li>
  </ol>
  <p class="lwn">Sans validation, après la fermeture, tu verras seulement l'écran de demande d'accès et la page de recrutement. Tu pourras toujours demander l'accès, et le QG s'ouvrira dès qu'un officier t'aura validé. La validation vaut pour cet appareil.</p>
  ${off?'<p class="lwn lwp">Aperçu officier : c\'est ce que voient les joueurs non validés. Toi, tu gardes ton accès.</p>':''}`}
addEventListener('hashchange',()=>{const w=$('lockWarn');if(w)w._k='';warn()});
setInterval(warn,60000);
// ---------- bouton dans la barre (site encore ouvert) ----------
// Sur téléphone, le bouton d'accès est dans le menu : tant que l'accès n'est pas validé, un gros bouton reste visible sous le nom du QG
function quick(){const ok=isOff()||!!(my&&my.st==='ok');document.documentElement.dataset.acc=ok?'ok':'';try{localStorage.setItem('qg-accok',ok?'ok':'')}catch{}const q=$('accQuick'),t=my&&my.st==='attente'?'Accès membre : en attente':'Mon accès au QG';if(q&&q._t!==t){q._t=t;q.textContent=t}}
function badge(){quick();const b=$('offBar');if(!b||isOff())return;let a=$('accBtn');if(!a){a=document.createElement('button');a.type='button';a.className='ghost';a.id='accBtn';a.addEventListener('click',()=>showGate(true));b.prepend(a)}
 a.textContent=my&&my.st==='ok'?'Membre du QG ✓':my&&my.st==='attente'?'Accès membre : en attente':'Mon accès au QG';a.disabled=false;a.title=my&&my.st==='ok'?'Ton accès, et la demande de code officier pour les R4':''}
const obs=new MutationObserver(()=>{if(!$('accBtn'))badge()});const ob=$('offBar');if(ob)obs.observe(ob,{childList:true});
badge();
// ---------- Admin : demandes d'accès ----------
const adm=$('accPanel');
function renderAdm(){if(!adm)return;adm.hidden=!isOff();if(!isOff())return;
 const L=Object.values(reqs),P=L.filter(r=>r.st==='attente').sort((a,b)=>a.at-b.at),OK=L.filter(r=>r.st==='ok').sort((a,b)=>a.name.localeCompare(b.name)),NO=L.filter(r=>r.st==='non');
 const chef=!!FB.adm,fmt=t=>t?new Date(t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' UTC':'';
 const known=n=>{try{return window.__QG.members.some(m=>m.name.toLowerCase()===String(n).toLowerCase())}catch{return false}};
 const row=(r,btns)=>`<tr><td><b>${e(r.name)}</b>${known(r.name)?' <span class="note">· dans la liste des membres</span>':' <span class="gwarn">· pseudo absent de la liste</span>'}${r.mid?` <span class="note">ID ${e(r.mid)}</span>`:''}${r.by==='appareil'?' <span class="note">· appareil ajouté par QR code</span>':''}</td><td class="note">${fmt(r.at)}</td><td style="text-align:right;white-space:nowrap">${btns}</td></tr>`;
 adm.innerHTML=`<h3>Accès des membres</h3>
 <p class="note" style="margin-top:0">Chaque joueur demande l'accès depuis le site avec son pseudo. Vérifie dans le jeu que c'est bien lui avant de valider.</p>
 ${chef?`<label class="chk lockchk"><input type="checkbox" id="accLock"${locked?' checked':''}> <b>Site réservé aux membres validés</b> <span class="note">(sinon, ouvert à tous)</span></label> <button type="button" class="ghost" id="accPrev">Voir ce que voit un visiteur</button><p class="note" id="accLockN">${locked?'Le site est fermé : sans validation, on ne voit que la demande d\'accès et la candidature.':`Le site est encore ouvert.${lockFrom>Date.now()?` <b>Fermeture programmée à ${hm(lockFrom)} ${dayTxt(lockFrom)}.</b> <button type="button" class="ghost" id="accUnsch">Annuler la fermeture programmée</button>`:''} ${OK.length} membre${OK.length>1?'s':''} validé${OK.length>1?'s':''} pour l'instant : attends que la plupart aient demandé l'accès avant de fermer.`}</p>`:`<p class="note">${locked?'Site réservé aux membres validés.':'Site encore ouvert à tous.'}</p>`}
 <h4>En attente (${P.length})</h4>${P.length?`<table class="livet"><tbody>${P.map(r=>row(r,`<button type="button" class="primary" data-acc="${e(r.uid)}" data-st="ok">Valider</button> <button type="button" class="ghost" data-acc="${e(r.uid)}" data-st="non">Refuser</button>`)).join('')}</tbody></table>`:'<p class="empty">Aucune demande.</p>'}
 <details><summary>Membres validés (${OK.length})</summary>${OK.length?`<table class="livet"><tbody>${OK.map(r=>row(r,`<button type="button" class="ghost" data-acc="${e(r.uid)}" data-st="non">Retirer l'accès</button>`)).join('')}</tbody></table>`:'<p class="empty">Personne pour l\'instant.</p>'}</details>
 ${NO.length?`<details><summary>Refusés ou retirés (${NO.length})</summary><table class="livet"><tbody>${NO.map(r=>row(r,`<button type="button" class="ghost" data-acc="${e(r.uid)}" data-st="ok">Valider</button>`)).join('')}</tbody></table></details>`:''}`;
 const us=$('accUnsch');if(us)us.addEventListener('click',async()=>{us.disabled=true;try{await FB.setLock(false)}catch{us.disabled=false}});
 const lk=$('accLock');if(lk)lk.addEventListener('change',async()=>{if(lk.checked&&!confirmLock(OK.length)){lk.checked=false;return}try{await FB.setLock(lk.checked)}catch{lk.checked=!lk.checked;$('accLockN').textContent="Échec : les règles de la base ne sont peut-être pas encore publiées."}});
 const pv=$('accPrev');if(pv)pv.addEventListener('click',()=>window.__ACC.preview());
 adm.querySelectorAll('[data-acc]').forEach(b=>b.addEventListener('click',async()=>{b.disabled=true;try{await FB.setAccess(b.dataset.acc,b.dataset.st,(reqs[b.dataset.acc]||{}).name)}catch{b.disabled=false;b.textContent='Échec'}}));
}
function confirmLock(n){const p=$('accLockN');if(p&&p.dataset.ask!=='1'){p.dataset.ask='1';p.innerHTML=`<b>Sûr ?</b> Seuls les ${n} membres validés et les officiers verront le site. Coche encore une fois pour confirmer.`;return false}return true}
function startAdm(){if(!isOff()||unReq)return;unReq=F.onSnapshot(F.collection(fs,'acces'),q=>{reqs={};q.docs.forEach(d=>{reqs[d.id]=d.data()});renderAdm();const t=$('navAdmin');if(t)t.dataset.pending=Object.values(reqs).filter(r=>r.st==='attente').length||''},()=>{if(adm)adm.innerHTML='<h3>Accès des membres</h3><p class="note">Lecture impossible : les règles de la base ne sont pas encore publiées.</p>'})}
startAdm();renderAdm();
})();
