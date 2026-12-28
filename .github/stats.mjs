// Relève les stats des membres de [GRC] SPARTA (région 782) sur api.whiteoutstats.com et les écrit dans data/stats.json.
// La clé vient du secret GitHub WOS_API_KEY : elle n'est jamais écrite dans le site ni affichée ici.
import {readFileSync,writeFileSync} from 'node:fs';
const BASE=process.env.WOS_BASE||'https://api.whiteoutstats.com/v1',KID=782,TAG='GRC',OUT='data/stats.json';
const PAUSE=+(process.env.WOS_PAUSE??65)*1000;
const KEY=(process.env.WOS_API_KEY||'').trim();
if(!KEY){console.error('Secret WOS_API_KEY absent : ajoute-le dans Settings > Secrets and variables > Actions.');process.exit(1)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(path){
 for(let i=0;;i++){
  let why;
  try{
   const r=await fetch(BASE+path,{headers:{Authorization:'Bearer '+KEY},signal:AbortSignal.timeout(90000)});
   if(r.ok)return await r.json();
   why='HTTP '+r.status;
   if(r.status!==429&&r.status<500)throw Object.assign(new Error(why+' sur '+path),{fatal:true});
   if(i<2){const ra=+r.headers.get('retry-after')||0;if(ra>600)throw Object.assign(new Error('Limite du jour atteinte'),{fatal:true});await sleep(Math.max(ra*1000,PAUSE/6))}
  }catch(e){if(e.fatal)throw e;why=why||e.message;if(i<2)await sleep(PAUSE/6)}
  if(i>=2)throw new Error(why+' sur '+path);
 }}
const KEYS=['troop_power','building_power','research_power','hero_power','hero_gear_power','chief_gear_power','chief_charm_power','pet_power','expert_power'];
const iso=v=>{if(v==null)return null;const d=new Date(typeof v==='number'?v*1000:v);return isNaN(d)?null:d.toISOString()};
const uidOf=m=>m.uid??m.player?.uid;
let old={};try{old=JSON.parse(readFileSync(OUT,'utf8')).p||{}}catch{}
const P={};
const slot=m=>{const id=uidOf(m);if(id==null)return null;const b=m.player||m;
 const o=P[id]||(P[id]={...(old[id]||{})});
 o.n=b.nick_name??o.n;o.gid=String(b.chief_id??m.chief_id??b.fid??o.gid??'');return o};
function full(m){const o=slot(m);if(!o)return;const b=m.player||m;
 if(b.power)o.p=b.power;if(b.kills)o.k=b.kills;if(b.furnace_level)o.hq=b.furnace_level;
 if(m.heroes?.length)o.h=m.heroes.map(h=>[h.name,h.level,h.star_label??h.star??null,h.exclusive_gear_level||0]);
 const g=m.chief_gear;
 if(g&&(g.hidden||g.items?.length)){o.gh=g.hidden?1:0;o.g=(g.items||[]).map(i=>[i.name||i.slot,i.star??0])}
 if(m.troops?.length)o.t=m.troops.map(t=>[t.type,t.tier,t.fire_crystal_level||0]);
 const at=iso(m.cached_at);if(at)o.at=at}
function stats(m){const o=slot(m);if(!o||!m.stats)return;
 o.s={};for(const k of KEYS){const v=m.stats[k];if(v?.value)o.s[k]=[v.value,v.rank??null]}
 const at=iso(m.stats.updated_at);if(at)o.sat=at}
const a=`/alliances/${KID}/${TAG}`,F=a+'?include=info,members_full&wait=60',S=a+'/stats?wait=60';
let nb=0;
// Chaque appel compte une requête par membre et vide la minute en cours : une pause sépare les appels.
// Le 2e passage reprend ce que le 1er a mis en file d'attente.
for(const [i,[url,fn]] of [[F,full],[S,stats],[F,full],[S,stats]].entries()){
 if(i)await sleep(i===2?PAUSE*2:PAUSE);
 let d;try{d=await get(url)}catch(e){if(i<2)throw e;console.log('2e passage ignoré :',e.message);continue}
 const l=d.members||[];nb=Math.max(nb,l.length);l.forEach(fn);
 console.log(`${fn.name} : ${l.length} membres, refresh ${JSON.stringify(d.refresh??null)}, à jour ${d.members_fresh??'?'}, en attente ${d.members_pending??d.pending?.length??'?'}`);
}
if(nb<20)throw new Error('Réponse incomplète ('+nb+' membres) : le fichier actuel est gardé.');
const v=Object.values(P);
console.log(`${v.length} membres · héros ${v.filter(x=>x.h).length} · équipement ${v.filter(x=>x.g).length} · troupes ${v.filter(x=>x.t).length} · puissances ${v.filter(x=>x.s&&Object.keys(x.s).length).length}`);
writeFileSync(OUT,JSON.stringify({at:new Date().toISOString(),src:'whiteoutstats',p:P}));
