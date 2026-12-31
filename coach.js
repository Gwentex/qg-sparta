// Coach SPARTA. Le choix reste en mémoire et ne change jamais le profil.
window.SpartaCoach=(()=>{
 const goals={
   bear:['Ours|Bear|Bär','t','forge gear charm hero pet four','Priorité aux tireurs pour une marche orientée dégâts.|Focus on marksmen for a damage march.|Schützen für einen Schadensmarsch bevorzugen.'],
   pvp:['PvP|PvP|PvP','','charm forge gear hero pet four','Renforce en premier les pièces de combat proches du palier suivant.|Prioritize combat equipment close to its next tier.|Kampfausrüstung nahe der nächsten Stufe bevorzugen.'],
   def:['Défense|Defense|Verteidigung','i','gear charm forge hero four pet','Consolide la première ligne avec ton infanterie.|Strengthen your front line with infantry.|Verstärke die Front mit Infanterie.'],
   svs:['SvS|SvS|SvS','','four charm hero pet forge gear','Prépare les dépenses par jour de SvS. Vérifie le barème en jeu.|Group spending by SvS day. Check in-game scoring.|Ausgaben nach SvS-Tag planen. Punkte im Spiel prüfen.'],
   f2p:['F2P|F2P|F2P','','hero charm forge gear pet four','Utilise tes réserves avant de prévoir un achat. Vise le plus petit manque relatif.|Use stock first and aim for the smallest relative shortfall.|Nutze Vorräte und wähle die kleinste relative Lücke.'],
   rally:['Ralliements|Rallies|Rallyes','','hero forge gear charm pet four','Vérifie que le héros proposé ou la pièce équipe ta marche de ralliement.|Check that your rally uses the proposed hero or item.|Prüfe, ob dein Rallyemarsch diesen Helden oder Gegenstand nutzt.'],
   evo:['Progression|Growth|Fortschritt','','four hero gear charm forge pet','Privilégie le prochain palier de Fourneau pour progresser en ville.|Focus on the next Furnace tier for city growth.|Für die Stadtentwicklung die nächste Ofenstufe bevorzugen.']
 };
 const kinds={
  four:['Fourneau|Furnace|Ofen',1,'Budget du palier complet, hors prérequis et temps de construction.|Full tier budget, excluding prerequisites and build time.|Gesamte Stufe ohne Voraussetzungen und Bauzeit.'],
  hero:['Héros|Hero|Held',2,'Prochaine étoile avec les fragments de ce héros uniquement.|Next star using only this hero’s shards.|Nächster Stern nur mit Fragmenten dieses Helden.'],
  pet:['Animal|Pet|Tier',3,'Budget de dix niveaux. Vérifie le reste en jeu avant la promotion.|Full ten-level budget. Check remaining costs before advancement.|Budget für zehn Stufen. Restkosten vor dem Aufstieg prüfen.'],
  charm:['Talisman|Charm|Talisman',4,'Un niveau sur cet emplacement augmente le score de talisman.|One upgrade here raises charm score.|Ein Upgrade erhöht die Talismanpunkte.'],
  forge:['Forge|Mastery forging|Schmiede',4,'Vise le prochain niveau de forge sur cette pièce mythique ou légendaire.|Aim for the next mastery level on this mythic or legendary item.|Nächste Schmiedestufe für diesen mythischen oder legendären Gegenstand.'],
  gear:['Équipement du chef|Chief gear|Anführerausrüstung',5,'Améliore cette pièce pour augmenter le score d’équipement du chef.|Upgrade this item to raise chief gear score.|Dieses Teil verbessert die Ausrüstungspunkte.']
 };
 const units={i:'Infanterie|Infantry|Infanterie',t:'Tireurs|Marksmen|Schützen',l:'Lanciers|Lancers|Lanzenträger'};
 const names={
  cri:'Cristaux de feu|Fire crystals|Feuerkristalle',raf:'Cristaux raffinés|Refined crystals|Veredelte Kristalle',
  via:'Viande (M)|Meat (M)|Fleisch (M)',boi:'Bois (M)|Wood (M)|Holz (M)',cha:'Charbon (M)|Coal (M)|Kohle (M)',fer:'Fer (M)|Iron (M)|Eisen (M)',
  all:'Alliage|Alloy|Legierung',sol:'Solution|Polishing solution|Polierlösung',pla:'Plans|Design plans|Entwurfspläne',amb:'Ambre lunaire|Lunar amber|Mondbernstein',
  gui:'Guides|Guides|Anleitungen',pta:'Plans de talisman|Charm designs|Talismanpläne',sec:'Secrets|Secrets|Geheimnisse',
  ess:'Pierres d’essence|Essence stones|Essenzsteine',myt:'Doublons mythiques|Mythic duplicates|Mythische Duplikate',
  frag:'Fragments|Shards|Fragmente',nou:'Nourriture|Pet food|Tierfutter',mdr:'Manuels|Manuals|Handbücher',pot:'Potions|Potions|Tränke',ser:'Sérums|Serums|Seren'
 };
 function assess(row){
   const costs=row.costs.map(c=>{
     const v=c.stock,known=(typeof v==='number'||typeof v==='string'&&v.trim())&&Number.isFinite(+v)&&+v>=0;
     return {...c,gap:known?Math.max(0,Math.round((c.need-v)*1e6)/1e6):null};
   });
   const ratio=Math.max(...costs.map(c=>c.gap===null?1:c.gap/c.need));
   const state=costs.some(c=>c.gap===null)?2:ratio?1:0;
   return {...row,costs,state,ratio};
 }
 // Une seule cible par famille, pour ne jamais promettre deux fois les mêmes stocks.
 function plan(rows,goal){
   const [,unit,order]=goals[goal];
   const rank=r=>order.split(' ').indexOf(r.kind);
   const fit=r=>unit&&r.unit&&unit!==r.unit?1:0;
   const sorted=rows.map(assess).sort((a,b)=>a.state-b.state||
     (goal==='svs'?kinds[a.kind][1]-kinds[b.kind][1]:0)||
     (goal==='f2p'?a.ratio-b.ratio:0)||fit(a)-fit(b)||rank(a)-rank(b)||a.ratio-b.ratio);
   return sorted.filter((r,i)=>sorted.findIndex(x=>x.kind===r.kind)===i);
 }
 function html(rows,profile,choice){
   const lang=document.documentElement.lang.slice(0,2);
   const t=s=>s.split('|')[({en:1,de:2})[lang]||0];
   const num=n=>n.toLocaleString(lang||'fr');
   const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
   const label=s=>esc(window.QG_MT?.(s)??s);
   const goal=choice||({att:'rally',def:'def',evo:'evo'})[profile.obj]||(profile.dep==='f2p'?'f2p':'pvp');
   const list=plan(rows,goal), top=list[0];
   const status=['Stock suffisant|Stock covered|Vorrat reicht','À collecter|Collect more|Noch sammeln','Stock à préciser|Check stock|Vorrat prüfen'];
   const title=r=>[t(kinds[r.kind][0]),r.unit?t(units[r.unit]):'',r.kind==='four'?'':label(r.title),r.slot?'#'+r.slot:''].filter(Boolean).join(' · ');
   const day=r=>'SvS · '+t('Jour|Day|Tag')+' '+kinds[r.kind][1];
   const card=(r,i)=>`<article class="card">
     <small style="color:#ffbd78">${i+1} · ${day(r)} · ${t(status[r.state])}</small>
     <h3>${title(r)}</h3><b>${r.level.map(n=>label(String(n))).join(' → ')}</b>
     <p>${t(kinds[r.kind][2])}</p>
     <div class="pcsum">${r.costs.map(c=>`<div class="r" style="flex-wrap:wrap;gap:4px">
       <span>${t(names[c.key])} · ${num(c.need)}</span>
       <b style="color:${c.gap===0?'#99e7ae':'#ffce94'}">${c.gap===null?t('Stock inconnu|Unknown stock|Vorrat unbekannt'):c.gap?t('Manque |Missing |Fehlt ')+num(c.gap):'✓ '+t('Couvert|Covered|Gedeckt')}</b>
     </div>`).join('')}</div>
     <button type="button" class="ghost" style="margin-top:12px;min-height:44px" data-pcv="${r.kind}" ${r.id!=null?'data-pcq="'+esc(r.id)+'"':''}>${t('Ouvrir le calculateur|Open calculator|Rechner öffnen')}</button>
   </article>`;
   const week=top&&[t('Vérifie les prérequis puis réserve les ressources pour|Check prerequisites and save resources for|Prüfe Voraussetzungen und spare für'),t('Rassemble les ressources manquantes pour|Collect missing materials for|Sammle fehlende Materialien für'),t('Complète les stocks de|Fill in stock for|Ergänze Vorräte für')][top.state];
   return `<section translate="no" style="overflow-wrap:anywhere">
    <div class="card"><h3>Coach SPARTA</h3>
    <div class="subtabs">${Object.entries(goals).map(([key,v])=>`<button type="button" data-coach="${key}" aria-pressed="${goal===key}">${t(v[0])}</button>`).join('')}</div>
    <p>${t(goals[goal][3])}</p>
    <small>${t('Stocks suffisants en premier, puis objectif. Jours SvS suggérés selon le barème du QG, à confirmer en jeu.|Stock coverage first, then goal. Suggested SvS days use HQ scoring. Confirm in game.|Vorräte zuerst, dann Ziel. SvS-Tage laut HQ-Wertung im Spiel prüfen.')}</small></div>
    ${top?`<div class="card" aria-live="polite"><h3>${t('Ton plan|Your plan|Dein Plan')}</h3>
    <p><b>${t('7 jours|7 days|7 Tage')}</b> · ${week} <strong>${title(top)}</strong> (${day(top)}).</p>
    <p><b>${t('30 jours|30 days|30 Tage')}</b> · ${list.length>1?t('Prépare ensuite|Next prepare|Danach vorbereiten')+' '+list.slice(1,3).map(title).join(' + ')+'. ':''}${t('Actualise tes stocks après chaque dépense.|Update stock after each spend.|Vorräte nach jeder Ausgabe aktualisieren.')}</p></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;align-items:start">${list.map(card).join('')}</div>`:
    `<div class="card">${t('Aucun palier calculable. Vérifie les niveaux saisis ou déjà au maximum.|No upgrade available. Check missing or maxed levels.|Kein Ziel berechenbar. Fehlende oder maximale Stufen prüfen.')}</div>`}
    <p class="note">${t('Une cible par catégorie renseignée. Les achats et les revenus futurs ne sont pas supposés.|One target per known category. No purchases or future income assumed.|Ein Ziel je erfasster Kategorie. Keine Käufe oder künftigen Einnahmen vorausgesetzt.')}</p>
    <div class="subtabs">${[['prof','Profil|Profile|Profil'],['her','Héros|Heroes|Helden'],['equ','Équipement|Gear|Ausrüstung'],['ani','Animaux|Pets|Tiere'],['cal','Réserves|Stock|Vorräte']].map(([k,s])=>`<button type="button" data-et2="${k}">${t(s)}</button>`).join('')}</div></section>`;
 }
 return {plan,html};
})();
