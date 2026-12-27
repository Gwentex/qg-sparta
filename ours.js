// Générateur de formations du Piège à Ours (page Événements). Tout reste sur l'appareil du joueur (clé qg-ours).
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
const MAIN={i:'Jeronimo Hector Natalia Flint Magnus',l:'Dominic Mia Karol Sonya Renee Reina Philly Molly',t:'Eleanor Aisling Viveca Cara Rufus Vulcanus Blanchette Xura Bradley Wayne Gwen Lynn Alonso Bahiti'};
// Héros utiles en premier quand on rejoint un rallye, du meilleur groupe au moins bon
const LEAD=['Jessie Jasser Jeronimo Seo-yoon Hervor Rufus','Blanchette Bradley Gwen Magnus Sonya Dominic','Reina Philly Norah Gregory'].map(s=>s.split(' '));
const ratioFor=g=>g>=9?[5,5]:g>=7?[10,10]:g>=4?[10,30]:g===3?[10,20]:g===2?[20,30]:[30,30];
const PICS=new Set('ahmose alonso bahiti blanchette bradley cara charlie cloris dominic edith eleonora elif eugene flint flora fred freya gatot gina gisela gordon greg gregory gwen hector hendrik hervor jasser jeronimo jessie karol ligeia ling-xue lloyd logan lumak-bokan lynn magnus mia molly natalia norah patrick philly reina renee rufus seo-yoon sergey smith sonya vulcanus wayne wu-ming xura zinman'.split(' '));
// Portraits : déposer img/heros/<nom>.webp (carré, 160 px, minuscules, tiret pour l'espace) puis ajouter le nom du héros ici. Sans portrait : emblème du type.
const PORT=new Set(HEROES.map(h=>h.n).filter(n=>PICS.has(n.toLowerCase().replace(' ','-'))));
const box=document.getElementById('oursGen');
if(box){
let S={h:{},m:{},r:null,n:6};
try{const v=JSON.parse(localStorage.getItem('qg-ours')||'null');if(v&&v.h){S={...S,...v,m:v.m||{}};const OLD={'Walis Bokan':'Lumak Bokan','Ling Shuang':'Ling Xue'};for(const o in OLD)if(o in S.h){S.h[OLD[o]]=S.h[o];delete S.h[o]}for(const n in S.h)if(!BY[n])delete S.h[n]}}catch{}
const keep=()=>{try{localStorage.setItem('qg-ours',JSON.stringify(S))}catch{}};
const el=id=>document.getElementById(id);
const ico=c=>`<svg class="ogi ${c}" viewBox="0 0 24 24" role="img" aria-label="${CLS[c][0]}"><path d="${CLS[c][1]}"/></svg>`;
const pic=h=>`<span class="ogp ${h.c}">${PORT.has(h.n)?`<img src="img/heros/${h.n.toLowerCase().replace(' ','-')}.webp" alt="" width="160" height="160" loading="lazy">${ico(h.c)}`:ico(h.c)}</span>`;
const own=()=>HEROES.filter(h=>S.h[h.n]);
function ranked(c){const o=MAIN[c].split(' ');
 const v=h=>{const i=o.indexOf(h.n);return (i<0?o.length+(17-h.g)/2:i)+(5-S.h[h.n])*1.5};
 return own().filter(h=>h.c===c).sort((a,b)=>v(a)-v(b))}
function build(){const main={};
 for(const c of 'ilt'){const L=ranked(c);main[c]=L.find(h=>h.n===S.m[c])||L[0]||null}
 const used=new Set(Object.values(main).filter(Boolean).map(h=>h.n)),free=()=>own().filter(h=>!used.has(h.n));
 const force=h=>h.g+S.h[h.n]*1.5;
 // D'abord les héros à mettre en premier, puis on complète avec les plus forts des deux autres types
 const good=LEAD.flatMap((L,t)=>L.map((n,i)=>({h:BY[n],v:t*10+i+(S.h[n]<4?30:0)}))).filter(x=>S.h[x.h.n]&&!used.has(x.h.n)).sort((a,b)=>a.v-b.v).slice(0,S.n);
 good.forEach(x=>used.add(x.h.n));
 const out=good.map(x=>({lead:x.h,ok:S.h[x.h.n]>=4?1:2,rest:[]}));
 for(const f of out)for(const c of 'ilt')if(c!==f.lead.c){const h=free().filter(h=>h.c===c).sort((a,b)=>force(b)-force(a))[0];if(h){f.rest.push(h);used.add(h.n)}}
 while(out.length<S.n){const p=[...'ilt'].map(c=>free().filter(h=>h.c===c).sort((a,b)=>force(b)-force(a))[0]);if(p.includes(undefined))break;
  p.forEach(h=>used.add(h.n));p.sort((a,b)=>force(b)-force(a));out.push({lead:p[0],ok:0,rest:p.slice(1)})}
 const g=Math.max(0,...own().map(h=>h.g)),r=S.r||ratioFor(g);
 return {main,join:out,r:[r[0],r[1],100-r[0]-r[1]]}}
const stars=n=>`<span class="ogst" role="img" aria-label="${S.h[n]} ★">${[1,2,3,4,5].map(i=>`<i class="os${i<=S.h[n]?' f':''}"></i>`).join('')}</span>`;
const chip=(h,first)=>`<div class="ogh${first?' first':''}">${pic(h)}<div><b translate="no">${h.n}</b>${stars(h.n)}</div>${first?'<em>En premier</em>':''}</div>`;
const tile=h=>{const s=S.h[h.n]||0;return `<div class="ogt${s?' on':''}"><button type="button" class="ogn" data-oh="${h.n}" aria-pressed="${!!s}">${pic(h)}<span translate="no">${h.n}</span></button><div class="ogs" role="group" aria-label="Étoiles">${[1,2,3,4,5].map(i=>`<button type="button" data-os="${h.n}|${i}" aria-label="${i} ★" aria-pressed="${s===i}" ><i class="os${i<=s?' f':''}"></i></button>`).join('')}</div></div>`};
box.innerHTML=`<h3>Mes formations pour l'Ours</h3>
<p class="note"><span>Renseigne tous tes héros avec leurs étoiles, puis lance l'analyse.</span> <span>Le QG te donne tes meilleures formations pour l'Ours.</span> <span>Rien n'est partagé, tout reste sur cet appareil.</span></p>
<details id="ogD"><summary><span>1. Mes héros</span> <b id="ogC"></b></summary>
<div class="ogbar"><label>J'ai tous les héros jusqu'à<select id="ogG">${GENS.map((_,g)=>`<option value="${g}">Génération ${g}</option>`).join('')}</select></label><button type="button" id="ogAll">Ajouter</button><button type="button" class="ghost" id="ogClr">Tout effacer</button></div>
<p class="note">Touche un nom pour l'ajouter ou le retirer. <span>Un héros ajouté a 4 étoiles : corrige-les si besoin.</span> <span>Le mieux est d'avoir au moins 4 étoiles sur les héros de tes formations.</span></p><div id="ogL"></div></details><div id="ogGo"><button type="button" class="primary" id="ogAn">Analyser mes héros</button><span class="note" id="ogGoT" role="status"></span></div><div id="ogR"></div>`;
el('ogG').value='5';
function list(){el('ogC').textContent=own().length+' / '+HEROES.length;
 el('ogL').innerHTML=GENS.map((_,g)=>`<h4>Génération ${g}</h4><div class="ogg">${HEROES.filter(h=>h.g===g).map(tile).join('')}</div>`).join('')}
// Ce que l'analyse retient : héros clés à monter ou à obtenir
function advice(){const up=[],get=[];LEAD[0].concat('Mia').forEach(n=>{const s=S.h[n];if(!s){if(LEAD[0].includes(n)&&BY[n].g<=Math.max(...own().map(h=>h.g)))get.push(n)}else if(s<4)up.push(n)});
 const L=(t,a)=>a.length?`<div class="r"><span>${t}</span><b translate="no">${a.join(', ')}</b></div>`:'';
 return L('À monter à 4 étoiles en priorité',up)+L("À obtenir pour rejoindre l'Ours",get)||'<p class="note">Tes héros clés sont là, avec au moins 4 étoiles.</p>'}
const why=f=>f.ok===2?['Moins de 4 étoiles : son bonus est encore faible.',1]:!f.ok?['Bonus de rallye faible : garde cette formation pour la fin.',1]:[["Parmi les meilleurs bonus pour l'Ours.","Bon bonus pour l'Ours.","Bonus correct pour l'Ours."][LEAD.findIndex(L=>L.includes(f.lead.n))],0];
function result(){
 const n=own().length;el('ogGo').hidden=!!S.done;el('ogAn').disabled=!n;el('ogGoT').textContent=n?'As-tu bien mis tous tes héros ?':"Ajoute d'abord tes héros.";
 if(!S.done||!n){el('ogR').innerHTML='';return}
 const B=build(),miss=[...'ilt'].filter(c=>!B.main[c]);
 el('ogR').innerHTML=`<div class="ogbar j"><h4 id="ogT" tabindex="-1">2. Mes meilleures formations</h4><button type="button" class="ghost" id="ogEd">Modifier mes héros</button></div><p class="ogtip"><b>À savoir :</b> pour l'Ours, il vaut mieux que chaque héros d'une formation ait au moins 4 étoiles. En dessous, son bonus de rallye reste faible.</p><section class="ogf ogad"><h4>Résultat de l'analyse</h4><div class="pcsum">${advice()}</div></section><div class="ogtop"><section class="ogf main"><h4>Rallye principal</h4><div class="ogm">${[...'ilt'].map(c=>{const L=ranked(c);return `<label><span class="ogc">${ico(c)}<span>${CLS[c][0]}</span></span>${L.length?`<span class="ogms">${B.main[c]?pic(B.main[c]):''}<select data-om="${c}" id="ogM${c}">${L.map((h,i)=>`<option value="${h.n}"${h===B.main[c]?' selected':''}>${h.n} · ${S.h[h.n]}★${i?'':' · conseillé'}</option>`).join('')}</select></span>`:'<span class="note">Aucun héros de ce type</span>'}</label>`}).join('')}</div>${miss.length?'<p class="note">Il faut un héros de chaque type pour un rallye complet.</p>':''}</section>
 <section class="ogf"><h4>Répartition des troupes</h4><div class="ogb" aria-hidden="true">${[...'ilt'].map((c,i)=>`<i class="${c}" style="flex:${B.r[i]} 0 0"></i>`).join('')}</div>
 <div class="ogr"><label>Infanterie %<input type="number" id="ogRi" min="0" max="100" value="${B.r[0]}"></label><label>Lanciers %<input type="number" id="ogRl" min="0" max="100" value="${B.r[1]}"></label><div>Tireurs<b>${B.r[2]} %</b></div></div>
 <p class="note">${S.r?'Répartition modifiée par toi.':'Conseillée pour ta génération de héros la plus récente. Ajuste selon tes troupes.'}</p>${S.r?'<button type="button" class="ghost" id="ogRz">Remettre le conseil</button>':''}</section></div>
 <div class="ogbar j"><h4>Pour rejoindre un rallye</h4><label>Nombre de formations<select id="ogN">${[1,2,3,4,5,6].map(n=>`<option value="${n}"${n===S.n?' selected':''}>${n}</option>`).join('')}</select></label></div>
 <p class="note">Place le héros orange en premier : seule sa première compétence compte pour le rallye.</p>
 <div class="ogj">${B.join.map((f,i)=>`<section class="ogf"><h4>Formation ${i+1}</h4>${chip(f.lead,true)}${f.rest.map(h=>chip(h)).join('')}<p class="${why(f)[1]?'ogw':'note ogy'}">${why(f)[0]}</p></section>`).join('')||'<p class="empty">Pas assez de héros pour une autre formation.</p>'}</div>
 <div class="ogbar"><button type="button" class="primary" id="ogCp">Copier mes formations</button><span class="note" id="ogMsg" role="status"></span></div>
 <p class="note">Conseils tirés de guides de la communauté, décembre 2026. Les générations 14 et plus sont encore peu testées.</p>`}
const draw=()=>{list();result();keep()};
const refocus=sel=>{const e=box.querySelector(sel);if(e)e.focus({preventScroll:true})};
let clr=0;
box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id!=='ogClr'&&clr){clr=0;el('ogClr').textContent='Tout effacer'}
 if(b.dataset.oh){const n=b.dataset.oh;S.h[n]?delete S.h[n]:S.h[n]=4;S.done=false;draw();refocus(`[data-oh="${n}"]`)}
 else if(b.dataset.os){const [n,s]=b.dataset.os.split('|');S.h[n]=+s;S.done=false;draw();refocus(`[data-os="${n}|${s}"]`)}
 else if(b.id==='ogAll'){const g=+el('ogG').value;HEROES.forEach(h=>{if(h.g<=g&&!S.h[h.n])S.h[h.n]=4});S.done=false;draw()}
 else if(b.id==='ogClr'){if(!clr){clr=1;b.textContent='Confirmer : tout effacer';return}clr=0;b.textContent='Tout effacer';S={h:{},m:{},r:null,n:S.n};draw()}
 else if(b.id==='ogAn'){S.done=true;S.m={};el('ogD').open=false;keep();result();el('ogT').focus({preventScroll:true});box.scrollIntoView({block:'start'})}
 else if(b.id==='ogEd'){el('ogD').open=true;box.scrollIntoView({block:'start'})}
 else if(b.id==='ogRz'){S.r=null;keep();result()}
 else if(b.id==='ogCp'){const B=build(),T=window.QG_TR||(x=>x),nm=h=>h?h.n:'?';
  const t=[T('Rallye principal')+': '+[...'ilt'].map(c=>nm(B.main[c])).join(' + '),...B.join.map((f,i)=>(i+1)+'. '+[f.lead,...f.rest].map(nm).join(' + ')),T('Infanterie')+' / '+T('Lanciers')+' / '+T('Tireurs')+': '+B.r.join('/')].join('\n');
  let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{}
  if(!ok){const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch{}ta.remove()}
  if(ok)el('ogMsg').textContent='Copié.';else{el('ogMsg').innerHTML='Ce navigateur bloque la copie : sélectionne le texte ci-dessous et copie-le.<textarea class="ogcp" readonly rows="8"></textarea>';const ta=el('ogMsg').querySelector('textarea');ta.value=t;ta.focus();ta.select()}}});
box.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.om){S.m[t.dataset.om]=t.value}
 else if(t.id==='ogN')S.n=+t.value;
 else if(t.id==='ogRi'||t.id==='ogRl'){const q=v=>Math.min(100,Math.max(0,Math.round(+v)||0));let a=q(el('ogRi').value),b=q(el('ogRl').value);if(a+b>100){if(t.id==='ogRi')b=100-a;else a=100-b}S.r=[a,b]}
 else return;
 keep();result();refocus('#'+t.id)});
el('ogD').open=!S.done;draw();
}}
