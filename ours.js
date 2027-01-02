// Page Événements : générateur de formations du Piège à Ours (#oursGen), ratios (#joeRat) et héros conseillés (#joeHer) de Crazy Joe.
// Le choix des héros ne sert que pour l'Ours (demande du 29/12/2026). Il reste sur l'appareil du joueur (clé qg-ours).
// Si le joueur a rempli Mon Espace Sparta, ses héros, leurs étoiles et ses marches viennent de là : rien n'est redemandé (demande du 31/12/2026).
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
// Crazy Joe : un seul ratio conseillé par vague, revu le 31/12/2026 sur les sites donnés par le Chef. Seul test chiffré trouvé : villes, difficulté 1 (altema.jp).
// QG, vague 10 : ratios donnés par le Chef le 02/01/2027 (100/0/0 ou 90/10/0).
// QG, guides : wostools, woscalc et whiteoutsurvival-community (lanciers à la vague 10, infanterie à la vague 20) contre whiteoutsurvival.wiki, Heaven Guardian et BlueStacks (90/10/0).
const JR={ville:[[90,10,0]],fin:[[80,20,0]],q10:[[100,0,0],[90,10,0]],q20:[[60,40,0]]};
// Ours : les deux répartitions choisies par l'alliance le 29/12/2026, valables pour toutes les marches
const RATIOS=[[10,10,80],[1,1,98]];
const PICS=new Set('ahmose alonso bahiti blanchette bradley cara charlie cloris dominic edith eleonora elif eugene flint flora fred freya gatot gina gisela gordon greg gregory gwen hector hendrik hervor jasser jeronimo jessie karol ligeia ling-xue lloyd logan lumak-bokan lynn magnus mia molly natalia norah patrick philly reina renee rufus seo-yoon sergey smith sonya vulcanus wayne wu-ming xura zinman'.split(' '));
// Portraits : déposer img/heros/<nom>.webp (carré, 160 px, minuscules, tiret pour l'espace) puis ajouter le nom du héros ici. Sans portrait : emblème du type.
const PORT=new Set(HEROES.map(h=>h.n).filter(n=>PICS.has(n.toLowerCase().replace(' ','-'))));
const box=document.getElementById('oursGen');
if(box){
// capM = capacité de la marche principale de l'Ours, co = troupes des autres marches de l'Ours (règle de l'alliance : 150 000 pour l'Ours 1, marches pleines pour l'Ours 2)
// b = Ours choisi, 1 ou 2
// q = ratios affichés pour l'Ours (0 = les deux, 1 ou 2 = un seul de RATIOS, 3 = celui du joueur, r)
const OURS1=150000;
let S={h:{},m:{},r:null,n:6,capM:0,co:OURS1,b:1,q:0};
try{const v=JSON.parse(localStorage.getItem('qg-ours')||'null');if(v&&v.h){S={...S,...v,m:v.m||{}};delete S.jr;delete S.d;if(v.q===undefined&&v.r)S.q=3;const OLD={'Walis Bokan':'Lumak Bokan','Ling Shuang':'Ling Xue'};for(const o in OLD)if(o in S.h){S.h[OLD[o]]=S.h[o];delete S.h[o]}for(const n in S.h)if(!BY[n])delete S.h[n]}}catch{}
const keep=()=>{try{localStorage.setItem('qg-ours',JSON.stringify(S))}catch{}};
const el=id=>document.getElementById(id);
const ico=c=>`<svg class="ogi ${c}" viewBox="0 0 24 24" role="img" aria-label="${CLS[c][0]}"><path d="${CLS[c][1]}"/></svg>`;
const pic=h=>`<span class="ogp ${h.c}">${PORT.has(h.n)?`<img src="img/heros/${h.n.toLowerCase().replace(' ','-')}.webp" alt="" width="160" height="160" loading="lazy">${ico(h.c)}`:ico(h.c)}</span>`;
const fmt=n=>n.toLocaleString('fr-FR');
const split=(r,n)=>{const q=r.map(x=>Math.floor(n*x/100));q[r.indexOf(Math.max(...r))]+=n-q[0]-q[1]-q[2];return q};
// Répartition d'une marche : barre, pourcentages, et nombre de troupes si le joueur a donné la taille de ses marches
const ratio=(r,n=0)=>{const q=split(r,n);return `<div class="ogq"><div class="ogb" aria-hidden="true">${[...'ilt'].map((c,i)=>r[i]?`<i class="${c}" style="flex:${r[i]} 0 0"></i>`:'').join('')}</div><div class="ogqv">${[...'ilt'].map((c,i)=>`<div class="${r[i]?'':'z'}">${ico(c)}<b>${r[i]} %</b>${n&&r[i]?`<small>${fmt(q[i])}</small>`:''}</div>`).join('')}</div></div>`};
// Un ou deux ratios pour la même marche
const ratios=(L,n)=>L.map(r=>ratio(r,n)).join('<p class="ogou"><span>ou</span></p>');
// L = nombre de troupes de chaque marche, r = répartition
const total=(L,r,two)=>{const t=[0,0,0];L.forEach(n=>split(r,n).forEach((x,i)=>t[i]+=x));return t.some(Boolean)?`<p class="ogtot">${two?`<b translate="no">${r.join(' / ')}</b>`:''}<span>Il te faut en tout :</span> ${[...'ilt'].map((c,i)=>t[i]?`<span class="ogtq">${ico(c)}<b>${fmt(t[i])}</b></span>`:'').join('')}</p>`:''};
const copyB=k=>`<div class="ogbar"><button type="button" class="primary" data-cp="${k}">Copier mes formations</button><span class="note" data-msg="${k}" role="status"></span></div>`;
// Troupes des autres marches de l'Ours ; 0 = pleine, capacité non renseignée
const joinCap=()=>S.b===2?capM():S.co;
// Étoiles des héros retirées de l'affichage le 28/12/2026 : remettre true pour tout faire revenir.
// Les étoiles déjà saisies restent enregistrées dans S.h ; tant que c'est false, tous les héros comptent pareil (4 étoiles).
const ETOILES=false;
// E = données de Mon Espace Sparta : {h:{nom:étoiles, 4 si non renseignées}, s:{nom:étoiles écrites}, cap, nb, vide} ; null = le joueur choisit ses héros ici
let E=null;
const has=n=>E?n in E.h:!!S.h[n];
const st=n=>!has(n)?0:E?E.h[n]:ETOILES?S.h[n]:4;
const own=()=>HEROES.filter(h=>has(h.n));
const capM=()=>S.capM||E&&E.cap||0,nbF=()=>!S.nu&&S.n===6&&E&&E.nb||S.n;
// Un héros à 4 étoiles ou plus passe toujours avant un héros qui en a moins
const four=h=>st(h.n)>=4,prio=(a,b)=>four(b)-four(a);
function ranked(c){const o=MAIN[c].split(' ');
 const v=h=>{const i=o.indexOf(h.n);return (i<0?o.length+(17-h.g)/2:i)+(5-st(h.n))*1.5};
 return own().filter(h=>h.c===c).sort((a,b)=>prio(a,b)||v(a)-v(b))}
const mine=()=>{const [a,b]=S.r||RATIOS[0];return [a,b,100-a-b]},ratiosOf=()=>S.q===3?[mine()]:S.q?[RATIOS[S.q-1]]:RATIOS;
function build(){const main={};
 for(const c of 'ilt'){const L=ranked(c);main[c]=L.find(h=>h.n===S.m[c])||L[0]||null}
 const used=new Set(Object.values(main).filter(Boolean).map(h=>h.n));
 // 1. bons bonus à 4 étoiles et plus, 2. autres héros à 4 étoiles et plus, 3. le reste
 const out=[],good=ok=>{const L=LEAD.flat().map(n=>BY[n]).filter(h=>has(h.n)&&!used.has(h.n)&&four(h)===ok).slice(0,nbF()-out.length).map(h=>{used.add(h.n);return {lead:h,ok:ok?1:2,rest:[]}});
  for(const f of L)for(const c of 'ilt')if(c!==f.lead.c){const h=best(c,used);if(h){f.rest.push(h);used.add(h.n)}}out.push(...L)};
 const trio=need=>{while(out.length<nbF()){const p=[...'ilt'].map(c=>best(c,used));if(p.includes(null))break;p.sort((a,b)=>prio(a,b)||force(b)-force(a));if(need&&!four(p[0]))break;p.forEach(h=>used.add(h.n));out.push({lead:p[0],ok:0,rest:p.slice(1)})}};
 good(true);trio(true);good(false);trio(false);
 return {main,join:out,r:ratiosOf()}}
const force=h=>h.g+st(h.n)*1.5;
const best=(c,used,skip=[])=>own().filter(h=>h.c===c&&!used.has(h.n)&&!skip.includes(h.n)).sort((a,b)=>prio(a,b)||force(b)-force(a))[0]||null;
const stars=n=>E?(E.s[n]!==undefined?`<span class="eto" role="img" aria-label="${Math.floor(E.s[n]/6)}★${E.s[n]%6?' '+E.s[n]%6+'/6':''}" translate="no"><i style="--p:${+E.s[n]}"></i></span>`:''):!ETOILES?'':`<span class="ogst" role="img" aria-label="${S.h[n]} ★">${[1,2,3,4,5].map(i=>`<i class="os${i<=S.h[n]?' f':''}"></i>`).join('')}</span>`;
const chip=(h,first)=>`<div class="ogh${first?' first':''}">${pic(h)}<div><b translate="no">${h.n}</b>${stars(h.n)}</div>${first?'<em>En premier</em>':''}</div>`;
const tile=h=>{const s=S.h[h.n]||0;return `<div class="ogt${s?' on':''}"><button type="button" class="ogn" data-oh="${h.n}" aria-pressed="${!!s}">${pic(h)}<span translate="no">${h.n}</span></button>${!ETOILES?'':`<div class="ogs" role="group" aria-label="Étoiles">${[1,2,3,4,5].map(i=>`<button type="button" data-os="${h.n}|${i}" aria-label="${i} ★" aria-pressed="${s===i}" ><i class="os${i<=s?' f':''}"></i></button>`).join('')}</div>`}</div>`};
// Exemple animé : calculé par build() comme si le joueur avait tous les héros jusqu'à la génération choisie, à 4 étoiles, avec six marches
const DGEN=14,DJOIN=5;
const demoOf=g=>{const keep=S,kE=E;E=null;S={...S,h:Object.fromEntries(HEROES.filter(h=>h.g<=g).map(h=>[h.n,4])),m:{},n:DJOIN,q:0};try{return build()}finally{S=keep;E=kE}};
const dhero=(h,first)=>`<span class="ogdo${first?' first':''}">${pic(h)}<small translate="no">${h.n}</small><span class="ogst" role="img" aria-label="4 ★">${[1,2,3,4,5].map(()=>'<i class="os"></i>').join('')}</span>${first?`<em>En premier</em>`:""}</span>`;
const demoHTML=g=>{const b=demoOf(g),card=(k,t,L,q,ex)=>`<div class="ogdc${k?'':' main'}"><div class="ogdt"><h4>${t}</h4><p class="ogdq"><b>${q}</b></p></div><div class="ogds">${L.map((h,i)=>dhero(h,k&&!i)).join('')}</div><div class="ogdg"><i></i></div>${ex}</div>`;
 return card(0,'Marche principale',['i','l','t'].map(c=>b.main[c]).filter(Boolean),'<span data-dn translate="no">0 %</span> <span>de ta capacité</span>',ratios(b.r,0))+b.join.map((m,k)=>card(k+1,`Renfort ${k+1}`,[m.lead,...m.rest],'<span data-dn translate="no">0</span> <span>troupes</span>',ratios(b.r,OURS1))).join('')};
const H=document.createElement('div');
H.innerHTML=`<details id="ogD"><summary><span>1. Mes héros</span> <b id="ogC"></b></summary>
<div class="ogbar"><label>J'ai tous les héros jusqu'à<select id="ogG">${GENS.map((_,g)=>`<option value="${g}">Génération ${g}</option>`).join('')}</select></label><button type="button" id="ogAll">Ajouter</button><button type="button" class="ghost" id="ogClr">Tout effacer</button></div>
<p class="note">Touche un nom pour l'ajouter ou le retirer. ${ETOILES?`<span>Un héros ajouté a 4 étoiles : corrige-les si besoin.</span> <b>Les héros à 4 étoiles et plus sont choisis en priorité.</b>`:''}</p><div id="ogL"></div></details><div id="ogGo"><button type="button" class="primary" id="ogAn">Analyser mes héros</button><span class="note" id="ogGoT" role="status"></span></div>`;
const PRIV=`<span>Rien n'est partagé, tout reste sur cet appareil.</span>`;
box.innerHTML=`<h3>Mes formations pour l'Ours</h3>
<p class="oglead" id="ogLead">Cette page choisit pour toi, parmi tes héros, les meilleurs à mettre dans chaque marche de l'Ours, et le nombre de troupes à envoyer.</p>
<div id="ogEx0"></div><details class="ogex" id="ogEx" open><summary><span>Les règles de l'alliance et l'exemple animé</span></summary><ul class="chl ogrules"><li><b>Ours 1 : marche principale pleine, toutes les autres à 150 000 troupes.</b> La marche principale est le rallye que tu lances. Les autres sont celles que tu envoies dans les rallyes des alliés.</li>
<li><b>Ours 2 : toutes tes marches pleines.</b> Pas de limite de 150 000 : envoie le maximum à chaque fois.</li>${ETOILES?`
<li><b>Priorité aux héros à 4 étoiles et plus.</b> Leur bonus est bien plus fort. Un héros sous 4 étoiles ne sert que s'il ne reste personne d'autre.</li>`:''}</ul>
<div class="ogrem"><span class="ogst" aria-hidden="true">${'<i class="os f"></i>'.repeat(4)}</span><div><b>Au moins 4 étoiles pour chaque héros, dans toutes tes marches</b><p>À 4 étoiles, toutes ses compétences peuvent monter au niveau 5. En dessous, son bonus reste plus faible : monte-le avant de l'envoyer.</p></div></div>
<section class="ogdemo" id="ogDemo" aria-label="Exemple animé"><div class="ogbar j"><h4>Exemple pour l'Ours 1</h4><label>Héros jusqu'à<select id="ogDG">${GENS.map((_,g)=>g&&g<=DGEN?`<option value="${g}"${g===DGEN?' selected':''}>Génération ${g}</option>`:'').join('')}</select></label><button type="button" class="ghost" id="ogPlay">Revoir l'exemple</button></div>
<p class="ogcap" id="ogCap"></p>
<div class="ogdm" id="ogDM"></div>
<p class="note"><span>Exemple avec tous les héros jusqu'à cette génération.</span> <span>Tes marches dépendront de tes héros.</span></p>
<p class="note"><span>Dans un renfort, seule la première compétence du premier héros compte pour le rallye : commence par lui.</span> <span>Jeronimo est un héros payant : sans lui, mets Hector à partir de la génération 5.</span> <span>Les guides ne sont pas tous d'accord : l'un met Hector devant Jeronimo, et Ligeia à la place de Rufus aux générations 12 à 14.</span></p></section></details>
<div class="ehi" id="ogInv"><p>Remplis Mon Espace Sparta : tes marches s'afficheront ici toutes seules, avec tes héros et leurs étoiles.</p><button type="button" class="primary" data-evp="her">Remplir mon espace</button></div>
<h4 class="ogyou" id="ogY">À toi : renseigne tes héros</h4>
<p class="note" id="ogYn"><span>${ETOILES?"Ajoute tous tes héros, mets leurs vraies étoiles, puis lance l'analyse.":"Ajoute tous tes héros, puis lance l'analyse."}</span> ${ETOILES?'':"<span>Le QG ne connaît pas leurs étoiles : ajoute d'abord ceux qui ont au moins 4 étoiles.</span> "}${PRIV}</p>
<div id="ogE" class="ehi" hidden></div><div data-hslot></div><div id="ogR"></div><div id="ogEx1"></div>
<details class="ogrt"><summary><span>Ratios conseillés pour l'Ours</span></summary><p><b>Ces deux ratios valent pour toutes tes marches, la principale comme les autres.</b></p><div class="ogrg">${RATIOS.map(r=>`<div>${ratio(r,0)}</div>`).join('')}</div>
<p class="note">Avec 1 / 1 / 98, presque toutes tes troupes sont des tireurs. Si tu en manques pour toutes tes marches, prends 10 / 10 / 80. C'est le ratio le plus conseillé ; 1 / 1 / 98 est surtout cité en fin de jeu.</p>
<p class="note">Dans l'ordre : infanterie, lanciers, tireurs. Les tireurs font le plus de dégâts à l'Ours.</p>
<p class="note">Les guides ne sont pas tous d'accord. La plupart donnent 10 / 10 / 80 au chef du rallye. Pour rejoindre, deux guides conseillent 100 % tireurs, un autre 10 / 30 / 60 ou 10 / 10 / 80. Un site d'analyse trouve 100 % tireurs environ 20 % moins fort. Garde toujours un peu d'infanterie et de lanciers.</p></details>`;
box.querySelector('[data-hslot]').append(H);
el('ogG').value='5';
function list(){el('ogC').textContent=own().length+' / '+HEROES.length;
 el('ogL').innerHTML=GENS.map((_,g)=>`<h4>Génération ${g}</h4><div class="ogg">${HEROES.filter(h=>h.g===g).map(tile).join('')}</div>`).join('')}
// Ce que l'analyse retient : héros clés à monter ou à obtenir
function advice(){const up=[],get=[];LEAD[0].concat('Mia').forEach(n=>{if(!has(n)){if(LEAD[0].includes(n)&&BY[n].g<=Math.max(...own().map(h=>h.g)))get.push(n)}else if(st(n)<4)up.push(n)});
 const L=(t,a)=>a.length?`<div class="r"><span>${t}</span><b translate="no">${a.join(', ')}</b></div>`:'';
 return L('À monter à 4 étoiles en priorité',up)+L("À obtenir pour rejoindre l'Ours",get)||`<p class="note">${ETOILES||E?'Tes héros clés sont là, avec au moins 4 étoiles.':'Tes héros clés sont là.'}</p>`}
const why=f=>f.ok===2?['Moins de 4 étoiles : son bonus est encore faible.',1]:!f.ok?['Bonus de rallye faible : garde cette formation pour la fin.',1]:[["Parmi les meilleurs bonus pour l'Ours.","Bon bonus pour l'Ours.","Bonus correct pour l'Ours."][LEAD.findIndex(L=>L.includes(f.lead.n))],0];
function result(){
 const n=own().length;el('ogGo').hidden=!!(S.done||E);el('ogAn').disabled=!n;el('ogGoT').textContent=n?'As-tu bien mis tous tes héros ?':"Ajoute d'abord tes héros.";
 if(!S.done&&!E||!n){el('ogR').innerHTML='';return}
 const B=build(),miss=[...'ilt'].filter(c=>!B.main[c]);
 el('ogR').innerHTML=`<div class="ogbar j"><h4 id="ogT" tabindex="-1" class="ogtt">${E?'Mes marches pour l\'Ours':'2. Mes meilleures formations'}</h4><button type="button" class="ghost" data-ed>Modifier mes héros</button></div><div class="ogbear" role="group" aria-label="Quel Ours ?">${[[1,'Ours 1','150 000 par marche, sauf la principale'],[2,'Ours 2','Toutes les marches pleines']].map(([k,t,n])=>`<button type="button" data-bear="${k}" aria-pressed="${S.b===k}"><b>${t}</b> <small>${n}</small></button>`).join('')}</div>${ETOILES?`<p class="ogtip"><b>À savoir :</b> <span>tes héros à 4 étoiles et plus sont choisis en premier. En dessous, le bonus de rallye reste faible.</span></p>`:''}<div class="ogtop"><section class="ogf main"><h4><span>Marche principale</span> <span class="ogtag">Pleine</span></h4><p class="note">C'est le rallye que tu lances : envoie le maximum de troupes.</p><div class="ogm${E?' ogbig':''}">${[...'ilt'].map(c=>{const L=ranked(c);return `<label><span class="ogc">${ico(c)}<span>${CLS[c][0]}</span></span>${L.length?`<span class="ogms">${B.main[c]?pic(B.main[c])+(E?`<b translate="no">${B.main[c].n}</b>`+stars(B.main[c].n):''):''}<select data-om="${c}" id="ogM${c}">${L.map((h,i)=>`<option value="${h.n}"${h===B.main[c]?' selected':''}>${h.n}${ETOILES?` · ${S.h[h.n]}★`:''}${i?'':' · conseillé'}</option>`).join('')}</select></span>`:'<span class="note">Aucun héros de ce type</span>'}</label>`}).join('')}</div>${miss.length?'<p class="note">Il faut un héros de chaque type pour un rallye complet.</p>':''}</section>
 <section class="ogf"><h4>Répartition des troupes</h4><label class="ogcm">${S.b===2?'Capacité de tes marches':'Capacité de ta marche principale'}<input type="number" id="capM" data-cap="capM" min="0" step="1000" inputmode="numeric" placeholder="Ton maximum" value="${capM()||''}"></label><label class="ogcm">Ratio pour toutes tes marches<select id="ogQ">${[[0,'Les deux'],[1,'10 / 10 / 80'],[2,'1 / 1 / 98'],[3,'Le mien']].map(([v,t])=>`<option value="${v}"${S.q===v?' selected':''}>${t}</option>`).join('')}</select></label>
 ${S.q===3?`<div class="ogr"><label>Infanterie %<input type="number" id="ogRi" min="0" max="100" value="${B.r[0][0]}"></label><label>Lanciers %<input type="number" id="ogRl" min="0" max="100" value="${B.r[0][1]}"></label><div>Tireurs<b>${B.r[0][2]} %</b></div></div>`:''}${ratios(B.r,capM())}</section></div>
 <div class="ogbar j"><h4><span>Tes autres marches</span> <span class="ogtag">${S.b===2?'Pleines':`<span translate="no">${fmt(S.co)}</span>`}</span></h4><span class="ogopt">${S.b===2?'':`<label>Troupes par marche<input type="number" id="capO" data-cap="co" min="0" step="1000" inputmode="numeric" value="${S.co}"></label>`}<label>Nombre de formations<select id="ogN">${[1,2,3,4,5,6].map(n=>`<option value="${n}"${n===nbF()?' selected':''}>${n}</option>`).join('')}</select></label></span></div>
 <p class="note">Place le héros orange en premier : seule sa première compétence compte pour le rallye.</p>
 ${B.join.length?`<section class="ogf ogall"><h4>Troupes dans chacune de ces marches</h4><div class="ogrg">${B.r.map(r=>`<div>${ratio(r,joinCap())}</div>`).join('')}</div></section>`:''}<div class="ogj">${B.join.map((f,i)=>`<section class="ogf"><h4>Formation ${i+1}</h4>${chip(f.lead,true)}${f.rest.map(h=>chip(h)).join('')}<p class="${why(f)[1]?'ogw':'note ogy'}">${why(f)[0]}</p>${f.ok===2||f.rest.every(four)?'':`<p class="ogw">Cette marche contient un héros sous 4 étoiles : monte-le en priorité.</p>`}</section>`).join('')||'<p class="empty">Pas assez de héros pour une autre formation.</p>'}</div>
 ${B.r.map(r=>total([capM(),...B.join.map(joinCap)],r,B.r.length>1)).join('')}${copyB('o')}
 <section class="ogf ogad"><h4>Résultat de l'analyse</h4><div class="pcsum">${advice()}</div></section>
 <p class="note">Conseils tirés de guides de la communauté, décembre 2026. Les générations 14 et plus sont encore peu testées.</p>`}
// Ratios et héros de Crazy Joe : visibles sans avoir saisi ses héros
const joeRef=()=>{const cap=E&&E.cap||0,row=(t,L,n,no)=>`<div class="ogjr"><b>${t}</b>${no?' <span class="ognt">Non testé</span>':''}${ratios(L,cap)}<p class="note">${n}</p></div>`;
 el('joeRat').innerHTML=`<h3>Les ratios conseillés</h3>${cap?`<p class="note">Nombres de troupes pour une marche de ${fmt(cap)}, la capacité donnée dans ton espace.</p>`:''}
 ${row('Villes, vagues 1 à 9',JR.ville,"L'infanterie se bat en premier et fait presque toutes les victimes. Dans un test chiffré à la difficulté 1, elle rapporte plus de points qu'un mélange équilibré.")}
 ${row('Villes, à partir de la vague 11',JR.fin,"Les vagues deviennent plus dures : quelques lanciers de plus finissent le travail. Si tes villes tiennent sans mal, reste à 90 / 10 / 0.",1)}
 ${row('QG, vague 10',JR.q10,"Envoie surtout de l'infanterie. Certains guides conseillent 30 / 70 / 0.",1)}
 ${row('QG, vague 20',JR.q20,"L'ennemi frappe beaucoup plus fort : il faut de l'infanterie pour encaisser. D'autres guides conseillent 90 / 10 / 0.",1)}
 <p class="note">Garde le ratio des villes aux vagues 7, 14 et 17. N'envoie pas de tireurs.</p>
 <p class="note">Compare tes victimes dans les rapports de bataille : c'est le seul moyen de savoir quel ratio marche le mieux pour toi.</p>
 <p class="note">Dans l'ordre : infanterie, lanciers, tireurs. Si un R4 donne une autre consigne, suis la sienne.</p>`;
el('joeHer').innerHTML=`<h3>Les meilleurs héros pour renforcer</h3><p class="note">Dans une marche de renfort, seule la première compétence du premier héros compte. Mets donc un héros de dégâts en premier.</p>${E?'<p class="note">En gris : les héros que tu n\'as pas.</p>':''}
 ${[['Les meilleurs','Plus de dégâts pour toutes les troupes.'],['Ensuite','Autres bonus de dégâts. Flint ne renforce que l\'infanterie.'],['Défensifs','Patrick donne de la vie, Sergey réduit les dégâts subis. Certains guides les conseillent pour tenir, mais Crazy Joe se gagne surtout avec les dégâts.']].map(([t,n],i)=>`<h4>${t}</h4><div class="oghl">${JOE[i].map(x=>`<figure${E&&!has(x)?' class="no"':''}>${pic(BY[x])}<figcaption translate="no">${x}</figcaption></figure>`).join('')}</div><p class="note">${n}</p>`).join('')}`};
joeRef();
// ----- Pages Crazy Joe, Chant guerrier et Mine Givrefeu remplies avec Mon Espace Sparta (demande du 31/12/2026) -----
// Aucun choix de héros ici : tout vient de l'espace. L'ordre par génération et étoiles est notre estimation, écrite comme telle.
const EST='<p class="note">Choix du QG d\'après les guides, puis la génération et les étoiles de tes héros. C\'est une estimation : ajuste après tes combats.</p>';
const manque=(cap,nb)=>{const L=[cap&&!E.cap&&'Donne la capacité d\'une marche dans ton profil pour voir le nombre de troupes.',nb&&!E.nbm&&'Donne ton nombre de marches dans ton profil : le QG en compte 5 pour l\'instant.'].filter(Boolean);return L.length?`<div class="ehi"><div>${L.map(t=>`<p>${t}</p>`).join('')}</div><button type="button" class="ghost" data-evp="prof">Compléter mon profil</button></div>`:''};
const tete=t=>`<div class="ogbar j"><h3>${t}</h3><button type="button" class="ghost" data-evp="her">Modifier mes héros</button></div>`;
const trio=u=>[...'ilt'].map(c=>{const h=best(c,u);if(h)u.add(h.n);return h}).filter(Boolean);
// Renforts : un héros de dégâts en tête de chaque marche, dans l'ordre des guides, 4 étoiles et plus d'abord. Puis les trois plus forts qui restent, pour la ville.
function joeMoi(){const N=E.nbm||5,u=new Set(),rang=h=>JOE.findIndex(L=>L.includes(h.n));
 const L=JOE.flat().map(n=>BY[n]).filter(h=>has(h.n)).sort(prio).concat(own().filter(h=>rang(h)<0).sort((a,b)=>prio(a,b)||force(b)-force(a))).slice(0,N);L.forEach(h=>u.add(h.n));
 const T=trio(u),r=JR.ville[0];
 return `${tete('Tes marches pour Crazy Joe')}<p class="note">Remplies avec Mon Espace Sparta. Mets le héros orange en premier : seule sa première compétence compte.</p>${manque(1,1)}
 <div class="ogj">${L.map((h,i)=>`<section class="ogf"><h4>Renfort ${i+1}</h4>${chip(h,true)}${ratio(r,E.cap)}<p class="note">${['Parmi les meilleurs selon les guides.','Autre bonus de dégâts cité par les guides.','Héros défensif : les guides ne sont pas d\'accord sur lui.'][rang(h)]||'Pas cité par les guides : garde cette marche pour la fin.'}</p>${four(h)?'':'<p class="ogw">Moins de 4 étoiles : son bonus est encore faible.</p>'}${i?'':'<p class="note">C\'est la marche à rappeler pour le QG aux vagues 10 et 20.</p>'}</section>`).join('')}
 ${T.length?`<section class="ogf"><h4>À garder dans ta ville</h4>${T.map(h=>chip(h)).join('')}<p class="note">Tes héros les plus forts qui ne mènent pas de marche.</p></section>`:''}</div>${E.cap?total(L.map(()=>E.cap),r):''}${EST}`}
// Ligue : les héros cités par les guides aident toutes les troupes (tireur de l'équipe 1, lancier de l'équipe 2). Un héros ne sert qu'une fois.
function chantMoi(){const u=new Set(),pr=n=>{const h=n&&BY[n];if(h)u.add(h.n);return h||null},aide=l=>l.filter(has).map(n=>BY[n]).sort(prio)[0],b=c=>{const h=best(c,u);return h?pr(h.n):null};
 const t1=aide(['Bradley','Greg']),l2=aide(['Karol','Mia']);[t1,l2].forEach(h=>h&&u.add(h.n));
 const A={i:b('i'),l:b('l')},B={t:b('t'),i:b('i')};A.t=t1||b('t');B.l=l2||b('l');return [A,B,{i:b('i'),l:b('l'),t:b('t')}]}
// Mine : une équipe complète par marche, la plus forte pour la Fonderie de la mine
function mineMoi(k){const N=E.nbm||5,u=new Set(),L=[];while(L.length<N){const T=trio(u);if(T.length<3)break;L.push(T)}
 return `${tete('Tes marches pour la Mine Givrefeu')}<p class="note">Remplies avec Mon Espace Sparta. Répartis les troupes de chaque marche 33 / 33 / 33.</p>${manque(0,1)}${k?`<div class="pcsum"><div class="r"><span>EXP des patrouilles grâce à Kathy</span><b translate="no">+${k[0]*5} %</b></div><div class="r"><span>Orichalques par minute grâce à Kathy</span><b translate="no">+${fmt(k[3]*500)}</b></div></div>`:''}
 ${L.length?`<div class="ogj">${L.map((T,i)=>`<section class="ogf"><h4>${i?`Marche ${i+1}`:'Marche 1 : ta meilleure équipe'}</h4>${T.map(h=>chip(h)).join('')}<p class="note">${i?'Pour les patrouilles et les filons.':'Garde-la intacte pour la Fonderie de la mine.'}</p></section>`).join('')}</div>`:'<p class="empty">Il faut au moins un héros de chaque type.</p>'}<p class="note">Équipes classées par génération et étoiles. C'est une estimation : ajuste après tes combats.</p>`}
let capAuto=1,katAuto=1;
el('chCap').addEventListener('input',e=>{if(e.isTrusted)capAuto=0});el('miK').addEventListener('change',e=>{if(e.isTrusted){katAuto=0;el('miKn').hidden=true}});
function pages(X){joeRef();const on=!!E,put=(id,h)=>{el(id).hidden=!h;el(id).innerHTML=h||''};
 // Kathy : « possédée,relation,compétences 1 à 4 »
 const K=String(X&&X.kathy||'').split(','),k=K[0]==='1'&&K[2]!==undefined&&K[2]!==''?[2,3,4,5].map(i=>+K[i]||0):null,kv=K[0]==='0'?0:k?k[0]:null;
 if(kv!==null&&katAuto){el('miK').value=kv;el('miK').dispatchEvent(new Event('change'))}el('miKn').hidden=kv===null||!katAuto;
 put('joeMoi',on&&joeMoi());put('miMoi',on&&mineMoi(k));
 put('chMoi',on&&'<p>Tes trois équipes sont déjà prêtes, avec les héros de Mon Espace Sparta.</p><button type="button" class="primary" data-evc>Voir mes équipes</button>');
 el('chEq').textContent=on?'Tes trois équipes':'Trois équipes types';
 if(on&&E.cap&&capAuto){el('chCap').value=E.cap;el('chCap').dispatchEvent(new Event('input'))}
 put('chMn',on&&`${E.cap?'<span>La taille des équipes vient de la capacité de marche de ton espace. Si la Ligue affiche un autre nombre, corrige-le.</span> ':''}<span>Choix du QG d'après les guides, puis la génération et les étoiles de tes héros. C'est une estimation : ajuste après tes combats.</span>`);
 const C=on?chantMoi():[];
 // Équipe 2 : 50/0/50 avec Karol, 54/3/43 avec Mia (JeroLab)
 document.querySelectorAll('[data-ch]')[1].dataset.ch=on&&C[1].l&&C[1].l.n==='Karol'?'50,0,50':'54,3,43';el('chCap').dispatchEvent(new Event('input'));
 document.querySelectorAll('[data-cht]').forEach((d,i)=>{const L=on?[...'ilt'].map(c=>C[i][c]):[];d.hidden=!on;d.innerHTML=on?L.map((h,j)=>h?chip(h):`<p class="ogw">${['Il te manque un héros d\'infanterie.','Il te manque un lancier.','Il te manque un tireur.'][j]}</p>`).join('')+(L.some(h=>h&&!four(h))?'<p class="ogw">Cette équipe contient un héros sous 4 étoiles : monte-le en priorité.</p>':''):'';
  const f=d.parentNode.querySelector('.chh');if(f)f.hidden=on})}
document.getElementById('v-evts').addEventListener('click',e=>{const b=e.target.closest('[data-evp],[data-evc]');if(!b)return;
 if('evc' in b.dataset)return el('chEq').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
 window.ESP_TAB=b.dataset.evp;if(window.ESPACE)ESPACE.onglet(b.dataset.evp);location.hash='#espace'});
const draw=()=>{list();result();keep()};
const refocus=sel=>{const e=document.querySelector(sel);if(e)e.focus({preventScroll:true})};
// Texte à coller dans le chat de l'alliance
function copyText(){const T=window.QG_TR||(x=>x),nm=h=>h?h.n:'?',ord=T('Infanterie')+' / '+T('Lanciers')+' / '+T('Tireurs');
 const B=build(),rt=B.r.map(r=>r.join('/')).join(' '+T('ou')+' ');return ['Ours '+S.b].map(T).concat([T('Marche principale')+' ('+(capM()?fmt(capM()):T('Pleine'))+'): '+[...'ilt'].map(c=>nm(B.main[c])).join(' + ')+' : '+rt,...B.join.map((f,i)=>(i+1)+'. '+[f.lead,...f.rest].map(nm).join(' + ')+' : '+rt+' · '+(joinCap()?fmt(joinCap()):T('Pleine'))),ord]).join('\n')}
let clr=0;
const onClick=async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id!=='ogClr'&&clr){clr=0;el('ogClr').textContent='Tout effacer'}
 if(b.dataset.oh){const n=b.dataset.oh;S.h[n]?delete S.h[n]:S.h[n]=4;S.done=false;draw();refocus(`[data-oh="${n}"]`)}
 else if(b.dataset.os){const [n,s]=b.dataset.os.split('|');S.h[n]=+s;S.done=false;draw();refocus(`[data-os="${n}|${s}"]`)}
 else if(b.dataset.bear){S.b=+b.dataset.bear;keep();result();refocus(`[data-bear="${S.b}"]`)}
 else if(b.id==='ogAll'){const g=+el('ogG').value;HEROES.forEach(h=>{if(h.g<=g&&!S.h[h.n])S.h[h.n]=4});S.done=false;draw()}
 else if(b.id==='ogClr'){if(!clr){clr=1;b.textContent='Confirmer : tout effacer';return}clr=0;b.textContent='Tout effacer';S={...S,h:{},m:{},r:null,q:0,done:false};draw()}
 else if(b.id==='ogAn'){S.done=true;S.m={};el('ogD').open=false;keep();result();el('ogT').focus({preventScroll:true});box.scrollIntoView({block:'start'})}
 else if('ed' in b.dataset&&E){window.ESP_TAB='her';if(window.ESPACE)ESPACE.onglet('her');location.hash='#espace'}
 else if('ed' in b.dataset){el('ogD').open=true;box.scrollIntoView({block:'start'})}
 else if(b.dataset.cp){const t=copyText(),msg=document.querySelector(`[data-msg="${b.dataset.cp}"]`);
  let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{}
  if(!ok){const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch{}ta.remove()}
  if(ok)msg.textContent='Copié.';else{msg.innerHTML='Ce navigateur bloque la copie : sélectionne le texte ci-dessous et copie-le.<textarea class="ogcp" readonly rows="8"></textarea>';const ta=msg.querySelector('textarea');ta.value=t;ta.focus();ta.select()}}};
const onChange=e=>{const t=e.target;
 if(t.dataset.om){S.m[t.dataset.om]=t.value}
 else if(t.id==='ogN'){S.n=+t.value;S.nu=1}
 else if('cap' in t.dataset)S[t.dataset.cap]=Math.min(5e6,Math.max(0,Math.floor(+t.value)||0));
 else if(t.id==='ogQ')S.q=+t.value;
 else if(t.id==='ogRi'||t.id==='ogRl'){const q=v=>Math.min(100,Math.max(0,Math.round(+v)||0));let a=q(el('ogRi').value),b=q(el('ogRl').value);if(a+b>100){if(t.id==='ogRi')b=100-a;else a=100-b}S.r=[a,b]}
 else return;
 keep();result();refocus('#'+t.id)};
// Accès direct à l'exemple, même quand il est replié
el('ogVoir').addEventListener('click',()=>{el('ogEx').open=true;el('ogDemo').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})});
box.addEventListener('click',onClick);box.addEventListener('change',onChange);
el('ogD').open=!S.done;draw();
// Reprise de Mon Espace Sparta, relu à chaque ouverture de la page
let vu=JSON.stringify([null,null]);
const reprendre=async()=>{if(location.hash!=='#evts'||!window.ESP_LIRE)return;const D=await ESP_LIRE().catch(()=>null),M=D?D.heros:[];
 const n=M.length?{h:Object.fromEntries(M.filter(x=>BY[x.h.n]).map(x=>[x.h.n,x.pas===null?4:x.pas/6])),s:Object.fromEntries(M.filter(x=>x.pas!==null).map(x=>[x.h.n,x.pas])),cap:+D.prof.mar||0,nbm:Math.min(8,+D.prof.nbm||0),nb:D.prof.nbm?Math.min(6,Math.max(1,D.prof.nbm-1)):0,vide:M.filter(x=>x.pas===null).length}:null;
 const c=JSON.stringify([n,D&&D.exp.kathy]);if(c===vu)return;vu=c;E=n;S.m={};pages(D&&D.exp);
 for(const i of ['ogD','ogY','ogYn','ogInv','ogLead'])el(i).hidden=!!E;
 // Avec un espace : ses marches d'abord, l'exemple replié dessous. Sans espace : l'exemple ouvert, avant le choix des héros
 el(E?'ogEx1':'ogEx0').after(el('ogEx'));el('ogEx').open=!E;el('ogE').hidden=!E;
 if(E)el('ogE').innerHTML=`<div><p>Tes héros, leurs étoiles et tes marches viennent de Mon Espace Sparta.</p>${E.vide?`<p class="note">${E.vide===1?'Un héros n\'a pas ses étoiles : il compte comme s\'il en avait 4.':`${E.vide} héros n'ont pas leurs étoiles : ils comptent comme s'ils en avaient 4.`}</p>`:''}</div>`;
 result()};
addEventListener('hashchange',reprendre);document.addEventListener('DOMContentLoaded',reprendre);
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
