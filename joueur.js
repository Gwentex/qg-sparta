// Fiche joueur (clic sur un pseudo) et carte d'une alliance ennemie (clic sur son nom dans le SvS).
// Données : data/joueurs.json (relevé public wosatlas : 100 premiers de 782 et 876 + nos membres) et data/r876.json (positions).
// Les faits lus et les estimations sont séparés : une estimation est un calcul, jamais une donnée du jeu.
{
const VER='20261228d';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=()=>window.__QG||{};
const fmt=v=>{v=+v;if(!isFinite(v)||!v)return '—';const M=v/1e6;return M>=1000?(M/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Md':M.toLocaleString('fr-FR',{maximumFractionDigits:1})+' M'};
const dt=v=>v?new Date(v).toLocaleString('fr-FR',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC':'—';
const dd=v=>v?new Date(v).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'';
const fc=h=>{h=+h;if(!h)return '—';return h>30?'FC'+Math.ceil((h-30)/5)+' ('+h+')':'Niveau '+h};
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
let J=null,JP=null,R8=null,R8P=null;
const loadJ=()=>JP||(JP=fetch('data/joueurs.json?v='+VER).then(r=>r.ok?r.json():null).then(d=>J=d).catch(()=>null));
const loadR=()=>R8P||(R8P=fetch('data/r876.json?v='+VER).then(r=>r.ok?r.json():null).then(d=>R8=d).catch(()=>null));
const pct=(arr,v)=>{const s=arr.filter(x=>isFinite(x)).sort((a,b)=>a-b);if(!s.length)return null;let i=0;while(i<s.length&&s[i]<=v)i++;return Math.round(i/s.length*100)};

function dlg(id,cls){let d=document.getElementById(id);if(d)return d;d=document.createElement('dialog');d.id=id;d.className=cls;document.body.appendChild(d);
 // fermer en touchant à côté de la fenêtre
 d.addEventListener('click',ev=>{if(ev.target===d)d.close()});return d}

// ---------- fiche joueur ----------
function findP(key){const P=(J&&J.p)||{};const ms=Q().members||[];
 if(key.startsWith('n:')){const [,st,...n]=key.split(':');const nm=norm(n.join(':'));
  const id=Object.keys(P).find(k=>norm(P[k].n)===nm&&(!st||String(P[k].st)===st))||Object.keys(P).find(k=>norm(P[k].n)===nm);
  const m=ms.find(x=>(id&&String(x.atlas)===id)||(st==='782'&&norm(x.name)===nm));return {id,p:id?P[id]:null,m,name:n.join(':'),st}}
 const m=ms.find(x=>x.id===key);const id=m&&m.atlas&&P[m.atlas]?String(m.atlas):null;return {id,p:id?P[id]:null,m,name:m?m.name:key,st:'782'}}

function facts(f){const p=f.p||{},m=f.m||{},rows=[];const add=(l,v)=>{if(v!=null&&v!==''&&v!=='—')rows.push([l,v])};
 add('Puissance',p.p?fmt(p.p):m.power?fmt(m.power*1e6):'');
 add('Ennemis tués',p.k?fmt(p.k):m.kills?fmt(m.kills*1e6):'');
 add('Fourneau',p.hq?fc(p.hq):m.fcFull||m.fc||'');
 add('ID en jeu',p.gid||m.pid||'');
 add('Alliance',p.at?'['+p.at+'] '+(p.an||''):m.id?'[GRC] SPARTA':'');
 add('Région',p.st?'#'+p.st+(p.home&&p.home!==p.st?' (origine #'+p.home+')':''):f.st?'#'+f.st:'');
 if(p.br&&p.br[1])add('Classement fourneau de la région','#'+p.br[1]);
 if(p.c7!=null)add('Évolution sur 7 jours',(p.c7>0?'+':'')+p.c7+' %');
 if(p.c30!=null)add('Évolution sur 30 jours',(p.c30>0?'+':'')+p.c30+' %');
 if(p.role)add('Poste officiel de la région',p.slot?'oui (n° '+p.slot+')':'oui');
 if(p.x!=null)rows.push(['Position de la ville',{h:`<button type="button" class="plpos" data-plmap="${e(p.st)}|${p.x}|${p.y}|${e(p.n)}" title="Voir sur la carte">X ${p.x} · Y ${p.y} <span>Voir sur la carte</span></button>`}]);
 if(p.sh&&new Date(p.sh)>new Date())add('Bouclier','jusqu\'au '+dt(p.sh));
 if(p.nal)add('Alliances connues',String(p.nal));
 if(p.first)add('Suivi par wosatlas depuis',dd(p.first));
 if(p.seen)add('Dernier relevé de wosatlas',dt(p.seen));
 return rows}

function estim(f){const p=f.p,P=(J&&J.p)||{},all=Object.values(P),out=[];if(!p||!p.p)return out;const ms=Q().members||[];
 const same=all.filter(x=>String(x.st)===String(p.st)&&x.p).sort((a,b)=>b.p-a.p);const rk=same.findIndex(x=>x===p)+1;
 if(rk)out.push(['Rang de puissance',`#${rk} sur ${same.length} joueurs relevés de la région #${p.st}`,'Classement des joueurs du fichier (les 100 premiers de la région, plus nos membres).']);
 if(p.k){const kp=x=>x.k&&x.p?x.k/(x.p/1e6):NaN,v=kp(p),c=pct(all.map(kp),v);if(c!=null){const t=c>=75?'très offensif':c>=45?'équilibré':c>=20?'plutôt bâtisseur':'surtout bâtisseur';out.push(['Profil de combat',`${t} (ennemis tués = ${(v/1e4).toLocaleString('fr-FR',{maximumFractionDigits:1})} % de sa puissance, plus que ${c} % des joueurs relevés)`,'Rapport entre ennemis tués et puissance, comparé aux '+all.length+' joueurs du fichier.'])}}
 if(p.c30!=null&&isFinite(+p.c30)){const pr=p.p*(1+p.c30/100);out.push(['Puissance dans 30 jours',`environ ${fmt(pr)} si son rythme des 30 derniers jours continue`,'Calcul : puissance actuelle × évolution des 30 derniers jours ('+(p.c30>0?'+':'')+p.c30+' %).'])}
 if(String(p.at||'')!=='GRC'){const ours=ms.filter(m=>!m.left&&(Q().pow?Q().pow(m):+m.power||0)>0).map(m=>({m,v:(Q().pow?Q().pow(m):+m.power)*1e6})).sort((a,b)=>b.v-a.v);
  const c=pct(all.map(x=>x.p),p.p),lvl=c>=90?'très élevée':c>=65?'élevée':c>=35?'moyenne':'faible';
  const can=ours.filter(o=>o.v>=p.p*.9).slice(0,5);
  out.push(['Menace',`${lvl} (plus puissant que ${c} % des joueurs relevés)`,'Place de sa puissance parmi les '+all.length+' joueurs du fichier.']);
  out.push(['Chez nous, de taille à lui tenir tête',can.length?can.map(o=>`${e(o.m.name)} (${fmt(o.v)})`).join(', '):'personne à 90 % de sa puissance ou plus','Membres de SPARTA dont la puissance atteint au moins 90 % de la sienne. La puissance ne dit pas tout : héros, troupes et bonus comptent aussi.',1])}
 else if(f.m){const ours=ms.filter(m=>!m.left).map(m=>Q().pow?Q().pow(m):+m.power||0).filter(v=>v>0).sort((a,b)=>b-a),v=Q().pow?Q().pow(f.m):+f.m.power,r=ours.indexOf(v)+1;if(r)out.push(['Place dans SPARTA',`#${r} sur ${ours.length} par la puissance`,'Puissance enregistrée sur le site.'])}
 return out}

function siteRows(f){const m=f.m;if(!m)return [];const q=Q(),rows=[],off=(q.lvl||0)>=1;
 rows.push(['Rang dans l\'alliance',(m.rank||'—')+(m.rank==='R5'?' · Chef d\'alliance':'')+(m.rkv?'':' (à confirmer)')]);
 if(m.aka)rows.push(['Nom sur Discord',m.aka]);
 if(m.seen)rows.push(['Vu en jeu',dd(m.seen)]);
 try{const s=q.fOf&&q.fOf(m);if(s&&s.legion)rows.push(['Fonderie','Légion '+s.legion+(s.role==='sub'?' · remplaçant':'')+(s.post?' · poste choisi':'')])}catch{}
 try{if(q.bsOf){const ev={canyon:'Canyon',chateau:'Château SvS',tyran:'Tyran'};const L=Object.keys(ev).map(k=>{const s=q.bsOf(k,m);return s&&s.legion?ev[k]+(k==='canyon'?' L'+s.legion:''):''}).filter(Boolean);if(L.length)rows.push(['Inscrit aussi à',L.join(', ')])}}catch{}
 if(m.note&&off)rows.push(['Remarque des officiers',m.note]);
 return rows}

const NOPUB=[['Héros','niveaux, étoiles, équipement'],['Animaux','niveaux et talents'],['Experts','niveaux et compétences'],['Équipement du chef','pièces et qualité'],['Talismans','niveaux par pièce'],['Recherche et troupes','technologies, niveaux de troupes']];

async function openP(key,extra){const d=dlg('plDlg','pldlg');d.innerHTML='<div class="plb"><p class="note">Chargement de la fiche…</p></div>';if(!d.open)d.showModal();await loadJ();const f=findP(key);if(!f.p&&extra)f.p={n:f.name,...extra,_map:1};const p=f.p,m=f.m;
 const name=(p&&p.n)||(m&&m.name)||f.name;const av0=m&&window.avHtmlX?window.avHtmlX(m):`<span class="plav none">${e(([...String(name).replace(/[^\p{L}\p{N}]/gu,'')][0]||'?').toUpperCase())}</span>`;const av=m&&m.rank==='R5'&&!m.left&&window.fireAvX?window.fireAvX(av0):av0;
 const F=facts(f),E=estim(f),S=siteRows(f),tag=p&&p.at?p.at:(m?'GRC':'');
 const tbl=r=>`<dl class="plgrid">${r.map(([l,v])=>`<div><dt>${e(l)}</dt><dd>${v&&v.h?v.h:e(v)}</dd></div>`).join('')}</dl>`;
 let h=`<div class="plb"><button type="button" class="plx" aria-label="Fermer">×</button><header class="plh${m&&m.rank==='R5'?' r5':''}">${av}<div><h2 id="plT">${e(name)}</h2><p>${tag?'['+e(tag)+'] ':''}${p&&p.an?e(p.an):m?'SPARTA':''}${(p&&p.st)||f.st?' · Région #'+e((p&&p.st)||f.st):''}${m&&m.rank?' · '+e(m.rank):''}</p></div></header>`;
 h+=`<section><h3>Ce qu'on sait</h3>${F.length?tbl(F):'<p class="note">Ce joueur n\'est pas encore dans le relevé du QG.</p>'}<p class="plsrc">${p&&p._map?'Puissance et position tirées du relevé des positions de wosatlas. Ce joueur n\'est pas dans le relevé détaillé du QG (100 premiers de la région et nos membres).':p?'Données publiques de wosatlas, relevées par le QG le '+dt(J.at)+'. '+(p.seen?'wosatlas l\'a vu pour la dernière fois le '+dt(p.seen)+'.':''):m?'Données du site.':''}</p></section>`;
 if(S.length)h+=`<section><h3>Sur le QG</h3>${tbl(S)}</section>`;
 if(p&&p.nh&&p.nh.length>1)h+=`<section><h3>Anciens pseudos</h3><ul class="plhist">${p.nh.map(([n,t])=>`<li><b>${e(n)}</b>${t?' <span>depuis le '+e(dd(t))+'</span>':''}</li>`).join('')}</ul></section>`;
 if(p&&p.ah&&p.ah.length)h+=`<section><h3>Parcours d'alliances</h3><ul class="plhist">${p.ah.map(([t,n,a,b])=>`<li><b>[${e(t||'?')}]</b> ${e(n||'')} <span>${a?'du '+e(dd(a)):''}${b?' au '+e(dd(b)):' · actuelle'}</span></li>`).join('')}</ul></section>`;
 if(E.length)h+=`<section class="plest"><h3>Estimations du QG</h3><p class="note" style="margin:0 0 8px">Calculs faits à partir des chiffres ci-dessus. Ce ne sont pas des données du jeu.</p>${E.map(([l,v,b,raw])=>`<div class="ple"><b>${e(l)}</b><span>${raw?v:e(v)}</span><small>${e(b)}</small></div>`).join('')}</section>`;
 h+=`<section class="plno"><h3>Non disponible</h3><ul>${NOPUB.map(([a,b])=>`<li><b>${a}</b> <span>(${b})</span></li>`).join('')}</ul><p class="note">Aucune source publique ne donne ces informations : le jeu ne les montre qu'au joueur lui-même. Le QG ne les invente pas.</p></section>`;
 const at=f.id||(m&&m.atlas);if(at&&/^\d+$/.test(String(at)))h+=`<p class="plsrc"><a href="https://wosatlas.com/fr/players/${e(at)}" target="_blank" rel="noopener">Voir sa page sur wosatlas</a></p>`;
 h+='</div>';d.innerHTML=h;d.setAttribute('aria-labelledby','plT');d.querySelector('.plx').addEventListener('click',()=>d.close())}

// ---------- carte d'une alliance ennemie ----------
async function openA(tag){const d=dlg('amDlg','pldlg amdlg');d.innerHTML='<div class="plb"><p class="note">Chargement de la carte…</p></div>';if(!d.open)d.showModal();await loadR();
 if(!R8){d.innerHTML='<div class="plb"><button type="button" class="plx" aria-label="Fermer">×</button><p class="note">Les positions ne sont pas disponibles pour le moment.</p></div>';d.querySelector('.plx').addEventListener('click',()=>d.close());return}
 const i=R8.al.findIndex(a=>a.t===tag),a=R8.al[i];
 d.innerHTML=`<div class="plb"><button type="button" class="plx" aria-label="Fermer">×</button><header class="plh"><span class="plav none amt">${e(tag)}</span><div><h2 id="amT">[${e(tag)}] ${e(a&&a.n&&a.n!=='null'?a.n:'')}</h2><p>Région #${e(R8.state)} · positions relevées par wosatlas le ${e(dt(R8.scan))}${a?' · '+a.m+' chefs placés · '+fmt(a.p*1e6):''}</p></div></header>${a?'':`<p class="note">Cette alliance n'est pas dans le relevé des positions (seules les ${R8.al.length} plus grosses alliances de la région y sont). La carte montre les autres.</p>`}<div id="amBox"></div></div>`;
 d.setAttribute('aria-labelledby','amT');d.querySelector('.plx').addEventListener('click',()=>d.close());
 if(window.SMAP)window.SMAP(d.querySelector('#amBox'),{id:'am',ro:true,st:R8.state,data:R8,sel:i>=0?i:null,note:(R)=>`Chaque point est la ville d'un chef. Touche une ville pour ouvrir la fiche du joueur. Glisse pour te déplacer, molette, pincement ou boutons pour zoomer : de près, chaque ville apparaît à sa place avec son nom et sa puissance. Choisis une autre alliance dans la liste. ${R.length} chefs des ${R8.al.length} plus grosses alliances de la région #${e(R8.state)}, positions relevées par wosatlas le ${e(dt(R8.scan))} (environ une fois par jour) : elles peuvent avoir changé depuis.`})}

// ---------- ville d'un joueur sur la carte ----------
async function openM(st,x,y,n){const d=dlg('pmDlg','pldlg amdlg');d.innerHTML='<div class="plb"><p class="note">Chargement de la carte…</p></div>';if(!d.open)d.showModal();
 let data=null,src='';if(String(st)==='876'){await loadR();data=R8;src=R8?'positions relevées par wosatlas le '+dt(R8.scan):''}
 else if(String(st)==='782'&&window.SMAP0&&window.SMAP0.data()){data=window.SMAP0.data();src=data.scan?'positions relevées par wosatlas le '+dt(data.scan):''}
 if(!data)data={rows:'',al:[]};
 const c=`X ${x} · Y ${y}`;
 d.innerHTML=`<div class="plb"><button type="button" class="plx" aria-label="Fermer">×</button><header class="plh"><span class="plav none amt" style="background:#ff3b3b;color:#fff;border-color:#fff">📍</span><div><h2 id="pmT">${e(n)}</h2><p>Région #${e(st)} · <b class="pmc">${c}</b> <button type="button" class="ghost pmcp">Copier</button></p></div></header><p class="note" style="margin:0 0 10px">Dans le jeu : ouvre la carte de la région #${e(st)}, touche la loupe des coordonnées et tape X ${x}, Y ${y}. Les villes peuvent bouger : ${e(src||'position tirée du relevé du QG')}.</p><div id="pmBox"></div></div>`;
 d.setAttribute('aria-labelledby','pmT');d.querySelector('.plx').addEventListener('click',()=>d.close());
 d.querySelector('.pmcp').addEventListener('click',ev=>{navigator.clipboard?.writeText(`X:${x} Y:${y}`).then(()=>{ev.target.textContent='Copié'}).catch(()=>{})});
 if(window.SMAP)window.SMAP(d.querySelector('#pmBox'),{id:'pm',ro:true,st,data,mark:{x:+x,y:+y,n},note:()=>`Le repère rouge montre la ville. Les autres points sont les chefs voisins. Glisse pour te déplacer, molette ou boutons pour zoomer.`})}

document.addEventListener('click',ev=>{const a=ev.target.closest&&ev.target.closest('[data-pl]');if(a){ev.preventDefault();openP(a.dataset.pl);return}
 const pm=ev.target.closest&&ev.target.closest('[data-plmap]');if(pm){ev.preventDefault();const [st,x,y,...n]=pm.dataset.plmap.split('|');openM(st,x,y,n.join('|'));return}
 const b=ev.target.closest&&ev.target.closest('[data-amap]');if(b){ev.preventDefault();openA(b.dataset.amap)}});
window.qgPlayer=openP;window.qgCityMap=openM;window.qgAllyMap=openA;
}
