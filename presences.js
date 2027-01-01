// Présence aux batailles : le joueur répond en une touche (accueil et Batailles), les officiers voient qui vient et qui n'a pas répondu.
// La réponse est dans la fiche d'inscription du joueur : fonderie/<membre> ou bsign/<bataille>_<membre>, champs av, wish, snote, at.
// Elle ne vaut que pour la prochaine bataille : une réponse donnée avant la fin de la précédente n'est plus affichée.
// Accueil : seules les fiches du joueur sont lues, une ou deux, pour ménager le quota gratuit de Firestore.
(()=>{
const $=id=>document.getElementById(id),FB=window.__FB,Q=window.__QG,R=window.__PR;if(!FB||!Q||!R)return;const {F,fs}=FB,{esc}=R,DAY=864e5;
const EV={fonderie:{ids:['a-fond1','a-fond3'],img:'fonderie',n:'Bataille de la Fonderie'},canyon:{ids:['a-canyon'],img:'fonderie',n:'Conflit du Canyon'},chateau:{ids:['a-svs'],img:'svs',n:'SvS : bataille du château'}};
const AV=[['oui','Oui'],['peut-etre','Peut-être'],['non','Non']],DIT={oui:'Réponse enregistrée : tu seras là.','peut-etre':'Réponse enregistrée : peut-être.',non:'Réponse enregistrée : tu ne seras pas là.'};
const off=()=>Q.lvl>=1,norm=s=>String(s||'').trim().toLowerCase();
// Membre lié à cet appareil : fiche de l'officier, sinon pseudo de l'accès validé
function moi(){const M=Q.members.filter(m=>!m.left),w=FB.who,a=window.__ACC&&__ACC.my;if(w){const m=M.find(m=>m.id===w.mid)||M.find(m=>norm(m.name)===norm(w.name));if(m)return m}
 return a&&a.st==='ok'?M.find(m=>norm(m.name)===norm(a.name))||null:null}

// ---------- bataille en cours ou à venir ----------
let memo={k:''};
function bat(ev){const now=Date.now(),k=Math.floor(now/6e4)+'|'+R.cle();if(memo.k!==k)memo={k};if(memo[ev]!==undefined)return memo[ev];
 const L=R.upcoming(now-62*DAY,now+62*DAY).filter(o=>EV[ev].ids.includes(o.e.id)),fin=o=>o.t+(+o.e.dur||0)*6e4,i=L.findIndex(o=>fin(o)>now);
 return memo[ev]=i<0?null:{ev,t:L[i].t,dep:i?fin(L[i-1]):0}}
const vaut=(ev,s)=>{if(!s||!s.av)return '';const b=EV[ev]&&bat(ev);return !EV[ev]||!b||(+s.at||0)>=b.dep?s.av:''};
const chemin=(ev,id)=>ev==='fonderie'?'fonderie/'+id:`bsign/${ev}_${id}`,lu=ev=>R.lu[ev==='fonderie'?'fonderie':'bsign'],col=(ev,m)=>(ev==='fonderie'?Q.fOf(m):Q.bsOf(ev,m))||{};
const quand=t=>`${R.dayLabel(t)} · ${R.hm(t)}`;

// ---------- réponse ----------
const mes={};let lus='';
const fiche=(ev,m)=>lu(ev)?col(ev,m):mes[chemin(ev,m.id)]||{};
async function repondre(ev,m,p){const c=chemin(ev,m.id),s=fiche(ev,m),vieux=!vaut(ev,s),d={...(vieux?{wish:'',snote:''}:{}),...p,at:Date.now(),_t:Date.now()};
 const base=ev==='fonderie'?{id:m.id}:{id:`${ev}_${m.id}`,ev,mid:m.id},neuf=!Object.keys(s).length;
 // Fiche existante : on ne touche qu'à la réponse, jamais à la légion ni au poste donnés par un officier
 if(neuf)await F.setDoc(F.doc(fs,c),{...base,legion:'',role:'',post:'',xp:[],wish:'',snote:'',...d});else await F.setDoc(F.doc(fs,c),d,{merge:true});
 mes[c]={...s,...base,...d}}
async function lire(){const m=moi();if(!m)return false;const L=Object.keys(EV).filter(ev=>{const b=bat(ev);return b&&b.t-Date.now()<10*DAY}),k=m.id+L;if(lus===k)return true;
 try{await Promise.all(L.map(async ev=>{const s=await F.getDoc(F.doc(fs,chemin(ev,m.id)));mes[chemin(ev,m.id)]=s.exists()&&!s.data()._del?s.data():{}}));lus=k;return true}catch{return false}}
const msg={};
function choix(ev,m){const b=bat(ev),s=fiche(ev,m),a=vaut(ev,s),ouvert=b.t>Date.now();
 return `<div class="prb" role="group" aria-label="Tu seras là ?">${AV.map(([k,t])=>`<button type="button" data-pr="${ev},${k}" aria-pressed="${a===k}"${ouvert?'':' disabled'}>${a===k?'✓ ':''}<span>${t}</span></button>`).join('')}</div>`}
const dit=(ev,m)=>{const a=vaut(ev,fiche(ev,m));return `<p class="prm${msg[ev]?' ko':''}" role="status">${msg[ev]||(bat(ev).t>Date.now()?a?DIT[a]:'':'La bataille a commencé.')}</p>`};

// ---------- accueil ----------
let replie=null;
function accueil(){const box=$('prHome');if(!box)return;const m=moi();if(!m||!lus){box.innerHTML='';return}
 const L=Object.keys(EV).map(bat).filter(b=>b&&b.t>Date.now()&&b.t-Date.now()<10*DAY).sort((a,b)=>a.t-b.t);if(!L.length){box.innerHTML='';return}
 if(replie===null)replie=L.every(b=>vaut(b.ev,fiche(b.ev,m)));
 const tx=k=>(AV.find(x=>x[0]===k)||[,'?'])[1];
 box.innerHTML=replie&&L.every(b=>vaut(b.ev,fiche(b.ev,m)))?`<div class="card prc prs"><div>${L.map(b=>`<p><b>${EV[b.ev].n}</b> <span>${quand(b.t)}</span> <em class="a-${vaut(b.ev,fiche(b.ev,m))}">${tx(vaut(b.ev,fiche(b.ev,m)))}</em></p>`).join('')}</div><button type="button" class="ghost" data-prm>Modifier</button></div>`
 :`<div class="card prc"><h3>Tu seras là ?</h3>${L.map(b=>`<div class="prl"><div class="prt"><b>${EV[b.ev].n}</b><small>${quand(b.t)}</small>${dit(b.ev,m)}</div>${choix(b.ev,m)}</div>`).join('')}</div>`}

// ---------- Batailles ----------
let vue=null,prec=false,histo=false;// vue : liste ouverte (null = repliée) ; prec : précisions ouvertes
const pw=m=>Q.pow(m);
function voeux(ev){return ev==='fonderie'||ev==='canyon'?[['','Peu importe'],['1','Légion 1'],['2','Légion 2']]:[['','Peu importe'],...Q.BEV.chateau.roles.filter(r=>r[0]!=='sub').map(r=>[r[0],r[1]])]}
function joueur(ev){const m=moi(),b=bat(ev);if(!b)return '';
 if(!m)return `<div class="card prc"><h3>Tu seras là ?</h3><p class="note">Ton pseudo ne correspond à aucun membre de la liste. Demande à un R4 de le vérifier.</p></div>`;
 const s=fiche(ev,m),a=vaut(ev,s);
 const plus=a&&b.t>Date.now(),w=s.wish&&(voeux(ev).find(x=>x[0]===s.wish)||[])[1];
 return `<div class="card prc"><div class="prl"><div class="prt"><h3>Tu seras là ?</h3><small>${quand(b.t)}</small>${dit(ev,m)}${plus&&!prec&&(w||s.snote)?`<small>${[w,s.snote&&esc(s.snote)].filter(Boolean).map(x=>`<span>${x}</span>`).join(' ')}</small>`:''}</div>${choix(ev,m)}${plus?`<button type="button" class="prx" data-prd aria-expanded="${prec}">Préciser ma réponse</button>`:''}</div>${plus&&prec?`<form data-prf="${ev}"><label>${ev==='chateau'?'Je préfère':'Légion souhaitée'}<select name="w">${voeux(ev).map(([v,t])=>`<option value="${v}"${v===(s.wish||'')?' selected':''}>${t}</option>`).join('')}</select></label><label>Remarque<input name="n" maxlength="120" value="${esc(s.snote||'')}" placeholder="Ex. dispo seulement la 1re heure"></label><button type="submit" class="ghost">Enregistrer</button></form>`:''}</div>`}
const NV=[['','Sans réponse'],['oui','Oui'],['peut-etre','Peut-être'],['non','Non']];
function officiers(ev){const b=bat(ev);if(!b||!off()||!lu(ev))return '';
 const M=Q.members.filter(m=>!m.left).sort((x,y)=>pw(y)-pw(x)),G={'':[],oui:[],'peut-etre':[],non:[]};for(const m of M)(G[vaut(ev,col(ev,m))]||G['']).push(m);
 const H=window.histPres&&histPres(),P=H&&H.ok&&window.qgBilan?Object.fromEntries(qgBilan.calc(H.H,H.P,M).J.map(r=>[r.id,r])):null;
 const venu=m=>{const r=P&&P[m.id];return r&&r.tot?`<em class="${r.ok===r.tot?'a-oui':r.ok?'a-peut-etre':'a-non'}">Venu ${r.ok} fois sur ${r.tot}</em>`:P?'<em>Pas encore de suivi</em>':''};
 const det=m=>{const s=col(ev,m),x=[Q.pow(m)?R.fmtP(pw(m)):''];if(s.legion&&ev!=='chateau')x.push('Légion '+s.legion);if(s.src==='jeu')x.push('Inscrit dans le jeu');if(vaut(ev,s)&&s.snote)x.push(s.snote);return x.filter(Boolean)};
 const ouv=vue!==null,L=ouv?G[vue]:[];
 return `<div class="card prc"><div class="prl"><div class="prt"><h3>Qui sera là ?</h3><small>Visible des officiers seulement.</small></div><div class="prn">${NV.slice(1).concat([NV[0]]).map(([k,t])=>`<button type="button" data-prv="${k}" aria-expanded="${vue===k}"><b class="a-${k||'rien'}">${G[k].length}</b><small>${t}</small></button>`).join('')}</div><button type="button" class="prx" data-prv="${ouv?vue:''}" aria-expanded="${ouv}">${ouv?'Masquer la liste':'Voir la liste'}</button></div>
 ${ouv?`<div class="prh"><div><h4>${vue?NV.find(x=>x[0]===vue)[1]:"À relancer d'abord"}</h4>${vue?'':`<small>Les plus puissants qui n'ont pas répondu.</small>`}</div>${L.length?`<button type="button" class="ghost" data-prc="${ev}">Copier les pseudos</button>`:''}</div>${L.length?`<ul>${L.map(m=>`<li><div><b translate="no">${esc(m.name)}</b><small>${det(m).map(x=>`<span>${esc(x)}</span>`).join(' ')} ${venu(m)}</small></div><select data-pro="${ev},${esc(m.id)}" aria-label="Noter sa réponse">${[['','—'],...AV].map(([k,t])=>`<option value="${k}"${k===vue?' selected':''}${k===''&&vue?' disabled':''}>${t}</option>`).join('')}</select></li>`).join('')}</ul>`:'<p class="empty">Personne dans cette liste.</p>'}<p class="prm${msg.o&&msg.o[1]?' ko':''}" role="status">${msg.o?msg.o[0]:''}</p>`:''}</div>`}
function batailles(){const box=$('prBat');if(!box)return;const ev=Q.curBv;if(location.hash!=='#batailles'||!EV[ev]||!(moi()||off()||window.__ACC&&__ACC.my)){box.innerHTML='';return}
 if(off()&&!histo&&window.histCharge){histo=true;histCharge()}
 const f=document.activeElement;if(f&&box.contains(f)&&/^(INPUT|SELECT)$/.test(f.tagName))return;// ne pas effacer ce qui est en train d'être rempli
 const y=box.querySelector('ul'),top=y?y.scrollTop:0,o=officiers(ev);box.innerHTML=joueur(ev)+o;const z=box.querySelector('ul');if(z)z.scrollTop=top}
let att=0;function rendre(){if(att)return;att=requestAnimationFrame(()=>{att=0;accueil();batailles()})}

// ---------- actions ----------
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pr],[data-prm],[data-prv],[data-prc],[data-prd]');if(!b)return;
 if('prm' in b.dataset){replie=false;rendre();return}
 if('prd' in b.dataset){prec=!prec;rendre();return}
 if('prv' in b.dataset){vue=vue===b.dataset.prv?null:b.dataset.prv;msg.o=null;const u=document.querySelector('#prBat ul');if(u)u.scrollTop=0;rendre();return}
 if('prc' in b.dataset){const ev=b.dataset.prc,t=Q.members.filter(m=>!m.left&&(vaut(ev,col(ev,m))||'')===vue).sort((x,y)=>pw(y)-pw(x)).map(m=>m.name).join(', ');
  try{await navigator.clipboard.writeText(t);msg.o=['Pseudos copiés.']}catch{msg.o=['La copie a échoué sur cet appareil.',1]}rendre();return}
 const [ev,k]=b.dataset.pr.split(','),m=moi(),x=bat(ev);if(!m||!x||x.t<=Date.now()){rendre();return}
 if(vaut(ev,fiche(ev,m))===k)return;b.disabled=true;replie=false;
 try{await repondre(ev,m,{av:k});msg[ev]=''}catch{msg[ev]="Échec de l'enregistrement. Réessaie."}rendre()});
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-prf]');if(!f)return;e.preventDefault();const ev=f.dataset.prf,m=moi();document.activeElement&&document.activeElement.blur();
 try{await repondre(ev,m,{av:vaut(ev,fiche(ev,m)),wish:f.w.value,snote:f.n.value.trim()});msg[ev]='';prec=false}catch{msg[ev]="Échec de l'enregistrement. Réessaie."}rendre()});
document.addEventListener('change',async e=>{const s=e.target.closest('[data-pro]');if(!s||!s.value)return;const i=s.dataset.pro.indexOf(','),ev=s.dataset.pro.slice(0,i),m=Q.members.find(x=>x.id===s.dataset.pro.slice(i+1)),v=s.value;s.blur();
 try{await repondre(ev,m,{av:v});msg.o=['Réponse notée.']}catch{msg.o=["Échec de l'enregistrement. Réessaie.",1]}rendre()});
window.presRender=rendre;window.presAv=vaut;
const charge=async()=>{if(location.hash&&location.hash!=='#planning'){rendre();return}for(let i=0;i<40&&!moi();i++)await new Promise(r=>setTimeout(r,300));await lire();rendre()};
addEventListener('hashchange',charge);FB.ready.then(charge);setInterval(rendre,60000);
})();
