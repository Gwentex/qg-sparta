// Rappels automatiques sur Discord avant le Piège à Ours, la Fonderie et le SvS.
// Ce fichier sert deux fois : au panneau de l'onglet Admin (réglages, aperçu) et à .github/rappels.mjs, qui envoie les messages.
// Les horaires viennent du planning du QG (AUTO + réglages des officiers + événements ajoutés à la main), toujours en UTC.
(()=>{
const MIN=6e4,H=36e5,J=864e5,QG='https://qg-sparta.web.app/';
const DEF={ours:{on:true,min:30,m:''},fonderie:{on:true,min:60,m:'@everyone'},svs:{on:true,min:60,m:'@everyone'}};
const NOMS={ours:'Piège à Ours',fonderie:'Fonderie',svs:'SvS'};
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const p2=n=>String(n).padStart(2,'0');
const ms=(d,t)=>{const [y,m,j]=d.split('-').map(Number),[h,mi]=(t||'00:00').split(':').map(Number);return Date.UTC(y,m-1,j,h,mi)};
const heure=t=>{const d=new Date(t);return p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())+' UTC'};
const jour=t=>{const d=new Date(t);return JOURS[d.getUTCDay()]+' '+(d.getUTCDate()===1?'1er':d.getUTCDate())+' '+MOIS[d.getUTCMonth()]};
const cfg=(c,ty)=>{const x={...DEF[ty],...((c||{})[ty]||{})};return {on:x.on!==false,min:Math.min(180,Math.max(5,+x.min||DEF[ty].min)),m:['@everyone','@here'].includes(x.m)?x.m:''}};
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
// Le texte exact envoyé. <t:…:R> est affiché par Discord comme un compte à rebours, juste même si le message part en retard.
function texte(e,sorte,m){const R=`<t:${Math.floor(e.t/1000)}:R>`,h=heure(e.t),q=jour(e.t)+' à '+h,leg=e.leg?` (légion ${e.leg})`:'';let L;
 if(e.type==='ours'){const n=(/(?:pi[èe]ge|ours)\s*(\d)/i.exec(e.nom)||[])[1];
  L=[`🐻 **Piège à Ours${n?' '+n:''} à ${h}** · ${R}`,'Fais rentrer tes troupes pour avoir toutes tes marches libres, puis rejoins les rassemblements.',`Tes marches prêtes à copier sont sur le QG GRC SPARTA : <${QG}#evts>`]}
 else if(e.type==='fonderie')L=sorte==='veille'
  ?[`🏭 **Bataille de la Fonderie${leg} : ${q}** · ${R}`,`Vérifie ton inscription, ta légion et ton poste sur le QG GRC SPARTA : <${QG}#batailles>`,'Tu ne peux pas venir ? Préviens un R4 maintenant, pour qu’un remplaçant prenne ta place.']
  :[`🏭 **Bataille de la Fonderie${leg} à ${h}** · ${R}`,`Relis la consigne et ton poste sur le QG GRC SPARTA : <${QG}#batailles>`,'Connecte-toi quelques minutes avant le début.'];
 else if(e.prep)L=[`⚔️ **Préparation du SvS : ${q}** · ${R}`,'Garde tes accélérateurs et tes ressources pour les jours où ils rapportent des points.',`Le planning est sur le QG GRC SPARTA : <${QG}#planning>`];
 else L=sorte==='veille'
  ?[`⚔️ **SvS, bataille du château : ${q}** · ${R}`,'Soigne tes troupes et préviens un R4 si tu ne peux pas être là.',`Inscription et consignes sur le QG GRC SPARTA : <${QG}#batailles>`]
  :[`⚔️ **SvS, bataille du château à ${h}** · ${R}`,'Fais rentrer tes troupes et connecte-toi quelques minutes avant le début.',`Les consignes sont sur le QG GRC SPARTA : <${QG}#batailles>`];
 return (m?m+'\n':'')+L.join('\n')}
// Rappels à envoyer pour les événements entre maintenant et « jusqua ». a = heure d'envoi, fin = trop tard après.
function rappels(D,c,maintenant,jusqua){const R=[];
 for(const e of evenements(D,maintenant,jusqua+J)){const g=cfg(c,e.type);if(!g.on)continue;
  const add=(sorte,av,fin)=>R.push({cle:[e.type+(e.prep?'p':''),new Date(e.t).toISOString().slice(0,16),sorte].join('_'),type:e.type,a:e.t-av,fin,t:e.t,txt:texte(e,sorte,g.m),m:g.m});
  if(e.prep){add('avant',4*H,e.t);continue}
  if(e.type!=='ours')add('veille',J,e.t-3*H);
  add('avant',g.min*MIN,e.t)}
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
 el.innerHTML=`<h3>Rappels automatiques sur Discord</h3><p class="note" style="margin-top:0">Un message part tout seul avant chaque événement choisi, aux heures du planning (UTC). La Fonderie et le SvS ont aussi un rappel la veille.${der}</p>
 <form><label class="calchk"><input type="checkbox" id="rapOn"${c.on?' checked':''}> Rappels activés</label>
 <div class="pick" style="flex-wrap:wrap;margin:10px 0"><input id="rapU" type="url" autocomplete="off" aria-label="Adresse du webhook" placeholder="${c.url?'Salon relié. Colle une autre adresse pour changer':'https://discord.com/api/webhooks/…'}" style="flex:1 1 220px"><input id="rapC" autocomplete="off" aria-label="Nom du salon" placeholder="Nom du salon" maxlength="40" value="${e(c.chan)}" style="flex:0 1 200px"></div>
 ${Object.keys(DEF).map(k=>{const g=cfg(c,k);return `<div class="pick" style="flex-wrap:wrap;margin:6px 0"><label class="calchk" style="flex:0 0 130px;justify-content:flex-start"><input type="checkbox" style="flex:none;width:auto;min-width:0" data-r="${k}"${g.on?' checked':''}> ${NOMS[k]}</label><select data-min="${k}" aria-label="Délai ${NOMS[k]}" style="width:auto">${[...new Set([15,30,60,120,g.min])].sort((a,b)=>a-b).map(n=>`<option value="${n}"${n===g.min?' selected':''}>${n} min avant</option>`).join('')}</select><select data-m="${k}" aria-label="Mention ${NOMS[k]}" style="width:auto">${[['','Sans mention'],['@here','@here (connectés)'],['@everyone','@everyone (tous)']].map(([v,n])=>`<option value="${v}"${v===g.m?' selected':''}>${n}</option>`).join('')}</select></div>`}).join('')}
 <button type="submit" class="primary">Enregistrer</button> <button type="button" class="ghost" id="rapT">Envoyer un essai</button></form><p class="note" id="rapM" role="status"></p><h4>Prochains messages</h4><div id="rapL"></div>`;
 const lu=()=>{const o={on:$('#rapOn').checked,chan:$('#rapC').value.trim()};for(const k in DEF)o[k]={on:$(`[data-r="${k}"]`).checked,min:+$(`[data-min="${k}"]`).value,m:$(`[data-m="${k}"]`).value};return o};
 const D=()=>window.__QG.rappels;
 const liste=()=>rappels(D(),lu(),Date.now(),Date.now()+28*J);
 const voir=()=>{const vus={},L=liste().filter(r=>{const k=r.cle.split('_');return vus[k[0]+k[2]]?false:vus[k[0]+k[2]]=1});
  $('#rapL').innerHTML=L.length?L.map(r=>`<p class="note" style="margin-bottom:2px">Envoi ${jour(r.a)} à ${heure(r.a)}</p><pre style="white-space:pre-wrap;margin:0 0 10px;font:inherit">${e(r.txt.replace(/<t:\d+:R>/g,'(compte à rebours)').replace(/\*\*/g,'').replace(/<(https[^>]+)>/g,'$1'))}</pre>`).join(''):'<p class="note">Aucun message prévu.</p>'};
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
