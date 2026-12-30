// Mon Espace Sparta : lecture et écriture des données privées du joueur.
// Le contrôle réel est dans firestore.rules : un espace ne s'ouvre qu'aux appareils qui y sont liés (espliens), et au code de l'officier.
// L'ID de jeu et le pseudo sont tapés par le joueur : ils ne servent jamais à trouver un espace.
window.ESPDB=(()=>{
const FB=window.__FB,{F,fs}=FB,D=p=>F.doc(fs,p),V=1;
let st=null;// {eid,data,uidLink,offLink}
const uid=()=>FB.uid(),off=()=>FB.who?'o_'+FB.who.oid:null;
const acc=()=>window.__ACC&&window.__ACC.my;
const okAcc=()=>{const a=acc();return !!a&&a.st==='ok'};
const allowed=()=>!!uid()&&(okAcc()||!!FB.who);
const name=()=>okAcc()?acc().name:FB.who?FB.who.name:'';
const link=async id=>{const s=await F.getDoc(D('espliens/'+id));return s.exists()?s.data().eid:null};
// Hors ligne, Firestore garde l'écriture en attente et ne répond pas : on le dit au lieu de bloquer le bouton
const wait=p=>{let t;return Promise.race([p.then(()=>'ok'),new Promise(r=>{t=setTimeout(()=>r('attente'),8000)})]).finally(()=>clearTimeout(t))};
async function load(){
 if(!allowed())return st=null;
 const u=await link(uid()),o=off()?await link(off()):null,eid=u||o;
 st={eid,uidLink:u,offLink:o,data:null};
 if(!eid)return st;
 const s=await F.getDoc(D('espaces/'+eid));st.data=s.exists()?s.data():null;
 // Officier : son code ouvre ensuite le même espace sur ses autres appareils
 if(u&&off()&&!o)try{await wait(F.setDoc(D('espliens/'+off()),{eid,at:Date.now()}));st.offLink=eid}catch{}
 return st}
// Ce que les officiers voient : prêt ou pas prêt, jamais le contenu
const PRET=['dep','fc','pw','gen'],ev=d=>({profil:PRET.every(k=>d.prof&&d.prof[k]!==undefined),heros:!!(window.ESPHER&&ESPHER.pret())});
async function save(prof){
 const at=Date.now(),b=F.writeBatch(fs);let eid=st&&st.eid;
 if(!eid){eid=uid();b.set(D('espliens/'+eid),{eid,at});if(off())b.set(D('espliens/'+off()),{eid,at})}
 const data={...(st&&st.data),v:V,at,prof};
 // Seul le profil est remplacé : les héros déjà enregistrés restent
 b.set(D('espaces/'+eid),{v:V,at,prof},{mergeFields:['v','at','prof']});
 b.set(D('esprep/'+eid),{eid,name:name(),at,ev:ev(data)});
 const r=await wait(b.commit());
 st={...st,eid,uidLink:st&&st.uidLink||(st&&st.eid?null:eid),offLink:st&&st.offLink||(off()?eid:null),data};return r}
// chg = {id du héros: texte} : seuls les héros modifiés partent, un autre appareil peut en modifier d'autres en même temps
async function saveHer(chg){const at=Date.now(),b=F.writeBatch(fs),eid=st.eid;st.data.at=at;
 b.set(D('espaces/'+eid),{v:V,at,her:chg},{merge:true});b.set(D('esprep/'+eid),{eid,name:name(),at,ev:ev(st.data)});
 return wait(b.commit())}
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
async function newCode(){const code=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>AB[b%32]).join(''),exp=Date.now()+6e5;
 await F.setDoc(D('espcodes/'+code),{eid:st.eid,exp});return{code,exp}}
const clean=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
// Renvoie 'ok', 'faux' (code inconnu, expiré ou déjà utilisé) ou 'deja' (cet appareil ouvre déjà cet espace)
async function join(raw){
 const code=clean(raw);if(code.length!==10)return'faux';
 const s=await F.getDoc(D('espcodes/'+code));if(!s.exists()||s.data().exp<Date.now())return'faux';
 const eid=s.data().eid;if(st&&st.eid===eid)return'deja';
 const at=Date.now(),b=F.writeBatch(fs);
 b.set(D('espliens/'+uid()),{eid,at,code});if(off())b.set(D('espliens/'+off()),{eid,at,code});
 b.delete(D('espcodes/'+code));
 // L'ancien espace créé sur cet appareil est remplacé (le joueur l'a confirmé)
 if(st&&st.eid===uid()){b.delete(D('espaces/'+uid()));b.delete(D('esprep/'+uid()))}
 await b.commit();await load();return'ok'}
async function wipe(){const b=F.writeBatch(fs),e=st.eid;b.delete(D('espaces/'+e));b.delete(D('esprep/'+e));
 if(st.uidLink)b.delete(D('espliens/'+uid()));if(st.offLink===e&&off())b.delete(D('espliens/'+off()));await b.commit();st={eid:null,uidLink:null,offLink:null,data:null}}
// Dépannage (Admin et Aide admin) : rattacher un appareil validé à un espace, avec une ligne au journal
async function rescueList(){const docs=async c=>(await F.getDocs(F.collection(fs,c))).docs.map(d=>({...d.data(),id:d.id}));
 const [sp,ac]=await Promise.all([docs('esprep'),docs('acces')]);
 return{sp:sp.sort((a,b)=>String(a.name).localeCompare(String(b.name))),ac:ac.filter(a=>a.st==='ok').sort((a,b)=>(b.at||0)-(a.at||0))}}
async function rescue(eid,to,txt){const t=Date.now(),id=t+'_'+Math.random().toString(36).slice(2,7),b=F.writeBatch(fs);
 b.set(D('espliens/'+to),{eid,at:t,by:off(),log:id});b.set(D('log/'+id),{id,t,by:off(),col:'espliens',doc:to,op:'lien',txt:String(txt).slice(0,140)});await b.commit()}
return{load,save,saveHer,newCode,join,wipe,rescueList,rescue,allowed,name,acc,get st(){return st}}})();
