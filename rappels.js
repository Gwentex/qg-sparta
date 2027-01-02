// Rappels automatiques sur Discord avant le Piège à Ours, la Fonderie, le Canyon et le SvS, et à chaque étape de ces événements.
// Ce fichier sert deux fois : au panneau de l'onglet Admin (réglages, aperçu) et à .github/rappels.mjs, qui envoie les messages.
// Les horaires viennent du planning du QG (AUTO + réglages des officiers + événements ajoutés à la main), toujours en UTC.
(()=>{
const MIN=6e4,H=36e5,J=864e5,QG='https://qg-sparta.web.app/';
const DEF={ours:{on:true,min:30,m:''},fonderie:{on:true,min:60,m:'@everyone'},canyon:{on:true,min:60,m:'@everyone'},svs:{on:true,min:60,m:'@everyone'}};
const NOMS={ours:'Piège à Ours',fonderie:'Fonderie',canyon:'Canyon',svs:'SvS'};
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const p2=n=>String(n).padStart(2,'0');
const ms=(d,t)=>{const [y,m,j]=d.split('-').map(Number),[h,mi]=(t||'00:00').split(':').map(Number);return Date.UTC(y,m-1,j,h,mi)};
const heure=t=>{const d=new Date(t);return p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())+' UTC'};
const jour=t=>{const d=new Date(t);return JOURS[d.getUTCDay()]+' '+(d.getUTCDate()===1?'1er':d.getUTCDate())+' '+MOIS[d.getUTCMonth()]};
const cfg=(c,ty)=>{const x={...DEF[ty],...((c||{})[ty]||{})};return {on:x.on!==false,ph:x.ph!==false,min:Math.min(180,Math.max(5,+x.min||DEF[ty].min)),m:['@everyone','@here'].includes(x.m)?x.m:''}};
// « dim. 10/01 19h00 » (plan de la Fonderie) -> heure UTC, dans l'année la plus proche de « ref »
function quand(t,ref){const m=/(\d{1,2})\/(\d{1,2})\D+?(\d{1,2})\s*[h:]\s*(\d{2})/.exec(t||'');if(!m)return 0;
 const y=new Date(ref).getUTCFullYear();return [y-1,y,y+1].map(a=>Date.UTC(a,+m[2]-1,+m[1],+m[3],+m[4])).sort((a,b)=>Math.abs(a-ref)-Math.abs(b-ref))[0]}
// Événements concernés entre a et b. D = {AUTO, W1, cal, events, fplan}. Même calcul que le planning (autoEvents et occ dans index.html).
function evenements(D,a,b){const cal=D.cal||{},H0=cal.hours||{},OFF=cal.off||{},L=[];
 const pousse=(o,debut,pas)=>{if(!pas){if(debut>=a&&debut<=b)L.push({...o,t:debut});return}
  for(let t=debut+Math.ceil((a-debut)/pas)*pas;t<=b;t+=pas)L.push({...o,t})};
 if(!OFF.all)for(const x of D.AUTO){if(!DEF[x.type])continue;const id=x.same||x.id;if(OFF[id])continue;
  const t=H0[id]||x.t,o={type:x.type,nom:x.name,prep:x.id==='a-svsp'};
  if(x.date)pousse(o,ms(x.date,t),x.rep*J);
  else pousse(o,ms(D.W1,t)+((+cal.shift||0)*7+(x.wk?(x.wk-1)*7:0)+x.dow)*J,(x.wk?28:7)*J)}
 for(const e of D.events||[])if(!e._del&&DEF[e.type]&&e.date)pousse({type:e.type,nom:e.name||'',main:1,prep:/pr[ée]pa/i.test(e.name||'')},ms(e.date,e.time),(+e.rep||0)*J);
 // Fonderie : chaque légion a son heure dans la page Batailles, elle passe avant celle du calendrier
 const out=[];
 for(const e of L){if(e.type!=='fonderie'){out.push(e);continue}
  const T={};for(const l of ['1','2']){const w=quand(((D.fplan||{})['leg'+l]||{}).time,e.t),t=w&&Math.floor(w/J)===Math.floor(e.t/J)?w:e.t;(T[t]=T[t]||[]).push(l)}
  const K=Object.keys(T);for(const t of K)out.push({...e,t:+t,leg:K.length>1?T[t][0]:''})}
 // Un événement ajouté à la main à la même heure qu'un événement automatique ne compte qu'une fois
 const vus=new Set();return out.sort((x,y)=>x.t-y.t||(x.main||0)-(y.main||0)).filter(e=>{const k=e.type+e.t+(e.prep?'p':'');if(vus.has(k))return false;vus.add(k);return true})}
// Ce qui rapporte chaque jour de la préparation du SvS (mêmes règles que le tuto, tutos.js)
const PREP=['cristaux de feu, accélérateurs et talismans du chef','cristaux de feu, accélérateurs, fragments de héros, Roue de la fortune, sceaux d’expert, livres de savoir et récolte rentrée dans la journée','bêtes, rallyes de Terreur polaire, Marques sauvages, fragments de héros, Roue de la fortune, sceaux d’expert, livres de savoir et talismans du chef','troupes terminées dans la journée, Mithril, pierres d’essence, équipement exclusif et talismans du chef','équipement du chef, cristaux de feu, accélérateurs, Marques sauvages et Mithril'];
// Jours entre l'ouverture du vote et la bataille : vote 2 jours, inscription 2 jours, puis tirage de l'adversaire (2 jours Fonderie, 1 jour Canyon)
const VOTE={fonderie:6,canyon:5};
// Le texte exact envoyé. <t:…:R> est affiché par Discord comme un compte à rebours, juste même si le message part en retard.
function texte(e,sorte,m){const R=`<t:${Math.floor(e.t/1000)}:R>`,h=heure(e.t),q=jour(e.t)+' à '+h,leg=e.leg?` (légion ${e.leg})`:'',dans=x=>heure(e.t+x),le=x=>jour(e.t+x),BAT=`<${QG}#batailles>`,
  B=e.type==='canyon'?{i:'🏔️',n:'Conflit du Canyon',du:'du Conflit du Canyon'}:{i:'🏭',n:'Bataille de la Fonderie',du:'de la Fonderie'};let L;
 if(sorte==='vote')L=[`${B.i} **${B.n} : le vote de l’heure est ouvert**`,`Vote dans le jeu avant la fin de ${le(-(VOTE[e.type]-1)*J)}. La bataille est ${le(0)}.`,`Dis aussi sur le QG GRC SPARTA si tu seras là : ${BAT}`];
 else if(sorte==='inscr')L=[`${B.i} **${B.n} : les inscriptions sont ouvertes**`,`Les R4 inscrivent les joueurs jusqu’à la fin de ${le(-(VOTE[e.type]-3)*J)}. La bataille est ${le(0)}, à l’heure choisie après le vote.`,`Réponds sur le QG GRC SPARTA si tu veux une place : ${BAT}`];
 else if(sorte==='centre')L=[`🏭 **Fonderie${leg} : le centre ouvre à ${dans(15*MIN)}** · <t:${Math.floor(e.t/1000)+900}:R>`,'Les plus forts se placent pour les rallyes sur la Fonderie impériale. Les autres gardent nos bâtiments.'];
 else if(sorte==='forteresses')L=[`🏔️ **Canyon${leg} : les 3 forteresses ouvrent à ${dans(20*MIN)}** · <t:${Math.floor(e.t/1000)+1200}:R>`,'Avancez vers la forteresse prévue par les R4 et gardez les bâtiments déjà pris.'];
 else if(sorte==='citadelle')L=[`🏔️ **Canyon${leg} : la Citadelle gelée ouvre à ${dans(40*MIN)}** · <t:${Math.floor(e.t/1000)+2400}:R>`,'Dernière étape, 20 minutes. Suivez les consignes des R4 pour la prendre et la tenir.'];
 else if(sorte==='portails')L=[`🛡️ **SvS : l’ennemi pourra attaquer nos villes dès ${dans(-2*H)}** · <t:${Math.floor(e.t/1000)-7200}:R>`,'Mets ton bouclier si tu ne combats pas, rappelle tes récolteurs et vide ton infirmerie.',`Les attaques durent jusqu’à ${dans(10*H)}. Bataille du château à ${h}.`];
 else if(sorte==='fin')L=['🛡️ **SvS : la bataille du château est terminée**',`Les villes restent attaquables jusqu’à ${dans(10*H)}. Remets ton bouclier et soigne tes troupes.`];
 else if(sorte==='triage')L=['💚 **SvS : les attaques sont finies, le triage est ouvert**',`Tu as jusqu’à ${le(2*J)} à 23:59 UTC pour récupérer tes troupes perdues.`,'Demande l’aide de l’alliance et utilise tes 20 tomes pour les autres : ils ne marchent pas sur toi.','Reste dans l’alliance jusqu’à la fin du triage.'];
 else if(/^j[2-5]$/.test(sorte)){const n=+sorte[1],d=e.t+(n-1)*J;
  L=[`⚔️ **Préparation du SvS, jour ${n} : ${jour(d)} dès ${heure(d)}** · <t:${Math.floor(d/1000)}:R>`,`Ce qui rapporte : ${PREP[n-1]}.`,...(n===5?[`Ce dernier jour dure jusqu’à ${le(5*J)} à ${dans(5*J+10*H)}.`]:[]),`Le détail est sur le QG GRC SPARTA : <${QG}#tuto-svs>`]}
 else if(e.type==='ours'){const n=(/(?:pi[èe]ge|ours)\s*(\d)/i.exec(e.nom)||[])[1];
  L=[`🐻 **Piège à Ours${n?' '+n:''} à ${h}** · ${R}`,'Fais rentrer tes troupes pour avoir toutes tes marches libres, puis rejoins les rassemblements.',`Tes marches prêtes à copier sont sur le QG GRC SPARTA : <${QG}#evts>`]}
 else if(e.type==='fonderie')L=sorte==='veille'
  ?[`🏭 **Bataille de la Fonderie${leg} : ${q}** · ${R}`,`Vérifie ton inscription, ta légion et ton poste sur le QG GRC SPARTA : <${QG}#batailles>`,'Tu ne peux pas venir ? Préviens un R4 maintenant, pour qu’un remplaçant prenne ta place.']
  :[`🏭 **Bataille de la Fonderie${leg} à ${h}** · ${R}`,`Premiers bâtiments à ${dans(3*MIN)}, Fonderie impériale à ${dans(15*MIN)}, fin à ${dans(H)}.`,'Rappelle toutes tes marches, vide ton infirmerie et connecte-toi quelques minutes avant.',`Ton poste est sur le QG GRC SPARTA : ${BAT}`];
 else if(e.type==='canyon')L=sorte==='veille'
  ?[`🏔️ **Conflit du Canyon${leg} : ${q}** · ${R}`,`Vérifie ton inscription et ton poste sur le QG GRC SPARTA : ${BAT}`,'Tu ne peux pas venir ? Préviens un R4 maintenant.']
  :[`🏔️ **Conflit du Canyon${leg} à ${h}** · ${R}`,`Bastions et ruines dès ${dans(3*MIN)}, forteresses à ${dans(20*MIN)}, Citadelle gelée à ${dans(40*MIN)}, fin à ${dans(H)}.`,`Ton poste est sur le QG GRC SPARTA : ${BAT}`,'Connecte-toi quelques minutes avant le début.'];
 else if(e.prep)L=[`⚔️ **Préparation du SvS : ${q}** · ${R}`,`Jour 1, ce qui rapporte : ${PREP[0]}.`,'Garde le reste pour les jours où il rapporte des points.',`Le détail est sur le QG GRC SPARTA : <${QG}#tuto-svs>`];
 else L=sorte==='veille'
  ?[`⚔️ **SvS, bataille du château : ${q}** · ${R}`,`L’ennemi pourra attaquer nos villes dès ${dans(-2*H)}, et jusqu’à ${dans(10*H)}. Prévois un bouclier si tu ne combats pas.`,'Soigne tes troupes et préviens un R4 si tu ne peux pas être là.',`Inscription et consignes sur le QG GRC SPARTA : <${QG}#batailles>`]
  :[`⚔️ **SvS, bataille du château à ${h}** · ${R}`,'Fais rentrer tes troupes et connecte-toi quelques minutes avant le début.',`Les consignes sont sur le QG GRC SPARTA : <${QG}#batailles>`];
 return (m?m+'\n':'')+L.join('\n')}
// Rappels à envoyer pour les événements entre maintenant et « jusqua ». a = heure d'envoi, fin = trop tard après.
function rappels(D,c,maintenant,jusqua){const R=[];
 // Le vote ouvre 6 jours avant la bataille, et la préparation du SvS dure 5 jours après son début : on regarde donc une semaine autour
 for(const e of evenements(D,maintenant-6*J,jusqua+7*J)){const g=cfg(c,e.type);if(!g.on)continue;
  // Étapes sans mention, sauf l'ouverture des régions du SvS : les villes risquent d'être attaquées
  const add=(sorte,a,fin,m=g.m,id=new Date(e.t).toISOString().slice(0,16))=>{const cle=[e.type+(e.prep?'p':''),id,sorte].join('_');
   if(!R.some(r=>r.cle===cle))R.push({cle,type:e.type,a,fin,t:e.t,txt:texte(e,sorte,m),m})};
  if(e.prep){add('avant',e.t-4*H,e.t);if(g.ph)for(let n=2;n<6;n++)add('j'+n,e.t+(n-1)*J-4*H,e.t+(n-1)*J+12*H,'');continue}
  if(e.type!=='ours')add('veille',e.t-J,e.t-3*H);
  add('avant',e.t-g.min*MIN,e.t);
  if(!g.ph)continue;
  if(e.type==='svs'){add('portails',e.t-3*H,e.t-2*H);add('fin',e.t+5*H,e.t+8*H,'');add('triage',e.t+10*H,e.t+22*H,'')}
  const v=VOTE[e.type];if(v){const j0=Math.floor(e.t/J)*J+8*H,id=new Date(e.t).toISOString().slice(0,10); // un seul message pour les deux légions
   add('vote',j0-v*J,j0-v*J+30*H,'',id);add('inscr',j0-(v-2)*J,j0-(v-2)*J+30*H,'',id)}
  if(e.type==='fonderie')add('centre',e.t+13*MIN,e.t+15*MIN,'');
  if(e.type==='canyon'){add('forteresses',e.t+18*MIN,e.t+20*MIN,'');add('citadelle',e.t+38*MIN,e.t+40*MIN,'')}}
 return R.filter(r=>r.a<=jusqua&&r.fin>maintenant).sort((x,y)=>x.a-y.a)}
const corps=(txt,m)=>({username:'QG GRC SPARTA',avatar_url:QG+'img/grc-rond.png',content:txt,allowed_mentions:{parse:m?['everyone']:[]}});
const HOOK=/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/;

// ---------- panneau de l'onglet Admin (Admin et Aide admin) ----------
async function panneau(box){const FB=window.__FB;if(!box||!FB||!FB.adm)return;let el=document.getElementById('rapPanel');
 if(el&&el.contains(document.activeElement))return; // réglage en cours : ne pas effacer la saisie
 if(!el){el=document.createElement('div');el.className='panel';el.id='rapPanel';el.style.marginTop='18px';box.after(el)}
 const doc=FB.F.doc(FB.fs,'secret/rappels');let c={};
 try{const s=await FB.F.getDoc(doc);c=s.exists()?s.data():{}}catch{el.innerHTML='<h3>Rappels automatiques sur Discord</h3><p class="note">Les réglages ne se chargent pas. Recharge la page.</p>';return}
 const e=s=>String(s??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x])),$=s=>el.querySelector(s);
 const der=+c.der?' Dernier rappel envoyé : '+jour(+c.der)+' à '+heure(+c.der)+'.':'';
 el.innerHTML=`<h3>Rappels automatiques sur Discord</h3><p class="note" style="margin-top:0">Un message part tout seul avant chaque événement choisi, aux heures du planning (UTC). La Fonderie, le Canyon et le SvS ont aussi un rappel la veille. « Étapes » ajoute un message à chaque étape : vote, inscriptions, jours de préparation, attaques, triage.${der}</p>
 <form><label class="calchk"><input type="checkbox" id="rapOn"${c.on?' checked':''}> Rappels activés</label>
 <div class="pick" style="flex-wrap:wrap;margin:10px 0"><input id="rapU" type="url" autocomplete="off" aria-label="Adresse du webhook" placeholder="${c.url?'Salon relié. Colle une autre adresse pour changer':'https://discord.com/api/webhooks/…'}" style="flex:1 1 220px"><input id="rapC" autocomplete="off" aria-label="Nom du salon" placeholder="Nom du salon" maxlength="40" value="${e(c.chan)}" style="flex:0 1 200px"></div>
 ${Object.keys(DEF).map(k=>{const g=cfg(c,k);return `<div class="pick" style="flex-wrap:wrap;margin:6px 0"><label class="calchk" style="flex:0 0 130px;justify-content:flex-start"><input type="checkbox" style="flex:none;width:auto;min-width:0" data-r="${k}"${g.on?' checked':''}> ${NOMS[k]}</label><select data-min="${k}" aria-label="Délai ${NOMS[k]}" style="width:auto">${[...new Set([15,30,60,120,g.min])].sort((a,b)=>a-b).map(n=>`<option value="${n}"${n===g.min?' selected':''}>${n} min avant</option>`).join('')}</select><select data-m="${k}" aria-label="Mention ${NOMS[k]}" style="width:auto">${[['','Sans mention'],['@here','@here (connectés)'],['@everyone','@everyone (tous)']].map(([v,n])=>`<option value="${v}"${v===g.m?' selected':''}>${n}</option>`).join('')}</select>${k==='ours'?'':`<label class="calchk" style="flex:0 0 auto"><input type="checkbox" style="flex:none;width:auto;min-width:0" data-ph="${k}"${g.ph?' checked':''}> Étapes</label>`}</div>`}).join('')}
 <button type="submit" class="primary">Enregistrer</button> <button type="button" class="ghost" id="rapT">Envoyer un essai</button></form><p class="note" id="rapM" role="status"></p><h4>Prochains messages</h4><div id="rapL"></div>`;
 const lu=()=>{const o={on:$('#rapOn').checked,chan:$('#rapC').value.trim()};for(const k in DEF)o[k]={on:$(`[data-r="${k}"]`).checked,min:+$(`[data-min="${k}"]`).value,m:$(`[data-m="${k}"]`).value,ph:$(`[data-ph="${k}"]`)?.checked!==false};return o};
 const D=()=>window.__QG.rappels;
 const liste=()=>rappels(D(),lu(),Date.now(),Date.now()+28*J);
 const voir=()=>{const vus={},L=liste().filter(r=>{const k=r.cle.split('_');return vus[k[0]+k[2]]?false:vus[k[0]+k[2]]=1});
  $('#rapL').innerHTML=L.length?L.map(r=>`<details style="margin:0 0 6px"><summary>${jour(r.a)} à ${heure(r.a)} · ${NOMS[r.type]}${r.m?' · '+r.m:''}</summary><pre style="white-space:pre-wrap;margin:0 0 10px;font:inherit">${e(r.txt.replace(/<t:\d+:R>/g,'(compte à rebours)').replace(/\*\*/g,'').replace(/<(https[^>]+)>/g,'$1'))}</pre></details>`).join(''):'<p class="note">Aucun message prévu.</p>'};
 voir();el.querySelector('form').addEventListener('change',voir);
 const dit=t=>{$('#rapM').textContent=t};
 el.querySelector('form').addEventListener('submit',async ev=>{ev.preventDefault();const o=lu(),u=$('#rapU').value.trim().replace(/\?.*$/,'');
  if(u&&!HOOK.test(u))return dit("Ce n'est pas une adresse de webhook Discord.");
  if(o.on&&!u&&!c.url)return dit("Colle d'abord l'adresse du webhook du salon.");
  if(u)o.url=u;o.at=Date.now();
  try{await FB.F.setDoc(doc,o,{merge:true});c={...c,...o};$('#rapU').value='';$('#rapU').placeholder=c.url?'Salon relié. Colle une autre adresse pour changer':'https://discord.com/api/webhooks/…';dit(o.on?'Enregistré. Les rappels sont activés.':'Enregistré. Les rappels sont coupés.')}catch{dit("Échec de l'enregistrement. Réessaie dans un moment.")}});
 // L'essai part sans mention : personne n'est notifié par @everyone
 $('#rapT').addEventListener('click',async()=>{const b=$('#rapT');if(!c.url)return dit("Enregistre d'abord l'adresse du webhook.");const r=liste()[0];if(!r)return dit('Aucun message prévu.');
  if(b.dataset.ask!=='1'){b.dataset.ask='1';b.textContent='Confirmer';dit("Clique encore pour envoyer l'essai dans le salon"+(c.chan?' '+c.chan:'')+'.');setTimeout(()=>{b.dataset.ask='';b.textContent='Envoyer un essai'},8000);return}
  b.dataset.ask='';b.textContent='Envoyer un essai';
  try{const x=await fetch(c.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corps('*Essai*\n'+r.txt.replace(/^@(everyone|here)\n/,''),''))});dit(x.ok?'Essai envoyé.':'Discord a refusé l’essai ('+x.status+').')}catch{dit("L'essai n'est pas parti. Réessaie dans un moment.")}})}
globalThis.QGRap={evenements,rappels,texte,corps,panneau,HOOK};
})();
