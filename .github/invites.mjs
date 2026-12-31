// Copie pour les invités du SvS (invites.js) : les stats des chefs de la région ennemie seulement (équipement et héros compris),
// tirées du relevé wstats, et les totaux des deux régions. Aucune fiche de SPARTA ni de la région 782 n'y entre.
// Écrite dans la collection invstats avec le compte de service, jamais depuis le site.
import {readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const NOUS='782',CLES=['troop_power','research_power','hero_power','hero_gear_power','chief_gear_power','chief_charm_power','pet_power','expert_power'];
// W = relevé wstats, P = joueurs de data/joueurs.json, st = région ennemie
export function copie(W,P,st){
 const w=W.p||{},eux=Object.keys(P).filter(k=>String(P[k].st)===st&&st!==NOUS&&P[k].at!=='GRC'&&w[k]);
 // Même calcul que qgStatsCmp (joueur.js) : autant de joueurs de chaque côté, les plus puissants d'abord
 const L=s=>Object.keys(P).filter(k=>String(P[k].st)===s&&P[k].p&&w[k]&&w[k].s).sort((x,y)=>P[y].p-P[x].p);
 const A=L(NOUS),B=L(st),n=Math.min(100,A.length,B.length),S=(l,k)=>l.slice(0,n).reduce((t,i)=>t+((w[i].s[k]||[0])[0]||0),0);
 return {at:W.at,src:W.src,st,p:Object.fromEntries(eux.map(k=>[k,w[k]])),b:W.b&&W.b[st]?{[st]:W.b[st]}:{},cmp:n<20?null:{n,v:Object.fromEntries(CLES.map(k=>[k,[S(A,k),S(B,k)]]))}}}
async function main(){
 const TOK=(process.env.FS_TOKEN||'').trim(),PROJ='projects/qg-sparta/databases/(default)/documents',FS=(process.env.FS_BASE||'https://firestore.googleapis.com/v1')+'/'+PROJ,TAILLE=200000;
 if(!TOK){console.error('FS_TOKEN absent : la connexion à Google a échoué.');process.exit(1)}
 const fs=async(path,opt={})=>{const r=await fetch(FS+path,{...opt,headers:{Authorization:'Bearer '+TOK,'Content-Type':'application/json'},signal:AbortSignal.timeout(60000)});if(!r.ok)throw new Error('Firestore HTTP '+r.status);return r.json()};
 const D=((await fs('/wstats?pageSize=100')).documents||[]).map(d=>({at:+d.fields.at.integerValue,i:+d.fields.i.integerValue,n:+d.fields.n.integerValue,s:d.fields.s.stringValue}));
 const at=Math.max(0,...D.map(d=>d.at)),L=D.filter(d=>d.at===at).sort((x,y)=>x.i-y.i);
 if(!L.length||L.length!==L[0].n)throw new Error('Relevé wstats absent ou incomplet : la copie actuelle est gardée.');
 const st=String((await fs('/evtplan/svs')).fields?.state?.stringValue||''),P=JSON.parse(readFileSync('data/joueurs.json','utf8')).p||{};
 const c=copie(JSON.parse(L.map(d=>d.s).join('')),P,st);
 const car=[...JSON.stringify(c)],M=[];for(let i=0;i<car.length;i+=TAILLE)M.push(car.slice(i,i+TAILLE).join(''));
 const old=((await fs('/invstats?pageSize=100&mask.fieldPaths=at')).documents||[]).map(d=>d.name),t=String(Date.now());
 const writes=M.map((s,i)=>({update:{name:`${PROJ}/invstats/m${i}`,fields:{i:{integerValue:String(i)},n:{integerValue:String(M.length)},at:{integerValue:t},s:{stringValue:s}}}}));
 for(const n of old)if(!writes.some(w=>w.update?.name===n))writes.push({delete:n});
 await fs(':commit',{method:'POST',body:JSON.stringify({writes})});
 console.log(`Copie invités : région ${st||'inconnue'}, ${Object.keys(c.p).length} chefs, ${M.length} morceaux.`)}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)await main();
