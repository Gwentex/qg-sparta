// Copie deux fois par jour les données partagées du QG dans la base (collection sauv), que l'Admin et l'Aide admin peuvent télécharger ou restaurer (page Admin).
// Rien n'est écrit dans ce dépôt ni dans les journaux : ils sont publics. Les espaces privés, les accès et les codes ne sont pas copiés.
const TOK=(process.env.FS_TOKEN||'').trim(),PROJ='projects/'+(process.env.FS_PROJET||'qg-sparta')+'/databases/(default)/documents',FS=(process.env.FS_BASE||'https://firestore.googleapis.com/v1')+'/'+PROJ;
const TAILLE=200000,GARDE=14,MINI=20;// un document est limité à 1 Mo ; 14 copies = 7 jours
// Même liste que BCOLS dans index.html
const COLS=['events','members','fonderie','fplan','bsign','bplan','slots','carte','recrues','shops','evtplan','fimg','intel','hist','histp'];
if(!TOK){console.error('FS_TOKEN absent : la connexion à Google a échoué.');process.exit(1)}
async function fs(path,opt={}){const r=await fetch(FS+path,{...opt,headers:{Authorization:'Bearer '+TOK,'Content-Type':'application/json'},signal:AbortSignal.timeout(60000)});
 if(r.status===404&&opt.absent)return null;if(!r.ok)throw new Error('Firestore HTTP '+r.status);return r.json()}
// Valeur Firestore -> valeur simple, comme le site la lit
const val=v=>{const [k,x]=Object.entries(v)[0];return k==='nullValue'?null:k==='integerValue'||k==='doubleValue'?Number(x):k==='mapValue'?objet(x.fields):k==='arrayValue'?(x.values||[]).map(val):x};
const objet=f=>Object.fromEntries(Object.entries(f||{}).map(([k,v])=>[k,val(v)]));
async function lire(col){const L=[];let p='';do{const r=await fs(`/${col}?pageSize=300${p?'&pageToken='+encodeURIComponent(p):''}`);
  for(const d of r.documents||[]){const {_del,_t,...data}=objet(d.fields);if(!_del)L.push({id:d.name.split('/').pop(),data})}p=r.nextPageToken}while(p);return L}
const ecrire=writes=>fs(':commit',{method:'POST',body:JSON.stringify({writes})});
const nom=id=>`${PROJ}/sauv/${id}`,ent=n=>({integerValue:String(n)});

const at=Date.now(),out={app:'qg-sparta',v:1,at:new Date(at).toISOString(),data:{}};
// Une collection illisible arrête tout : jamais de copie incomplète
for(const c of COLS)out.data[c]=await lire(c);
const nb=Object.values(out.data).reduce((a,b)=>a+b.length,0);
if(out.data.members.length<MINI)throw new Error(`Seulement ${out.data.members.length} membres lus : pas de copie, les anciennes sont gardées.`);
const car=[...JSON.stringify(out)],M=[];for(let i=0;i<car.length;i+=TAILLE)M.push(car.slice(i,i+TAILLE).join(''));
for(const [i,s] of M.entries())await ecrire([{update:{name:nom(at+'_'+i),fields:{s:{stringValue:s}}}}]);
// La copie n'entre dans la liste qu'une fois tous ses morceaux écrits ; les plus anciennes sortent en même temps
const idx=await fs('/sauv/index',{absent:true}),L=[{at,n:M.length,nb},...(idx?objet(idx.fields).list||[]:[])],garde=L.slice(0,GARDE);
await ecrire([{update:{name:nom('index'),fields:{list:{arrayValue:{values:garde.map(x=>({mapValue:{fields:{at:ent(x.at),n:ent(x.n),nb:ent(x.nb)}}}))}}}}}]);
// Efface aussi les morceaux d'une copie interrompue
const vus=new Set(garde.map(x=>String(x.at))),vieux=[];let p='';do{const r=await fs('/sauv?pageSize=300&mask.fieldPaths=at'+(p?'&pageToken='+encodeURIComponent(p):''));
 for(const d of r.documents||[]){const id=d.name.split('/').pop();if(id!=='index'&&!vus.has(id.split('_')[0]))vieux.push({delete:d.name})}p=r.nextPageToken}while(p);
if(vieux.length)await ecrire(vieux);
console.log(`Copie faite : ${nb} éléments, ${M.length} morceaux, ${garde.length} copies gardées.`);
