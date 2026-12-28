// Forts et complexes (onglet Région 782 > Forts et complexes) : qui tient quoi, et ce que ça rapporte.
// Occupants, saison et protections : document Firestore evtplan/occ
//   {b:{<clé>:{now,next,t}}, scan, names:{TAG:nom}, season:{n,phase,of,scan,rank:[{t,p}]}, prot:{<clé>:{s:'v'|'p',t:ms}}}
// Récompenses et bonus : relevés dans le jeu le 28/12/2026 (Alliance > Bataille de l'Alliance). null = pas encore relevé.
{
const box=document.getElementById('fortBox');
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ME='GRC';
const RW={ligeia:'Fragments de Ligeia',cristal:'Cristal ardent',eqhero:"Caisse d'équipement de héros chanceux",animal:"Coffre personnalisé de matériaux d'avancement animal",marque:'Marque sauvage ordinaire',exp:"100 composants d'EXP d'amélioration",accel:'Accélérateur général 1 h',reloc:'Relocalisateur avancé'};
const GAIN={B1:['ligeia',420],B2:['cristal',600],B3:['eqhero',150],B4:['animal',100],F1:['marque',600],F5:['marque',600],F9:['marque',600],F2:['exp',500],F6:['exp',500],F10:['exp',500],F3:['accel',400],F7:['accel',400],F11:['accel',400],F4:['reloc',90],F8:['reloc',90],F12:['reloc',90]};
const CPX={Défense:{n:'défense des troupes',4:8,2:5},Armement:{n:'attaque des troupes',4:8,2:5},Expédition:{n:'vitesse de marche',3:15},Technologie:{n:'vitesse de recherche',3:8,1:null},Construction:{n:'vitesse de construction',3:8,1:null},Entraînement:{n:"vitesse d'entraînement",2:5},Récolte:{n:'vitesse de collecte',1:5},Production:{n:'production',1:5}};
const ORD=[['Défense',4],['Armement',4],['Expédition',3],['Technologie',3],['Construction',3],['Entraînement',2],['Défense',2],['Armement',2],['Construction',1],['Technologie',1],['Récolte',1],['Production',1]];
const CR=[
 ['guerrier','Caisse de guerrier','Pour les chefs qui ont battu les Mercenaires de Phaéton',1,2,['100 gemmes ×4','Accélérateur entraînement 1 h ×10','Accélérateur soins 1 h ×10','5 000 EXP de héros ×5']],
 ['allie',"Caisse d'allié","Pour tous les membres de l'alliance",1,2,['100 gemmes ×2','Accélérateur construction 5 min ×60','Accélérateur recherche 5 min ×60','1 000 viande ×400','1 000 bois ×400','1 000 charbon ×80','1 000 fer ×20']],
 ['chef','Caisse de chef','À distribuer par les R4 et R5',40,100,['Clé en platine ×2','Accélérateur général 5 min ×10','1 000 viande ×200','1 000 bois ×200','1 000 charbon ×40','1 000 fer ×10']],
 ['controle','Caisse de contrôleur',"Pour tous les membres de l'alliance qui prend le contrôle",1,2,['Clé en or ×1','Clé en platine ×2','5 000 EXP de héros ×2']]];
// [palier, points mini, points maxi, jours de cadre, gemmes, clés en or, accélérateurs 1 h]
const TIER=[[10,88,0,60,1000,10,20],[9,72,87,60,800,9,16],[8,56,71,30,600,8,12],[7,43,55,30,500,7,11],[6,30,42,30,400,6,8],[5,16,29,15,300,5,6],[4,8,15,15,250,4,5],[3,5,7,15,200,3,4],[2,2,4,7,150,2,3],[1,1,1,3,100,1,2]];
let D={},sel='';
const ico=(k,s=40)=>`<img src="img/obj/${k}.webp" width="${s}" height="${s}" alt="" loading="lazy">`;
const M=()=>window.SMAP0;
const col=t=>M()?M().tagCol(t):'#8a9bab';
const pill=t=>t?`<span class="tg" translate="no" style="background:${col(t)}">${e(t)}</span>`:'<span class="note">inconnu</span>';
const name=t=>{const n=(D.names||{})[t];if(n)return n;const a=((M()&&M().data()||{}).al||[]).find(x=>x.t===t);return a&&a.n&&a.n!=='null'?a.n:''};
const now=k=>((D.b||{})[k]||{}).now||'';
const when=ms=>new Date(ms).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' UTC';
const nf=n=>n.toLocaleString('fr-FR');
const tier=p=>TIER.find(t=>p>=t[1]);
// Texte court pour la fiche d'un bâtiment sur la carte
const gainTxt=(k,t,l)=>{const g=GAIN[k];if(g)return RW[g[0]]+' ×'+g[1];const c=CPX[t];return c?(c[l]?`+${c[l]} % ${c.n}`:c.n.charAt(0).toUpperCase()+c.n.slice(1)+' : bonus à relever'):''};
window.QG_FORTS={gain:gainTxt,name};
function fortCard(k){const b=k[0]==='B',t=now(k),g=GAIN[k],n=(b?'Bastion n° ':'Fort n° ')+k.slice(1);
 return `<button type="button" class="ftc${t===ME?' us':''}${sel&&sel!==t?' off':''}" data-go="${k}"><span class="fth"><img src="img/${b?'bastion':'forteresse'}.webp" width="72" height="72" alt="" loading="lazy"><span><b>${n}</b><small>${b?'2 points':'1 point'}</small></span></span><span class="ftw">${pill(t)} <span translate="no">${e(name(t))}</span></span><span class="ftr">${ico(g[0],44)}<span><b>×${g[1]}</b><small>${e(RW[g[0]])}</small></span></span></button>`}
function season(){const s=D.season;if(!s||!s.rank)return '';const i=s.rank.findIndex(r=>r.t===ME),p=i>=0?s.rank[i].p:0,t=tier(p),up=t&&TIER[TIER.indexOf(t)-1];
 return `<div class="card ftsea"><div class="fts1"><h3>Saison ${s.n}</h3><p class="note">Phase ${s.phase} sur ${s.of}</p></div>
 <dl class="fts2"><div><dt>Rang de SPARTA</dt><dd>${i+1}</dd></div><div><dt>Points</dt><dd>${p}</dd></div><div><dt>Palier actuel</dt><dd>${t?t[0]:0}</dd></div></dl>
 ${up?`<div class="ftbar"><i style="width:${Math.round((p-t[1])/(up[1]-t[1])*100)}%"></i></div><p class="ftnx">Encore ${up[1]-p} points pour le palier ${up[0]}</p>`:''}</div>`}
function tiers(){const s=D.season,p=s&&s.rank?(s.rank.find(r=>r.t===ME)||{p:0}).p:0,c=tier(p);
 return `<div class="ftscroll"><table class="fttab"><thead><tr><th>Palier</th><th>Points</th><th>${ico('cadre',30)}<span>Cadre</span></th><th>${ico('gemme',30)}<span>Gemmes</span></th><th>${ico('cle-or',30)}<span>Clés en or</span></th><th>${ico('accel',30)}<span>Accélérateurs 1 h</span></th></tr></thead><tbody>${TIER.map(t=>`<tr${c===t?' class="us"':''}><td><b>${t[0]}</b></td><td>${t[2]?(t[1]===t[2]?t[1]:t[1]+' à '+t[2]):t[1]+' et plus'}</td><td>${t[3]} jours</td><td>${nf(t[4])}</td><td>${t[5]}</td><td>${t[6]}</td></tr>`).join('')}</tbody></table></div>`}
function ranking(){const s=D.season;if(!s||!s.rank)return '';return `<ol class="ftrk">${s.rank.map(r=>`<li${r.t===ME?' class="us"':''}>${pill(r.t)}<span translate="no">${e(name(r.t))}</span><b>${r.p}</b><small>palier ${tier(r.p)[0]}</small></li>`).join('')}</ol>`}
// Protection d'un complexe de SPARTA, calculée à partir des durées lues dans le jeu
function prot(k){const p=(D.prot||{})[k];if(!p)return '';const n=Date.now(),J=864e5;
 if(p.s==='p'&&n<p.t)return `<span class="ftp ok">Protégé jusqu'au ${when(p.t)}</span>`;
 const end=p.s==='p'?p.t+J:p.t;return n<end?`<span class="ftp ko">Attaquable jusqu'au ${when(end)}</span>`:''}
function cpx(){const all=M()?M().cpx():[];const by={};all.forEach(b=>{const t=((D.b||{})[b.k]||{}).t;if(t)(by[t+b.l]=by[t+b.l]||[]).push(b)});
 return ORD.map(([t,l])=>{const L=by[t+l]||[],c=CPX[t];if(!L.length)return '';
  return `<div class="ftg"><div class="ftgh"><img src="img/complexe.webp" width="56" height="56" alt="" loading="lazy"><div><h4>${t} niveau ${l}</h4>${c[l]?`<p><b>+${c[l]} %</b> <span>${c.n}</span></p>`:`<p><span>${c.n}</span> <span class="note">(bonus à relever)</span></p>`}</div></div><div class="ftgs">${L.map(b=>{const w=now(b.k);return `<button type="button" data-go="${b.k}" class="${w===ME?'us':''}${sel&&sel!==w?' off':''}">${pill(w)}<small>X ${b.x} Y ${b.y}</small></button>`}).join('')}</div></div>`}).join('')}
function ours(){const all=M()?M().cpx():[];const L=all.filter(b=>now(b.k)===ME).sort((a,b)=>b.l-a.l);if(!L.length)return '';
 return `<ul class="ftour">${L.map(b=>{const t=((D.b||{})[b.k]||{}).t||'',c=CPX[t];return `<li><button type="button" data-go="${b.k}"><b>${e(t)} niveau ${b.l}</b><span>${c&&c[b.l]?`+${c[b.l]} % ${c.n}`:''}</span></button>${prot(b.k)}</li>`}).join('')}</ul>`}
function render(){if(!box)return;
 if(!D.b){box.innerHTML='<p class="note">Les occupants des forts et complexes apparaîtront ici après le prochain relevé.</p>';return}
 const cnt={};for(const k in D.b){const t=now(k);if(!t||!/^[FBX]/.test(k))continue;const c=cnt[t]=cnt[t]||{f:0,x:0};k[0]==='X'?c.x++:c.f++}
 const T=Object.keys(cnt).sort((a,b)=>(b===ME)-(a===ME)||cnt[b].f+cnt[b].x-cnt[a].f-cnt[a].x);
 const F=['B1','B2','B3','B4'],G=Array.from({length:12},(_,i)=>'F'+(i+1));
 box.innerHTML=season()
 +`<div class="ftflt" role="group" aria-label="Filtrer par alliance"><button type="button" data-al="" aria-pressed="${!sel}">Toutes</button>${T.map(t=>`<button type="button" data-al="${e(t)}" aria-pressed="${sel===t}" title="${e(name(t))}">${pill(t)}<small>${cnt[t].f+cnt[t].x}</small></button>`).join('')}</div>
 ${sel?`<p class="ftsel"><b translate="no">${e(name(sel)||sel)}</b> <span>${cnt[sel].f} forts et bastions, ${cnt[sel].x} complexes</span></p>`:''}
 <h3 class="fth3">Forts et bastions</h3><p class="note">Chaque fort offre son propre lot, distribué par les R4 et R5 de l'alliance qui le contrôle. Le château est tenu par ${pill(now('C'))}</p>
 <div class="ftgrid">${F.map(fortCard).join('')}</div><div class="ftgrid">${G.map(fortCard).join('')}</div>
 <h3 class="fth3">Caisses gagnées à chaque bataille</h3><div class="ftcr">${CR.map(c=>`<div class="card"><div class="ftch">${ico(c[0],64)}<div><h4>${c[1]}</h4><p class="note">${c[2]}</p></div></div><p class="ftq"><span>Fort ×${c[3]}</span><span>Bastion ×${c[4]}</span></p><ul>${c[5].map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
 <div class="ftcol"><div><h3 class="fth3">Récompenses de fin de saison</h3><p class="note">Données à tous les membres selon les points de l'alliance.</p>${tiers()}</div><div><h3 class="fth3">Classement de la saison</h3>${ranking()}</div></div>
 <h3 class="fth3">Complexes tenus par SPARTA</h3><p class="note">Le bonus ne marche que si le complexe touche notre territoire. Deux complexes du même type et du même niveau ne s'additionnent pas.</p>${ours()}
 <h3 class="fth3">Tous les complexes</h3><div class="ftgl">${cpx()}</div>
 <details class="card ftrules"><summary>Règles à connaître</summary><ul>
 <li>Un fort rapporte 1 point et un bastion 2 points. Une saison compte 8 phases.</li>
 <li>Le chef et les R4 inscrivent l'alliance pour un fort et un bastion, en plus de ceux qu'elle tient déjà.</li>
 <li>On vote pour 3 créneaux sur 5. Le créneau le plus choisi l'emporte.</li>
 <li>Il faut être dans l'alliance à 00:00 UTC le jour de la bataille pour y participer.</li>
 <li>Le combat dure 2 heures. Tenir un fort 30 minutes sans interruption en donne le contrôle, sinon il revient au dernier occupant.</li>
 <li>Quitter l'alliance avant le calcul fait perdre les récompenses d'alliance.</li>
 <li>On ne peut attaquer qu'un complexe voisin de notre territoire. Il faut le tenir 20 minutes sans interruption.</li>
 <li>Un complexe pris est protégé 3 jours, puis attaquable pendant 24 heures.</li></ul></details>
 ${D.scan?`<p class="note">Relevé dans le jeu le ${when(D.scan)}.</p>`:''}`}
if(box)box.addEventListener('click',ev=>{const a=ev.target.closest('[data-al]'),g=ev.target.closest('[data-go]');
 if(a){sel=a.dataset.al;render();const n=box.querySelector(`[data-al="${CSS.escape(sel)}"]`);if(n)n.focus()}
 else if(g&&M()){document.querySelector('#stTabs [data-st=map]').click();M().bld(g.dataset.go);document.getElementById('smapBox').scrollIntoView({block:'start',behavior:'smooth'})}});
window.fortsSet=d=>{D=d||{};render()};
render();
}
