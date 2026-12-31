// Fiche joueur (clic sur un pseudo) et carte d'une alliance ennemie (clic sur son nom dans le SvS).
// Données : data/joueurs.json (relevé public wosatlas : 100 premiers de 782 et 876 + nos membres) et data/r876.json (positions).
// Les faits lus et les estimations sont séparés : une estimation est un calcul, jamais une donnée du jeu.
{
const VER='20261228e';
const GJ=document.createElement('style');GJ.textContent=`
.gjhd{margin:-22px -22px 0;padding:22px 60px 16px 22px;background:linear-gradient(100deg,#1f63a8,#17395f 70%);border-bottom:3px solid #e0a05a}.gjhd.foe{background:linear-gradient(100deg,#a82a2a,#4f1620 70%);border-color:#ff8a7a}.gjhd p{color:#fff}
.gjhd .plav{border:3px solid #ffd27a}
.gjtop{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}.gjtop div{background:linear-gradient(#6d462f,#4c3120);border:1px solid #b57c45;border-radius:10px;padding:8px;text-align:center;min-width:0}.gjtop span{display:block;font-size:13px;color:#faeee1}.gjtop b{font:700 22px 'Barlow Condensed',sans-serif;color:#fff}
.gjst{color:#ffc93c;font-style:normal;letter-spacing:1px;font-size:16px;white-space:nowrap}.gjst i{color:rgba(255,255,255,.25);font-style:normal}.gjst small{color:#fff;margin-left:4px;font-size:13px}
.gjff{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gjff>div{border-radius:10px;padding:10px 12px;background:rgba(80,200,120,.14);border:1px solid #58c47c}.gjff>.ko{background:rgba(255,100,90,.13);border-color:#ff7d70}.gjff ul{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:14px}.gjff li{display:flex;justify-content:space-between;gap:8px}.gjff .plsrc{grid-column:1/-1;margin:0}.plb .gjff h3{color:#fff}
.gjtr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.gjtr div{border-radius:10px;padding:10px 6px;text-align:center;border:2px solid;background:linear-gradient(#533623,#2e1d14)}.gjtr .inf{border-color:#5fb6ff}.gjtr .lan{border-color:#ff7f6e}.gjtr .tir{border-color:#ffc65c}.gjtr i{display:block;font-style:normal;font-size:24px}.gjtr span{display:block;font-size:14px;color:#fff}.gjtr b{font:700 26px 'Barlow Condensed',sans-serif}.gjtr em{font-style:normal;font-weight:700;font-size:14px;color:#1a0f05;background:#ff9b4a;border-radius:6px;padding:1px 7px;margin-left:6px}
.gjhs{display:grid;gap:10px}.gjh{display:grid;grid-template-columns:92px 1fr;gap:8px 12px;background:linear-gradient(#573825,#342216);border:1px solid #9a6a40;border-radius:12px;padding:10px}.gjp{position:relative;width:92px;height:92px;border:3px solid #ffb13b;border-radius:10px;overflow:hidden;background:#c26a1e}.gjp img{width:100%;height:100%;object-fit:cover;display:block}.gjp b{position:absolute;left:0;bottom:0;background:rgba(0,0,0,.75);color:#fff;font-size:14px;padding:1px 7px;border-radius:0 8px 0 0}
.gji h4{margin:0;font:700 21px/1.1 'Barlow Condensed',sans-serif;color:#fff}.gji p{margin:2px 0 0;font-size:14px}.gji p span{color:#f0e5da}
.gjg{grid-column:1/-1;list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.gjg li{border:2px solid #7d93a8;border-radius:8px;text-align:center;padding:5px 2px;background:#271911;min-width:0}.gjg span{display:block;font-size:12px;color:#fff}.gjg b{font-size:16px}.gjg em{display:block;font-style:normal;font-size:12px;color:#ffd98a}.gjg .q-legendary{border-color:#ff5a4d;background:#42161a}.gjg .q-mythic{border-color:#ffb13b;background:#3d2a10}.gjg .q-epic{border-color:#b57bff;background:#2b1b45}.gjg .q-rare{border-color:#57a8ff}
.gjcg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.gjcg div{border:2px solid #7d93a8;border-radius:10px;padding:8px 4px;text-align:center;background:#271911}.gjcg img{width:56px;height:56px;object-fit:contain;display:block;margin:0 auto 2px}.gjcg span,.gjcg b,.gjcg i{display:block}.gjcg span{font-size:14px}.gjcg .c-rouge{border-color:#ff5a4d;background:#42161a}.gjcg .c-or{border-color:#ffb13b;background:#3d2a10}.gjcg .c-violet{border-color:#b57bff;background:#2b1b45}.gjcg .c-bleu{border-color:#57a8ff}.gjcg .c-vert{border-color:#62c96f}
.gjpw{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr));gap:6px}.gjpw div{display:flex;align-items:baseline;gap:8px;background:rgba(255,176,102,.10);border-radius:8px;padding:7px 10px}.gjpw span{flex:1;font-size:14px}.gjpw em{font-style:normal;font-weight:700;font-size:14px;color:#ffd27a}.rkl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:6px;align-items:start}.rkl details{background:rgba(255,176,102,.10);border-radius:8px}.rkl summary{display:flex;align-items:baseline;gap:8px;min-height:44px;box-sizing:border-box;padding:11px 10px;cursor:pointer;list-style:none;font-size:14px}.rkl summary::-webkit-details-marker{display:none}.rkl summary::before{content:'▸';color:#e9c39b}.rkl details[open] summary::before{content:'▾'}.rkl summary>span:first-child{flex:1}.rkl .s{white-space:nowrap}.rkl .r{color:#ffd27a;min-width:44px;text-align:right}.rkl small{font-size:12px;color:#e3d0bc;font-weight:400}.rkl ol{list-style:none;margin:0;padding:0 10px 8px}.rkl li{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,176,102,.17);font-size:14px}.rkl li.moi{color:#ffd27a}.rkl li i{font-style:normal;min-width:44px;font-weight:700}.rkl li>span{flex:1;min-width:0;overflow-wrap:anywhere}.rkl li small{display:block}.rkl li .v{flex:none;text-align:right}.rkl li em{font-style:normal;color:#e3d0bc}.rkl li button{all:unset;cursor:pointer;font-weight:700;text-decoration:underline;padding:4px 0}.rkl li button:focus-visible{outline:2px solid #ffd27a}.rkl details p{margin:0;padding:0 10px 10px;font-size:14px}
@media(max-width:520px){.gjtr span{font-size:13px}}
`;document.head.appendChild(GJ);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=()=>window.__QG||{};
const fmt=v=>{v=+v;if(!isFinite(v)||!v)return '—';const M=v/1e6;return M>=1000?(M/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Md':M.toLocaleString('fr-FR',{maximumFractionDigits:1})+' M'};
const dt=v=>v?new Date(v).toLocaleString('fr-FR',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC':'—';
const dd=v=>v?new Date(v).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'';
const fc=h=>{h=+h;if(!h)return '—';return h>30?'FC'+Math.ceil((h-30)/5)+' ('+h+')':'Niveau '+h};
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
let W=null,WP=null,J=null,JP=null,R8=null,R8P=null;
const loadJ=()=>JP||(JP=fetch('data/joueurs.json?v='+VER).then(r=>r.ok?r.json():null).then(d=>J=d).catch(()=>null));
// Stats détaillées (relevé du jour, .github/stats.mjs) : dans la base, collection wstats, lisibles par les officiers seulement (firestore.rules).
// Le relevé est coupé en morceaux ; on ne garde que ceux d'un même relevé, et rien n'est mémorisé en cas d'échec ou sans code officier.
const loadW=()=>WP||(WP=(async()=>{const B=window.__FB;if(!B)return null;await B.ready;const col=B.who?'wstats':window.__INV&&window.__INV.ok?'invstats':'';if(!col)return null;
 const q=await B.F.getDocs(B.F.collection(B.fs,col));const D=q.docs.map(d=>d.data()).filter(d=>typeof d.s==='string');if(!D.length)return null;
 const at=Math.max(...D.map(d=>d.at)),L=D.filter(d=>d.at===at).sort((x,y)=>x.i-y.i);
 return L.length===L[0].n?JSON.parse(L.map(d=>d.s).join('')):null})().catch(()=>null).then(d=>{W=d;if(!d)WP=null;return d}));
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
 if(p.first)add('Suivi par le QG depuis',dd(p.first));
 if(p.seen)add('Dernière position relevée',dt(p.seen));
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
 else if(f.m){const ours=ms.filter(m=>!m.left).map(m=>Q().pow?Q().pow(m):+m.power||0).filter(v=>v>0).sort((a,b)=>b-a),v=Q().pow?Q().pow(f.m):+f.m.power,r=ours.indexOf(v)+1;if(r)out.push(['Place dans SPARTA',`#${r} sur ${ours.length} par la puissance`,'Puissance enregistrée sur le QG.'])}
 return out}

function siteRows(f){const m=f.m;if(!m)return [];const q=Q(),rows=[],off=(q.lvl||0)>=1;
 rows.push(['Rang dans l\'alliance',(m.rank||'—')+(m.rank==='R5'?' · Chef d\'alliance':'')+(m.rkv?'':' (à confirmer)')]);
 if(m.aka)rows.push(['Nom sur Discord',m.aka]);
 if(m.seen)rows.push(['Vu en jeu',dd(m.seen)]);
 try{const s=q.fOf&&q.fOf(m);if(s&&s.legion)rows.push(['Fonderie','Légion '+s.legion+(s.role==='sub'?' · remplaçant':'')+(s.post?' · poste choisi':'')])}catch{}
 try{if(q.bsOf){const ev={canyon:'Canyon',chateau:'Château SvS'};const L=Object.keys(ev).map(k=>{const s=q.bsOf(k,m);return s&&s.legion?ev[k]+(k==='canyon'?' L'+s.legion:''):''}).filter(Boolean);if(L.length)rows.push(['Inscrit aussi à',L.join(', ')])}}catch{}
 if(m.note&&off)rows.push(['Remarque des officiers',m.note]);
 return rows}

const NOPUB=[['Héros','niveaux, étoiles, équipement'],['Animaux','niveaux et talents'],['Experts','niveaux et compétences'],['Équipement du chef','pièces et qualité'],['Talismans','niveaux par pièce'],['Recherche et troupes','technologies, niveaux de troupes']];

// ---------- stats détaillées (whiteoutstats) ----------
const SP=[['troop_power','Puissance des troupes'],['building_power','Puissance des bâtiments'],['research_power','Puissance de la recherche'],['hero_power','Puissance des héros'],['hero_gear_power','Équipement des héros'],['chief_gear_power','Équipement du chef'],['chief_charm_power','Talismans du chef'],['pet_power','Puissance des animaux'],['expert_power','Puissance des experts']];
const TT={infantry:'Infanterie',lancer:'Lanciers',marksman:'Tireurs'};
function wOf(f){const P=(W&&W.p)||{};const g=String((f.p&&f.p.gid)||(f.m&&f.m.pid)||'');return (f.id&&P[f.id])||(f.m&&f.m.atlas&&P[f.m.atlas])||(g&&Object.values(P).find(x=>x.gid===g))||(!f.p&&(!f.st||String(f.st)==='782')&&Object.values(P).find(x=>norm(x.n)===norm(f.name)))||null}
const TI={infantry:['inf','🛡'],lancer:['lan','⚔'],marksman:['tir','🏹']};
const HG={Helmet:'Casque',Gloves:'Gants',Armor:'Armure',Boots:'Bottes'};
const CG={Helmet:['Chapeau','chapeau'],Charm:['Montre','montre'],Chest:['Manteau','manteau'],Legs:['Pantalon','pantalon'],Accessory:['Bague','bague'],Weapon:['Bâton','baton']};
const CQ={2:'vert',3:'bleu',4:'violet',5:'or',6:'rouge'};
const LB={'Kill Count':'Ennemis tués','Personal Power':'Puissance','Furnace Level':'Fourneau','Migrant Score':'Score de migration','The Labyrinth':'Labyrinthe','Land of Heroes':'Terre des héros','Cave of Monsters':'Grotte des monstres','Charm Mine':'Mine des talismans','Research Center':'Centre de recherche','Gear Forge':"Forge d'équipement",'Gaia Heart':'Cœur de Gaïa','Exploration Stage':'Exploration','Island Prosperity':"Prospérité de l'île"};
// Palier d'une pièce : le libellé reçu dit « Red T3 » pour un simple rouge, c'est le niveau (l) qui fait foi
const gTier=d=>{const l=+d.l||0,fr=!window.QG_LANG||window.QG_LANG==='fr';if(l>=15){const i=Math.min(9,Math.floor((l-15)/4)),g=i<3,t=g?i:i-3;return (g?(fr?'Or':'Gold'):(fr?'Rouge':'Red'))+(t?' T'+t:'')}
 return fr?String(d.t||'').replace(/^(Purple|Epic|Blue|Green)/,c=>({Purple:'Violet',Epic:'Violet',Blue:'Bleu',Green:'Vert'}[c])):d.t||''};
// Classements : score, écart avec les voisins et le premier. W.b = les 100 premiers de chaque classement (relevé du jour) ;
// sans lui, les voisins viennent des autres joueurs relevés. Un rang que personne n'occupe dans le relevé est dit inconnu.
const BS={'Kill Count':'kills','Migrant Score':'migrant_score','The Labyrinth':'labyrinth','Land of Heroes':'land_of_heroes','Cave of Monsters':'cave_of_monsters','Charm Mine':'charm_mine','Research Center':'research_center','Gear Forge':'gear_forge','Gaia Heart':'gaia_heart','Island Prosperity':'island_prosperity'};
// Salles du Labyrinthe : le score reçu est « salle × 10000 + niveau » (la somme des six niveaux donne le score du Labyrinthe)
const SALLE=new Set(['Land of Heroes','Cave of Monsters','Charm Mine','Research Center','Gear Forge','Gaia Heart']);
const nf=v=>Math.round(v).toLocaleString('fr-FR').replace(/\u202f/g,'\u00a0');
let RK=null;
function rangs(st,n){if(!RK||RK.w!==W)RK={w:W};const k=st+'|'+n;if(RK[k])return RK[k];const M=new Map(),lv=v=>SALLE.has(n)?v%10000:v,B=W.b&&W.b[st]&&W.b[st][BS[n]];
 if(B&&B.length)B.forEach(([id,nom,v],i)=>M.set(i+1,{id:String(id),n:nom,v:lv(v)}));
 else for(const [id,x] of Object.entries(W.p||{}))if(regionDe(id)===st){const r=(x.r||[]).find(y=>y[0]===n);if(r&&r[2]&&!M.has(r[2]))M.set(r[2],{id,n:x.n,v:lv(r[1])})}
 return RK[k]=M}
const regionDe=id=>{const x=J&&J.p&&J.p[id];return x?(x.st?String(x.st):''):'782'};
function rankH(w){if(!W||!W.p)return '';const me=Object.keys(W.p).find(id=>W.p[id]===w),st=regionDe(me);
 const R=(w.r||[]).filter(x=>x[1]&&!['Personal Power','Furnace Level'].includes(x[0]));if(!R.length)return '';
 const conn=id=>J&&J.p&&J.p[id]&&J.p[id].n;
 return `<div class="rkl">${R.map(([n,v0,r0])=>{const M=st?rangs(st,n):new Map(),lv=SALLE.has(n),mine=[...M].find(([,x])=>x.id===me),r=mine?mine[0]:r0,v=mine?mine[1].v:lv?v0%10000:v0;
  const u=lv||n==='Exploration Stage'?'niveau':'';
  const li=(k,t)=>{const x=k===r?{id:me,n:w.n,v}:M.get(k),d=x?x.v-v:0;return `<li${k===r?' class="moi"':''}><i>#${k}</i><span>${t?`<small>${t}</small>`:''}${x?(k!==r&&conn(x.id)?`<button type="button" data-pl="${e(`n:${st}:${x.n}`)}" translate="no">${e(x.n)}</button>`:`<b translate="no">${e(x.n)}</b>`):'<em>Joueur non relevé</em>'}</span>${x?`<span class="v"><b>${nf(x.v)}</b>${k!==r?`<small>${d?(d>0?'+':'−')+nf(Math.abs(d)):'égalité'}</small>`:''}</span>`:''}</li>`};
  const L=r?[...new Set([1,r-1,r,r+1])].filter(k=>k>0&&(k<=r||M.has(k))):[];
  return `<details><summary><span>${e(LB[n]||n)}</span><span class="s">${u?`<small>${u}</small> `:''}<b>${nf(v)}</b></span><b class="r">${r?'#'+e(r):'—'}</b></summary>${r?`<ol>${L.map(k=>li(k,k===r?'':k===1?'Premier de la région':k<r?'Juste devant':'Juste derrière')).join('')}</ol>`:'<p>La source donne son score, mais pas son rang.</p>'}</details>`}).join('')}</div><p class="plsrc">Touche une ligne pour voir qui est devant et derrière lui. + ou − : l'écart avec son score.</p>`}
const stars=v=>{const m=/^(\d)\D*(?:Tier (\d))?/.exec(String(v??''));if(!m)return '';const n=+m[1],t=+m[2]||0;return `<span class="gjst" role="img" aria-label="${n}★${t?' +'+t:''}">${'★'.repeat(n)}<i>${'★'.repeat(Math.max(0,5-n))}</i>${t?`<small>+${t}</small>`:''}</span>`};
function statsH(w){if(!w)return '';let h='';const s=w.s||{},src=t=>t?`<p class="plsrc">Whiteout Stats, relevé le ${e(dt(t))}.</p>`:'';
 const sp=SP.filter(([k])=>s[k]),rk=sp.filter(([k])=>s[k][1]&&k!=='building_power').sort((a,b)=>s[a[0]][1]-s[b[0]][1]);
 if(rk.length>3){const li=a=>a.map(([k,l])=>`<li><span>${l}</span> <b>#${e(s[k][1])}</b></li>`).join('');h+=`<section class="gjff"><div class="ok"><h3>Points forts</h3><ul>${li(rk.slice(0,3))}</ul></div><div class="ko"><h3>Points faibles</h3><ul>${li(rk.slice(-3).reverse())}</ul></div><p class="plsrc">Ses meilleurs et ses moins bons rangs dans sa région.</p></section>`}
 if(w.t&&w.t.length)h+=`<section><h3>Troupes</h3><div class="gjtr">${w.t.map(([t,n,c])=>`<div class="${(TI[t]||[''])[0]}"><i aria-hidden="true">${(TI[t]||['',''])[1]}</i><span>${e(TT[t]||t)}</span><b>T${e(n)}</b>${c?`<em>FC${e(c)}</em>`:''}</div>`).join('')}</div><p class="plsrc">Plus haut niveau vu dans sa défense d'arène.</p></section>`;
 if(w.h&&w.h.length)h+=`<section><h3>Héros de sa défense d'arène</h3><div class="gjhs">${w.h.map(([n,l,st,x,d])=>{d=d||{};const f=String(n).toLowerCase().replace(/ /g,'-');
  return `<article class="gjh"><div class="gjp"><img src="img/heros/${e(f)}.webp" alt="" width="160" height="160" loading="lazy"><b>${e(l)}</b></div><div class="gji"><h4 translate="no">${e(n)}</h4>${stars(st)}${d.s&&d.s.length?`<p><span>Compétences</span> <b>${d.s.map(e).join(' · ')}</b></p>`:''}${x?`<p><span>Arme exclusive</span> <b>${e(x)}</b></p>`:''}</div>${d.g&&d.g.length?`<ul class="gjg">${d.g.map(([sl,en,re,q])=>`<li class="q-${e(q)}"><span>${e(HG[sl]||sl)}</span><b>+${e(en)}</b>${re?`<em>⚒ ${e(re)}</em>`:''}</li>`).join('')}</ul>`:''}</article>`}).join('')}</div><p class="plsrc">Équipement : + est l'amélioration, ⚒ la forge de maîtrise. Cadre rouge : légendaire, or : mythique, violet : épique.</p></section>`;
 if(w.gh)h+=`<section><h3>Équipement du chef</h3><p class="note">Ce joueur cache son équipement dans le jeu.</p></section>`;
 else if(w.g&&w.g.length)h+=`<section><h3>Équipement du chef</h3><div class="gjcg">${w.g.map(([n,st,d])=>{d=d||{};const c=CG[d.sl]||[d.sl||n,''];return `<div class="c-${CQ[d.q]||'x'}">${c[1]?`<img src="img/obj/eq-${c[1]}.webp" alt="" loading="lazy">`:''}<span>${e(c[0])}</span><b translate="no">${e(gTier(d))}</b><i class="gjst">${'★'.repeat(+st||0)||'☆'}</i></div>`}).join('')}</div></section>`;
 if(sp.length)h+=`<section><h3>Détail de la puissance</h3><div class="gjpw">${sp.map(([k,l])=>`<div><span>${l}</span><b>${e(fmt(s[k][0]))}</b>${s[k][1]?`<em>#${e(s[k][1])}</em>`:''}</div>`).join('')}</div><p class="plsrc">Le # est le rang du joueur dans la région.</p></section>`;
 const rh=rankH(w);if(rh)h+=`<section><h3>Classements dans sa région</h3>${rh}</section>`;
 if(w.at||w.sat)h+=src(w.at||w.sat);
 return h}
// Avec les stats détaillées, seuls ces détails restent introuvables
const NOPUB2=[['Autres héros','ceux hors de sa défense d\'arène'],['Animaux','niveaux et talents'],['Experts','niveaux et compétences'],['Talismans','niveaux par pièce'],['Recherche','technologies une par une'],['Nombre de troupes','le jeu ne le montre pas']];

async function openP(key,extra){if(window.qgFoe&&await window.qgFoe(key).catch(()=>false))return;const d=dlg('plDlg','pldlg');d.innerHTML='<div class="plb"><p class="note">Chargement de la fiche…</p></div>';if(!d.open)d.showModal();await Promise.all([loadJ(),loadW()]);const f=findP(key),w=wOf(f);if(!f.p&&extra)f.p={n:f.name,...extra,_map:1};const p=f.p,m=f.m;
 const name=(p&&p.n)||(m&&m.name)||f.name;const av0=m&&window.avHtmlX?window.avHtmlX(m):w&&/^https:\/\/[\w.-]+\.akamaized\.net\//.test(w.a||'')?`<img class="plav" src="${e(w.a)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:`<span class="plav none">${e(([...String(name).replace(/[^\p{L}\p{N}]/gu,'')][0]||'?').toUpperCase())}</span>`;const av=m&&window.rankAvX?window.rankAvX(m,av0):av0;
 const F=facts(f),E=estim(f),S=siteRows(f),tag=p&&p.at?p.at:(m?'GRC':'');
 const tbl=r=>`<dl class="plgrid">${r.map(([l,v])=>`<div><dt>${e(l)}</dt><dd>${v&&v.h?v.h:e(v)}</dd></div>`).join('')}</dl>`;
 let h=`<div class="plb"><button type="button" class="plx" aria-label="Fermer">×</button><header class="plh${m&&m.rank==='R5'?' r5':''}${w?' gjhd':''}${w&&((p&&String(p.st)!=='782')||(!p&&f.st&&f.st!=='782'))?' foe':''}">${av}<div><h2 id="plT">${e(name)}</h2><p>${tag?'['+e(tag)+'] ':''}${p&&p.an?e(p.an):m?'SPARTA':''}${(p&&p.st)||f.st?' · Région #'+e((p&&p.st)||f.st):''}${m&&m.rank?' · '+e(m.rank):''}</p></div></header>`;
 if(w)h+=`<div class="gjtop"><div><span>Puissance</span><b>${e(fmt((p&&p.p)||w.p))}</b></div><div><span>Ennemis tués</span><b>${e(fmt((p&&p.k)||w.k))}</b></div><div><span>Fourneau</span><b>${e(fc((p&&p.hq)||w.hq).replace(/ \(.*/,''))}</b></div></div>`;
 h+=statsH(w);
 h+=`<section><h3>Ce qu'on sait</h3>${F.length?tbl(F):'<p class="note">Ce joueur n\'est pas encore dans le relevé du QG.</p>'}<p class="plsrc">${p&&p._map?'Puissance et position tirées du relevé des positions. Ce joueur n\'est pas dans le relevé détaillé du QG (100 premiers de la région et nos membres).':p?'Données publiques, relevées par le QG le '+dt(J.at)+'.':m?'Données du site.':''}</p></section>`;
 if(S.length)h+=`<section><h3>Sur le QG</h3>${tbl(S)}</section>`;
 if(p&&p.nh&&p.nh.length>1)h+=`<section><h3>Anciens pseudos</h3><ul class="plhist">${p.nh.map(([n,t])=>`<li><b>${e(n)}</b>${t?' <span>depuis le '+e(dd(t))+'</span>':''}</li>`).join('')}</ul></section>`;
 if(p&&p.ah&&p.ah.length)h+=`<section><h3>Parcours d'alliances</h3><ul class="plhist">${p.ah.map(([t,n,a,b])=>`<li><b>[${e(t||'?')}]</b> ${e(n||'')} <span>${a?'du '+e(dd(a)):''}${b?' au '+e(dd(b)):' · actuelle'}</span></li>`).join('')}</ul></section>`;
 if(E.length)h+=`<section class="plest"><h3>Estimations du QG</h3><p class="note" style="margin:0 0 8px">Calculs faits à partir des chiffres ci-dessus. Ce ne sont pas des données du jeu.</p>${E.map(([l,v,b,raw])=>`<div class="ple"><b>${e(l)}</b><span>${raw?v:e(v)}</span><small>${e(b)}</small></div>`).join('')}</section>`;
 h+=`<section class="plno"><h3>Non disponible</h3><ul>${(w&&w.h?NOPUB2:NOPUB).map(([a,b])=>`<li><b>${a}</b> <span>(${b})</span></li>`).join('')}</ul><p class="note">${w||(window.__FB&&window.__FB.who)?"Aucune source publique ne donne ces informations : le jeu ne les montre qu'au joueur lui-même. Le QG ne les invente pas.":"Les stats détaillées (héros, troupes, équipement, puissances) sont réservées aux officiers de l'alliance."}</p></section>`;

 h+='</div>';d.innerHTML=h;d.setAttribute('aria-labelledby','plT');d.querySelector('.plx').addEventListener('click',()=>d.close())}

// ---------- carte d'une alliance ennemie ----------
async function openA(tag){const d=dlg('amDlg','pldlg amdlg');d.innerHTML='<div class="plb"><p class="note">Chargement de la carte…</p></div>';if(!d.open)d.showModal();await loadR();
 if(!R8){d.innerHTML='<div class="plb"><button type="button" class="plx" aria-label="Fermer">×</button><p class="note">Les positions ne sont pas disponibles pour le moment.</p></div>';d.querySelector('.plx').addEventListener('click',()=>d.close());return}
 const i=R8.al.findIndex(a=>a.t===tag),a=R8.al[i];
 d.innerHTML=`<div class="plb"><button type="button" class="plx" aria-label="Fermer">×</button><header class="plh"><span class="plav none amt">${e(tag)}</span><div><h2 id="amT">[${e(tag)}] ${e(a&&a.n&&a.n!=='null'?a.n:'')}</h2><p>Région #${e(R8.state)} · positions relevées le ${e(dt(R8.scan))}${a?' · '+a.m+' chefs placés · '+fmt(a.p*1e6):''}</p></div></header>${a?'':`<p class="note">Cette alliance n'est pas dans le relevé des positions (seules les ${R8.al.length} plus grosses alliances de la région y sont). La carte montre les autres.</p>`}<div id="amBox"></div></div>`;
 d.setAttribute('aria-labelledby','amT');d.querySelector('.plx').addEventListener('click',()=>d.close());
 (window.LMAP||window.SMAP)(d.querySelector('#amBox'),{id:'am',ro:true,st:R8.state,data:R8,sel:i>=0?i:null,note:(R)=>`Chaque point est la ville d'un chef. Touche une ville pour voir ses infos et ouvrir sa fiche. Glisse pour te déplacer, molette, pincement ou double-clic pour zoomer : de près, les noms et la puissance s'affichent. Choisis une autre alliance dans la liste. ${R.length} chefs des ${R8.al.length} plus grosses alliances de la région #${e(R8.state)}, positions relevées le ${e(dt(R8.scan))} (environ une fois par jour) : elles peuvent avoir changé depuis.`})}

// ---------- ville d'un joueur sur la carte ----------
async function openM(st,x,y,n){const d=dlg('pmDlg','pldlg amdlg');d.innerHTML='<div class="plb"><p class="note">Chargement de la carte…</p></div>';if(!d.open)d.showModal();
 let data=null,src='';if(String(st)==='876'){await loadR();data=R8;src=R8?'positions relevées le '+dt(R8.scan):''}
 else if(String(st)==='782'&&window.SMAP0&&window.SMAP0.data()){data=window.SMAP0.data();src=data.scan?'positions relevées le '+dt(data.scan):''}
 if(!data)data={rows:'',al:[]};
 const c=`X ${x} · Y ${y}`;const foe=String(st)!=='782',col=foe?'#ff3b3b':'#2fa8ff',cw=foe?'rouge':'bleu';
 d.innerHTML=`<div class="plb"><button type="button" class="plx" aria-label="Fermer">×</button><header class="plh"><span class="plav none amt" style="background:${col};color:#fff;border-color:#fff">📍</span><div><h2 id="pmT">${e(n)}</h2><p>Région #${e(st)} · <b class="pmc" style="color:${foe?'#ff6b6b':'#6cc4ff'}">${c}</b> <button type="button" class="ghost pmcp">Copier</button></p></div></header><p class="note" style="margin:0 0 10px">Dans le jeu : ouvre la carte de la région #${e(st)}, touche la loupe des coordonnées et tape X ${x}, Y ${y}. Les villes peuvent bouger : ${e(src||'position tirée du relevé du QG')}.</p><div id="pmBox"></div></div>`;
 d.setAttribute('aria-labelledby','pmT');d.querySelector('.plx').addEventListener('click',()=>d.close());
 d.querySelector('.pmcp').addEventListener('click',ev=>{navigator.clipboard?.writeText(`X:${x} Y:${y}`).then(()=>{ev.target.textContent='Copié'}).catch(()=>{})});
 (window.LMAP||window.SMAP)(d.querySelector('#pmBox'),{id:'pm',ro:true,st,data,mark:{x:+x,y:+y,n,c:col},note:()=>`Le repère ${cw} montre la ville${foe?' ennemie':''}. Les autres points sont les chefs voisins : touche-les pour voir leurs infos. Glisse pour te déplacer, molette, pincement ou double-clic pour zoomer.`})}

document.addEventListener('click',ev=>{const a=ev.target.closest&&ev.target.closest('[data-pl]');if(a){ev.preventDefault();openP(a.dataset.pl);return}
 const pm=ev.target.closest&&ev.target.closest('[data-plmap]');if(pm){ev.preventDefault();const [st,x,y,...n]=pm.dataset.plmap.split('|');openM(st,x,y,n.join('|'));return}
 const b=ev.target.closest&&ev.target.closest('[data-amap]');if(b){ev.preventDefault();openA(b.dataset.amap)}});
// Totaux comparés de deux régions (SvS) : même nombre de joueurs de chaque côté, les plus puissants d'abord
window.qgStatsCmp=async(us,them)=>{await Promise.all([loadJ(),loadW()]);const P=(J&&J.p)||{},w=(W&&W.p)||{};
 // Invité du SvS : sa copie ne contient que des totaux tout faits
 if(W&&'cmp' in W)return W.cmp&&W.st===String(them)?{n:W.cmp.n,rows:SP.filter(([k])=>W.cmp.v[k]).map(([k,l])=>[l,W.cmp.v[k][0]/1e6,W.cmp.v[k][1]/1e6,k.replace('_power','')])}:null;
 const L=st=>Object.keys(P).filter(k=>String(P[k].st)===String(st)&&P[k].p&&w[k]&&w[k].s).sort((x,y)=>P[y].p-P[x].p);
 const A=L(us),B=L(them),n=Math.min(100,A.length,B.length);if(n<20)return null;
 const S=(l,k)=>l.slice(0,n).reduce((t,i)=>t+((w[i].s[k]||[0])[0]||0),0);
 return {n,rows:SP.filter(([k])=>k!=='building_power').map(([k,l])=>[l,S(A,k)/1e6,S(B,k)/1e6,k.replace('_power','')])}};
// Pour la page Ennemis (ennemis.js)
window.qgFiche={e,fmt,dt,dd,fc,LB,facts,rankH,load:async()=>{const r=await Promise.all([loadJ(),loadW(),loadR()]);return r}};
window.qgPlayer=openP;window.qgCityMap=openM;window.qgAllyMap=openA;
}
