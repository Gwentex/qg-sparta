// Annonces Discord des batailles (mise en page des posts de Spouki) : date en grand titre, bataille en 2e titre,
// un bloc par équipe (nom, zone, joueurs), puis la stratégie en courts paragraphes. Version allemande en 2e message (case à cocher).
// Le webhook garde l'identifiant des messages envoyés (dans le plan de la bataille) pour pouvoir les remplacer ensuite.
(()=>{
const DE_ZONE=[[/en bas à gauche/i,'links unten'],[/en bas à droite/i,'rechts unten'],[/en haut à gauche/i,'links oben'],[/en haut à droite/i,'rechts oben'],[/en haut au milieu/i,'oben Mitte'],[/en bas au milieu/i,'unten Mitte'],[/au (centre|milieu)/i,'Mitte'],[/à gauche/i,'links'],[/à droite/i,'rechts']];
const deZone=z=>{for(const [r,v] of DE_ZONE)if(r.test(z))return z.replace(r,v);return z};
const MAX=1900;
const zfr=z=>{const c=z.indexOf(',');return c>0?z.slice(0,c).trim()+' ('+z.slice(c+1).trim()+')':z};
// « 27/12 · 19:00 UTC » à partir de « dim. 27/12 19h00 UTC »
function when(t){const m=/(\d{1,2}\/\d{1,2})\D+?(\d{1,2})\s*[h:]\s*(\d{2})/.exec(t||'');return m?`${m[1]} · ${m[2].padStart(2,'0')}:${m[3]} UTC`:(t||'')}
const sent=s=>s.replace(/\s+/g,' ').trim().split(/(?<=[.!?])\s+(?=[A-ZÀ-ÝÄÖÜ0-9«"])/).map(x=>x.trim()).filter(Boolean);
// Lit la consigne : lignes « • Équipe X (zone, bâtiments) : joueurs », le reste en paragraphes, la partie après « --- » / « DE : » en allemand.
function parse(note){const [fr,...rest]=String(note||'').split(/\n-{3,}\n?/);const de=rest.join('\n').replace(/^\s*DE\s*:\s*/i,'').trim();
 const teams=[],para=[];
 for(const line of fr.split('\n')){const l=line.trim();if(!l)continue;
  const m=/^[•\-*]\s*(.+?)\s*:\s*(.+)$/.exec(l);
  if(m){let lab=m[1],zone='';const p=/^(.*?)\s*\((.*)\)\s*$/.exec(lab);if(p){lab=p[1];zone=p[2]}else{const c=lab.indexOf(',');if(c>0){zone=lab.slice(c+1).trim();lab=lab.slice(0,c).trim()}}
   teams.push({n:lab.trim(),zone,names:m[2].trim()});continue}
  for(const s of sent(l))if(!/^(Légion \d|Stratégie )/i.test(s)&&!/^Base\s*:/i.test(s)&&!/^(dim|lun|mar|mer|jeu|ven|sam)?\.?\s*\d{1,2}\/\d{1,2}[\s,]*(\d{1,2}\s*h\s*\d{2})?\s*UTC\.?$/i.test(s))para.push(s)}
 return {teams,para,de:de?sent(de):[]}}
// Coupe un texte trop long en morceaux sous la limite de Discord, aux lignes vides.
function chunks(txt){if(txt.length<=MAX)return [txt];const out=[];let cur='';for(const b of txt.split('\n\n')){if((cur+'\n\n'+b).length>MAX&&cur){out.push(cur);cur=b}else cur=cur?cur+'\n\n'+b:b}if(cur)out.push(cur);return out}
const noPing=s=>s.replace(/@(everyone|here)/gi,'@\u200b$1');
// o = {title, titleDe, time, note, teams (repli si la consigne n'a pas de lignes d'équipe : [{n, zone, names}]), de (bool), link}
// Choix du Chef (27/12) : on envoie la consigne telle qu'elle est écrite, sans traduction ni texte ajouté (Discord traduit lui-même).
// L'ancienne mise en page (titres, équipes, version allemande) reste disponible dans buildRich.
// Choix du Chef (27/12, suite) : sous la consigne, un bloc par bâtiment occupé avec ses joueurs (o.posts = [{n, names}]).
function build(o){const P=(o.posts||[]).filter(x=>x.names).map(x=>`**${x.n}**\n${x.names}`);return chunks(noPing([String(o.note||'').trim(),...P].filter(Boolean).join('\n\n')))}
function buildRich(o){const P=parse(o.note);const teams=P.teams.length?P.teams:(o.teams||[]);const h=when(o.time);
 const blocks=t=>teams.map(x=>`**${x.n}**\n${x.zone?(t==='de'?'Bereich: '+deZone(x.zone.split(',')[0]):'Zone : '+zfr(x.zone))+'\n':''}${x.names}`);
 const fr=[h?'# '+h:'','## '+o.title,...blocks('fr'),...P.para,o.link||''].filter(Boolean).join('\n\n');
 const parts=chunks(noPing(fr));
 if(o.de){const de=[h?'# '+h:'','## '+(o.titleDe||o.title),...blocks('de').map(b=>b.replace(/^\*\*Équipe /,'**Team ')),...P.de].filter(Boolean).join('\n\n');parts.push(...chunks(noPing(de)))}
 return parts}
const base=u=>u.replace(/\?.*$/,'');
// Envoie (ou remplace) les messages. oldIds : messages précédents de ce webhook pour cette bataille. Renvoie les nouveaux ids.
async function send(url,parts,png,fname,oldIds){const ids=[];const old=oldIds||[];
 for(let i=0;i<parts.length;i++){const fd=new FormData(),withImg=i===0&&png;
  const edit0=old[i];fd.append('payload_json',JSON.stringify({...(edit0?{}:{username:'QG SPARTA',avatar_url:'https://qg-sparta.web.app/img/grc-discord.png'}),content:parts[i],allowed_mentions:{parse:[]},attachments:withImg?[{id:0,filename:fname}]:[]}));
  if(withImg)fd.append('files[0]',png,fname);
  const edit=old[i];const r=await fetch(edit?base(url)+'/messages/'+edit:base(url)+'?wait=true',{method:edit?'PATCH':'POST',body:fd});
  if(!r.ok){if(edit&&r.status===404){old[i]=null;i--;continue}throw new Error('Discord '+r.status)}
  const j=await r.json().catch(()=>({}));ids.push(j.id||edit)}
 for(const id of old.slice(parts.length))if(id)try{await fetch(base(url)+'/messages/'+id,{method:'DELETE'})}catch{}
 return ids}
// Case « Ajouter la version allemande » et bouton « Remplacer l'annonce précédente », à côté du bouton Annoncer.
function ui(ann){const w=document.createElement('span');w.className='discde';
 const rep=document.createElement('button');rep.type='button';rep.className='ghost';rep.textContent="Remplacer l'annonce précédente";rep.hidden=true;
 const ch=document.createElement('span');ch.className='note discch';ch.style.margin='0 8px 0 0';w.appendChild(ch);labs.push(ch);
 ann.parentNode.insertBefore(w,ann);ann.parentNode.insertBefore(rep,ann.nextSibling);refresh();return {de:()=>false,rep,box:w}}
// Nom du salon relié (affiché à côté du bouton), lu dans secret/discord (officiers seulement).
const labs=[];async function refresh(){const FB=window.__FB;let c=window.__discChan;
 if(c===undefined&&FB&&FB.who){try{await FB.ready;const s=await FB.F.getDoc(FB.F.doc(FB.fs,'secret/discord'));c=window.__discChan=s.exists()?(s.data().url?(s.data().chan||'salon relié'):''):''}catch{c=''}}
 labs.forEach(l=>{l.textContent=c?' · Salon : '+c:''})}
window.QGDisc={build,buildRich,send,parse,when,ui,refresh};
})();
