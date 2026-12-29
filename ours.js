// Générateurs de formations de la page Événements : Piège à Ours (#oursGen), Chant guerrier (#chantGen), Crazy Joe (#joeGen).
// Les trois partagent la même liste de héros, le bloc H, déplacé dans l'onglet ouvert. Tout reste sur l'appareil du joueur (clé qg-ours).
// Textes traduits dans i18n.js. Types : i = infanterie, l = lanciers, t = tireurs.
{
const GENS=[ // génération 0, 1, 2...
'Smith:i Eugene:i Charlie:l Cloris:t Sergey:i Jessie:l Patrick:l Lumak_Bokan:l Ling_Xue:l Gina:t Bahiti:t Jasser:t Seo-yoon:t',
'Natalia:i Jeronimo:i Molly:l Zinman:t','Flint:i Philly:l Alonso:t','Logan:i Mia:l Greg:t','Ahmose:i Reina:l Lynn:t','Hector:i Norah:l Gwen:t',
'Wu_Ming:i Renee:l Wayne:t','Edith:i Gordon:l Bradley:t','Gatot:i Sonya:l Hendrik:t','Magnus:i Fred:l Xura:t','Gregory:i Freya:l Blanchette:t',
'Eleonora:i Lloyd:l Rufus:t','Hervor:i Karol:l Ligeia:t','Gisela:i Flora:l Vulcanus:t','Elif:i Dominic:l Cara:t','Hank:i Estrella:l Viveca:t',
'Seigel:i Ursar:l Aisling:t','Aiden:i Bertha:l Eleanor:t'];
const HEROES=GENS.flatMap((s,g)=>s.split(' ').map(x=>{const [n,c]=x.split(':');return {n:n.replace('_',' '),c,g}}));
const BY=Object.fromEntries(HEROES.map(h=>[h.n,h]));
const CLS={i:['Infanterie','M12 2 4 5v6c0 5 3.4 9 8 11 4.6-2 8-6 8-11V5z'],l:['Lanciers','M21 3l-8 2.5 2 2L3 19.5 4.500 21l12-12 2 2z'],t:['Tireurs','M5 3c9 1 15 7 16 16l-2-.5C17.5 11 13 6.5 5.500 5zM3 19.5 14 8.5 15.500 10 4.500 21z']};
// Rallye principal : ordre de préférence par type, repris de guides de la communauté (décembre 2026). Un héros absent passe après, le plus récent d'abord.
const MAIN={i:'Jeronimo Hector Natalia Flint Magnus',l:'Mia Dominic Karol Sonya Renee Reina Philly Molly',t:'Eleanor Aisling Viveca Rufus Vulcanus Ligeia Cara Blanchette Xura Bradley Wayne Gwen Alonso Lynn Bahiti'};
// Héros utiles en premier quand on rejoint un rallye, du meilleur groupe au moins bon
const LEAD=['Jessie Jasser Jeronimo Seo-yoon Hervor Rufus','Blanchette Bradley Gwen Magnus Sonya Dominic','Reina Philly Norah Gregory'].map(s=>s.split(' '));
// Crazy Joe : héros à mettre en premier d'une marche de renfort. A = cités par les guides de l'événement, B = autres bonus de dégâts, C = défensifs (les guides ne sont pas d'accord).
const JOE=['Jessie Jasser Jeronimo Seo-yoon','Hervor Blanchette Hank Bertha Viveca Bradley Magnus Rufus Gwen Natalia Reina Dominic Sonya Flint Mia Alonso Greg Flora','Patrick Sergey'].map(s=>s.split(' '));
// Crazy Joe, répartitions selon la difficulté : [villes, QG vague 10, QG vague 20]
const JR=[[[90,10,0],[90,10,0],[90,10,0]],[[90,10,0],[50,50,0],[30,60,10]],[[90,10,0],[0,0,100],[0,0,100]]];
// Ours : répartition conseillée du rallye selon la génération la plus récente
const ratioFor=g=>g>=9?[5,5]:g>=7?[10,10]:g>=4?[10,30]:g===3?[10,20]:g===2?[20,30]:[30,30];
const PICS=new Set('ahmose alonso bahiti blanchette bradley cara charlie cloris dominic edith eleonora elif eugene flint flora fred freya gatot gina gisela gordon greg gregory gwen hector hendrik hervor jasser jeronimo jessie karol ligeia ling-xue lloyd logan lumak-bokan lynn magnus mia molly natalia norah patrick philly reina renee rufus seo-yoon sergey smith sonya vulcanus wayne wu-ming xura zinman'.split(' '));
// Portraits : déposer img/heros/<nom>.webp (carré, 160 px, minuscules, tiret pour l'espace) puis ajouter le nom du héros ici. Sans portrait : emblème du type.
const PORT=new Set(HEROES.map(h=>h.n).filter(n=>PICS.has(n.toLowerCase().replace(' ','-'))));
const box=document.getElementById('oursGen'),chant=document.getElementById('chantGen'),joeB=document.getElementById('joeGen');
if(box&&chant&&joeB){
// capM = capacité de la marche principale de l'Ours, co = troupes des autres marches de l'Ours (règle de l'alliance : 150 000 pour l'Ours 1, marches pleines pour l'Ours 2)
// b = Ours choisi, 1 ou 2
// cap = troupes par marche (Crazy Joe, Chant guerrier), jr = renforts de l'Ours en 100 % tireurs, d = difficulté de Crazy Joe (indice de JR)
const OURS1=150000;
let S={h:{},m:{},r:null,n:6,cap:0,capM:0,co:OURS1,b:1,jr:0,d:0};
try{const v=JSON.parse(localStorage.getItem('qg-ours')||'null');if(v&&v.h){S={...S,...v,m:v.m||{}};const OLD={'Walis Bokan':'Lumak Bokan','Ling Shuang':'Ling Xue'};for(const o in OLD)if(o in S.h){S.h[OLD[o]]=S.h[o];delete S.h[o]}for(const n in S.h)if(!BY[n])delete S.h[n]}}catch{}
const keep=()=>{try{localStorage.setItem('qg-ours',JSON.stringify(S))}catch{}};
const el=id=>document.getElementById(id);
const ico=c=>`<svg class="ogi ${c}" viewBox="0 0 24 24" role="img" aria-label="${CLS[c][0]}"><path d="${CLS[c][1]}"/></svg>`;
const pic=h=>`<span class="ogp ${h.c}">${PORT.has(h.n)?`<img src="img/heros/${h.n.toLowerCase().replace(' ','-')}.webp" alt="" width="160" height="160" loading="lazy">${ico(h.c)}`:ico(h.c)}</span>`;
const fmt=n=>n.toLocaleString('fr-FR');
const split=(r,n)=>{const q=r.map(x=>Math.floor(n*x/100));q[r.indexOf(Math.max(...r))]+=n-q[0]-q[1]-q[2];return q};
// Répartition d'une marche : barre, pourcentages, et nombre de troupes si le joueur a donné la taille de ses marches
const ratio=(r,n=S.cap)=>{const q=split(r,n);return `<div class="ogq"><div class="ogb" aria-hidden="true">${[...'ilt'].map((c,i)=>r[i]?`<i class="${c}" style="flex:${r[i]} 0 0"></i>`:'').join('')}</div><div class="ogqv">${[...'ilt'].map((c,i)=>`<div class="${r[i]?'':'z'}">${ico(c)}<b>${r[i]} %</b>${n&&r[i]?`<small>${fmt(q[i])}</small>`:''}</div>`).join('')}</div></div>`};
const capIn=(id,t)=>`<label>${t}<input type="number" id="${id}" data-cap="cap" min="0" step="1000" inputmode="numeric" placeholder="Ex. 100000" value="${S.cap||''}"></label>`;
// L = [[répartition, troupes], ...]
const total=L=>{const t=[0,0,0];L.forEach(([r,n])=>split(r,n).forEach((x,i)=>t[i]+=x));return t.some(Boolean)?`<p class="ogtot"><span>Il te faut en tout :</span> ${[...'ilt'].map((c,i)=>t[i]?`<span class="ogtq">${ico(c)}<b>${fmt(t[i])}</b></span>`:'').join('')}</p>`:''};
const copyB=k=>`<div class="ogbar"><button type="button" class="primary" data-cp="${k}">Copier mes formations</button><span class="note" data-msg="${k}" role="status"></span></div>`;
// Troupes des autres marches de l'Ours ; 0 = pleine, capacité non renseignée
const joinCap=()=>S.b===2?S.capM:S.co;
// Étoiles des héros retirées de l'affichage le 28/12/2026 (Ours, Crazy Joe, Chant guerrier) : remettre true pour tout faire revenir.
// Les étoiles déjà saisies restent enregistrées dans S.h ; tant que c'est false, tous les héros comptent pareil (4 étoiles).
const ETOILES=false;
const st=n=>S.h[n]?(ETOILES?S.h[n]:4):0;
const own=()=>HEROES.filter(h=>S.h[h.n]);
// Un héros à 4 étoiles ou plus passe toujours avant un héros qui en a moins
const four=h=>st(h.n)>=4,prio=(a,b)=>four(b)-four(a);
function ranked(c){const o=MAIN[c].split(' ');
 const v=h=>{const i=o.indexOf(h.n);return (i<0?o.length+(17-h.g)/2:i)+(5-st(h.n))*1.5};
 return own().filter(h=>h.c===c).sort((a,b)=>prio(a,b)||v(a)-v(b))}
function build(){const main={};
 for(const c of 'ilt'){const L=ranked(c);main[c]=L.find(h=>h.n===S.m[c])||L[0]||null}
 const used=new Set(Object.values(main).filter(Boolean).map(h=>h.n));
 // 1. bons bonus à 4 étoiles et plus, 2. autres héros à 4 étoiles et plus, 3. le reste
 const out=[],good=ok=>{const L=LEAD.flat().map(n=>BY[n]).filter(h=>S.h[h.n]&&!used.has(h.n)&&four(h)===ok).slice(0,S.n-out.length).map(h=>{used.add(h.n);return {lead:h,ok:ok?1:2,rest:[]}});
  for(const f of L)for(const c of 'ilt')if(c!==f.lead.c){const h=best(c,used);if(h){f.rest.push(h);used.add(h.n)}}out.push(...L)};
 const trio=need=>{while(out.length<S.n){const p=[...'ilt'].map(c=>best(c,used));if(p.includes(null))break;p.sort((a,b)=>prio(a,b)||force(b)-force(a));if(need&&!four(p[0]))break;p.forEach(h=>used.add(h.n));out.push({lead:p[0],ok:0,rest:p.slice(1)})}};
 good(true);trio(true);good(false);trio(false);
 const g=Math.max(0,...own().map(h=>h.g)),r=S.r||ratioFor(g);
 const R=[r[0],r[1],100-r[0]-r[1]];return {main,join:out,r:R,jr:S.jr?[0,0,100]:R}}
const force=h=>h.g+st(h.n)*1.5;
const best=(c,used,skip=[])=>own().filter(h=>h.c===c&&!used.has(h.n)&&!skip.includes(h.n)).sort((a,b)=>prio(a,b)||force(b)-force(a))[0]||null;
// Chant guerrier : trois équipes. Le héros de soutien (bonus pour toutes les troupes) fixe la répartition ; il lui faut 4 étoiles.
function buildC(){
 const used=new Set(),ok=(...L)=>L.find(n=>st(n)>=4&&!used.has(n))||null,T=[];
 const wall=ok('Bradley','Greg','Alonso'),mid=ok('Mia','Molly'),karol=ok('Karol');
 const keepL=['Mia',mid,karol].filter(Boolean),keepT=[wall].filter(Boolean);
 const team=(o)=>{const h={};for(const c of 'ilt')if(o[c]&&!used.has(o[c]))h[c]=BY[o[c]];for(const c of 'ilt'){if(!h[c])h[c]=best(c,used,c==='l'?keepL:c==='t'?keepT:[])||best(c,used);if(h[c])used.add(h[c].n)}T.push({h,r:o.r,v:o.v,k:o.k||null})};
 const mur=()=>wall?team({t:wall,l:karol?ok('Fred','Renee'):null,r:[60,40,0],k:wall}):team({r:[50,20,30],v:'60 / 10 / 30'});
 const tir=()=>mid==='Mia'?team({l:mid,r:[54,3,43],v:'48 / 4 / 48',k:mid}):mid?team({l:mid,r:[50,0,50],k:mid}):team({r:[50,20,30],v:'50 / 10 / 40'});
 if(karol){team({l:karol,r:[50,0,50],k:karol});tir();mur()}else{mur();tir();team({r:[50,20,30],v:'50 / 30 / 20'})}
 return T}
// Crazy Joe : bonus de dégâts en tête des marches, les plus forts des autres héros restent à la maison
function buildJ(){
 const home={},used=new Set(),lead=[],add=(L,t)=>L.forEach(n=>{if(S.h[n]&&!used.has(n)&&lead.length<S.n){lead.push({h:BY[n],t});used.add(n)}});
 const by=L=>[...L].sort((a,b)=>(st(b)>=4)-(st(a)>=4));
 add(by(JOE[0]),0);
 for(const c of 'ilt'){home[c]=best(c,used,JOE[2]);if(home[c])used.add(home[c].n)}
 add(by(JOE[1]),1);add(by(JOE[2]),2);
 return {home,lead}}
const stars=n=>!ETOILES?'':`<span class="ogst" role="img" aria-label="${S.h[n]} ★">${[1,2,3,4,5].map(i=>`<i class="os${i<=S.h[n]?' f':''}"></i>`).join('')}</span>`;
const chip=(h,first)=>`<div class="ogh${first?' first':''}">${pic(h)}<div><b translate="no">${h.n}</b>${stars(h.n)}</div>${first?'<em>En premier</em>':''}</div>`;
const tile=h=>{const s=S.h[h.n]||0;return `<div class="ogt${s?' on':''}"><button type="button" class="ogn" data-oh="${h.n}" aria-pressed="${!!s}">${pic(h)}<span translate="no">${h.n}</span></button>${!ETOILES?'':`<div class="ogs" role="group" aria-label="Étoiles">${[1,2,3,4,5].map(i=>`<button type="button" data-os="${h.n}|${i}" aria-label="${i} ★" aria-pressed="${s===i}" ><i class="os${i<=s?' f':''}"></i></button>`).join('')}</div>`}</div>`};
// Exemple animé : calculé par build() comme si le joueur avait tous les héros jusqu'à la génération choisie, à 4 étoiles, avec six marches
const DGEN=14,DJOIN=5;
const demoOf=g=>{const keep=S;S={...S,h:Object.fromEntries(HEROES.filter(h=>h.g<=g).map(h=>[h.n,4])),m:{},r:null,n:DJOIN,jr:0};try{return build()}finally{S=keep}};
const dhero=(h,first)=>`<span class="ogdo${first?' first':''}">${pic(h)}<small translate="no">${h.n}</small><span class="ogst" role="img" aria-label="4 ★">${[1,2,3,4,5].map(()=>'<i class="os"></i>').join('')}</span>${first?`<em>En premier</em>`:""}</span>`;
const demoHTML=g=>{const b=demoOf(g),card=(k,t,L,q,ex)=>`<div class="ogdc${k?'':' main'}"><div class="ogdt"><h4>${t}</h4><p class="ogdq"><b>${q}</b></p></div><div class="ogds">${L.map((h,i)=>dhero(h,k&&!i)).join('')}</div><div class="ogdg"><i></i></div>${ex}</div>`;
 return card(0,'Marche principale',['i','l','t'].map(c=>b.main[c]).filter(Boolean),'<span data-dn translate="no">0 %</span> <span>de ta capacité</span>',ratio(b.r,0))+b.join.map((m,k)=>card(k+1,`Renfort ${k+1}`,[m.lead,...m.rest],'<span data-dn translate="no">0</span> <span>troupes</span>','')).join('')};
const H=document.createElement('div');
H.innerHTML=`<details id="ogD"><summary><span>1. Mes héros</span> <b id="ogC"></b></summary>
<div class="ogbar"><label>J'ai tous les héros jusqu'à<select id="ogG">${GENS.map((_,g)=>`<option value="${g}">Génération ${g}</option>`).join('')}</select></label><button type="button" id="ogAll">Ajouter</button><button type="button" class="ghost" id="ogClr">Tout effacer</button></div>
<p class="note">Touche un nom pour l'ajouter ou le retirer. ${ETOILES?`<span>Un héros ajouté a 4 étoiles : corrige-les si besoin.</span> <b>Les héros à 4 étoiles et plus sont choisis en priorité.</b>`:''}</p><div id="ogL"></div></details><div id="ogGo"><button type="button" class="primary" id="ogAn">Analyser mes héros</button><span class="note" id="ogGoT" role="status"></span></div>`;
const PRIV=`<span>Rien n'est partagé, tout reste sur cet appareil.</span>`,SAME=`<span>Ta liste de héros est la même pour l'Ours, Crazy Joe et le Chant guerrier.</span>`;
box.innerHTML=`<h3>Mes formations pour l'Ours</h3>
<p class="oglead">Cette page choisit pour toi, parmi tes héros, les meilleurs à mettre dans chaque marche de l'Ours, et le nombre de troupes à envoyer.</p>
<ul class="chl ogrules"><li><b>Ours 1 : marche principale pleine, toutes les autres à 150 000 troupes.</b> La marche principale est le rallye que tu lances. Les autres sont celles que tu envoies dans les rallyes des alliés.</li>
<li><b>Ours 2 : toutes tes marches pleines.</b> Pas de limite de 150 000 : envoie le maximum à chaque fois.</li>${ETOILES?`
<li><b>Priorité aux héros à 4 étoiles et plus.</b> Leur bonus est bien plus fort. Un héros sous 4 étoiles ne sert que s'il ne reste personne d'autre.</li>`:''}</ul>
<div class="ogrem"><span class="ogst" aria-hidden="true">${'<i class="os f"></i>'.repeat(4)}</span><div><b>Au moins 4 étoiles pour chaque héros, dans toutes tes marches</b><p>À 4 étoiles, toutes ses compétences peuvent monter au niveau 5. En dessous, son bonus reste plus faible : monte-le avant de l'envoyer.</p></div></div>
<section class="ogdemo" id="ogDemo" aria-label="Exemple animé"><div class="ogbar j"><h4>Exemple pour l'Ours 1</h4><label>Héros jusqu'à<select id="ogDG">${GENS.map((_,g)=>g&&g<=DGEN?`<option value="${g}"${g===DGEN?' selected':''}>Génération ${g}</option>`:'').join('')}</select></label><button type="button" class="ghost" id="ogPlay">Revoir l'exemple</button></div>
<p class="ogcap" id="ogCap"></p>
<div class="ogdm" id="ogDM"></div>
<p class="note"><span>Exemple avec tous les héros jusqu'à cette génération.</span> <span>Tes marches dépendront de tes héros.</span></p>
<p class="note"><span>Dans un renfort, seule la première compétence du premier héros compte pour le rallye : commence par lui.</span> <span>Jeronimo est un héros payant : sans lui, mets Hector à partir de la génération 5.</span> <span>Les guides ne sont pas tous d'accord : l'un met Hector devant Jeronimo, et Ligeia à la place de Rufus aux générations 12 à 14.</span></p></section>
<h4 class="ogyou">À toi : renseigne tes héros</h4>
<p class="note"><span>${ETOILES?"Ajoute tous tes héros, mets leurs vraies étoiles, puis lance l'analyse.":"Ajoute tous tes héros, puis lance l'analyse."}</span> ${ETOILES?'':"<span>Le QG ne connaît pas leurs étoiles : ajoute d'abord ceux qui ont au moins 4 étoiles.</span> "}${PRIV}</p>
<div data-hslot></div><div id="ogR"></div>
<details class="ogrt"><summary><span>Ratios des marches selon ta génération</span></summary><div class="ogrg">${[['Générations 0 et 1',0],['Génération 2',2],['Génération 3',3],['Générations 4 à 6',4],['Générations 7 et 8',7],['Génération 9 et plus',9]].map(([t,g])=>{const r=ratioFor(g);return `<div><h4>${t}</h4>${ratio([r[0],r[1],100-r[0]-r[1]],0)}</div>`}).join('')}</div>
<p class="note">C'est la génération de ton héros le plus récent qui compte. Le ratio vaut pour ta marche principale et pour les marches que tu envoies en renfort.</p>
<p class="note">Les guides ne sont pas tous d'accord. La plupart donnent 10 / 10 / 80 au chef du rallye. Pour rejoindre, deux guides conseillent 100 % tireurs, un autre 10 / 30 / 60 ou 10 / 10 / 80.</p></details>`;
chant.innerHTML=`<h3>Mes trois équipes pour le Chant guerrier</h3>
<p class="note"><span>${ETOILES?"Renseigne tous tes héros avec leurs étoiles, puis lance l'analyse.":"Ajoute tous tes héros, puis lance l'analyse."}</span> <span>Le QG te donne tes trois équipes et leurs ratios.</span> ${SAME} ${PRIV}</p><div data-hslot></div><div id="chR"></div>`;
joeB.innerHTML=`<h3>Mes renforts pour Crazy Joe</h3>
<p class="note"><span>${ETOILES?"Renseigne tous tes héros avec leurs étoiles, puis lance l'analyse.":"Ajoute tous tes héros, puis lance l'analyse."}</span> <span>Le QG te dit quels héros envoyer et lesquels garder chez toi.</span> ${SAME} ${PRIV}</p><div data-hslot></div><div id="jR"></div>`;
// Le bloc des héros suit l'onglet ouvert
const cur=()=>[box,chant,joeB].find(b=>!b.closest('[id^=et-]').hidden)||box;
const place=()=>{const s=cur().querySelector('[data-hslot]');if(H.parentNode!==s)s.append(H)};
place();document.getElementById('evTabs').addEventListener('click',place);
el('ogG').value='5';
function list(){el('ogC').textContent=own().length+' / '+HEROES.length;
 el('ogL').innerHTML=GENS.map((_,g)=>`<h4>Génération ${g}</h4><div class="ogg">${HEROES.filter(h=>h.g===g).map(tile).join('')}</div>`).join('')}
// Ce que l'analyse retient : héros clés à monter ou à obtenir
function advice(){const up=[],get=[];LEAD[0].concat('Mia').forEach(n=>{const s=S.h[n];if(!s){if(LEAD[0].includes(n)&&BY[n].g<=Math.max(...own().map(h=>h.g)))get.push(n)}else if(st(n)<4)up.push(n)});
 const L=(t,a)=>a.length?`<div class="r"><span>${t}</span><b translate="no">${a.join(', ')}</b></div>`:'';
 return L('À monter à 4 étoiles en priorité',up)+L("À obtenir pour rejoindre l'Ours",get)||`<p class="note">${ETOILES?'Tes héros clés sont là, avec au moins 4 étoiles.':'Tes héros clés sont là.'}</p>`}
const why=f=>f.ok===2?['Moins de 4 étoiles : son bonus est encore faible.',1]:!f.ok?['Bonus de rallye faible : garde cette formation pour la fin.',1]:[["Parmi les meilleurs bonus pour l'Ours.","Bon bonus pour l'Ours.","Bonus correct pour l'Ours."][LEAD.findIndex(L=>L.includes(f.lead.n))],0];
function result(){
 const n=own().length;el('ogGo').hidden=!!S.done;el('ogAn').disabled=!n;el('ogGoT').textContent=n?'As-tu bien mis tous tes héros ?':"Ajoute d'abord tes héros.";
 joeInfo();if(!S.done||!n){for(const i of ['ogR','chR','jR'])el(i).innerHTML='';return}
 resultC();resultJ();
 const B=build(),miss=[...'ilt'].filter(c=>!B.main[c]);
 el('ogR').innerHTML=`<div class="ogbar j"><h4 id="ogT" tabindex="-1" class="ogtt">2. Mes meilleures formations</h4><button type="button" class="ghost" data-ed>Modifier mes héros</button></div><div class="ogbear" role="group" aria-label="Quel Ours ?">${[[1,'Ours 1','150 000 par marche, sauf la principale'],[2,'Ours 2','Toutes les marches pleines']].map(([k,t,n])=>`<button type="button" data-bear="${k}" aria-pressed="${S.b===k}"><b>${t}</b> <small>${n}</small></button>`).join('')}</div>${ETOILES?`<p class="ogtip"><b>À savoir :</b> <span>tes héros à 4 étoiles et plus sont choisis en premier. En dessous, le bonus de rallye reste faible.</span></p>`:''}<section class="ogf ogad"><h4>Résultat de l'analyse</h4><div class="pcsum">${advice()}</div></section><div class="ogtop"><section class="ogf main"><h4><span>Marche principale</span> <span class="ogtag">Pleine</span></h4><p class="note">C'est le rallye que tu lances : envoie le maximum de troupes.</p><div class="ogm">${[...'ilt'].map(c=>{const L=ranked(c);return `<label><span class="ogc">${ico(c)}<span>${CLS[c][0]}</span></span>${L.length?`<span class="ogms">${B.main[c]?pic(B.main[c]):''}<select data-om="${c}" id="ogM${c}">${L.map((h,i)=>`<option value="${h.n}"${h===B.main[c]?' selected':''}>${h.n}${ETOILES?` · ${S.h[h.n]}★`:''}${i?'':' · conseillé'}</option>`).join('')}</select></span>`:'<span class="note">Aucun héros de ce type</span>'}</label>`}).join('')}</div>${miss.length?'<p class="note">Il faut un héros de chaque type pour un rallye complet.</p>':''}</section>
 <section class="ogf"><h4>Répartition des troupes</h4><label class="ogcm">${S.b===2?'Capacité de tes marches':'Capacité de ta marche principale'}<input type="number" id="capM" data-cap="capM" min="0" step="1000" inputmode="numeric" placeholder="Ton maximum" value="${S.capM||''}"></label><div class="ogb" aria-hidden="true">${[...'ilt'].map((c,i)=>`<i class="${c}" style="flex:${B.r[i]} 0 0"></i>`).join('')}</div>
 <div class="ogr"><label>Infanterie %<input type="number" id="ogRi" min="0" max="100" value="${B.r[0]}"></label><label>Lanciers %<input type="number" id="ogRl" min="0" max="100" value="${B.r[1]}"></label><div>Tireurs<b>${B.r[2]} %</b></div></div>${S.capM?`<p class="ogtot">${[...'ilt'].map((c,i)=>`<span class="ogtq">${ico(c)}<b>${fmt(split(B.r,S.capM)[i])}</b></span>`).join('')}</p>`:''}
 <p class="note">${S.r?'Répartition modifiée par toi.':'Conseillée pour ta génération de héros la plus récente. Ajuste selon tes troupes.'}</p>${S.r?'<button type="button" class="ghost" id="ogRz">Remettre le conseil</button>':''}</section></div>
 <div class="ogbar j"><h4><span>Tes autres marches</span> <span class="ogtag">${S.b===2?'Pleines':`<span translate="no">${fmt(S.co)}</span>`}</span></h4><span class="ogopt">${S.b===2?'':`<label>Troupes par marche<input type="number" id="capO" data-cap="co" min="0" step="1000" inputmode="numeric" value="${S.co}"></label>`}<label>Troupes envoyées<select id="ogJr"><option value="0"${S.jr?'':' selected'}>Comme la marche principale</option><option value="1"${S.jr?' selected':''}>100 % tireurs</option></select></label><label>Nombre de formations<select id="ogN">${[1,2,3,4,5,6].map(n=>`<option value="${n}"${n===S.n?' selected':''}>${n}</option>`).join('')}</select></label></span></div>
 <p class="note">${S.b===2?"Pour l'Ours 2, envoie le maximum de troupes dans chacune de ces marches.":"Pour l'Ours 1, envoie 150 000 troupes dans chacune de ces marches."}</p><p class="note">Place le héros orange en premier : seule sa première compétence compte pour le rallye.</p><p class="note">Les guides se partagent entre le ratio du rallye et 100 % tireurs pour rejoindre. Si tu manques de tireurs pour toutes tes marches, garde le ratio du rallye.</p>
 <div class="ogj">${B.join.map((f,i)=>`<section class="ogf"><h4>Formation ${i+1}</h4>${chip(f.lead,true)}${f.rest.map(h=>chip(h)).join('')}${ratio(B.jr,joinCap())}<p class="${why(f)[1]?'ogw':'note ogy'}">${why(f)[0]}</p>${f.ok===2||f.rest.every(four)?'':`<p class="ogw">Cette marche contient un héros sous 4 étoiles : monte-le en priorité.</p>`}</section>`).join('')||'<p class="empty">Pas assez de héros pour une autre formation.</p>'}</div>
 ${total([...(S.capM?[[B.r,S.capM]]:[]),...B.join.map(()=>[B.jr,joinCap()])])}${copyB('o')}
 <p class="note">Conseils tirés de guides de la communauté, décembre 2026. Les générations 14 et plus sont encore peu testées.</p>`}
const head=(id,t)=>`<div class="ogbar j"><h4 id="${id}" tabindex="-1" class="ogtt">${t}</h4><button type="button" class="ghost" data-ed>Modifier mes héros</button></div>`;
const WHYC={Bradley:'renforce toutes tes troupes, même sans tireurs.',Greg:'renforce toutes tes troupes, même sans tireurs.',Alonso:'renforce toutes tes troupes, même sans tireurs.',Mia:'aide toutes tes troupes : quelques lanciers suffisent.',Molly:'protège toutes tes troupes, même sans lanciers.',Karol:'aide toutes tes troupes, même sans lanciers.'};
const after=t=>`${ratio(t.r)}${t.k?`<p class="note ogy"><b translate="no">${t.k}</b> <span>${WHYC[t.k]}</span></p>`:'<p class="note ogy">Répartition équilibrée, un bon point de départ.</p>'}${t.v?`<p class="note ogy"><span>À tester aussi :</span> <b translate="no">${t.v}</b></p>`:''}`;
function resultC(){const T=buildC(),miss=T.some(t=>[...'ilt'].some(c=>!t.h[c]));
 el('chR').innerHTML=head('chT','2. Mes trois équipes')+`<div class="ogbar">${capIn('capC','Troupes par équipe')}</div><div class="ogj">${T.map((t,i)=>`<section class="ogf"><h4>Équipe ${i+1}</h4>${[...'ilt'].map(c=>t.h[c]?chip(t.h[c]):`<p class="ogw">${{i:"Il manque un héros d'infanterie.",l:'Il manque un lancier.',t:'Il manque un tireur.'}[c]}</p>`).join('')}${Object.values(t.h).some(Boolean)?after(t):''}</section>`).join('')}</div>
 ${miss?'<p class="ogw">Il faut neuf héros différents : trois par type.</p>':''}${total(T.filter(t=>Object.values(t.h).some(Boolean)).map(t=>[t.r,S.cap]))}
 <p class="note">Les héros de soutien viennent des guides. ${ETOILES?"Les autres sont classés par génération et par étoiles : c'est une estimation, car l'équipement compte aussi.":"Les autres sont classés par génération : c'est une estimation, car l'équipement compte aussi."}</p>
 <p class="note">Ces ratios viennent surtout de la terre des héros, au Labyrinthe. Aucun guide n'a de ratio prouvé pour le Chant guerrier : teste tes équipes au Labyrinthe avant mercredi.</p>${copyB('c')}`}
const WHYJ=["Parmi les meilleurs pour Crazy Joe : plus de dégâts pour toutes les troupes.",'Bon bonus de dégâts.','Bonus défensif : les guides ne sont pas d\'accord, garde-le pour la fin.'];
function resultJ(){const J=buildJ(),r=JR[S.d][0];
 el('jR').innerHTML=head('jT','2. Mes marches de renfort')+`<div class="ogbar">${capIn('capJ','Troupes par marche')}<label>Nombre de marches<select id="jN">${[1,2,3,4,5,6].map(n=>`<option value="${n}"${n===S.n?' selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="ogj">${J.lead.map((f,i)=>`<section class="ogf"><h4>Marche ${i+1}</h4>${chip(f.h,true)}${ratio(r)}<p class="${st(f.h.n)<4||f.t===2?'ogw':'note ogy'}">${st(f.h.n)<4?'Moins de 4 étoiles : son bonus est encore faible.':f.h.n==='Flint'?"Son bonus ne touche que l'infanterie : utile ici, avec 90 % d'infanterie (estimation).":WHYJ[f.t]}</p></section>`).join('')||'<p class="empty">Aucun de tes héros ne donne un bonus utile en renfort. Envoie quand même tes troupes.</p>'}</div>
 ${total(J.lead.map(()=>[r,S.cap]))}
 <section class="ogf ogad"><h4>À garder chez toi</h4><div class="ogj ogho">${[...'ilt'].map(c=>J.home[c]?chip(J.home[c]):'').join('')}</div><p class="note">Tes héros les plus forts défendent ta ville avec les troupes de tes alliés. ${ETOILES?"Ils sont classés par génération et par étoiles : c'est une estimation.":"Ils sont classés par génération : c'est une estimation."}</p></section>${copyB('j')}`}
// Ratios et héros de Crazy Joe : visibles sans avoir saisi ses héros
function joeInfo(){const R=JR[S.d],row=(t,r,n)=>`<div class="ogjr"><b>${t}</b>${ratio(r)}${n?`<p class="note">${n}</p>`:''}</div>`;
 el('joeRat').innerHTML=`<h3>Les meilleurs ratios</h3><div class="ogbar"><label>Difficulté choisie par l'alliance<select id="jD">${['Moins de 22','22','Plus de 22'].map((t,i)=>`<option value="${i}"${i===S.d?' selected':''}>${t}</option>`).join('')}</select></label></div>
 ${row('Renfort dans les villes',R[0],S.d?"À cette difficulté, l'infanterie seule peut laisser passer des bandits. Regarde tes rapports et ajoute des lanciers si besoin.":"L'infanterie fait presque toutes les victimes, donc presque tous les points. Un autre guide conseille 50 à 60 % d'infanterie et le reste en lanciers pour les vagues 7, 14 et 17.")}
 ${row('QG, vague 10',R[1],S.d?'':'Un autre guide conseille 30 / 70 / 0.')}
 ${row('QG, vague 20',R[2],S.d?'Un seul guide donne ces ratios du QG pour la difficulté 22 et plus : à confirmer avec tes rapports.':'Un autre guide conseille 60 / 40 / 0.')}
 <p class="note">Dans l'ordre : infanterie, lanciers, tireurs. Si un R4 donne une autre consigne, suis la sienne.</p>`}
el('joeHer').innerHTML=`<h3>Les meilleurs héros pour renforcer</h3><p class="note">Dans une marche de renfort, seule la première compétence du premier héros compte. Mets donc un héros de dégâts en premier.</p>
 ${[['Les meilleurs','Plus de dégâts pour toutes les troupes.'],['Ensuite','Autres bonus de dégâts. Flint ne renforce que l\'infanterie.'],['Défensifs','Patrick donne de la vie, Sergey réduit les dégâts subis. Certains guides les conseillent pour tenir, mais Crazy Joe se gagne surtout avec les dégâts.']].map(([t,n],i)=>`<h4>${t}</h4><div class="oghl">${JOE[i].map(x=>`<figure>${pic(BY[x])}<figcaption translate="no">${x}</figcaption></figure>`).join('')}</div><p class="note">${n}</p>`).join('')}`;
const draw=()=>{list();result();keep()};
const refocus=sel=>{const e=document.querySelector(sel);if(e)e.focus({preventScroll:true})};
// Texte à coller dans le chat de l'alliance
function copyText(k){const T=window.QG_TR||(x=>x),nm=h=>h?h.n:'?',ord=T('Infanterie')+' / '+T('Lanciers')+' / '+T('Tireurs');
 if(k==='c')return [...buildC().map((t,i)=>(i+1)+'. '+[...'ilt'].map(c=>nm(t.h[c])).join(' + ')+' : '+t.r.join('/')),ord].join('\n');
 if(k==='j'){const J=buildJ();return [...J.lead.map((f,i)=>(i+1)+'. '+nm(f.h)+' : '+JR[S.d][0].join('/')),T('À garder chez toi')+': '+[...'ilt'].map(c=>nm(J.home[c])).join(' + '),ord].join('\n')}
 const B=build();return ['Ours '+S.b].map(T).concat([T('Marche principale')+' ('+(S.capM?fmt(S.capM):T('Pleine'))+'): '+[...'ilt'].map(c=>nm(B.main[c])).join(' + ')+' : '+B.r.join('/'),...B.join.map((f,i)=>(i+1)+'. '+[f.lead,...f.rest].map(nm).join(' + ')+' : '+B.jr.join('/')+' · '+(joinCap()?fmt(joinCap()):T('Pleine'))),ord]).join('\n')}
let clr=0;
const onClick=async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id!=='ogClr'&&clr){clr=0;el('ogClr').textContent='Tout effacer'}
 if(b.dataset.oh){const n=b.dataset.oh;S.h[n]?delete S.h[n]:S.h[n]=4;S.done=false;draw();refocus(`[data-oh="${n}"]`)}
 else if(b.dataset.os){const [n,s]=b.dataset.os.split('|');S.h[n]=+s;S.done=false;draw();refocus(`[data-os="${n}|${s}"]`)}
 else if(b.dataset.bear){S.b=+b.dataset.bear;keep();result();refocus(`[data-bear="${S.b}"]`)}
 else if(b.id==='ogAll'){const g=+el('ogG').value;HEROES.forEach(h=>{if(h.g<=g&&!S.h[h.n])S.h[h.n]=4});S.done=false;draw()}
 else if(b.id==='ogClr'){if(!clr){clr=1;b.textContent='Confirmer : tout effacer';return}clr=0;b.textContent='Tout effacer';S={...S,h:{},m:{},r:null,done:false};draw()}
 else if(b.id==='ogAn'){S.done=true;S.m={};el('ogD').open=false;keep();result();const b=cur();b.querySelector('.ogtt').focus({preventScroll:true});b.scrollIntoView({block:'start'})}
 else if('ed' in b.dataset){el('ogD').open=true;cur().scrollIntoView({block:'start'})}
 else if(b.id==='ogRz'){S.r=null;keep();result()}
 else if(b.dataset.cp){const t=copyText(b.dataset.cp),msg=document.querySelector(`[data-msg="${b.dataset.cp}"]`);
  let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{}
  if(!ok){const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch{}ta.remove()}
  if(ok)msg.textContent='Copié.';else{msg.innerHTML='Ce navigateur bloque la copie : sélectionne le texte ci-dessous et copie-le.<textarea class="ogcp" readonly rows="8"></textarea>';const ta=msg.querySelector('textarea');ta.value=t;ta.focus();ta.select()}}};
const onChange=e=>{const t=e.target;
 if(t.dataset.om){S.m[t.dataset.om]=t.value}
 else if(t.id==='ogN'||t.id==='jN')S.n=+t.value;
 else if('cap' in t.dataset)S[t.dataset.cap]=Math.min(5e6,Math.max(0,Math.floor(+t.value)||0));
 else if(t.id==='ogJr')S.jr=+t.value;
 else if(t.id==='jD')S.d=+t.value;
 else if(t.id==='ogRi'||t.id==='ogRl'){const q=v=>Math.min(100,Math.max(0,Math.round(+v)||0));let a=q(el('ogRi').value),b=q(el('ogRl').value);if(a+b>100){if(t.id==='ogRi')b=100-a;else a=100-b}S.r=[a,b]}
 else return;
 keep();result();refocus('#'+t.id)};
for(const b of [box,chant,joeB,el('joeRat')]){b.addEventListener('click',onClick);b.addEventListener('change',onChange)}
el('ogD').open=!S.done;draw();
// Exemple animé : dans chaque marche, les étoiles se remplissent jusqu'à 4, puis les troupes. Joué une fois quand il devient visible.
{const D=el('ogDemo'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let run=0;
 const say=t=>{el('ogCap').textContent=t},wait=ms=>new Promise(r=>setTimeout(r,ms)),cards=()=>[...D.querySelectorAll('.ogdc')];
 const num=(c,k,v)=>{c.querySelector('[data-dn]').textContent=k?fmt(Math.round(OURS1*v)):Math.round(100*v)+' %';c.querySelector('.ogdg i').style.transform=`scaleX(${v})`};
 const star=(o,n)=>{o.querySelectorAll('.os').forEach((x,i)=>x.classList.toggle('f',i<n));o.classList.toggle('ok',n>=4)};
 const draw=()=>{el('ogDM').innerHTML=demoHTML(+el('ogDG').value);cards().forEach((c,k)=>num(c,k,0))};
 const START='Au départ, les étoiles sont vides : tes héros ne sont pas encore prêts.',END='Voilà : marche principale pleine, renforts à 150 000 troupes, et 4 étoiles pour chaque héros. Pour l\'Ours 2, toutes tes marches partent pleines.';
 const end=()=>{cards().forEach((c,k)=>{c.classList.add('on');c.querySelectorAll('.ogdo').forEach(o=>star(o,4));num(c,k,1)});say(END)};
 const fill=(c,k,id,ms)=>new Promise(done=>{const t0=performance.now(),f=t=>{if(id!==run)return done();const v=Math.min(1,Math.max(0,(t-t0)/ms));num(c,k,1-(1-v)**3);v<1?requestAnimationFrame(f):done()};requestAnimationFrame(f)});
 const play=async()=>{const id=++run,off=()=>id!==run;draw();if(calm)return end();
  say(START);await wait(1500);
  const C=cards();
  for(const [k,c] of C.entries()){if(off())return;
   if(k<2)say(k?'2. Marches de renfort : le héros avec le meilleur bonus en premier, 4 étoiles aussi, et 150 000 troupes par marche.':'1. Marche principale : tes trois meilleurs héros, chacun à 4 étoiles, et le maximum de troupes.');
   c.classList.add('on');await wait(k<2?900:200);
   const O=[...c.querySelectorAll('.ogdo')],G=k?[O]:O.map(o=>[o]);
   for(const L of G)for(let n=1;n<=4;n++){if(off())return;L.forEach(o=>star(o,n));await wait(k>1?130:240)}
   await fill(c,k,id,k>1?500:1000);if(off())return;await wait(k?150:900)}
  if(!off())say(END)};
 el('ogPlay').addEventListener('click',play);el('ogDG').addEventListener('change',play);draw();say(START);
 const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();play()}},{threshold:.2});io.observe(D)}
}}
