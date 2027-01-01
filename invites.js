// Invités du SvS : un joueur de la région hors de SPARTA entre avec un code personnel, lié à son pseudo.
// Il voit trois pages (SvS, État 782, Ennemis) du début de la préparation à la fin de la bataille du château, puis tout se referme.
// Le blocage réel est dans firestore.rules (guest()) : ce fichier ne fait que l'affichage et la gestion des codes.
(()=>{
const FB=window.__FB,$=id=>document.getElementById(id),SK='qg-inv',MAXAPP=2;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const INV=window.__INV={ok:false,st:'',d:null,ready:Promise.resolve()};
if(!FB)return;
const {F,fs}=FB,LOC={fr:'fr-FR',en:'en-GB',de:'de-DE'}[window.QG_LANG]||'fr-FR';
const quand=(t,l=LOC)=>new Date(t).toLocaleString(l,{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC';
const norme=v=>{const s=String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^SVS/,'');return /^[A-HJ-NP-Z2-9]{8}$/.test(s)?'SVS-'+s.slice(0,4)+'-'+s.slice(4):''};
const lire=()=>{try{return localStorage.getItem(SK)||''}catch{return ''}},poser=v=>{try{v?localStorage.setItem(SK,v):localStorage.removeItem(SK)}catch{}};
const etat=(d,uid)=>!d?'inconnu':!d.actif?'coupe':Date.now()>=d.fin?'fini':!(d.app||[]).includes(uid)?'libere':Date.now()<d.deb?'avant':'ok';
const css=document.createElement('style');css.textContent=`
html[data-inv] nav.tabs a:not([data-v=batailles]):not([data-v=etat]):not([data-v=ennemis]),html[data-inv] #tMore,html[data-inv] #accBtn,html[data-inv] #accQuick,html[data-inv] #vxBtn,html[data-inv] #offBar,html[data-inv] #hdrStats,html[data-inv] #lockWarn,html[data-inv] #sync,
html[data-inv] #v-batailles>*:not(#bBody),html[data-inv] #bBody>*:not(#svsEn):not(#chMap):not(#rallye),html[data-inv] #stTabs [data-st=rec],html[data-inv] #st-rec,html[data-inv] #st-map>.calc,html[data-inv] #st-time label,html[data-inv] #st-time label+.note{display:none!important}
html[data-inv] #v-etat .xhero p,#invErr:empty{display:none}html[data-inv] .tbar{grid-template-columns:repeat(3,minmax(0,1fr))!important}
html[data-inv] #navEnn[hidden]{display:flex!important}
#invBar{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:16px 0;padding:10px 14px;border:1px solid rgba(255,176,102,.45);border-radius:12px;background:rgba(255,176,102,.1);font-size:15px;line-height:1.4}#invBar span{flex:1 1 240px}
#invCode{text-transform:uppercase;letter-spacing:.06em}#invSec .gform{margin-top:8px}
.ivl{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}.ivl li{border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:grid;gap:8px}.ivl .a,.ivl .b{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}.ivl code{font-size:17px;letter-spacing:.05em;padding:3px 9px;border-radius:7px;background:#110b07;border:1px solid rgba(201,163,91,.5)}.ivl .b button{min-height:40px}
.ivs{font:700 13px Barlow,sans-serif;padding:3px 10px;border-radius:9px;background:#4b3120;color:#ffe2c2}.ivs.ok{background:#1f4d2b;color:#c9f7d3}.ivs.no{background:#5a2019;color:#ffd3cb}
#ivF{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:10px}#ivF label{flex:1 1 220px}`;
document.head.appendChild(css);
// ---------- côté invité ----------
async function entrer(saisie){
 const code=norme(saisie);if(!code)return "Ce code n'a pas la bonne forme. Exemple : SVS-AB23-CD45.";
 try{const u=FB.auth.currentUser||(await F.signInAnonymously(FB.auth)).user,r=F.doc(fs,'invites/'+code),s=await F.getDoc(r),d=s.exists()?s.data():null;
  if(!d)return 'Code inconnu. Vérifie-le avec l\'officier qui te l\'a donné.';
  if(!d.actif)return 'Ce code a été coupé par un officier.';
  if(Date.now()>=d.fin)return 'Ce code est périmé : le SvS est terminé.';
  if(!d.app.includes(u.uid)){if(d.app.length>=MAXAPP)return 'Ce code est déjà utilisé sur 2 appareils. Demande à un officier de les libérer.';
   const b=F.writeBatch(fs);b.set(r,{app:[...d.app,u.uid]},{merge:true});b.set(F.doc(fs,'invsess/'+u.uid),{code,at:Date.now()});await b.commit()}
  poser(code);history.replaceState(null,'',location.pathname+location.search+'#batailles');location.reload();return ''}
 catch(x){console.warn('invité',x&&x.message);return "L'entrée a échoué. Réessaie dans un moment."}}
const PAGES=['batailles','etat','ennemis'];
function garde(){if(!INV.ok||location.hash==='#recrutement')return;const h=location.hash.slice(1);if(!PAGES.includes(h)){history.replaceState(null,'','#batailles');route()}
 if(location.hash==='#batailles'&&__QG.curBv!=='chateau')document.querySelector('#bTabs [data-bv=chateau]').click()}
function ouvrir(d,uid,code){INV.ok=true;document.documentElement.dataset.inv='1';
 document.querySelectorAll('nav.tabs a[data-v=batailles] span').forEach(s=>s.textContent='SvS');
 // Téléphone : la barre du bas n'a pas État 782 ni Ennemis d'origine
 const tb=document.querySelector('nav.tabs .tbar');if(tb)for(const v of ['etat','ennemis']){const a=document.querySelector('#tAll a[data-v='+v+']').cloneNode(true);a.removeAttribute('id');a.hidden=false;a.classList.remove('grp');tb.querySelector('#tMore')?tb.insertBefore(a,tb.querySelector('#tMore')):tb.appendChild(a)}
 const hs=$('hdrStats');if(hs&&hs.previousElementSibling)hs.previousElementSibling.textContent='QG GRC SPARTA · '+({en:'State',de:'Staat'}[window.QG_LANG]||'Région')+' 782';
 const bar=document.createElement('div');bar.id='invBar';bar.innerHTML=`<span><span>Accès invité :</span> <b translate="no">${e(d.n)}</b><br><span>Ouvert jusqu'au</span> <b>${e(quand(d.fin))}</b></span><button type="button" class="ghost" id="invQuit">Quitter</button>`;
 document.querySelector('main').prepend(bar);$('invQuit').addEventListener('click',()=>{poser('');location.reload()});
 const doc=(id,f)=>FB.listen(F.doc(fs,'evtplan/'+id),s=>{if(s.exists()&&!s.data()._del)f(s.data())},()=>{});
 doc('svs',x=>window.svsSet&&svsSet(x));doc('chpts',x=>window.chmapSet&&chmapSet(x));doc('chrz',x=>window.chmapRz&&chmapRz(x));if(window.chmapRender)chmapRender();doc('smap',x=>window.smapSet&&smapSet(x));doc('state',x=>setStAge(x));doc('occ',x=>{if(window.smapOcc)smapOcc(x);if(window.fortsSet)fortsSet(x)});
 // Code coupé, supprimé ou appareil libéré : la page se referme tout de suite
 F.onSnapshot(F.doc(fs,'invites/'+code),s=>{if(!s.metadata.fromCache&&etat(s.exists()?s.data():null,uid)!=='ok')location.reload()},()=>{});
 setTimeout(()=>location.reload(),Math.max(1000,d.fin-Date.now()+500));
 addEventListener('hashchange',()=>garde());garde();if(window.qgEnnemis)qgEnnemis()}
INV.ready=(async()=>{const code=lire();if(!code)return;await FB.ready;if(FB.who)return;const uid=FB.uid();if(!uid){INV.st='libere';return}
 const acc=await FB.myAccess();if(acc&&acc.st==='ok'){poser('');return}
 try{const s=await F.getDoc(F.doc(fs,'invites/'+code));INV.d=s.exists()?s.data():null;INV.st=etat(INV.d,uid);
  if(INV.st==='ok')ouvrir(INV.d,uid,code);else if(INV.st==='avant')setTimeout(()=>location.reload(),Math.max(1000,INV.d.deb-Date.now()+500))}
 catch(x){console.warn('invité',x&&x.message)}})();
// Section dans l'écran d'entrée, à côté de la demande d'accès (acces.js n'est pas modifié pour ça)
const MSG={inconnu:"Ton code d'invité n'existe plus. Demande-en un autre à un officier de SPARTA.",coupe:'Ton accès invité a été coupé par un officier.',fini:'Le SvS est terminé : ton accès invité est fermé. Merci pour ton aide !',libere:'Cet appareil a été déconnecté. Entre ton code à nouveau.'};
function section(){const g=$('gate');if(!g||g.hidden||INV.ok||FB.who||g.classList.contains('rec')||g.classList.contains('closable')||$('invSec'))return;const box=g.querySelector('.gbox');if(!box)return;
 const s=document.createElement('section');s.id='invSec';const st=INV.st;
 s.innerHTML='<h3>Je suis invité pour le SvS</h3>'+(st==='avant'?`<p class="gst wait"><span>Ton code est enregistré. La page s'ouvrira toute seule :</span> <b>${e(quand(INV.d.deb))}</b></p>`:
  `${MSG[st]?`<p class="gst no">${MSG[st]}</p>`:''}<p class="note">Un officier de SPARTA t'a donné un code personnel. Il ouvre les pages SvS, État 782 et Ennemis jusqu'à la fin du SvS.</p><form id="invF" class="gform"><label>Mon code d'invité<input id="invCode" required maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SVS-XXXX-XXXX"></label><button class="primary" type="submit">Entrer avec mon code</button><p class="gerr" id="invErr" role="alert"></p></form>`);
 const o=box.querySelector('section');o?o.after(s):box.appendChild(s);
 const f=$('invF');if(f)f.addEventListener('submit',async ev=>{ev.preventDefault();const b=f.querySelector('button');b.disabled=true;$('invErr').textContent=await entrer($('invCode').value);b.disabled=false})}
new MutationObserver(section).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
// Lien envoyé par l'officier (#invite=CODE) : le code quitte tout de suite l'adresse
const parLien=async()=>{const m=/^#invite=([\w-]{8,20})$/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+location.search);await FB.ready;if(FB.who)return;const a=await FB.myAccess();if(a&&a.st==='ok')return;
 const err=await entrer(m[1]);if(err){section();if($('invErr')){$('invCode').value=m[1];$('invErr').textContent=err}}};
addEventListener('hashchange',parLien);parLien();
// ---------- côté officiers : onglet Admin ----------
// Le SvS en cours, ou le prochain : du début de la préparation à la fin de la bataille du château, d'après le planning
function periode(){const J=864e5,now=Date.now();for(const p of upcoming(now-6*J,now+60*J).filter(o=>o.e.id==='a-svsp')){const c=upcoming(p.t,p.t+7*J).find(o=>o.e.id==='a-svs');if(!c)continue;const fin=c.t+(+c.e.dur||300)*6e4;if(fin>now)return {deb:p.t,fin}}return null}
const neuf=()=>{const a=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');return 'SVS-'+a.slice(0,4)+'-'+a.slice(4)};
const noter=async(txt,op)=>{try{const t=Date.now(),id=t+'_'+Math.random().toString(36).slice(2,7);await F.setDoc(F.doc(fs,'log/'+id),{id,t,by:'o_'+FB.who.oid,col:'invites',doc:'',op,txt:txt.slice(0,140)})}catch{}};
let L=null,un=null;
function panneau(){if(!FB.who)return;let p=$('invPanel');if(!p){const a=$('offReqPanel')||$('accPanel');if(!a)return;p=document.createElement('div');p.id='invPanel';p.className='panel';p.style.marginTop='18px';a.after(p);
  const P=periode();p.innerHTML=`<h3>Invités du SvS</h3><p class="note" style="margin-top:0">Pour ceux qui commandent dans la région 782 sans être dans SPARTA. Ils voient seulement les pages SvS, État 782 et Ennemis, et ils peuvent poser et nommer des points sur la carte du château et lancer des rallyes synchronisés. Ils ne voient ni les membres, ni les stratégies, ni les rapports des officiers. Un code par joueur, 2 appareils au plus.</p>
  ${P?`<p class="note"><span>Un nouveau code marche du</span> <b>${e(quand(P.deb))}</b> <span>au</span> <b>${e(quand(P.fin))}</b><span>, puis il se ferme tout seul.</span></p><form id="ivF"><label>Pseudo de l'invité dans le jeu<input id="ivN" required maxlength="40" autocomplete="off"></label><button class="primary" type="submit">Créer son code</button></form>`:'<p class="note">Aucun SvS dans le planning : impossible de créer un code.</p>'}<p class="note" id="ivM" role="status"></p><div id="ivL"></div>`;
  const f=$('ivF');if(f)f.addEventListener('submit',async ev=>{ev.preventDefault();const n=$('ivN').value.trim().slice(0,40),b=f.querySelector('button'),P=periode();if(!n||!P)return;
   if((L||[]).some(x=>x.n.toLowerCase()===n.toLowerCase()&&x.actif&&x.fin>Date.now())){$('ivM').textContent='Ce joueur a déjà un code valable.';return}
   b.disabled=true;try{await F.setDoc(F.doc(fs,'invites/'+neuf()),{n,deb:P.deb,fin:P.fin,actif:true,app:[],by:'o_'+FB.who.oid,at:Date.now()});if($('ivN').value.trim()===n)$('ivN').value='';$('ivM').textContent='Code créé. Touche « Copier l\'invitation » et envoie-la au joueur.';noter('Code invité créé : '+n,'ok')}catch{$('ivM').textContent="Échec : le code n'a pas été créé."}b.disabled=false});
  $('ivL').addEventListener('click',agir)}
 if(!un)un=F.onSnapshot(F.collection(fs,'invites'),q=>{L=q.docs.map(d=>({code:d.id,...d.data()}));liste()},()=>{un=null;$('ivL').innerHTML='<p class="note">Lecture impossible : les règles de la base ne sont pas encore publiées.</p>'})}
function liste(){const now=Date.now(),b=(a,t,c='ghost')=>`<button type="button" class="${c}" data-iv="${a}">${t}</button>`;
 $('ivL').innerHTML=L.length?`<ul class="ivl">${L.slice().sort((x,y)=>(y.fin>now)-(x.fin>now)||y.at-x.at).map(x=>{const fini=now>=x.fin,s=fini?['no','Périmé']:!x.actif?['no','Coupé']:now<x.deb?['','Pas encore ouvert']:['ok','Valable'],n=x.app.length;
  return `<li data-code="${e(x.code)}"><div class="a"><b translate="no">${e(x.n)}</b><span class="ivs ${s[0]}">${s[1]}</span><code translate="no">${e(x.code)}</code></div><div class="note"><span>${n?`${n} appareil${n>1?'s':''} sur ${MAXAPP}`:'Pas encore utilisé'}</span> · <span>jusqu'au</span> <span>${e(quand(x.fin))}</span></div><div class="b">${fini?b('sup','Supprimer'):(x.actif?b('cop',"Copier l'invitation",'primary')+b('off',"Couper l'accès"):b('on','Réactiver')+b('sup','Supprimer'))+(n?b('lib','Libérer les appareils'):'')}</div></li>`}).join('')}</ul>`:'<p class="empty">Aucun invité pour l\'instant.</p>'}
const texte=x=>`Invitation SvS pour ${x.n}\nLien : https://qg-sparta.web.app/#invite=${x.code}\nCode : ${x.code}\nValable jusqu'au ${quand(x.fin,'fr-FR')}. Code personnel, ne le partage pas.\n\nSvS invitation for ${x.n}: open the link above. Valid until ${quand(x.fin,'en-GB')}. Personal code, do not share.`;
async function agir(ev){const b=ev.target.closest('[data-iv]');if(!b)return;const x=L.find(y=>y.code===b.closest('li').dataset.code),a=b.dataset.iv,r=F.doc(fs,'invites/'+x.code);
 if(a==='cop'){try{await navigator.clipboard.writeText(texte(x));$('ivM').textContent='Invitation copiée. Colle-la dans un message au joueur.'}catch{$('ivM').textContent='Copie impossible : note le code affiché.'}return}
 b.disabled=true;try{if(a==='sup')await F.deleteDoc(r);else await F.setDoc(r,a==='lib'?{app:[]}:{actif:a==='on'},{merge:true});
  noter(({sup:'Code invité supprimé : ',lib:'Appareils libérés : ',on:'Accès invité réactivé : ',off:'Accès invité coupé : '})[a]+x.n,a==='on'||a==='lib'?'ok':'non');$('ivM').textContent=''}catch{b.disabled=false;$('ivM').textContent='Échec. Réessaie dans un moment.'}}
const voir=()=>{if(location.hash==='#admin')panneau()};FB.ready.then(()=>{voir();addEventListener('hashchange',voir)});
})();
