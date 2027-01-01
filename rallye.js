// Rallyes synchronisés (Batailles > Château SvS) : chaque chef de rallye donne son temps de marche ; quand le premier part, un chrono partagé
// dit à chacun à quelle seconde lancer pour que les rallyes arrivent l'un après l'autre. Contre-rallye : arriver juste après le rallye ennemi.
// Base : un seul document, rallye/svs {id, upd, l:{<uid ou o…>:{n,m,at,d}}, p:{ord,no,g,gap}, v:{at,k,g,gap,h,s:[{k,n,m,t}],ok:{<clé>:ms},by,x}}.
// l = chefs (m = secondes de marche), p = ordre d'arrivée et réglages, v = vague en cours (t = instant de lancement, ms).
// Lectures : rien n'est lu hors de l'onglet ; un simple membre lit une fois et ne suit en direct que s'il le demande (quota gratuit).
// Les téléphones n'ont pas tous la même heure : l'heure commune vient de l'en-tête Date du site (calage), jamais de l'horloge seule.
(()=>{
// ---------- calculs (testés par tests/rallye.test.mjs) ----------
const C={
 // « 1:05 », « 65 » ou « 1m05 » → secondes ; NaN si illisible
 lire(v){const s=String(v??'').trim().toLowerCase().replace(/\s/g,'');let m;if(/^\d{1,4}s?$/.test(s))return parseInt(s,10);if(m=/^(\d{1,3})(?::|m|min|'|\.)(\d{1,2})?s?$/.exec(s)){const b=+(m[2]||0);return b<60?m[1]*60+b:NaN}return NaN},
 ms(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},
 // L = chefs dans l'ordre d'arrivée voulu. r = secondes d'attente après le tout premier lancement
 plan(L,gap){const s=L.map((x,i)=>i*gap-x.m),b=Math.min(...s);return L.map((x,i)=>({...x,r:s[i]-b}))},
 // Attaque : le chef k part à l'instant t ; les autres se calent sur lui
 attaque(L,gap,k,t){const P=C.plan(L,gap),a=P.find(x=>x.k===k)||P.find(x=>!x.r);return P.map(({r,...x})=>({...x,t:Math.round(t+(r-a.r)*1000)}))},
 // Contre-rallye : h = instant où l'ennemi arrive ; on arrive « ap » secondes après, puis un rallye toutes les « gap » secondes
 contre(L,gap,g,h,ap){return L.map((x,i)=>({...x,t:Math.round(h+(ap+i*gap-g-x.m)*1000)}))},
 // Heure commune : une réponse datée S (secondes entières), reçue entre t0 et t1, borne l'écart à S-t1 … S+1000-t0
 borne(I,S,t0,t1){const lo=Math.max(I[0],S-t1),hi=Math.min(I[1],S+1000-t0);return lo<=hi?[lo,hi]:null}
};
if(typeof document==='undefined'){globalThis.__RAL=C;return}
const box=document.getElementById('rallye'),FB=window.__FB;if(!box||!FB)return;const {F,fs}=FB;
const css=document.createElement('style');css.textContent=`
#rallye h3{margin:0}#rallye .ra-h{display:flex;gap:8px 14px;align-items:center;justify-content:space-between;flex-wrap:wrap}#rallye .ra-h button{min-height:38px;padding:0 12px;font-size:14px}
.ra-me{margin:12px 0;padding:14px;border-radius:12px;text-align:center;background:#241509;border:2px solid var(--gold)}.ra-me p{margin:0;font-size:17px}.ra-me .ra-n{font:700 clamp(64px,19vw,96px)/1 "Barlow Condensed",sans-serif;font-variant-numeric:tabular-nums;color:#ffd9ae;margin:4px 0}
.ra-me.go{background:#1d7a38;border-color:#7dffa3}.ra-me.go .ra-n{color:#fff}.ra-me.late{background:#6b1f16;border-color:#ff9a8f}.ra-me.late .ra-n{color:#fff}.ra-me.done{border-color:#45e08a;background:#14301d}.ra-me button{width:100%;min-height:56px;font-size:19px;margin-top:12px}
.ra-l{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}.ra-l li{display:flex;align-items:center;gap:6px 10px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:rgba(18,11,8,.55)}.ra-l li.moi{border-color:var(--gold)}.ra-l li.off{opacity:.6}
.ra-l .ra-i{flex:0 0 26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#4b3120;font-weight:700;font-size:14px}.ra-l .ra-w{flex:1 1 auto;min-width:0}.ra-l .ra-w b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ra-l .ra-w small{color:var(--mute);font-size:14px;display:block}
.ra-l .ra-d{flex:0 0 auto;text-align:right}.ra-l .ra-d small{display:block;margin:0 0 2px;white-space:nowrap;font-size:13px}.ra-l .ra-t{display:block;font:700 24px/1 "Barlow Condensed",sans-serif;font-variant-numeric:tabular-nums;text-align:right}.ra-l .ra-b{display:flex;gap:4px;flex:0 0 auto}.ra-l .ra-b button{min-height:40px;min-width:38px;width:auto;padding:0 8px;font-size:15px}.ra-l .ra-b button[aria-pressed=true]{background:#1f4d2b;border-color:#45e08a}
#rallye form{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:10px}#rallye form label{flex:1 1 150px}#rallye form button{flex:0 0 auto}#rallye details{margin-top:12px}#rallye summary{cursor:pointer;font-weight:700;min-height:32px}
#rallye .tools{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px}#rallye .smcard{margin-top:10px}.ra-al{margin:10px 0 0;padding:9px 12px;border-radius:9px;background:#5a2019;color:#ffe1db}.ra-al:empty,.ra-ms:empty{display:none}
@media (max-width:699px){#rallye .ra-go button{flex:1 1 100%}.ra-l .ra-b button{min-width:34px;padding:0 6px}.ra-l .ra-w small{font-size:13px}}`;
document.head.appendChild(css);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),norm=s=>String(s||'').trim().toLowerCase(),$=s=>box.querySelector(s);
const inv=()=>window.__INV&&window.__INV.ok?window.__INV:null,acc=()=>window.__ACC&&__ACC.my&&__ACC.my.st==='ok'?__ACC.my:null;
const off=()=>!!FB.who,nom=()=>String((FB.who&&FB.who.name)||(inv()&&inv().d.n)||(acc()&&acc().name)||'').slice(0,40);
const J3=3*864e5,GATH=[60,180,300,600];
let D={},lu=false,un=null,suit=false,err='',pan='',msg='',ecart=0,prec=null,att=0,bip=null,son=true,dernier='',verrou=null,parti=0,plie=null,tm=0;
try{son=localStorage.getItem('qg-ral-son')!=='0'}catch{}
const T=()=>Date.now()+ecart;
// ---------- heure commune ----------
let cale=0;async function calage(){if(cale&&Date.now()-cale<6e5)return;cale=Date.now();let I=[-1e12,1e12];
 for(let i=0;i<9;i++){const mid=(I[0]+I[1])/2;if(I[1]-I[0]<1e6){if(I[1]-I[0]<160)break;// viser le passage d'une seconde pile, au milieu du doute
   const d=(1000-((Date.now()+mid)%1000+1000)%1000)%1000;await new Promise(r=>setTimeout(r,d))}
  try{const t0=Date.now(),r=await fetch('favicon.ico?h='+t0+i,{method:'HEAD',cache:'no-store'}),t1=Date.now(),S=Date.parse(r.headers.get('date'));if(!S||t1-t0>4000)continue;I=C.borne(I,S,t0,t1)||[S-t1,S+1000-t0]}catch{break}}
 if(I[1]-I[0]<2500){ecart=Math.round((I[0]+I[1])/2);prec=(I[1]-I[0])/2}else if(prec===null){cale=Date.now()-54e4;prec=-1}
 vague();tic()}
// ---------- données ----------
const V=()=>{const v=D.v;if(!v||v.x||!Array.isArray(v.s)||!v.s.length)return null;const fin=Math.max(...v.s.map(x=>arr(v,x)),+v.h||0);return T()>fin+2e4?null:v};
const fait=(v,x)=>{const t=+((v.ok||{})[x.k]||0);return t>=v.at-9e5?t:0},arr=(v,x)=>(fait(v,x)||+x.t)+(v.g+x.m)*1000;
// Un pseudo = un seul chef : la saisie la plus récente gagne (joueur sur deux appareils, ou ajouté par un officier)
function chefs(){const M={};for(const [k,x] of Object.entries(D.l||{})){if(!x||!x.n||!(x.m>0)||T()-x.at>J3)continue;const n=norm(x.n);if(!M[n]||M[n].at<x.at)M[n]={k,...x}}
 const o=(D.p&&D.p.ord)||[],no=(D.p&&D.p.no)||[],i=x=>{const j=o.indexOf(x.k);return j<0?999:j};
 return Object.values(M).filter(x=>!x.d).sort((a,b)=>i(a)-i(b)||a.at-b.at).map(x=>({k:x.k,n:x.n,m:x.m,no:no.includes(x.k)}))}
const moi=()=>chefs().find(x=>norm(x.n)===norm(nom())),edit=()=>off()||!!(moi()&&moi().k===FB.uid())||!!chefs().find(x=>x.k===FB.uid());
const g=()=>GATH.includes(D.p&&D.p.g)?D.p.g:300,gap=()=>D.p&&Number.isInteger(D.p.gap)?D.p.gap:1,dans=()=>chefs().filter(x=>!x.no).slice(0,20).map(({k,n,m})=>({k,n,m}));
async function ecrire(o,champs){const n=++att;err='';const lent=setTimeout(()=>{if(att>=n&&attente.has(n)){err="Pas encore envoyé aux autres joueurs. Copie les heures et colle-les dans le chat du jeu.";rendre()}},3500);attente.add(n);
 try{await F.setDoc(F.doc(fs,'rallye/svs'),{...o,id:'svs',upd:Date.now()},{mergeFields:[...champs,'id','upd']});if(!attente.has(n))return;err=''}catch{err="Échec de l'envoi. Copie les heures et colle-les dans le chat du jeu."}
 finally{clearTimeout(lent);attente.delete(n)}rendre()}
const attente=new Set();
const recu=s=>{lu=true;D=s.exists()?s.data():{};rendre()};
function ecoute(){if(un)return;un=FB.listen(F.doc(fs,'rallye/svs'),s=>{err=attente.size?err:'';recu(s)},()=>{lu=true;err="Le chrono partagé ne répond pas (limite de la base ou réseau). Copie les heures et colle-les dans le chat du jeu.";rendre()})}
let demande=false;async function ouvre(){calage();if(un)return;if(off()||inv()||suit){ecoute();return}if(demande)return;demande=true;
 try{recu(await F.getDoc(F.doc(fs,'rallye/svs')));if(moi()||chefs().some(x=>x.k===FB.uid())){suit=true;ecoute();rendre()}}catch{demande=false;lu=true;rendre()}}
// ---------- affichage ----------
const h=t=>new Date(t).toISOString().slice(11,19),bt=(a,t,c='ghost',x='')=>`<button type="button" class="${c}" data-ra="${a}"${x}>${t}</button>`;
function etat(v,x){const t=T(),ok=fait(v,x);if(ok)return t<arr(v,x)?['done',(arr(v,x)-t)/1000]:['la',0];const d=(x.t-t)/1000;return d>0?['att',Math.ceil(d)]:d>-4?['go',0]:['late',Math.floor(-d)]}
const DIT={att:'Lance dans',go:'À lancer maintenant',late:'En retard de',done:'Parti, arrive dans',la:'Arrivé'};
const GRAND={att:'À toi de lancer dans',go:'Lance ton rallye !',late:'En retard, lance tout de suite',done:'Ton rallye arrive dans',la:'Ton rallye est arrivé'};
function vague(){const z=$('#raW');if(!z)return;const v=V();if(!v){z.innerHTML='';return}
 const m=v.s.find(x=>norm(x.n)===norm(nom())),L=v.s.slice().sort((a,b)=>a.t-b.t);
 const mot=(x)=>{const d=(arr(v,x)-v.h)/1000;return v.k==='ctr'?`<span>${d<0?'Arrive avant eux de':'Arrive après eux de'}</span> <span data-ec="${e(x.k)}">${C.ms(Math.abs(d))}</span>`:`<span>Arrivée à</span> <span data-ar="${e(x.k)}">${h(arr(v,x))}</span>`};
 z.innerHTML=`${m?`<div class="ra-me" id="raMe"><p id="raMt"></p><div class="ra-n" id="raMn"></div><p class="note"><span>Lancement à</span> <b>${h(m.t)}</b> UTC · ${mot(m)}</p>${fait(v,m)?'':bt('ok',"C'est lancé",'primary',` data-k="${e(m.k)}"`)}</div>`:''}
 <p style="margin:12px 0 0"><b>${v.k==='ctr'?'Contre-rallye en cours':'Vague en cours'}</b>${v.k==='ctr'?` · <span>leur rallye arrive à</span> <b>${h(v.h)}</b> UTC`:''}</p>
 <ul class="ra-l">${L.map((x,i)=>`<li data-v="${e(x.k)}" class="${x===m?'moi':''}"><span class="ra-i">${i+1}</span><span class="ra-w"><b translate="no">${e(x.n)}</b><small>${mot(x)}</small></span><span class="ra-d"><small class="note" data-s></small><span class="ra-t" data-n></span></span>${edit()&&x!==m&&!fait(v,x)?`<span class="ra-b">${bt('ok','Parti','ghost',` data-k="${e(x.k)}"`)}</span>`:''}</li>`).join('')}</ul>
 <div class="tools">${bt('copv','Copier les heures')}${edit()?bt('stop','Arrêter le chrono'):''}</div>`;tic()}
function tic(){const t=$('#raClk');if(t)t.textContent=h(T());const v=V();if(!v){if($('#raW')&&$('#raW').innerHTML)rendre();return}
 const pose=(n,a)=>{if(n&&n.textContent!==a)n.textContent=a},mm=v.s.find(x=>norm(x.n)===norm(nom()));
 for(const x of v.s){const [s,n]=etat(v,x),li=[...box.querySelectorAll('[data-v]')].find(l=>l.dataset.v===x.k);if(li){if(li.dataset.e!==s){li.dataset.e=s;li.querySelector('[data-s]').textContent=DIT[s]}pose(li.querySelector('[data-n]'),s==='go'?'GO':s==='la'?'✓':C.ms(n))}
  if(x===mm){const b=$('#raMe');if(b){if(b.dataset.e!==s){b.dataset.e=s;b.className='ra-me '+s;$('#raMt').textContent=GRAND[s]}pose($('#raMn'),s==='go'?'GO':s==='la'?'✓':C.ms(n))}
   const c=v.at+s+(s==='att'?n:'');if(c!==dernier){dernier=c;if(s==='att'&&(n<=3||n===10))bipe(660,.12);if(s==='go')bipe(1180,.7,1)}}}}
function bipe(f,d,fort){if(!son)return;try{if(fort&&navigator.vibrate)navigator.vibrate([300,100,300]);if(!bip||bip.state!=='running')return;const o=bip.createOscillator(),a=bip.createGain();o.frequency.value=f;a.gain.value=.3;o.connect(a).connect(bip.destination);o.start();o.stop(bip.currentTime+d)}catch{}}
async function veille(){const on=!!V()&&!box.hidden&&!document.hidden;try{if(on&&!verrou&&navigator.wakeLock){verrou=await navigator.wakeLock.request('screen');verrou.addEventListener('release',()=>{verrou=null})}else if(!on&&verrou){const w=verrou;verrou=null;await w.release()}}catch{verrou=null}}
function liste(){const z=$('#raL');if(!z)return;const L=chefs(),P=dans(),R=P.length?C.plan(P,gap()):[],ed=edit(),v=V(),pr=R.find(x=>!x.r);
 const go=ed&&!v&&P.length;
 const B=$('#raB'),bh=go?`<div class="tools ra-go">${bt('pan-att','Lancer une vague','primary')}${bt('pan-ctr','Contre-rallye')}</div>`:'';if(B.dataset.h!==bh){B.dataset.h=bh;B.innerHTML=bh}
 z.innerHTML=`${L.length?`<details id="raO" ${(plie===null?!v:!plie)?'open':''}><summary>Chefs de rallye, dans l'ordre d'arrivée</summary><ul class="ra-l">${L.map((x,i)=>{const r=R.find(y=>y.k===x.k),mo=norm(x.n)===norm(nom());
  return `<li class="${mo?'moi':''} ${x.no?'off':''}"><span class="ra-i">${i+1}</span><span class="ra-w"><b translate="no">${e(x.n)}</b><small><span>Marche</span> ${C.ms(x.m)} · ${x.no?'<span>Ne participe pas</span>':r===pr?'<span>Part en premier</span>':`<span>Part après</span> ${C.ms(r?r.r:0)}`}</small></span>${ed?`<span class="ra-b">${i?bt('up','↑','ghost',` data-k="${e(x.k)}" aria-label="Monter"`):''}${bt('no','✓','ghost',` data-k="${e(x.k)}" aria-label="Participe" aria-pressed="${!x.no}"`)}${off()||x.k===FB.uid()?bt('del','✕','ghost',` data-k="${e(x.k)}" aria-label="Retirer"`):''}</span>`:''}</li>`}).join('')}</ul>${ed&&L.length>1?`<p class="note" style="margin:8px 0 0">↑ le fait arriver plus tôt. ✓ vert : il participe à la prochaine vague.</p>`:''}${L.length>1?`<div class="tools">${bt('copp','Copier les écarts')}</div>`:''}</details>`
 :lu?`<p class="note" style="margin:10px 0 0">Aucun chef de rallye pour l'instant.</p>`:''}`}
function formes(){const z=$('#raP0');if(!z)return;z.innerHTML='';const P=dans(),pr=P.length?C.plan(P,gap()).find(x=>!x.r):null,m=moi(),ed=edit();
 const moiF=nom()?`<form id="raM"><label>Mon temps de marche jusqu'au château<input name="m" required inputmode="text" autocomplete="off" placeholder="Ex. 1:05" value="${m?C.ms(m.m):''}"></label><button type="submit" class="${m?'ghost':'primary'}">${m?'Mettre à jour':'Je lance des rallyes'}</button></form>`:'';
 if(pan==='att'&&pr&&!V()){z.innerHTML=`<div class="smcard"><p style="margin:0"><span>Premier à partir :</span> <b translate="no">${e(pr.n)}</b> · <span>marche</span> ${C.ms(pr.m)}</p><div class="tools ra-go">${bt('go0','Il lance maintenant','primary')}${bt('go15','Départ dans 15 secondes','primary')}</div>
  <details><summary>Le rallye est déjà parti</summary><form id="raD"><label>Qui est parti<select name="k">${P.map(x=>`<option value="${e(x.k)}"${x.k===pr.k?' selected':''} translate="no">${e(x.n)}</option>`).join('')}</select></label><label>Temps restant affiché dans le jeu<input name="r" required autocomplete="off" placeholder="Ex. 4:40"></label><button type="submit" class="primary">Lancer le chrono</button></form></details><div class="tools">${bt('pan','Fermer')}</div></div>`}
 if(pan==='ctr'&&pr&&!V()){z.innerHTML=`<div class="smcard"><p class="note" style="margin:0">Regarde le rallye ennemi dans le jeu. S'il est déjà en marche, mets 0 et le temps qu'il lui reste à marcher.</p><form id="raC"><label>Leur rallye part dans<input name="r" required autocomplete="off" placeholder="Ex. 3:20"></label><label>Leur temps de marche<input name="m" required autocomplete="off" placeholder="Ex. 0:45"></label><label>Arriver après eux de (secondes)<input name="a" type="number" inputmode="numeric" min="0" max="120" value="1"></label><button type="submit" class="primary">Lancer le chrono</button></form><div class="tools">${bt('pan','Fermer')}</div></div>`}
 $('#raF').innerHTML=moiF+(ed?`<details id="raR"><summary>Réglages</summary><form id="raP"><label>Préparation du rallye<select name="g">${GATH.map(x=>`<option value="${x}"${x===g()?' selected':''}>${x/60} min</option>`).join('')}</select></label><label>Secondes entre deux arrivées<input name="gap" type="number" inputmode="numeric" min="0" max="120" value="${gap()}"></label><button type="submit" class="ghost">Enregistrer</button></form>
 ${off()?`<form id="raA"><label>Pseudo d'un autre chef de rallye<input name="n" required maxlength="40" autocomplete="off"></label><label>Son temps de marche<input name="m" required autocomplete="off" placeholder="Ex. 1:05"></label><button type="submit" class="ghost">Ajouter</button></form>`:''}</details>`:'')}
function alerte(){const a=$('#raE'),m=$('#raG');if(a)a.textContent=err||(prec===-1?"L'heure commune n'a pas pu être vérifiée : le chrono suit l'horloge de ton appareil.":'');if(m&&m.textContent!==msg){m.textContent=msg;clearTimeout(tm);if(msg)tm=setTimeout(()=>{msg='';alerte()},7000)}}
function rendre(f){if(!$('#raW')){box.innerHTML=`<div class="ra-h"><h3>Rallyes : qui lance à quel moment</h3><span class="ra-h"><span class="note"><span id="raClk"></span> UTC</span><button type="button" class="ghost" data-ra="son" id="raS"></button></span></div>
 <p class="ra-al" id="raE" role="alert"></p><div id="raW"></div><div id="raB"></div><div id="raP0"></div><div id="raL"></div><p class="note ra-ms" id="raG" role="status" style="margin:10px 0 0"></p><div id="raF"></div><div id="raQ"></div>
 <details><summary>Comment ça marche</summary><ul class="note"><li>Le temps de marche est celui que le jeu affiche avant d'envoyer tes troupes au château. Change-le si ta ville bouge.</li><li>Celui qui marche le plus longtemps part en premier. Les autres attendent la différence, et les rallyes arrivent l'un après l'autre.</li><li>Mets d'abord le rallye qui use la garnison, et le plus fort en dernier.</li><li>Contre-rallye : arriver quelques secondes après que l'ennemi a pris le château, avant qu'il s'y installe.</li><li>Garde cette page ouverte, si possible sur un deuxième écran : un téléphone coupe le son et le chrono quand tu passes au jeu.</li></ul></details>`;f=1}
 const s=$('#raS'),st=son?'Son activé':'Son coupé';if(s.dataset.t!==st){s.dataset.t=st;s.textContent=st;s.setAttribute('aria-pressed',son)}
 const q=$('#raQ'),qs=!un&&lu&&!off()&&!inv()?1:0;if(q.dataset.q!=qs){q.dataset.q=qs;q.innerHTML=qs?`<div class="tools">${bt('suivre','Suivre en direct')}</div>`:''}
 vague();liste();const a=document.activeElement,ec=a&&a.matches('input,select')&&box.contains(a);if(f||!ec){const r=$('#raR'),o=r&&r.open;formes();if(o&&$('#raR'))$('#raR').open=true}alerte();veille()}
// ---------- actions ----------
function lance(v){pan='';msg='';D={...D,v};rendre(1);return ecrire({v},['v'])}
const base=(k,s,x={})=>({at:Math.round(T()),k,g:g(),gap:gap(),h:0,s,ok:{},by:nom(),...x});
function part(k,t){const P=dans(),s=C.attaque(P,gap(),k,t);return lance(base('att',s,{ok:t<=T()+500?{[k]:Math.round(t)}:{}}))}
const ordre=()=>({ord:chefs().map(x=>x.k).slice(0,40),no:chefs().filter(x=>x.no).map(x=>x.k).slice(0,40),g:g(),gap:gap()});
const plan=p=>{D={...D,p};rendre(1);return ecrire({p},['p'])};
const chef=(k,x)=>{D={...D,l:{...(D.l||{}),[k]:x}};rendre(1);return ecrire({l:{[k]:x}},['l.'+k])};
const copie=async t=>{try{await navigator.clipboard.writeText(t);msg='Copié. Colle-le dans le chat du jeu.'}catch{msg='La copie a échoué sur cet appareil.'}alerte()};
box.addEventListener('click',async ev=>{if(son&&!bip)try{bip=new (window.AudioContext||window.webkitAudioContext)()}catch{}if(bip&&bip.state!=='running')bip.resume().catch(()=>{});
 const b=ev.target.closest('[data-ra]');if(!b)return;const a=b.dataset.ra,k=b.dataset.k,v=V();
 if(a==='son'){son=!son;try{localStorage.setItem('qg-ral-son',son?'1':'0')}catch{}rendre();if(son)setTimeout(()=>bipe(880,.15),60)}
 else if(a==='suivre'){suit=true;ecoute();rendre()}
 else if(a==='pan-att'||a==='pan-ctr'||a==='pan'){pan=a==='pan'?'':a.slice(4);msg='';rendre(1)}
 else if(a==='go0'||a==='go15'){const p=C.plan(dans(),gap()).find(x=>!x.r);if(p)part(p.k,T()+(a==='go15'?15000:0))}
 else if(a==='ok'&&v){const t=Math.round(T());D={...D,v:{...v,ok:{...(v.ok||{}),[k]:t}}};rendre();ecrire({v:{ok:{[k]:t}}},['v.ok.'+k])}
 else if(a==='stop'&&v){D={...D,v:{...v,x:1}};rendre(1);ecrire({v:{x:1}},['v.x'])}
 else if(a==='copv'&&v)copie('Rally '+(v.k==='ctr'?'(counter) ':'')+'UTC\n'+v.s.slice().sort((x,y)=>x.t-y.t).map((x,i)=>`${i+1}. ${x.n} ${h(x.t)}`).join('\n'))
 else if(a==='copp')copie('Rally\n'+C.plan(dans(),gap()).sort((x,y)=>x.r-y.r).map((x,i)=>`${i+1}. ${x.n} +${C.ms(x.r)}`).join('\n'))
 else if(a==='up'){const p=ordre(),i=p.ord.indexOf(k);if(i>0){[p.ord[i-1],p.ord[i]]=[p.ord[i],p.ord[i-1]];plan(p)}}
 else if(a==='no'){const p=ordre();p.no=p.no.includes(k)?p.no.filter(x=>x!==k):[...p.no,k];plan(p)}
 else if(a==='del'){const x=chefs().find(y=>y.k===k);if(x)chef(k,{n:x.n,m:x.m,at:Math.round(T()),d:1})}});
box.addEventListener('click',ev=>{const s=ev.target.closest('#raO>summary');if(s)plie=s.parentNode.open});// état choisi par le joueur, gardé d'un affichage à l'autre
box.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target,id=f.id,now=Math.round(T());if(document.activeElement)document.activeElement.blur();
 const mar=v=>{const s=C.lire(v);return s>=1&&s<=1800?s:0},faux=t=>{msg=t;alerte()},FM='Écris un temps comme 1:05 ou 65 secondes.';
 if(id==='raM'){const m=mar(f.m.value),u=FB.uid();if(!m||!u)return faux(FM);suit=true;ecoute();msg='Temps de marche enregistré.';chef(u,{n:nom(),m,at:now})}
 else if(id==='raA'){const m=mar(f.m.value),n=f.n.value.trim().slice(0,40);if(!m||!n)return faux(FM);const x=chefs().find(y=>norm(y.n)===norm(n));msg='Chef de rallye ajouté.';chef(x?x.k:'o'+now.toString(36)+Math.random().toString(36).slice(2,5),{n,m,at:now})}
 else if(id==='raP'){const s=Number(f.gap.value);if(!Number.isInteger(s)||s<0||s>120)return faux('Écris un nombre de secondes entre 0 et 120.');msg='Réglages enregistrés.';plan({...ordre(),g:+f.g.value,gap:s})}
 else if(id==='raD'){const r=C.lire(f.r.value);if(!(r>=0&&r<=g()))return faux('Ce temps dépasse la préparation du rallye choisie dans les réglages.');part(f.k.value,now-(g()-r)*1000)}
 else if(id==='raC'){const r=C.lire(f.r.value),m=C.lire(f.m.value),a=Number(f.a.value);if(!(r>=0&&r<=3600&&m>=0&&m<=1800&&Number.isInteger(a)&&a>=0&&a<=120))return faux(FM);const t=now+(r+m)*1000;lance(base('ctr',C.contre(dans(),gap(),g(),t,a),{h:t}))}});
// ---------- vie de la carte ----------
const visible=()=>!box.hidden&&location.hash==='#batailles'&&box.offsetParent!==null&&!document.hidden;
window.rallyeRender=()=>{box.hidden=!(window.__QG&&__QG.curBv==='chateau'&&(off()||inv()||acc()))};
setInterval(()=>{window.rallyeRender();if(visible()){parti=0;if(!$('#raW'))rendre(1);ouvre();tic()}else if(un&&!V()){parti=parti||Date.now();if(Date.now()-parti>3e5){un();un=null;demande=false}}},250);
document.addEventListener('visibilitychange',veille);
})();
