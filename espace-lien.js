// Retrouver son espace sur un autre appareil : QR code (ou lien) et compte Google. Les deux sont facultatifs.
// QR code : code à usage unique, 10 minutes, contrôlé par firestore.rules (espcodes). Google : relié au même identifiant Firebase, donc le même accès et le même espace.
window.ESPLIEN=(()=>{
const FB=window.__FB,{F}=FB,DB=window.ESPDB;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const G='google.com',user=()=>FB.auth.currentUser,compte=()=>{const u=user();return u&&u.providerData.find(p=>p.providerId===G)||null};
// ---------- Google ----------
const prov=()=>{const p=new F.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p};
const pris=x=>/credential-already-in-use|email-already-in-use|account-exists/.test(String(x&&x.code));
const dit=x=>{const c=String(x&&x.code||x);
 return /popup-closed|cancelled-popup|user-cancelled/.test(c)?'Connexion Google annulée.'
 :/popup-blocked/.test(c)?'Ton navigateur a bloqué la fenêtre de Google. Autorise les fenêtres pour le QG, puis réessaie.'
 :/not-allowed|configuration-not-found|unauthorized-domain/.test(c)?"La connexion Google n'est pas encore activée sur le QG."
 :/not-supported|web-storage/.test(c)?'Google refuse de s\'ouvrir ici. Ouvre le QG dans Safari ou Chrome, puis réessaie.'
 :"La connexion Google a échoué. Réessaie dans un moment."};
// La fenêtre de Google doit s'ouvrir dans le clic : aucune attente avant linkWithPopup ou signInWithPopup
async function relier(){try{await F.linkWithPopup(user(),prov());return{r:'ok'}}catch(x){if(pris(x))return{r:'pris',cred:F.GoogleAuthProvider.credentialFromError(x)};throw x}}
const passer=async cred=>{if(!cred)throw Error('sans jeton');return F.signInWithCredential(FB.auth,cred)};
async function retrouver(){const u=user();
 if(u){try{await F.linkWithPopup(u,prov())}catch(x){if(!pris(x))throw x;await passer(F.GoogleAuthProvider.credentialFromError(x));return'ok'}
  // Aucun espace derrière ce compte : on ne garde pas le lien
  await F.unlink(u,G);return'aucun'}
 const r=await F.signInWithPopup(FB.auth,prov());if(F.getAdditionalUserInfo(r).isNewUser){await F.deleteUser(r.user);return'aucun'}return'ok'}
const oublier=()=>F.unlink(user(),G);
// ---------- QR code ----------
let lib=null;const qrLib=()=>window.qrcode?Promise.resolve():lib||(lib=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='vendor/qrcode.js?v=1';s.onload=ok;s.onerror=()=>{lib=null;ko()};document.body.appendChild(s)}));
const url=c=>location.origin+location.pathname+'#lien='+c;
function dessin(c){const q=window.qrcode(0,'M');q.addData(url(c));q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;
 return `<svg class="eqr" viewBox="0 0 ${n+8} ${n+8}" role="img" aria-label="QR code" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
// ---------- Mes appareils ----------
const codeF=(id,b)=>`<form id="${id}" class="pgf"><label>Code d'association<input name="code" autocomplete="off" autocapitalize="characters" maxlength="14" placeholder="ABCDE-FGHJK" required translate="no"></label><button type="submit" class="ghost">${b}</button></form>`;
function html(code){const live=code&&code.exp>Date.now(),g=compte(),off=!!FB.who;
 return `<h3>Mon espace sur un autre appareil</h3><p class="note" style="margin:6px 0 0">Deux façons, au choix. Rien n'est obligatoire : sans elles, ton espace continue de marcher sur cet appareil.</p>
 <h4 class="ell">QR code</h4><p class="ele">Le plus rapide quand tu as tes deux appareils avec toi. Le nouvel appareil ouvre ton espace tout de suite, sans attendre un officier.</p>
 ${live?`<div class="elq">${window.qrcode?dessin(code.code):''}<div><ol class="esol"><li>Scanne ce QR code avec l'appareil photo du nouvel appareil.</li><li>Ouvre le lien, puis touche « Relier cet appareil ».</li></ol><p class="total" id="esShow" translate="no">${code.code.slice(0,5)}-${code.code.slice(5)}</p><p style="margin:10px 0 0"><button type="button" class="ghost" id="elCop">Copier le lien</button></p></div></div><p class="note">Valable une seule fois, jusqu'à ${e(new Date(code.exp).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}))} UTC. Ne le donne à personne : il ouvre ton espace et le QG à ton nom.</p>`:''}
 <p style="margin:12px 0 0"><button type="button" class="${live?'ghost':'primary'}" id="esNew">${live?'Créer un autre QR code':'Créer un QR code'}</button></p>
 <h4 class="ell">Compte Google</h4><p class="ele">Le plus sûr si tu perds, casses ou changes ton appareil : tu te connectes avec Google et tu retrouves ton espace. Sans lui, il te faut l'ancien appareil ou l'aide d'un officier.</p>
 ${g?`<p class="elg"><span>Compte Google relié</span> <b translate="no">${e(g.email||g.displayName||'')}</b></p><p class="note">Sur l'autre appareil, choisis « J'ai déjà un espace » à l'entrée du QG, puis « Continuer avec Google ».</p><p style="margin:12px 0 0"><button type="button" class="ghost" id="elOub">Ne plus relier ce compte</button></p>`
 :`<p class="note">Google transmet ton nom, ton adresse et ta photo au QG. Les joueurs et les officiers ne les voient pas, seul le responsable du QG y a accès. Rien n'est publié.</p>${off?'<p class="note">Tu es officier : ce compte Google ouvrira aussi tes droits d\'officier. Protège-le bien.</p>':''}<p style="margin:12px 0 0"><button type="button" class="primary" id="elGo">Relier mon compte Google</button></p>`}
 <h4 class="ell">J'ai un code</h4>${codeF('esJoin','Ouvrir mon espace')}`}
// ---------- arrivée sur le nouvel appareil ----------
let dlg=null,occ=false;
const ouvre=()=>{location.hash='#espace';location.reload()};
const TXT={faux:'Code inconnu, expiré ou déjà utilisé. Crée un nouveau code.',deja:'Cet appareil ouvre déjà cet espace.',refus:"Un officier a refusé l'accès de cet appareil. Parle à un officier dans le jeu.",valide:"Demande d'abord l'accès au QG sur cet appareil, puis reviens avec un nouveau code."};
const err=x=>/permission/i.test(String(x&&x.code||x))?'Refusé par la base. Crée un nouveau code et réessaie.':"L'envoi a échoué. Réessaie dans un moment.";
async function arrive(raw){
 if(!dlg){dlg=document.createElement('dialog');dlg.id='elDlg';dlg.setAttribute('aria-labelledby','elT');document.body.appendChild(dlg);
  const run=async(b,f,m)=>{if(occ)return;occ=true;b.disabled=true;say('');try{await f()}catch(x){console.warn('lien',x);say(m(x))}finally{occ=false;if(b.isConnected)b.disabled=false}};
  const relie=async c=>{if(DB.allowed()&&!DB.st)await DB.load();if(DB.st&&DB.st.data&&!confirm(REMP))return;const r=await DB.join(c);if(r==='ok')ouvre();else say(TXT[r])};
  dlg.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='elX')dlg.close();
   if(b.id==='elOk')run(b,()=>relie(b.dataset.c),err);
   if(b.id==='elG')run(b,async()=>{const r=await retrouver();if(r==='ok')ouvre();else say("Aucun espace n'est relié à ce compte Google. Relie-le d'abord sur ton ancien appareil, ou demande l'accès au QG.")},dit)});
  dlg.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target;run(f.querySelector('button[type=submit]'),()=>relie(f.elements.code.value),err)})}
 const say=t=>{const m=document.getElementById('elM');if(m)m.textContent=t};
 let c=null,ko='';if(raw)try{c=await DB.voir(raw);if(!c)ko=TXT.faux}catch(x){console.warn('lien',x);ko=err(x)}
 dlg.innerHTML=`<div class="eld"><h3 id="elT">${c?'Relier cet appareil':"J'ai déjà un espace"}</h3>
 ${c?`<p>Cet appareil va ouvrir l'espace de <b translate="no">${e(c.n||'')}</b>, avec toutes ses données.</p><p class="note">Continue seulement si tu as créé ce QR code toi-même.</p><p style="margin:14px 0 0"><button type="button" class="primary" id="elOk" data-c="${e(c.code)}">Relier cet appareil</button></p>`
 :`<h4 class="ell">Avec le QR code</h4><p class="ele">Sur ton ancien appareil, ouvre Mon Espace Sparta, puis Mes appareils, et crée un QR code. Scanne-le avec l'appareil photo, ou tape le code ici.</p>${codeF('elJoin','Relier cet appareil')}
 <h4 class="ell">Avec ton compte Google</h4><p class="ele">Si tu l'as déjà relié sur ton ancien appareil.</p><p style="margin:12px 0 0"><button type="button" class="primary" id="elG">Continuer avec Google</button></p>`}
 <p class="note" id="elM" role="status">${ko}</p><p style="margin:10px 0 0"><button type="button" class="ghost" id="elX">Fermer</button></p></div>`;
 if(!dlg.open)dlg.showModal()}
const REMP="Remplacer l'espace de cet appareil ? Ses données actuelles ne seront plus visibles ici, et seront supprimées si elles ont été créées sur cet appareil.";
return{html,qrLib,url,compte,relier,passer,oublier,dit,arrive,TXT}})();
