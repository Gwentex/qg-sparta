// Tutos Préparation SvS, Fonderie et Canyon (page Événements). Les textes anglais et allemands sont dans i18n.js.
// Points du SvS : repris du calculateur (index.html, C.svs). Sources et désaccords des guides : notes en bas de chaque tuto.
(()=>{const $=i=>document.getElementById(i),Q=window.QG_EV;if(!$('et-svs')||!Q)return;
// Espaces insécables : pas de « : » ni de milliers seuls en début de ligne
const fr=h=>h.replace(/ (?=[:;?!%](?:[\s<]|$))/g,'\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g,'$1\u00a0');
const nb=n=>`<b translate="no">${n.toLocaleString('fr-FR')}</b>`;
const row=(l,v,hi)=>`<div class="r${hi?' hi':''}"><span>${l}</span>${typeof v==='number'?nb(v):`<b>${v}</b>`}</div>`;
const steps=a=>`<ol class="chsteps jsteps">${a.map(([t,d])=>`<li><b>${t}</b><p>${d}</p></li>`).join('')}</ol>`;
const list=a=>`<ul class="chl">${a.map(([t,d])=>`<li>${d?`<b>${t}</b> <span>${d}</span>`:t}</li>`).join('')}</ul>`;
const time=a=>`<ol class="mitl">${a.map(([h,u,t,d])=>`<li><span class="mim"><span>${h}</span><small>${u}</small></span><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol>`;
const link=([n,u])=>`<a href="${u}" target="_blank" rel="noopener" translate="no">${n}</a>`;
const top=(h,p,id)=>`<div class="tutop"><div><h3>${h}</h3>${p.map(x=>`<p>${x}</p>`).join('')}</div><div class="card evnext"><h3>Prochaines dates</h3><div id="${id}"></div></div></div>`;
const two='grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))';

// ---------- Préparation SvS ----------
// [bonus du Président, ministère utile, étapes, ce qui ne compte pas]
const J=[
["Mercantilisme","Vice-Président",[
 ["Attends les bonus","Laisse le Président activer Mercantilisme, puis lance Bouchées doubles avant tes chantiers."],
 ["Lance tes gros chantiers","Les cristaux de feu comptent dès le lancement, même si le chantier finit après le SvS."],
 ["Vide tes accélérateurs de construction","Chaque minute rapporte 30 points au moment où tu l'utilises."],
 ["Envoie tes marches en récolte le soir","Elles doivent rentrer après 00h00 UTC : la récolte compte le jour 2, au retour."]],
 "Annuler un chantier le même jour retire ses points."],
["Bonus de recherche","Vice-Président",[
 ["Lance tes recherches aux éclats de cristal","Comme pour les chantiers, les points tombent au lancement."],
 ["Tourne la Roue et monte tes héros","La Roue de la fortune et les fragments de héros comptent aujourd'hui et demain."],
 ["Utilise tes sceaux d'expert et tes livres","Ils comptent aussi demain. Garde-les si tu as déjà atteint ton dernier palier."],
 ["Fais rentrer tes récolteurs","Leurs points tombent quand la marche arrive chez toi."]],
 "Les fragments généraux et les sceaux communs ne rapportent rien."],
["Aucun","Aucun",[
 ["Lance tes propres rallyes de Terreur polaire","Seul celui qui lance le rallye marque les 30 000 points. Rejoins quand même ceux des autres pour qu'ils réussissent."],
 ["Chasse les bêtes les plus fortes que tu bats","De 9 000 à 12 000 points par bête. Emmène Gina pour dépenser moins d'endurance."],
 ["Affine tes animaux","Tes Marques sauvages comptent aujourd'hui et le jour 5. Partage-les pour atteindre les paliers des deux jours."],
 ["Lance de longs entraînements le soir","Les troupes rapportent quand elles sont terminées : fais-les finir le jour 4."]],
 "Les accélérateurs ne comptent pas, sauf ceux des experts."],
["Mobilisation","Ministre de l'Éducation",[
 ["Demande l'Éducation avant tout","Ce ministère donne 50 % de vitesse d'entraînement et 200 places de plus par lot."],
 ["Promeus tes troupes","Avec les mêmes accélérateurs, une promotion rapporte en général plus qu'un entraînement neuf."],
 ["Termine tes lots avant 00h00 UTC","Un lot fini demain ne rapporte rien."],
 ["Améliore l'équipement de tes héros","Mithril, pierres d'essence et équipement exclusif comptent aussi le jour 5 : partage-les pour atteindre les paliers des deux jours."]],
 "Les accélérateurs ne marquent rien seuls : seules les troupes terminées comptent."],
["Aucun","Vice-Président",[
 ["Améliore ton Équipement du chef","C'est le seul jour où il compte."],
 ["Vide ce qui te reste","Cristaux de feu, éclats, accélérateurs, Mithril et Marques sauvages comptent encore."],
 ["Profite des 34 heures","Ce jour dure du vendredi 00h00 au samedi 10h00 UTC."],
 ["Garde de quoi te soigner","Les accélérateurs de soin ne rapportent aucun point. Ils te serviront samedi."]],
 "Talismans, fragments de héros, Roue, bêtes et troupes ne comptent plus."]];
const KEEP=[["Cristaux de feu et éclats",'11001'],["Accélérateurs (construction, recherche, entraînement)",'11001'],["Talismans du chef",'10110'],["Fragments de héros et Roue de la fortune",'01100'],["Sceaux d'expert et livres de savoir",'01100'],["Endurance",'00100'],["Marques sauvages",'00101'],["Mithril, pierres d'essence, équipement exclusif",'00011'],["Troupes à terminer",'00010'],["Équipement du chef",'00001']];
const D=Q.svs;
$('et-svs').innerHTML=fr(top("Gagne la préparation du SvS",["Cinq jours pour marquer des points. La région qui gagne attaque le château chez l'autre, et sa propre région reste à l'abri de cette bataille.","Une règle suffit : dépense chaque ressource le jour où elle compte."],'tuSvN')+
`<h3 class="cht" id="tuJour">Que faire aujourd'hui ?</h3><p>Les journées commencent à 00h00 UTC.</p>
<div class="subtabs tujt" id="tuJt" role="group" aria-label="Jour de préparation">${D.map((d,i)=>`<button type="button" data-tj="${i}">${d.n.split(' · ')[0]}</button>`).join('')}</div>
<div class="calc"><div class="card"><h3 id="tuJn"></h3><div id="tuJs"></div></div><div class="card" id="tuJp"></div></div>
<h3 class="cht">Quoi garder pour quel jour</h3><p>Commence à mettre de côté deux à trois semaines avant.</p>
<div class="card"><table class="tukeep"><thead><tr><th>Ressource</th>${[1,2,3,4,5].map(i=>`<th><span class="tuJl">Jour ${i}</span><span class="tuJc" translate="no">${i}</span></th>`).join('')}</tr></thead><tbody>${KEEP.map(([n,s])=>`<tr><td>${n}</td>${[...s].map((c,i)=>`<td data-kj="${i}">${c==='1'?'<i role="img" aria-label="Compte"></i>':''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="note" style="margin:10px 0 0">Une partie seulement de tes points peut compter pour la région, selon ton Fourneau et l'âge de la région. Tes points personnels et ceux de l'alliance comptent toujours en entier.</p>
<h3 class="cht">Le samedi de la bataille</h3><p>Toutes les heures sont en UTC.</p>
<div class="card">${time([
 ['Avant','10h00',"Mets ta ville à l'abri","Rappelle tes récolteurs, vide ton infirmerie et active un bouclier si tu ne combats pas."],
 ['10h00','portails',"Les régions s'ouvrent","La préparation est terminée. Tu as trois téléportations gratuites entre régions, et les villes sans bouclier peuvent être attaquées."],
 ['12h00','château',"La bataille du château commence","Elle a lieu dans la région qui a perdu la préparation. Tenir le château 2 h 30 d'affilée fait gagner tout de suite."],
 ['17h00','fin du château',"Remets ton bouclier","Sans victoire directe, le plus long temps d'occupation gagne. Les villes restent attaquables jusqu'à 22h00."],
 ['22h00','triage',"Récupère tes troupes perdues","Tu as jusqu'au lundi soir. Demande des Tomes de renaissance aux alliés, et donne-leur tes 20 : ils ne marchent pas sur toi."]])}</div>
<div class="calc" style="margin-top:16px;${two}"><div class="card"><h3>Au château</h3>${list([
 ["Garnison jamais vide.","Envoie des renforts en continu, même quand elle est pleine : ils remplacent les pertes."],
 ["Prenez les tourelles.","Une tourelle ennemie frappe la garnison de plus en plus fort. Une alliance de notre région peut la tenir pour nous."],
 ["Soigne par petits lots.","Environ 1 000 blessés à la fois, avec l'aide de l'alliance."],
 ["Vise ton niveau.","Tu marques seulement contre un Fourneau à 3 niveaux du tien au plus. En rallye, c'est le niveau du chef de rallye qui compte."]])}</div>
<div class="card"><h3>Les erreurs à éviter</h3>${list([
 ["Attaquer sans prévoir la suite.","Une attaque ou un éclaireur fait tomber ton bouclier, et tu ne peux plus en remettre pendant 30 minutes."],
 ["Quitter l'alliance trop tôt.","Attends la fin du triage, sinon tu perds des récompenses et de l'aide."],
 ["Payer en gemmes pour finir un chantier.","Les accélérations en gemmes ne rapportent aucun point."],
 ["Oublier Valérie.","Sa compétence de préparation ajoute 2 % de points par niveau, jusqu'à 20 %."]])}</div></div>
<p class="note" style="margin:14px 0 0"><span>Points et conseils :</span> ${[['WOS Tools','https://wostools.net/svs-prep-phase-guide'],['WoS Guru','https://wosguru.com/svs'],['FC Crazy','https://fccrazy.app/guides/svs-prep-day-by-day'],['Altema','https://altema.jp/whiteoutsurvival/serversensou'],['WoS Forge','https://wiki.wosforge.org/wiki/State_of_Power']].map(link).join(', ')}. <span>Relevés le 31 déc. 2026.</span> <span>Certains guides plus anciens donnent encore 3 heures d'affilée pour le château : fie-toi au jeu.</span></p>`);
let cur=0,today=-1;
function day(i){cur=i;const d=D[i],[pr,mi,st,no]=J[i];
 document.querySelectorAll('[data-tj]').forEach(b=>{const k=+b.dataset.tj;b.setAttribute('aria-pressed',k===i);b.classList.toggle('now',k===today)});
 $('tuJn').textContent=d.n;$('tuJs').innerHTML=fr(steps(st)+`<p class="tuno"><b>Attention</b> <span>${no}</span></p>`);
 const it=d.it.filter(x=>!x[0].startsWith('+1')).slice().sort((a,b)=>b[1]-a[1]).slice(0,i===3?3:6);if(i===3)it.push(['Troupe de niveau 11 entraînée',75],['Troupe de niveau 10 entraînée',60]);
 $('tuJp').innerHTML=`<h3>Ce qui rapporte le plus</h3><div class="pcsum">${it.map(x=>row(x[0],x[1])).join('')}</div><h3 style="margin-top:18px">Les bonus à avoir</h3><div class="pcsum tubo">${row('Le Président active',pr)}${row('Ministère à demander',mi)}</div><h3 style="margin-top:18px">Tes paliers du jour</h3><div class="pcsum">${d.ms.map((m,k)=>row('Palier '+(k+1),m)).join('')}</div><button type="button" class="primary" id="tuCalc" style="margin-top:14px">Calculer mes points</button>`}
$('tuJt').addEventListener('click',e=>{const b=e.target.closest('[data-tj]');if(b)day(+b.dataset.tj)});
$('et-svs').addEventListener('click',e=>{if(e.target.closest('#tuCalc'))Q.calc(cur)});
// Jour en cours d'après le planning : le jour 5 va jusqu'au samedi 10h00 UTC
function now(){const n=Q.now(),s=Q.prep(),h=s==null?-1:(n-s)/36e5,t=h>=0&&h<130?Math.min(4,Math.floor(h/24)):-1;if(t===today)return;today=t;day(t<0?cur:t)}
day(0);now();setInterval(now,6e4);

// ---------- Fonderie ----------
const card=(img,n,v,u,d)=>`<figure class="card"><img src="img/${img}.webp" alt="" loading="lazy"><figcaption><span>${n}</span><b translate="no">${v.toLocaleString('fr-FR')}</b><small>${u}</small><small>${d}</small></figcaption></figure>`;
$('et-fond').innerHTML=fr(top("Gagne la Bataille de la Fonderie",["Soixante minutes, deux alliances, onze bâtiments. L'alliance qui a le plus de points d'arsenal à la fin gagne.","Aucune troupe ne meurt. Les combats gagnés ne font pas gagner l'alliance : ce sont les bâtiments tenus qui comptent."],'tuFoN')+
`<h3 class="cht">Ce que rapporte chaque bâtiment</h3><p>Par minute, tant que l'alliance le tient. La première prise donne en plus un bonus unique, cinq fois plus gros.</p>
<div class="migain tubat">
${card('fonderie',"Fonderie impériale",1800,"par minute","Ouvre à 15 min. Seule au centre, très disputée.")}
${card('proto',"Site de prototype",1200,"par minute","Ouvre à 3 min. Il y en a deux.")}
${card('repar',"Atelier de réparation",600,"par minute","Ouvre à 3 min. Il y en a quatre. Il ne soigne pas.")}
${card('chaud',"Salle des chaudières",240,"par minute","Ouvre à 3 min. Les prises durent 1 minute au lieu de 2.")}
${card('transit',"Station de transit",240,"par minute","Ouvre à 3 min. Téléportation gratuite deux fois plus souvent.")}
${card('muni',"Entrepôt de munitions",240,"par minute","Ouvre à 15 min. 15 % de dégâts en plus, 15 % subis en moins.")}
${card('merc',"Camp de mercenaires",240,"par minute","Ouvre à 15 min. Jusqu'à quatre assauts pour affaiblir un bâtiment ennemi.")}
</div>
<div class="card tucmp"><h3>Ne misez pas tout sur le centre</h3><div class="pcsum">${row("Les quatre ateliers de réparation",2400)}${row("Les deux sites de prototype",2400)}${row("La Fonderie impériale",1800)}</div><p class="note" style="margin:10px 0 0">Points par minute. Tenez le tour de la carte pendant que les plus forts se battent au centre.</p></div>
<h3 class="cht">Le plan minute par minute</h3><p>Les minutes comptent depuis le début de la bataille.</p>
<div class="card">${time([
 ['0','min',"Prépare ton départ","Trois minutes sans téléportation. Repère ton bâtiment et vérifie tes marches."],
 ['3','min',"Prends ton bâtiment","Huit bâtiments ouvrent. La salle des chaudières et la station de transit d'abord, les sites de prototype en même temps."],
 ['5','min',"Renforce tout de suite","Un bâtiment vide se perd face à la première marche. Quatre ou cinq joueurs renforcent chaque bâtiment important."],
 ['13','min',"Place les plus forts au centre","Garde ta téléportation pour l'ouverture de la Fonderie impériale."],
 ['15','min',"Le centre ouvre","Rallyes sur la Fonderie impériale. Prenez aussi l'entrepôt de munitions : son bonus aide tous les combats."],
 ['20','min',"Ramasse les ateliers d'armes","Ils apparaissent au hasard sur la carte, avec environ 4 800 points chacun. Une seule troupe sans héros suffit pour les ramasser."],
 ['50','min',"Reprends les bâtiments riches","Plus un bâtiment est tenu longtemps, plus sa bulle de points est grosse. Pars assez tôt : la prise dure 2 minutes."]])}</div>
<h3 class="cht">Ton rôle</h3><p>Les officiers te donnent ton poste dans la page Batailles.</p>
<div class="calc" style="${two}">
<div class="card"><h3>Tu attaques</h3>${list([["Rejoins les rallyes au lieu d'attaquer seul un bâtiment défendu."],["Quand tes troupes sont usées, laisse la place à l'autre équipe et soigne-toi."],["Prévois ta téléportation : elle rappelle toutes tes marches, renforts compris."]])}</div>
<div class="card"><h3>Tu défends</h3>${list([["Laisse toujours des troupes dans le bâtiment."],["Préviens dans le chat dès qu'une attaque arrive."],["Si vous êtes en nombre inférieur, tenez moins de bâtiments avec plus de monde."]])}</div>
<div class="card"><h3>Tu ramasses</h3>${list([["Quand un bâtiment tombe, sa bulle éclate en fournitures d'arsenal. Les deux camps peuvent les prendre."],["Garde une marche libre pour les fournitures et les ateliers d'armes."],["Regarde la grande carte : les ateliers d'armes n'apparaissent pas sur la petite."]])}</div></div>
<div class="calc" style="margin-top:16px;${two}"><div class="card"><h3>Avant d'entrer</h3>${list([
 ["Rappelle toutes tes marches, récolte comprise."],["Vide ton infirmerie et renvoie les renforts reçus à l'ambassade."],["Éteins le feu de ta barricade et arrête la chasse automatique."],["Prends une dizaine de téléporteurs avancés et des accélérateurs de soin."]])}</div>
<div class="card"><h3>Les erreurs à éviter</h3>${list([
 ["Courir après les combats.","Ils donnent des points personnels, jamais de points d'alliance."],
 ["Quitter la bataille sans raison.","Tes troupes reviennent soignées, mais tu attends 12 minutes."],
 ["Vouloir tout reprendre d'un coup.","Choisissez un ou deux bâtiments et allez-y ensemble."],
 ["T'inscrire sans venir.","Ta puissance compte dans le choix de l'adversaire, même si tu es absent."]])}</div></div>
<p class="note" style="margin:14px 0 0"><span>Points et conseils :</span> ${[['WOS Tools','https://wostools.net/wiki/events/foundry-battle'],['WoS Guru','https://wosguru.com/foundry-battle'],['WoS Forge','https://wiki.wosforge.org/wiki/Foundry_Battle'],['WOS Formations','https://wosformations.com/foundry-battle/'],['WOS Helper','https://wos-helper.com/guide-foundry.php?lang=en']].map(link).join(', ')}. <span>Relevés le 31 déc. 2026.</span> <span>Deux points à vérifier en jeu, car les guides se contredisent : l'arrivée des ateliers d'armes (vers 15 et 20 min, ou à partir de 30 min) et l'entrée des remplaçants (pendant les 3 premières minutes, ou seulement après).</span></p>`);

// ---------- Canyon ----------
$('et-cany').innerHTML=fr(top("Gagne le Conflit du Canyon",["Soixante minutes, trois alliances, 94 bâtiments. Tenir des bâtiments donne des points à chaque minute.","Tu joues avec des copies de tes troupes : aucune perte, aucun soin à payer."],'tuCaN')+
`<h3 class="cht">Comment on avance</h3><p>Tu ne peux aller que sur un bâtiment voisin d'un bâtiment de l'alliance.</p>
<div class="card"><div class="tuvoie"><div class="a"><img src="img/jeu/bastion.webp" alt="" loading="lazy"><b>À nous</b><span>Ton départ, et le retour de tes escouades battues</span></div><i></i><div class="b"><img src="img/jeu/bastide.webp" alt="" loading="lazy"><b>À ta portée</b><span>Relié à un bâtiment à nous</span></div><i class="x"></i><div class="c"><img src="img/jeu/ruines3.webp" alt="" loading="lazy"><b>Trop loin</b><span>Il faut d'abord prendre celui du milieu</span></div></div>
<p class="note" style="margin:14px 0 0">Si l'ennemi prend le bâtiment du milieu, tout ce qui est derrière est coupé. Tenez deux bâtiments de profondeur sur les passages importants.</p></div>
<h3 class="cht">Ce que rapporte chaque bâtiment</h3><p>Par minute, tant que l'alliance le tient.</p>
<div class="migain tubat">
${card('jeu/citadelle',"Citadelle gelée",1800,"par minute","Ouvre à 40 min. Un gros bonus en plus pour l'alliance qui la tient à la fin.")}
${card('jeu/forteresse',"Forteresse",1800,"par minute","Ouvre à 20 min. Une par territoire.")}
${card('jeu/bastion',"Bastion",1800,"par minute","Ton point de départ. Un par territoire.")}
${card('jeu/ruines3',"Amas de ruines",600,"par minute","À prendre dès le début. Il y en a 13.")}
${card('jeu/ruines',"Ruines",180,"par minute","À prendre dès le début. Il y en a 29.")}
${card('jeu/bastide',"Bastide",60,"par minute","Sert surtout à ouvrir le chemin. Il y en a 45.")}
</div>
<h3 class="cht">Le plan minute par minute</h3><p>Les minutes comptent depuis le début de la bataille.</p>
<div class="card">${time([
 ['0','min',"Place tes trois escouades","La plus forte pour attaquer, la deuxième pour tenir, la troisième pour dépanner."],
 ['3','min',"Prends notre territoire","Chacun son bâtiment : les amas de ruines d'abord, puis les ruines. Un amas pris à la 5e minute rapporte 33 000 points jusqu'à la fin."],
 ['10','min',"Bloque les passages","Tenez les bâtiments qui touchent les territoires voisins, et gardez du carburant."],
 ['18','min',"Approche de la forteresse","Placez les escouades fortes sur les bâtiments voisins avant l'ouverture."],
 ['20','min',"La forteresse ouvre","Prenez la nôtre d'abord. Celle d'un voisin seulement si la nôtre est bien tenue."],
 ['38','min',"Ouvre un chemin vers le centre","Tenez au moins un bâtiment qui touche la Citadelle gelée, et gardez une autre route."],
 ['40','min',"La Citadelle gelée ouvre","Envoyez des escouades sans arrêt si on la tient. Sinon, coupez la route des renforts ennemis."]])}</div>
<div class="calc" style="margin-top:16px;${two}"><div class="card"><h3>Les combats</h3>${list([
 ["Un contre un.","Les escouades se battent dans l'ordre d'arrivée. Celle qui gagne repart au bout de la file."],
 ["Battu, tu reviens au bastion.","Attends la fin du compte à rebours, ou paie du carburant pour revenir tout de suite."],
 ["Pas de bonus de marche.","La vitesse de marche et la capacité de déploiement ne comptent pas ici."]])}</div>
<div class="card"><h3>Le carburant</h3>${list([
 ["Tout en consomme.","Se déployer, avancer, se replier et revenir tout de suite au combat."],
 ["Deviens gardien.","Un gardien par bâtiment gagne du carburant plus vite. Un R4 te nomme, ou tu te nommes toi-même si tu es dans le bâtiment."],
 ["Garde une réserve.","Arrive à la 40e minute avec du carburant : la Citadelle ouvre à ce moment-là."]])}</div>
<div class="card"><h3>Les erreurs à éviter</h3>${list([
 ["Aller tous au même endroit.","Un passage sans garde se perd vite. Répartissez-vous comme sur le plan des officiers."],
 ["Envoyer tout le monde au centre.","Les bâtiments tenus derrière rapportent jusqu'à la dernière minute."],
 ["Quitter la bataille.","Il faut attendre 12 minutes avant de revenir."],
 ["Finir sous 10 000 points de mérite.","En dessous, tu n'as pas de récompense personnelle."]])}</div></div>
<p class="note" style="margin:14px 0 0"><span>Points et conseils :</span> ${[['WOS Tools','https://wostools.net/canyon-clash-planner'],['WoS Forge','https://wiki.wosforge.org/wiki/Canyon_Clash'],['Heaven Guardian','https://heaven-guardian.com/whiteout-survival-canyon-clash-guide/'],['Mone','https://www.mone.shop/blog/whiteout-survival/canyon-clash-guide.html']].map(link).join(', ')}. <span>Relevés le 31 déc. 2026.</span> <span>Un seul guide chiffre le bonus final de la Citadelle : 50 000 points. Aucun ne donne le coût exact du carburant.</span></p>`);

Q.dates();
// Liens directs : #tuto-svs, #tuto-fonderie, #tuto-canyon
const H={'#tuto-svs':'svs','#tuto-fonderie':'fond','#tuto-canyon':'cany'};
function go(k){location.hash='#evts';document.querySelector(`#evTabs [data-et="${k}"]`).click();requestAnimationFrame(()=>scrollTo(0,0))}
const hash=()=>{const k=H[location.hash];if(k)go(k)};addEventListener('hashchange',hash);hash();
document.addEventListener('click',e=>{const b=e.target.closest('[data-tuto]');if(b)go({fonderie:'fond',canyon:'cany',chateau:'svs'}[b.dataset.tuto||Q.bat()])});
})();
