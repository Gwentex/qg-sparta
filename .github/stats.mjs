// Relève les stats des membres de [GRC] SPARTA (région 782) et des adversaires du relevé data/joueurs.json (SvS d'abord) sur api.whiteoutstats.com et les écrit dans la base Firestore (collection wstats), lisible par les officiers seulement.
// Rien n'est écrit dans le dépôt ni dans data/ : ils sont publics.
// La clé vient du secret GitHub WOS_API_KEY : elle n'est jamais écrite dans le site ni affichée ici.
import {readFileSync} from 'node:fs';
const BASE=process.env.WOS_BASE||'https://api.whiteoutstats.com/v1',KID=782,TAG='GRC';
const PAUSE=+(process.env.WOS_PAUSE??65)*1000;
const KEY=(process.env.WOS_API_KEY||'').trim();
if(!KEY){console.error('Secret WOS_API_KEY absent : ajoute-le dans Settings > Secrets and variables > Actions.');process.exit(1)}
// ---------- base Firestore : le relevé (JSON) est coupé en morceaux, car un document est limité à 1 Mo ----------
const TOK=(process.env.FS_TOKEN||'').trim(),PROJ='projects/qg-sparta/databases/(default)/documents',FS=(process.env.FS_BASE||'https://firestore.googleapis.com/v1')+'/'+PROJ,TAILLE=200000;
if(!TOK){console.error('FS_TOKEN absent : la connexion à Google a échoué.');process.exit(1)}
async function fs(path,opt={}){const r=await fetch(FS+path,{...opt,headers:{Authorization:'Bearer '+TOK,'Content-Type':'application/json'},signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw new Error('Firestore HTTP '+r.status+(r.status===403?" : le compte publication-github n'a pas le rôle roles/datastore.user":''));return r.json()}
async function lire(){const D=((await fs('/wstats?pageSize=100')).documents||[]).map(d=>({at:+d.fields.at.integerValue,i:+d.fields.i.integerValue,n:+d.fields.n.integerValue,s:d.fields.s.stringValue,name:d.name}));
 const at=Math.max(0,...D.map(d=>d.at)),L=D.filter(d=>d.at===at).sort((x,y)=>x.i-y.i);
 const j=L.length&&L.length===L[0].n?JSON.parse(L.map(d=>d.s).join('')):{};
 return {noms:D.map(d=>d.name),p:j.p||{},b:j.b||{}}}
// Tout est remplacé en une seule fois : jamais un mélange de deux relevés
async function ecrire(json,noms){const car=[...json],M=[];for(let i=0;i<car.length;i+=TAILLE)M.push(car.slice(i,i+TAILLE).join(''));const at=String(Date.now());
 const writes=M.map((s,i)=>({update:{name:`${PROJ}/wstats/m${i}`,fields:{i:{integerValue:String(i)},n:{integerValue:String(M.length)},at:{integerValue:at},s:{stringValue:s}}}}));
 for(const n of noms)if(!writes.some(w=>w.update?.name===n))writes.push({delete:n});
 await fs(':commit',{method:'POST',body:JSON.stringify({writes})});return M.length}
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
// Lu avant tout appel : sans accès à la base, on s'arrête sans consommer la limite du jour
const avant=await lire(),old=avant.p;
const P={};
const slot=m=>{const id=uidOf(m);if(id==null)return null;const b=m.player||m;
 const o=P[id]||(P[id]={...(old[id]||{})});
 o.n=b.nick_name??o.n;o.gid=String(b.chief_id??m.chief_id??b.fid??o.gid??'');return o};
function full(m){const o=slot(m);if(!o)return;const b=m.player||m;
 if(b.power)o.p=b.power;if(b.kills)o.k=b.kills;if(b.furnace_level)o.hq=b.furnace_level;
 if(m.heroes?.length)o.h=m.heroes.map(h=>[h.name,h.level,h.star_label??h.star??null,h.exclusive_gear_level||0,
  {i:h.icon||'',q:h.quality??null,p:h.power||0,o:h.position??null,s:(h.skill_levels||[]).map(x=>x.level),x:h.exclusive_gear?.name||'',
   g:(h.gear||[]).map(g=>[g.slot,g.enhancement_level||0,g.refine_level||0,g.quality_key||g.quality||'',g.red?1:0,g.troop||''])}]);
 const g=m.chief_gear;
 if(g&&(g.hidden||g.items?.length)){o.gh=g.hidden?1:0;o.g=(g.items||[]).map(i=>[i.name||i.slot,i.star??0,{sl:i.slot,q:i.quality??null,t:i.tier??null,l:i.strength_level??null,sc:i.score||0,i:i.icon||'',j:(i.gems||[]).map(x=>x.id)}])}
 if(m.troops?.length)o.t=m.troops.map(t=>[t.type,t.tier,t.fire_crystal_level||0,t.icon||'']);
 const L=m.ranks?.leaderboards;if(L?.length)o.r=L.filter(x=>x.value).map(x=>[x.name,x.value,x.state_rank??null]);
 if(b.avatar_url)o.a=b.avatar_url;if(b.vip)o.vip=b.vip;if(b.language)o.lg=b.language;
 const at=iso(m.cached_at);if(at)o.at=at}
function stats(m){const o=slot(m);if(!o||!m.stats)return;
 o.s={};for(const k of KEYS){const v=m.stats[k];if(v?.value)o.s[k]=[v.value,v.rank??null]}
 const at=iso(m.stats.updated_at);if(at)o.sat=at}
const a=`/alliances/${KID}/${TAG}`,F=a+'?include=info,members_full&wait=60',S=a+'/stats?wait=60';
let nb=0;
// Vrai s'il reste des joueurs à rafraîchir : sinon le 2e passage est inutile
const reste=d=>/queued|running|pending/.test(JSON.stringify(d.refresh??''))||d.members_pending>0||(d.pending?.length??0)>0;
const fini=new Set();
// Chaque appel compte une requête par membre et vide la minute en cours : une pause sépare les appels.
// Le 2e passage reprend ce que le 1er a mis en file d'attente.
for(const [i,[url,fn]] of [[F,full],[S,stats],[F,full],[S,stats]].entries()){
 if(fini.has(url))continue;
 if(i)await sleep(i===2?PAUSE*2:PAUSE);
 let d;try{d=await get(url)}catch(e){if(i<2)throw e;console.log('2e passage ignoré :',e.message);continue}
 const l=d.members||[];nb=Math.max(nb,l.length);l.forEach(fn);if(!reste(d))fini.add(url);
 console.log(`${fn.name} : ${l.length} membres, refresh ${JSON.stringify(d.refresh??null)}, à jour ${d.members_fresh??'?'}, en attente ${d.members_pending??d.pending?.length??'?'}`);
}
if(nb<20)throw new Error('Réponse incomplète ('+nb+' membres) : le relevé actuel est gardé.');
// ---------- adversaires : joueurs de data/joueurs.json hors de SPARTA, l'autre région (SvS) d'abord ----------
const nous=new Set(Object.keys(P));
let foes=[];try{const J=JSON.parse(readFileSync('data/joueurs.json','utf8')).p||{};
 foes=Object.entries(J).filter(([id,x])=>x.gid&&!nous.has(id)&&x.at!==TAG).sort(([,a],[,b])=>(String(a.st)===String(KID))-(String(b.st)===String(KID)))}catch(e){console.log('Adversaires ignorés :',e.message)}
// En cas d'échec, les dernières stats connues d'un adversaire restent affichées avec leur date
for(const [id] of foes)if(old[id])P[id]=old[id];
const lots=[];for(let i=0;i<foes.length;i+=50)lots.push(foes.slice(i,i+50).map(([,x])=>x.gid).join(','));
// Un lot de 50 joueurs = 50 requêtes, limite 60 par minute : une pause entre chaque appel
for(const tour of [1,2])for(const [i,ids] of lots.entries())for(const [u,fn] of [[`/players?ids=${ids}&include=base,heroes,ranks,chief_gear,troops&wait=60`,full],[`/players/stats?ids=${ids}&wait=60`,stats]]){
 if(fini.has(u))continue;
 await sleep(PAUSE);
 try{const d=await get(u);(d.players||[]).forEach(fn);if(!reste(d))fini.add(u);console.log(`adversaires tour ${tour} lot ${i+1} ${fn.name} : ${d.players?.length??0} joueurs, refresh ${JSON.stringify(d.refresh??null)}, introuvables ${d.not_found?.length??0}`)}
 catch(e){console.log(`adversaires tour ${tour} lot ${i+1} ignoré :`,e.message)}
}
// ---------- classements : les 100 premiers des deux régions (qui est devant et derrière chaque joueur) ----------
const BOARDS={kills:'Kill Count',migrant_score:'Migrant Score',labyrinth:'The Labyrinth',land_of_heroes:'Land of Heroes',cave_of_monsters:'Cave of Monsters',charm_mine:'Charm Mine',research_center:'Research Center',gear_forge:'Gear Forge',gaia_heart:'Gaia Heart',island_prosperity:'Island Prosperity'};
const liste=x=>{if(Array.isArray(x)&&x[0]&&typeof x[0]==='object'&&'score' in x[0]&&uidOf(x[0])!=null)return x;if(x&&typeof x==='object')for(const y of Object.values(x)){const r=liste(y);if(r)return r}return null};
const regions=[...new Set([String(KID),...foes.map(([,x])=>String(x.st||''))])].filter(Boolean),Bd={};
let bok=0,bko=0,id0=0,idn=0;
await sleep(PAUSE);
for(const st of regions){Bd[st]={...(avant.b[st]||{})};
 for(const [k,nom] of Object.entries(BOARDS))try{const l=liste(await get(`/states/${st}/ranks?board=${k}&limit=100`));if(!l)throw new Error('forme inconnue pour '+k);
  Bd[st][k]=l.map(x=>[uidOf(x),x.nick_name??'',+x.score]).filter(x=>x[2]>0).sort((x,y)=>y[2]-x[2]);bok++;
  // Contrôle : le rang donné sur la fiche du joueur doit être celui du classement
  Bd[st][k].forEach(([id],i)=>{const r=P[id]?.r?.find(y=>y[0]===nom)?.[2];if(r){idn++;if(r===i+1)id0++}})}
 catch(e){bko++;console.log(`classement ${st} ${k} ignoré :`,e.message)}}
console.log(`classements : ${bok} relevés, ${bko} ignorés · rang identique à la fiche ${id0}/${idn}`);
const v=Object.values(P);
console.log(`${v.length} joueurs (dont ${foes.filter(([id])=>P[id]).length} adversaires) · héros ${v.filter(x=>x.h).length} · équipement ${v.filter(x=>x.g).length} · troupes ${v.filter(x=>x.t).length} · puissances ${v.filter(x=>x.s&&Object.keys(x.s).length).length}`);
// ---------- Mon Espace Sparta : un document par membre (espinfo/<ID de jeu>), que le joueur seul peut lire après confirmation de son ID ----------
// La génération de l'État est la plus récente parmi les héros vus chez nos membres
async function espinfo(){globalThis.window={};await import(new URL('../wos/heros.js',import.meta.url));const G=Object.fromEntries(globalThis.window.WOS_HEROS.liste.map(h=>[h.n,h.g]));
 const N=[...nous].map(id=>P[id]).filter(x=>/^\d{6,12}$/.test(x.gid)),gen=Math.max(0,...N.flatMap(x=>(x.h||[]).map(h=>G[h[0]]||0))),at=String(Date.now());
 const old=((await fs('/espinfo?pageSize=300&mask.fieldPaths=at')).documents||[]).map(d=>d.name),writes=N.map(x=>({update:{name:`${PROJ}/espinfo/${x.gid}`,fields:{at:{integerValue:at},s:{stringValue:JSON.stringify({p:x.p,hq:x.hq,t:x.t,h:x.h,gh:x.gh,g:x.g,s:x.s,at:x.at,sat:x.sat,...(gen?{gen}:{})})}}}})),garde=new Set(writes.map(w=>w.update.name));
 // Un membre parti n'a plus de document
 for(const n of old)if(!garde.has(n))writes.push({delete:n});
 await fs(':commit',{method:'POST',body:JSON.stringify({writes})});return garde.size}
console.log('Enregistré dans la base en',await ecrire(JSON.stringify({at:new Date().toISOString(),src:'whiteoutstats',p:P,b:Bd}),avant.noms),'morceaux.');
try{console.log('Mon Espace Sparta :',await espinfo(),'membres')}catch(e){console.error('Mon Espace Sparta non mis à jour :',e.message);process.exitCode=1}
