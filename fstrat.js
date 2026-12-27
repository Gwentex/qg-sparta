// Générateur de stratégie pour la Bataille de la Fonderie (officiers seulement).
// Règles écrites dans le code, d'après le fonctionnement de l'événement (guides Heaven Guardian, BlueStacks) :
// phase 1 : sites de prototype, ateliers de réparation, salle des chaudières, station de transit ;
// phase 2 : Fonderie impériale, entrepôt de munitions, camp de mercenaires ; phase 3 : ateliers d'armes à ramasser.
// Le texte est proposé à l'officier, qui le relit et le modifie avant de l'enregistrer.
// Annonce Discord : webhook du salon, gardé dans Firestore secret/discord (lisible par les officiers seulement).
(()=>{
const $=id=>document.getElementById(id);
if(!$('fAuto'))return;
const bar=$('fAuto').parentNode;
const gen=document.createElement('button');gen.type='button';gen.className='ghost';gen.id='fGen';gen.textContent='Générer la stratégie';gen.hidden=true;bar.appendChild(gen);
const card=$('fNote').closest('.card');const drow=card.querySelector('.drow');
const ann=document.createElement('button');ann.type='button';ann.className='ghost';ann.id='fDisc';ann.textContent='Annoncer sur Discord';ann.hidden=true;drow.insertBefore(ann,drow.lastElementChild);
const Q=()=>window.__QG;const lv=()=>(Q()&&Q().lvl)||0;
window.fstratLvl=()=>{gen.hidden=lv()<1;ann.hidden=lv()<1};
// Postes à tenir en phase 1, par ordre d'importance, avec le nombre de joueurs voulus pour 30 combattants.
const HOLD=[['proto1',3],['proto2',3],['repar1',2],['repar2',2],['repar3',2],['repar4',2],['chaud',2],['transit',1]];
const NAME=k=>(Q().FBk[k]||{}).n||k;
function plan(L){
 const all=Q().members.filter(m=>Q().fOf(m).legion===L&&Q().fOf(m).role!=='sub').sort((a,b)=>Q().pow(b)-Q().pow(a));
 const subs=Q().members.filter(m=>Q().fOf(m).legion===L&&Q().fOf(m).role==='sub');
 const n=all.length;if(!n)return null;
 const posts={};const keep=m=>Q().fOf(m).post;
 // Rallyes : les 3 plus forts (ou ceux déjà placés en attaque mobile), qui pillent et prennent la Fonderie impériale.
 const lead=all.filter(m=>keep(m)==='mobile');for(const m of all){if(lead.length>=Math.min(3,Math.ceil(n/7)))break;if(!keep(m)&&!lead.includes(m))lead.push(m)}
 lead.forEach(m=>{if(!keep(m))posts[m.id]='mobile'});
 // Ramassage : les 2 plus faibles, sans poste.
 const free=all.filter(m=>!keep(m)&&!lead.includes(m));
 const col=free.slice(-Math.min(2,Math.max(0,free.length-6)));col.forEach(m=>posts[m.id]='collecte');
 // Bâtiments : on répartit le reste, les plus forts sur les sites de prototype, en tenant compte des postes déjà posés.
 const rest=free.filter(m=>!col.includes(m));
 const scale=Math.max(.5,rest.length/17);const want=HOLD.map(([k,c])=>[k,Math.max(1,Math.round(c*scale))]);
 const have=k=>all.filter(m=>(posts[m.id]||keep(m))===k).length;
 let i=0;for(const m of rest){let tries=0;while(tries<want.length&&have(want[i%want.length][0])>=want[i%want.length][1]){i++;tries++}const k=tries>=want.length?want[i%want.length][0]:want[i%want.length][0];posts[m.id]=k;i++}
 const by=k=>all.filter(m=>(posts[m.id]||keep(m))===k).map(m=>m.name);
 const lines=[];
 lines.push(`Stratégie Légion ${L} (${n} combattants${subs.length?', '+subs.length+' remplaçants':''})`);
 lines.push(`Rallyes et attaque mobile : ${lead.map(m=>m.name).join(', ')}.`);
 lines.push('Début (phase 1) : chacun prend son bâtiment tout de suite, on ne se met pas tous au même endroit. Dès qu\'un bâtiment est pris, on le renforce au lieu d\'attendre de le reprendre.');
 HOLD.forEach(([k])=>{const v=by(k);if(v.length)lines.push(`• ${NAME(k)} : ${v.join(', ')}`)});
 const c=by('collecte');if(c.length)lines.push(`• Ramassage des fournitures d'arsenal : ${c.join(', ')}`);
 lines.push('Ramassez les fournitures d\'arsenal qui tombent quand un bâtiment change de main.');
 lines.push('Phase 2 : les rallyes prennent la Fonderie impériale (grosse source de points), puis l\'entrepôt de munitions. Les gardiens restent sur leur bâtiment et se renforcent.');
 lines.push('Phase 3 : les ateliers d\'armes apparaissent : ramassage dès qu\'ils sortent, les rallyes pillent les bâtiments ennemis les plus chargés en points.');
 lines.push('Si on mène : on protège nos sources de points. Si on est derrière : on vise les bâtiments ennemis pleins de points et les ateliers d\'armes.');
 lines.push('Avant d\'entrer : rappelez vos marches, videz l\'infirmerie et renvoyez les renforts reçus.');
 return {posts,text:lines.join('\n')};
}
gen.addEventListener('click',async()=>{if(lv()<1)return;const p=plan(Q().curLeg);if(!p){Q().setSync('Aucun inscrit dans cette légion.');return}
 const cur=$('fNote').value.trim();
 $('fNote').value=p.text+(cur&&!cur.startsWith('Stratégie Légion')?'\n\n'+cur:'');$('fNote').focus();
 for(const [id,k] of Object.entries(p.posts))await Q().saveSign(id,{post:k});
 $('fSaved').textContent='Stratégie proposée : relis-la, modifie-la si besoin, puis Enregistrer. Les postes déjà posés n\'ont pas changé.'});
async function hook(){const FB=window.__FB;if(!FB)return '';try{const s=await FB.F.getDoc(FB.F.doc(FB.fs,'secret/discord'));return s.exists()?s.data().url||'':''}catch{return ''}}
ann.addEventListener('click',async()=>{if(lv()<1)return;const url=await hook();if(!url){$('fSaved').textContent="Aucun salon Discord n'est relié : le Chef l'ajoute dans Admin.";return}
 const pl=Q().fplan['leg'+Q().curLeg]||{};const txt=($('fNote').value.trim()||pl.note||'').slice(0,1800);if(!txt){$('fSaved').textContent='Rien à annoncer : la consigne est vide.';return}
 if(ann.dataset.ask!=='1'){ann.dataset.ask='1';ann.textContent='Confirmer l\'annonce';$('fSaved').textContent='Clique encore pour publier la consigne dans le salon Discord de l\'alliance.';setTimeout(()=>{ann.dataset.ask='';ann.textContent='Annoncer sur Discord'},8000);return}
 ann.dataset.ask='';ann.textContent='Annoncer sur Discord';
 try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'QG SPARTA',content:`**Bataille de la Fonderie${pl.time?' · '+pl.time:''}**\n${txt}\n\nhttps://qg-sparta.web.app/#batailles`,allowed_mentions:{parse:[]}})});$('fSaved').textContent=r.ok?'Annoncé sur Discord.':'Discord a refusé l\'annonce ('+r.status+').'}catch{$('fSaved').textContent="L'annonce n'est pas partie."}});
// Admin : le Chef relie le salon Discord (adresse du webhook, jamais affichée en entier).
const adm=$('accPanel');
if(adm){const box=document.createElement('div');box.className='panel';box.id='discPanel';box.style.marginTop='18px';box.hidden=true;adm.parentNode.insertBefore(box,adm);
 window.fstratAdm=async()=>{const FB=window.__FB;box.hidden=!(FB&&FB.who&&FB.who.role==='chef');if(box.hidden)return;const u=await hook();
  box.innerHTML=`<h3>Salon Discord de l'alliance</h3><p class="note" style="margin-top:0">Pour annoncer les stratégies, crée un webhook dans Discord (Paramètres du salon > Intégrations > Webhooks > Nouveau webhook > Copier l'URL) et colle son adresse ici. Seuls les officiers peuvent la lire.</p><form id="discF" class="pick"><input id="discU" type="url" placeholder="${u?'Relié : '+u.slice(0,45)+'…':'https://discord.com/api/webhooks/…'}" style="flex:1" autocomplete="off"><button type="submit" class="primary">Enregistrer</button></form><p class="note" id="discM"></p>`;
  $('discF').addEventListener('submit',async ev=>{ev.preventDefault();const v=$('discU').value.trim();if(v&&!/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(v)){$('discM').textContent="Ce n'est pas une adresse de webhook Discord.";return}
   try{await FB.F.setDoc(FB.F.doc(FB.fs,'secret/discord'),{url:v,at:Date.now()});$('discM').textContent=v?'Salon relié.':'Salon retiré.';$('discU').value=''}catch{$('discM').textContent="Échec : les règles de la base ne sont peut-être pas encore publiées."}})};
}
window.fstratPlan=plan;window.fstratLvl();
})();
