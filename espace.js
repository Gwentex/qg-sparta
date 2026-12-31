// Mon Espace Sparta (#espace) : tableau de bord, profil du joueur et appareils. Chargé seulement à l'ouverture de la page.
(async()=>{
const FB=window.__FB,DB=window.ESPDB,HE=window.ESPHER,EQ=window.ESPEQU,AN=window.ESPANI,EX=window.ESPEXP,RE=window.ESPREL,IM=window.ESPIMP,LI=window.ESPLIEN,CA=window.ESPCAL,box=document.getElementById('espBox');if(!box)return;if(!FB||!DB||!HE||!EQ||!AN||!EX||!RE||!IM||!LI||!CA){box.innerHTML='';window.ESP_SEUL();return}await FB.ready;
const $=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>(+n).toLocaleString('fr-FR',{maximumFractionDigits:1});
const day=t=>new Date(t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' UTC';
const DEP={f2p:'Free-to-play (aucun achat)',petit:'Petit dépensier',moyen:'Moyen dépensier',gros:'Gros dépensier'};
const OBJ={mix:'Un peu de tout',att:'Attaque et ralliements',def:'Défense',evo:'Évolution du compte'};
const FCS=[...Array.from({length:30},(_,i)=>String(i+1)),...Array.from({length:10},(_,i)=>'FC'+(i+1))];
const fcN=v=>/^FC/.test(v)?v:'Niveau '+v;
const GMAX=17;
// Champs du profil : [clé, libellé, vide ?]
const F=[['dep','Profil de dépense'],['fc','Fourneau'],['pw','Puissance (en millions)'],['gen','Dernière génération de héros de ton État'],['trp','Palier de troupes le plus haut'],['mar','Capacité d\'une marche'],['nbm','Nombre de marches'],['obj','Objectif principal'],['pid','ID de joueur']];
const razl=()=>{DB.vide();HE.reset();EX.reset();IM.reset()};
let tab=window.ESP_TAB||'dash',msg='',busy=false,code=null,resc=null,ids=null,fait=null;// fait : ce que le bouton des infos publiques vient de reprendre
const prof=()=>DB.st&&DB.st.data&&DB.st.data.prof||{};
const has=(p,k)=>p[k]!==undefined&&p[k]!==''&&p[k]!==null;
const pct=p=>Math.round(F.filter(([k])=>has(p,k)).length/F.length*100);
// Ce que le QG sait déjà du joueur (liste des membres, ID de la demande d'accès) : proposé, jamais enregistré sans son accord
function known(){const a=DB.acc()||{},n=String(DB.name()||'').trim().toLowerCase();let l=[];try{l=window.__QG.members.filter(m=>!m._del&&!m.left)}catch{}
 const m=(FB.who&&l.find(x=>x.id===FB.who.mid))||(n&&l.find(x=>String(x.name||'').trim().toLowerCase()===n))||{};
 const k={},id=a.mid||m.pid;if(/^\d{6,12}$/.test(String(id||'')))k.pid=String(id);
 const fc=String(m.fc||'').toUpperCase().replace(/\s/g,'');if(FCS.includes(fc))k.fc=fc;if(+m.power>0)k.pw=Math.round(m.power*10)/10;return{...k,...RE.profil()}}
const show=(k,v)=>k==='dep'?DEP[v]:k==='obj'?OBJ[v]:k==='fc'?fcN(v):k==='gen'?'Génération '+v:k==='pw'?nf(v)+' M':k==='pid'?v:k==='trp'?v:nf(v);
const opt=(o,v)=>'<option value="">À choisir</option>'+o.map(([k,l])=>`<option value="${e(k)}"${String(v??'')===String(k)?' selected':''}>${e(l)}</option>`).join('');
const say=t=>`<p class="note" id="esMsg" role="status">${e(t)}</p>`;

function dash(){const p=prof(),miss=F.filter(([k])=>!has(p,k)),d=DB.st.data,x=EQ.etat(),a=AN.etat(),z=EX.etat();
 return RE.html(day)+`<div class="stats"><div class="stat"><div class="n">${has(p,'fc')?e(p.fc):'?'}</div><div class="l">Fourneau</div></div><div class="stat"><div class="n">${has(p,'pw')?nf(p.pw)+' M':'?'}</div><div class="l">Puissance</div></div><div class="stat"><div class="n">${has(p,'gen')?p.gen:'?'}</div><div class="l">Génération</div></div><div class="stat"><div class="n">${pct(p)} %</div><div class="l">Profil rempli</div></div></div>
 ${CA.html()}<div class="calc"><div class="card"><h3 translate="no">${e(DB.name())}</h3><div class="pcsum">
 ${F.filter(([k])=>!['fc','pw','gen'].includes(k)).map(([k,l])=>`<div class="r"><span>${e(l)}</span><b${k==='pid'?' translate="no"':''}>${has(p,k)?e(show(k,p[k])):'?'}</b></div>`).join('')}
 <div class="r"><span>Héros possédés</span><b translate="no">${HE.mes().length} / ${HE.total}</b></div>
 <div class="r"><span>Pièces du chef renseignées</span><b translate="no">${x.chef} / 6</b></div>
 <div class="r"><span>Talismans renseignés</span><b translate="no">${x.tal} / 18</b></div>
 <div class="r"><span>Animaux débloqués</span><b translate="no">${a.nb?a.deb:'?'} / ${a.total}</b></div>
 <div class="r"><span>Experts débloqués</span><b translate="no">${z.deb||z.nb?z.deb:'?'} / ${z.total}</b></div>
 <div class="r"><span>Dernière mise à jour</span><b>${e(day(d.at))}</b></div></div></div>
 <div class="card"><h3>${miss.length?'À compléter':'Ton profil est complet'}</h3>
 ${miss.length?`<div class="pcsum">${miss.map(([,l])=>`<div class="r"><span>${e(l)}</span></div>`).join('')}</div><p style="margin:14px 0 0"><button type="button" class="primary" data-et2="prof">Compléter mon profil</button></p>`:'<p class="note">Pense à le mettre à jour quand ton Fourneau ou ta puissance change.</p>'}
 <h3 style="margin-top:20px">Accès rapides</h3><p class="esq"><button type="button" class="ghost" data-et2="her">Mes héros</button><button type="button" class="ghost" data-et2="equ">Mon équipement</button><button type="button" class="ghost" data-et2="ani">Mes animaux</button><button type="button" class="ghost" data-et2="exp">Mes experts</button><button type="button" class="ghost" data-et2="imp">Mise à jour via le jeu</button><button type="button" class="ghost" data-et2="cal">Mes calculateurs</button><button type="button" class="ghost" data-et2="cad">Mes cadeaux</button><button type="button" class="ghost" data-go="#evts">Événements</button><button type="button" class="ghost" data-go="#batailles">Batailles</button></p></div></div>`}

function form(){const p=prof(),k=known(),v=x=>has(p,x)?p[x]:k[x]??'',from=Object.keys(k).filter(x=>!has(p,x));
 const lab=(x,h)=>`<label>${e(F.find(f=>f[0]===x)[1])}${h}</label>`;
 return `<form class="card" id="esForm"><h3>Mon profil</h3><p class="note" style="margin:6px 0 14px">Remplis ce que tu connais. Tu peux laisser un champ vide et revenir plus tard.</p>
 ${from.length?'<p class="note esk">Le QG connaissait déjà certaines valeurs. Vérifie-les avant d\'enregistrer.</p>':''}
 <div class="g2 esg">${lab('dep',`<select name="dep">${opt(Object.entries(DEP),v('dep'))}</select>`)}${lab('obj',`<select name="obj">${opt(Object.entries(OBJ),v('obj'))}</select>`)}
 ${lab('fc',`<select name="fc">${opt(FCS.map(x=>[x,fcN(x)]).reverse(),v('fc'))}</select>`)}${lab('pw',`<input name="pw" type="number" inputmode="decimal" min="0" max="100000" step="0.1" value="${e(v('pw'))}">`)}
 ${lab('gen',`<select name="gen">${opt(Array.from({length:GMAX+1},(_,i)=>[GMAX-i,'Génération '+(GMAX-i)]),v('gen'))}</select>`)}${lab('trp',`<select name="trp">${opt(Array.from({length:12},(_,i)=>['T'+(12-i),'T'+(12-i)]),v('trp'))}</select>`)}
 ${lab('mar',`<input name="mar" type="number" inputmode="numeric" min="0" max="100000000" step="1" value="${e(v('mar'))}">`)}${lab('nbm',`<input name="nbm" type="number" inputmode="numeric" min="1" max="12" step="1" value="${e(v('nbm'))}">`)}
 ${lab('pid',`<input name="pid" inputmode="numeric" pattern="[0-9]{6,12}" maxlength="12" title="6 à 12 chiffres" value="${e(v('pid'))}">`)}</div>
 <p style="margin:16px 0 0"><button type="submit" class="primary">Enregistrer</button></p>${say(msg)}
 <p class="note">Ton profil est enregistré en ligne. Les autres joueurs ne peuvent pas le lire. Les officiers voient seulement ton pseudo, la date de mise à jour et si ton profil est prêt.</p></form>`}
const joinF=()=>`<form id="esJoin" class="pgf"><label>Code d'association<input id="esCode" name="code" autocomplete="off" autocapitalize="characters" maxlength="14" placeholder="ABCDE-FGHJK" required translate="no"></label><button type="submit" class="ghost">Ouvrir mon espace</button></form>`;
function devs(){
 return `<div class="calc"><div class="card">${LI.html(code)}${say(msg)}</div>
 <div class="card"><h3>Mes données</h3><p class="note" style="margin:6px 0 14px">Tu peux garder une copie de tes données ou les supprimer. La suppression est définitive, sur tous tes appareils.</p><p class="esq"><button type="button" class="ghost" id="esExp">Télécharger mes données</button><button type="button" class="ghost" id="esDel">Supprimer mon espace</button></p>
 ${FB.who?idsF():''}${FB.adm?rescF():''}</div></div>`}
// Officiers : relier un appareil validé à sa fiche de membre. La fiche est proposée si le pseudo correspond et que l'ID tapé ne dit pas le contraire
function idsF(){const T='<h3 style="margin-top:22px">ID des joueurs</h3>';if(!ids)return T+`<p class="note" style="margin:6px 0 10px">Confirme l'ID d'un joueur pour qu'il puisse reprendre ses propres stats relevées. Il ne verra jamais celles des autres.</p><button type="button" class="ghost" id="esIds">Voir les joueurs à confirmer</button>`;
 if(!ids.length)return T+'<p class="note">Tous les joueurs validés sont confirmés.</p>';
 let l=[];try{l=window.__QG.members.filter(m=>!m._del&&!m.left&&/^\d{6,12}$/.test(String(m.pid||''))).sort((a,b)=>String(a.name).localeCompare(String(b.name)))}catch{}const no=s=>String(s||'').normalize('NFKC').trim().toLowerCase();
 return T+`<p class="note" style="margin:6px 0 10px">Vérifie dans le jeu que c'est bien lui avant de confirmer.</p>`+ids.map(a=>{const n=l.find(x=>no(x.name)===no(a.name)),m=n&&(!a.mid||String(n.pid)===String(a.mid))?n:null;
  return `<form class="esi" data-esi="${e(a.id)}"><label><span translate="no">${e(a.name)}${a.mid?' · '+e(a.mid):''}</span><select required><option value="">À choisir</option>${l.map(x=>`<option value="${e(x.pid)}" translate="no"${x===m?' selected':''}>${e(x.name)} · ${e(x.pid)}</option>`).join('')}</select></label><button type="submit" class="ghost">Confirmer</button></form>`}).join('')}
function rescF(){if(!resc)return `<h3 style="margin-top:22px">Dépannage d'un joueur</h3><p class="note" style="margin:6px 0 10px">Pour un joueur qui a perdu son ancien appareil. Vérifie dans le jeu que c'est bien lui. L'action est inscrite au journal.</p><button type="button" class="ghost" id="esRes">Rattacher un appareil</button>`;
 const o=(l,f)=>'<option value="">À choisir</option>'+l.map(x=>`<option value="${e(x.id)}" translate="no">${e(f(x))}</option>`).join('');
 return `<h3 style="margin-top:22px">Dépannage d'un joueur</h3><form id="esResF"><label>Espace à retrouver<select id="esRe" required>${o(resc.sp,x=>x.name+' · '+day(x.at))}</select></label><label style="margin-top:10px">Nouvel appareil validé<select id="esRu" required>${o(resc.ac,x=>x.name+' · '+day(x.at||0))}</select></label><p style="margin:12px 0 0"><button type="submit" class="ghost">Rattacher cet appareil</button></p></form>`}

// Onglets. Sans espace, les calculateurs et les cadeaux restent ouverts à côté de la création
// « imp » en premier, en orange : le joueur doit le repérer tout de suite (demande du 31/12/2026)
const MAJ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 1 7.500 4V4H22v7.500h-7.500V9h3.400A6.500 6.500 0 0 0 5.700 10.500H3.100A9 9 0 0 1 12 3zM2 12.500h7.500V15H6.100a6.500 6.500 0 0 0 12.200-1.500h2.600A9 9 0 0 1 4.500 17v3H2z"/></svg>';
let coachGoal=null;
const T=[['imp','Mettre à jour mon compte via le jeu'],['dash','Tableau de bord'],['coach','Coach SPARTA'],['prof','Mon profil'],['her','Mes héros'],['equ','Mon équipement'],['ani','Mes animaux'],['exp','Mes experts'],['cal','Mes calculateurs'],['cad','Mes cadeaux'],['dev','Mes appareils']];
const barre=l=>`<div class="subtabs">${l.map(([k,n])=>`<button type="button" data-et2="${k}"${k==='cad'?' id="pcGiftB"':k==='imp'?' class="esmaj"':''} aria-pressed="${k===tab}">${k==='imp'?MAJ+'<span>'+n+'</span>':k==='cad'&&window.QG_GIFT?QG_GIFT.ico+'<span>'+n+'</span>':n}</button>`).join('')}</div>`;
// Prochains niveaux en haut des onglets, refaits quand le joueur change une valeur
const vers=()=>`<div id="esPro">${CA.pour(tab)}</div>`;
const suite=()=>setTimeout(()=>{const z=$('esPro');if(!z)return;const h=CA.pour(tab);if(z._h!==h){z._h=h;z.innerHTML=h}},0);
document.addEventListener('change',suite);document.addEventListener('click',suite);
function zones(){const c=tab==='cal',g=tab==='cad';$('pcZone').hidden=!c;if(c)CA.ouvre();if(window.QG_GIFT)QG_GIFT.show(g)}
function render(){dessin();zones()}
function dessin(){
 const vide=n=>{if(tab!=='cal'&&tab!=='cad')tab='prof';return barre([['prof',n],...T.filter(([k])=>k==='cal'||k==='cad')])};
 if(!DB.allowed()){box.innerHTML=vide('Mon espace')+(tab!=='prof'?'':'<div class="card"><h3>Réservé aux joueurs validés</h3><p class="note" style="margin:6px 0 0">Demande ton accès au QG. Dès qu\'un officier t\'a validé, ton espace s\'ouvre ici.</p></div>');return}
 const st=DB.st,d=st&&st.data;
 if(!d){box.innerHTML=vide('Créer mon espace')+(tab!=='prof'?'':`<div class="calc">${form()}<div class="card"><h3>Déjà un espace ?</h3><p class="note" style="margin:6px 0 14px">Si tu as créé ton espace sur un autre appareil, ne le recrée pas ici. Sur l'autre appareil, ouvre « Mes appareils », crée un code et tape-le ici.</p>${joinF()}<p class="note" id="esMsg2" role="status"></p></div></div>`);return}
 box.innerHTML=barre(T)+(tab==='imp'?'<div class="esmt"><h3>Mettre à jour mon compte via le jeu</h3><p>Le QG reprend d\'abord tes infos publiques. Ton IA lit ensuite le reste dans le jeu.</p></div>':'')+vers()+(tab==='coach'?'<iframe id="spartaV5" title="Coach SPARTA V5" style="border:0;width:100%;height:740px;display:block" src="coach-v5.html?v=6"></iframe><details '+(coachGoal?'open':'')+'><summary>Coach compact · FR / EN / DE</summary>'+window.SpartaCoach.html(CA.coachData(),prof(),coachGoal)+'</details>':tab==='dash'?dash():tab==='prof'?form():tab==='her'?HE.html():tab==='equ'?EQ.html():tab==='ani'?AN.html():tab==='exp'?EX.html():tab==='imp'?RE.maj(day,fait)+'<div class="esmt"><h3>Le reste, avec ton IA</h3><p>Trois étapes : copie le texte, donne-le à ton IA, colle sa réponse. Tu vérifies tout avant d\'enregistrer.</p></div>'+IM.html():tab==='dev'?devs():'')}
const fail=x=>/permission/i.test(String(x&&x.code||x))?"Refusé par la base. Recharge la page. Si le problème continue, parle à un officier.":/resource|quota/i.test(String(x&&x.code||x))?'La base du QG a atteint sa limite pour aujourd\'hui. Réessaie plus tard.':"L'envoi a échoué. Réessaie dans un moment.";
const tell=(t,id)=>{const m=$(id||'esMsg');if(m)m.textContent=t};
async function run(b,f,id){if(busy)return;busy=true;if(b)b.disabled=true;tell('',id);try{await f()}catch(x){console.warn('espace',x);tell(fail(x),id)}finally{busy=false;if(b&&b.isConnected)b.disabled=false}}
// Google : la fenêtre doit s'ouvrir dans le clic, donc sans rien attendre avant
async function goog(b,f){if(busy)return;busy=true;b.disabled=true;tell('');try{await f()}catch(x){console.warn('google',x);tell(LI.dit(x))}finally{busy=false;if(b.isConnected)b.disabled=false}}
box.addEventListener('click',ev=>{const c=ev.target.closest('[data-pcv]');if(c){if(busy)return;tab='cal';CA.vise(c.dataset.pcv,c.dataset.pcq);render();box.scrollIntoView({block:'start'});return}
 const pick=ev.target.closest('[data-coach]');
 if(pick&&!busy){
   coachGoal=pick.dataset.coach;
   render();
   box.querySelector('[data-coach][aria-pressed=true]')?.focus({preventScroll:true});
   return;
 }
 const t=ev.target.closest('[data-et2]');if(t){if(busy)return;tab=t.dataset.et2;msg='';fait=null;resc=null;ids=null;render();return}
 const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.go){location.hash=b.dataset.go;return}
 if(b.id==='esNew')run(b,async()=>{await LI.qrLib().catch(()=>{});code=await DB.newCode();msg='';render()});
 if(b.id==='elCop')run(b,async()=>{try{await navigator.clipboard.writeText(LI.url(code.code));tell('Lien copié.')}catch{prompt('Copie ce lien :',LI.url(code.code))}});
 if(b.id==='elGo')goog(b,async()=>{const x=await LI.relier();if(x.r==='ok'){msg='Compte Google relié. Tu peux maintenant retrouver ton espace partout.';render();return}
  if(!confirm("Ce compte Google ouvre déjà un autre espace. Ouvrir cet autre espace ici ? Celui de cet appareil ne s'ouvrira plus. Si tu n'en veux plus, annule et supprime-le d'abord."))return;await LI.passer(x.cred);location.reload()});
 if(b.id==='elOub'&&confirm('Ne plus relier ce compte Google ? Tes données restent, mais tu ne pourras plus les retrouver avec Google.'))goog(b,async()=>{await LI.oublier();msg='Compte Google retiré.';render()});
 if(b.id==='esExp'){const u=URL.createObjectURL(new Blob([JSON.stringify({pseudo:DB.name(),maj:day(DB.st.data.at),profil:prof(),heros:HE.lisible(),equipement:EQ.lisible(),animaux:AN.lisible(),experts:EX.lisible(),reserves:CA.lisible()},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='mon-espace-sparta.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1000)}
 if(b.id==='esDel'&&confirm('Supprimer ton espace et toutes ses données ? Tu ne pourras pas revenir en arrière.'))run(b,async()=>{razl();await DB.wipe();tab='dash';msg='';code=null;render()});
 if(b.id==='esIds')run(b,async()=>{ids=await DB.idList();render()});
 if(b.id==='erMaj')run(b,async()=>{await DB.relire();fait=RE.reprendre();await DB.envoi();render()});
 if(b.id==='erOk')run(b,async()=>{RE.reprendre();await DB.envoi();render()});
 if(b.id==='esRes')run(b,async()=>{resc=await DB.rescueList();render()})});
box.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target,b=f.querySelector('button[type=submit]');
 if(f.id==='esForm')run(b,async()=>{const p={};for(const [k,v] of new FormData(f)){const s=String(v).trim();if(s==='')continue;p[k]=['pw','gen','mar','nbm'].includes(k)?+s:s}
  const first=!(DB.st&&DB.st.data),r=await DB.save(p);msg=r==='ok'?'Profil enregistré.':'Pas de réseau : ton profil est gardé sur cet appareil et partira dès le retour du réseau.';if(first)tab='dash';render()});
 if(f.id==='esJoin')run(b,async()=>{const mine=DB.st&&DB.st.data;if(mine&&!confirm('Remplacer l\'espace de cet appareil ? Ses données actuelles ne seront plus visibles ici, et seront supprimées si elles ont été créées sur cet appareil.'))return;
  await DB.envoi();const r=await DB.join(f.elements.code.value);if(r==='ok'){razl();tab='dash';msg='';code=null;render()}else tell(LI.TXT[r],mine?'':'esMsg2')},$('esMsg2')?'esMsg2':'');
 if(f.dataset.esi)run(b,async()=>{const s=f.querySelector('select'),a=ids.find(x=>x.id===f.dataset.esi);if(!a||!s.value)return;await DB.idOk(a.id,s.value,`ID de ${a.name} confirmé : ${s.value}`);ids=ids.filter(x=>x!==a);msg='ID confirmé. Le joueur verra ses stats à la prochaine ouverture de son espace.';render()});
 if(f.id==='esResF')run(b,async()=>{const s=resc.sp.find(x=>x.id===$('esRe').value),a=resc.ac.find(x=>x.id===$('esRu').value);if(!s||!a)return;
  if(!confirm(`Rattacher l'appareil de ${a.name} à l'espace de ${s.name} ?`))return;await DB.rescue(s.id,a.id,`Espace de ${s.name} rattaché à l'appareil de ${a.name}`);resc=null;msg='Appareil rattaché. Le joueur peut recharger la page.';render()})});
let was=null,key=()=>(DB.allowed()?1:0)+'|'+FB.uid()+'|'+(FB.who?FB.who.oid:'');
async function open(){const k=key();if(k===was)return;was=k;coachGoal=null;msg='';razl();if(!DB.allowed()){render();return}
 box.innerHTML='<p class="note">Ouverture de ton espace…</p>';
 try{await DB.load();render()}catch(x){console.warn('espace',x);was=null;box.innerHTML=`<div class="card"><h3>Ton espace ne s'ouvre pas</h3><p class="note" style="margin:6px 0 14px">${e(fail(x))}</p><button type="button" class="ghost" id="esRetry">Réessayer</button></div>`;$('esRetry').addEventListener('click',open);window.ESP_SEUL()}}
window.ESPACE={open,onglet(t){tab=t;msg='';if(DB.st)render()}};
// L'état d'accès arrive parfois après la page : on revérifie tant que la page est affichée
for(let i=0;i<20&&!window.__ACC;i++)await new Promise(r=>setTimeout(r,150));
await open();setInterval(()=>{if(/^#(espace|compte)$/.test(location.hash)&&!busy)open()},3000);
})();
