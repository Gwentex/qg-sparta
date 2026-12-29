// Mine Givrefeu : chrono de combat, plan minute par minute et patrouilles nécessaires (page Événements)
(()=>{const $=i=>document.getElementById(i);if(!$('et-mine'))return;
// [minute depuis le début du combat, titre, quoi faire]. Pour corriger un horaire, change la minute ici.
const S=[
[
0,
"Chasse les patrouilles",
"Envoie toutes tes marches sur les patrouilles de niveau 2 et choisis tes compétences dès qu'elles se débloquent."
],
[
5,
"Un filon par minute",
"Dès la compétence 3, une marche occupe un nouveau filon chaque minute. Les autres continuent la chasse."
],
[
7,
"Libère tes marches",
"Rappelle deux ou trois marches. La bannière prévient 60 s, puis 10 s avant chaque éruption."
],
[
8,
"Première vague d'éruptions",
"Trois éruptions, une par minute. Envoie chaque marche libre sur une éruption différente, la plus proche d'abord."
],
[
12,
"Reprends la chasse",
"Un filon par minute et des patrouilles, jusqu'aux compétences 4 et 5. Change de zone si elle est vide."
],
[
17,
"Libère encore tes marches",
"Active la compétence 5 juste avant d'envoyer tes marches : elle ne compte que pour les départs pendant ces 60 secondes."
],
[
18,
"Deuxième vague d'éruptions",
"Trois éruptions de plus. Garde ta meilleure équipe intacte pour la Fonderie de la mine."
],
[
22,
"Rapproche-toi du centre",
"Utilise ta relocalisation gratuite et prépare ta meilleure équipe."
],
[
23,
"La Fonderie de la mine ouvre",
"Occupe-la au moins un instant pour être classé. Reste si tu gagnes tes combats, sinon repars chasser."
],
[
28,
"Dernières minutes",
"Retente la Fonderie de la mine, ramasse les derniers tas et bats des patrouilles jusqu'à la dernière seconde."
]
];
const END=1800,mm=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0'),set=(e,t)=>{if(e._t!==t){e._t=t;e.textContent=t}};
$('miTl').innerHTML=S.map(([m,t,d],i)=>`<li><span class="mim" translate="no">${m}${i<S.length-1?' – '+S[i+1][0]:' – 30'}<small>min</small></span><div><b>${t}</b><p>${d}</p></div></li>`).join('');
const li=[...$('miTl').children];
let t0=null,v0=null,tm=null;try{const o=JSON.parse(localStorage.getItem('qg-mine')||'null');if(o&&Date.now()-o<END*1000)t0=o}catch{}
const save=()=>{try{t0?localStorage.setItem('qg-mine',t0):localStorage.removeItem('qg-mine')}catch{}};
function draw(){const s=t0?Math.max(0,(Date.now()-t0)/1000):0,over=s>=END,e=Math.min(s,END);
 set($('miT'),mm(e));set($('miL'),mm(Math.ceil(END-e)));set($('miStart'),t0?'Remettre à zéro':'Lancer le chrono');
 let k=0;while(k<S.length-1&&S[k+1][0]*60<=e)k++;
 li.forEach((x,i)=>x.classList.toggle('on',!!t0&&!over&&i===k));
 set($('miNow'),over?'Combat terminé !':S[k][1]);set($('miDo'),over?'Compare ton score avec le score à viser.':S[k][2]);
 const n=S[k+1];if(!over&&n){const r=Math.ceil(n[0]*60-e);if($('miNext')._k!==k){$('miNext')._k=k;$('miNext').innerHTML='<span>Ensuite :</span> <span></span> <b translate="no"></b>';$('miNext').children[1].textContent=n[1]}set($('miNext').children[2],mm(r));$('miChrono').classList.toggle('soon',!!t0&&r<=30)}else{$('miNext')._k=null;set($('miNext'),'');$('miNext')._t=null;$('miNext').textContent='';$('miChrono').classList.remove('soon')}
 if(v0){const r=60-Math.floor((Date.now()-v0)/1000);if(r>0)set($('miV'),mm(r));else set($('miV'),'Prends un nouveau filon maintenant.');$('miV').classList.toggle('go',r<=0);$('miV').classList.add('cnt')}
 if(over&&tm){clearInterval(tm);tm=null}}
const run=()=>{if(!tm)tm=setInterval(draw,250);draw()};
$('miStart').addEventListener('click',()=>{if(t0){t0=null;v0=null;clearInterval(tm);tm=null;$('miV').classList.remove('go','cnt');set($('miV'),"Touche ce bouton à chaque filon occupé : il compte les 60 secondes avant le prochain bonus.");save();draw()}else{t0=Date.now();save();run()}});
document.querySelectorAll('[data-mi]').forEach(b=>b.addEventListener('click',()=>{if(!t0)return;t0=Math.min(Date.now(),t0-b.dataset.mi*1000);save();run()}));
$('miVein').addEventListener('click',()=>{v0=Date.now();run()});
const go=i=>$(i).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
$('miGo1').addEventListener('click',()=>go('miChrono'));$('miGo2').addEventListener('click',()=>go('miPlan'));
// Patrouilles de niveau 2 nécessaires : XP cumulée des compétences / (150 XP + bonus de Kathy)
$('miK').innerHTML='<option value="0">Je ne l\'ai pas</option>'+Array.from({length:10},(_,i)=>`<option value="${i+1}">Niveau ${i+1}</option>`).join('');
const px=()=>{const p=150*(1+$('miK').value*.05);let c=0;$('miX').innerHTML=[200,500,900,1500,2300].map((x,i)=>{c+=x;return `<div class="r"><span>Compétence ${i+1}</span><b translate="no">${Math.ceil(c/p-1e-9)}</b></div>`}).join('')};
$('miK').addEventListener('change',px);px();if(t0)run();else draw();
if(location.hash==='#mine'){location.hash='#evts';document.querySelector('#evTabs [data-et="mine"]').click()}
})();
