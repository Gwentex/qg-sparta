// Envoie les rappels Discord (voir rappels.js) : lancé chaque heure par .github/workflows/rappels.yml.
// GitHub démarre souvent les tâches programmées avec 1 ou 2 heures de retard : on cherche donc les rappels des 5 prochaines heures
// et on attend l'heure exacte ici. Chaque rappel est attendu par une seule exécution (« bail » dans secret/rappels), la suivante prend
// le rappel d'après : si la limite de lectures de la base est atteinte le soir, chacune a déjà ses réglages en mémoire.
// L'adresse du webhook reste dans la base (secret/rappels). Le journal de ce dépôt est public : on n'y écrit ni adresse ni réglage.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import '../rappels.js';
const R=globalThis.QGRap,MIN=6e4,H=36e5;
export const AVANCE=5*H,PAS=20*MIN,BAIL=30*MIN,MAX=340*MIN;

// Réglages du calendrier écrits dans index.html : lus là pour ne jamais avoir deux listes différentes
export function calendrier(html){const w=/const CAL_W1='([\d-]+)'/.exec(html),a=/const AUTO=(\[[\s\S]*?\n[^\n]*\}\]);/.exec(html);
 if(!w||!a)throw new Error('Calendrier introuvable dans index.html');return {W1:w[1],AUTO:new Function('return '+a[1])()}}

// ---------- Google : jeton court, renouvelé après une longue attente ----------
const NUM='211292780171',POOL=`projects/${NUM}/locations/global/workloadIdentityPools/github/providers/qg-sparta`,SA='publication-github@qg-sparta.iam.gserviceaccount.com';
const PROJ='projects/qg-sparta/databases/(default)/documents',FS='https://firestore.googleapis.com/v1/'+PROJ;
let tok='',tokAt=0;
async function js(nom,url,opt={}){const r=await fetch(url,{...opt,signal:AbortSignal.timeout(30000)});if(!r.ok)throw Object.assign(new Error(nom+' HTTP '+r.status),{status:r.status});return r.json()}
const post=(b,h={})=>({method:'POST',headers:{'Content-Type':'application/json',...h},body:JSON.stringify(b)});
async function jeton(){if(tok&&Date.now()-tokAt<45*MIN)return tok;
 const g=await js('GitHub',process.env.ACTIONS_ID_TOKEN_REQUEST_URL+'&audience='+encodeURIComponent('https://iam.googleapis.com/'+POOL),{headers:{Authorization:'Bearer '+process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}});
 const s=await js('Google STS','https://sts.googleapis.com/v1/token',post({audience:'//iam.googleapis.com/'+POOL,grantType:'urn:ietf:params:oauth:grant-type:token-exchange',requestedTokenType:'urn:ietf:params:oauth:token-type:access_token',scope:'https://www.googleapis.com/auth/cloud-platform',subjectTokenType:'urn:ietf:params:oauth:token-type:jwt',subjectToken:g.value}));
 const a=await js('Google IAM',`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${SA}:generateAccessToken`,post({scope:['https://www.googleapis.com/auth/datastore']},{Authorization:'Bearer '+s.access_token}));
 tok=a.accessToken;tokAt=Date.now();return tok}
const fs=async(p,o={})=>js('Firestore',FS+p,{...o,headers:{...o.headers,Authorization:'Bearer '+await jeton()}});
const val=v=>'mapValue' in v?obj(v.mapValue):'arrayValue' in v?(v.arrayValue.values||[]).map(val):'integerValue' in v?+v.integerValue:'nullValue' in v?null:Object.values(v)[0];
const obj=d=>Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,val(v)]));

const base={
 async reglages(){try{const d=await fs('/secret/rappels');return {c:obj(d),v:d.updateTime}}catch(e){if(e.status===404)return {c:{},v:''};throw e}},
 async planning(){const lit=async p=>{try{return obj(await fs(p))}catch(e){if(e.status===404)return {};throw e}};
  const [cal,leg1,leg2,ev]=await Promise.all([lit('/evtplan/cal'),lit('/fplan/leg1'),lit('/fplan/leg2'),fs('/events?pageSize=300')]);
  return {cal,fplan:{leg1,leg2},events:(ev.documents||[]).map(obj)}},
 // Écriture refusée (409/400) si le document a changé depuis la lecture : deux exécutions ne peuvent pas envoyer le même rappel
 async ecrire(champs,v){const fields={};for(const k in champs)fields[k]=typeof champs[k]==='string'?{stringValue:champs[k]}:{integerValue:String(champs[k])};
  const r=await fs(':commit',post({writes:[{update:{name:PROJ+'/secret/rappels',fields},updateMask:{fieldPaths:Object.keys(champs)},currentDocument:{updateTime:v}}]}));
  return r.writeResults[0].updateTime||r.commitTime},
};
async function discord(url,corps){for(let i=0;;i++){let st=0,att=5000*(i+1);
 try{const r=await fetch(url+'?wait=true',{...post(corps),signal:AbortSignal.timeout(20000)});if(r.ok)return;st=r.status;if(st===429)att=Math.min(60000,(+r.headers.get('retry-after')||5)*1000+500)}catch{}
 if(i>=4||(st&&st!==429&&st<500))throw new Error('Discord a refusé le message ('+(st||'pas de réponse')+')');await new Promise(r=>setTimeout(r,att))}}

export async function tourne({B=base,envoie=discord,html,now=Date.now,sleep=ms=>new Promise(r=>setTimeout(r,ms)),dire=console.log}={}){
 const C=calendrier(html),debut=now(),moi=debut.toString(36)+Math.random().toString(36).slice(2,8);let mem=null,n=0;
 const essais=async f=>{for(let i=0;;i++)try{return await f()}catch(e){if(i>=2)throw e;await sleep(10000)}};
 const conflit=e=>[400,409,412].includes(e.status);
 const lire=async()=>{const {c,v}=await B.reglages();const P=c.on&&c.url?await B.planning():null;return {c,v,D:P&&{...C,...P}}};
 const lis=x=>{try{const o=JSON.parse(x||'{}');return o&&typeof o==='object'?o:{}}catch{return {}}},env=c=>lis(c.env);
 // Baux encore valables, sans celui du rappel « sauf » : {clé du rappel : [exécution, fin]}
 const baux=(b,t,sauf)=>Object.fromEntries(Object.entries(b).filter(([k,x])=>k!==sauf&&x[1]>t));
 for(;;){
  let S,frais=true;
  // Base indisponible pendant l'attente (limite de lectures du jour) : on garde ce qui a été lu au départ
  try{S=mem=await essais(lire)}catch(e){if(!mem)throw e;S=mem;frais=false;dire('Base indisponible, réglages déjà lus conservés :',e.message)}
  const {c,D}=S;if(!D){dire('Rappels coupés ou salon non relié.');return n}
  if(!R.HOOK.test(c.url))throw new Error('Adresse du webhook invalide');
  const t=now(),faits=env(c),b=lis(c.bail),reste0=R.rappels(D,c,t,t+AVANCE).filter(x=>!faits[x.cle]);
  // Sans base, un bail connu compte même s'il a l'air fini : l'autre exécution n'a pas pu le prolonger
  const r=reste0.find(x=>{const k=b[x.cle];return !k||k[0]===moi||(frais&&k[1]<=t)});
  if(!r){dire(reste0.length?"Une autre exécution attend déjà.":'Aucun rappel dans les 5 prochaines heures.');return n}
  const reste=r.a-t;
  if(reste>0){
   if(t-debut+reste>MAX){dire('Prochain rappel laissé à une exécution suivante.');
    if(frais&&b[r.cle])try{await B.ecrire({bail:JSON.stringify(baux(b,t,r.cle))},S.v)}catch{}return n}
   if(frais)try{const nb=JSON.stringify({...baux(b,t),[r.cle]:[moi,t+BAIL]});S.v=await B.ecrire({bail:nb},S.v);c.bail=nb}catch(e){if(conflit(e)){await sleep(2000);continue}}
   await sleep(Math.min(PAS,reste));continue}
  // Réservé avant l'envoi. Seule une base illisible laisse partir le message sans réservation : relire est impossible, et le bail protège.
  for(const k in faits)if(faits[k]<t-7*24*H)delete faits[k];
  const marque={env:JSON.stringify({...faits,[r.cle]:t}),der:t,bail:JSON.stringify(baux(b,t,r.cle))};let v='';
  try{v=await essais(async()=>{try{return await B.ecrire(marque,S.v)}catch(e){if(conflit(e)&&frais)return null;throw e}})}catch{dire('Rappel envoyé sans pouvoir le noter tout de suite.')}
  if(v===null){await sleep(2000);continue}
  try{await envoie(c.url,R.corps(r.txt,r.m))}
  catch(e){if(v){delete faits[r.cle];try{await B.ecrire({env:JSON.stringify(faits)},v)}catch{}}throw e}
  n++;dire('Rappel envoyé :',r.cle,'·',Math.round((t-r.a)/MIN),'min de retard');
  mem.c={...c,env:marque.env,...(frais?{bail:marque.bail}:{})};
  // Pas encore noté : on réessaie jusqu'au début de l'événement, pour qu'une autre exécution ne le renvoie pas
  while(!v&&now()<r.fin){await sleep(60000);try{const L=await B.reglages();v=await B.ecrire({env:JSON.stringify({...env(L.c),[r.cle]:t}),der:t},L.v)}catch{}}
 }}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{await tourne({html:readFileSync(new URL('../index.html',import.meta.url),'utf8')})}catch(e){console.error(e.message);process.exit(1)}}
