// Mon Espace Sparta : lecture et écriture des données privées du joueur.
// Le contrôle réel est dans firestore.rules : un espace ne s'ouvre qu'aux appareils qui y sont liés (espliens), et au code de l'officier.
// L'ID de jeu et le pseudo sont tapés par le joueur : ils ne servent jamais à trouver un espace.
window.ESPDB=(()=>{
const FB=window.__FB,{F,fs}=FB,D=p=>F.doc(fs,p),V=1;
let st=null;// {eid,data,uidLink,offLink,gid,info}
const uid=()=>FB.uid(),off=()=>FB.who?'o_'+FB.who.oid:null;
const acc=()=>window.__ACC&&window.__ACC.my;
const okAcc=()=>{const a=acc();return !!a&&a.st==='ok'};
const allowed=()=>!!uid()&&(okAcc()||!!FB.who);
const name=()=>okAcc()?acc().name:FB.who?FB.who.name:'';
const link=async id=>{const s=await F.getDoc(D('espliens/'+id));return s.exists()?s.data().eid:null};
// Hors ligne, Firestore garde l'écriture en attente et ne répond pas : on le dit au lieu de bloquer le bouton
const wait=p=>{let t;return Promise.race([p.then(()=>'ok'),new Promise(r=>{t=setTimeout(()=>r('attente'),8000)})]).finally(()=>clearTimeout(t))};
// Stats relevées du joueur : son ID est confirmé par un officier (espids), jamais pris dans ce que le joueur a tapé. Un officier est relié à sa fiche de membre.
async function releve(){try{let gid=null;if(FB.who&&FB.who.mid){const m=await F.getDoc(D('members/'+FB.who.mid));gid=m.exists()&&String(m.data().pid||'')||null}
  if(!gid){const s=await F.getDoc(D('espids/'+uid()));gid=s.exists()?s.data().gid:null}if(!/^\d{6,12}$/.test(gid||''))return{gid:null,info:null};
  const i=await F.getDoc(D('espinfo/'+gid));return{gid,info:i.exists()?{...JSON.parse(i.data().s),gid,le:i.data().at}:null}}catch(x){console.warn('relevé',x);return{gid:null,info:null}}}
async function load(){
 if(!allowed())return st=null;
 const u=await link(uid()),o=off()?await link(off()):null,eid=u||o;
 st={eid,uidLink:u,offLink:o,data:null,...await releve()};
 if(!eid)return st;
 const s=await F.getDoc(D('espaces/'+eid));st.data=s.exists()?s.data():null;
 // Officier : son code ouvre ensuite le même espace sur ses autres appareils
 if(u&&off()&&!o)try{await wait(F.setDoc(D('espliens/'+off()),{eid,at:Date.now()}));st.offLink=eid}catch{}
 return st}
// Le relevé du jour peut arriver pendant que la page est ouverte : on le relit quand le joueur demande une mise à jour
async function relire(){if(!st)return;const r=await releve();if(r.gid||!st.gid)Object.assign(st,r)}
// Ce que les officiers voient : prêt ou pas prêt, jamais le contenu
const PRET=['dep','fc','pw','gen'],ev=d=>({profil:PRET.every(k=>d.prof&&d.prof[k]!==undefined),heros:!!(window.ESPHER&&ESPHER.pret()),equip:!!(window.ESPEQU&&ESPEQU.pret()),anim:!!(window.ESPANI&&ESPANI.pret()),exper:!!(window.ESPEXP&&ESPEXP.pret())});
async function save(prof){
 const at=Date.now(),b=F.writeBatch(fs);let eid=st&&st.eid;
 if(!eid){eid=uid();b.set(D('espliens/'+eid),{eid,at});if(off())b.set(D('espliens/'+off()),{eid,at})}
 const data={...(st&&st.data),v:V,at,prof};
 // Seul le profil est remplacé : les héros déjà enregistrés restent
 b.set(D('espaces/'+eid),{v:V,at,prof},{mergeFields:['v','at','prof']});
 b.set(D('esprep/'+eid),{eid,name:name(),at,ev:ev(data)});
 const r=await wait(b.commit());
 st={...st,eid,uidLink:st&&st.uidLink||(st&&st.eid?null:eid),offLink:st&&st.offLink||(off()?eid:null),data};return r}
// Saisie au fil de l'eau (héros, équipement...) : put() garde le changement, puis un seul envoi part pour plusieurs changements.
// Seules les clés modifiées partent : un autre appareil peut en modifier d'autres en même temps.
let att={},timer=0,sending=false,etat='';
const reste=()=>Object.keys(att).length>0;
const dit=t=>{etat=t;for(const m of document.querySelectorAll('[data-ehm]'))m.textContent=t};
const plus=ms=>{clearTimeout(timer);timer=setTimeout(envoi,ms)};
function put(part,k,v){st.data[part]={...st.data[part],[k]:v};(att[part]||(att[part]={}))[k]=v;dit('Enregistrement…');plus(2500)}
async function envoi(){clearTimeout(timer);if(sending||!reste()||!st||!st.eid)return;sending=true;const chg=att,eid=st.eid,at=Date.now();att={};
 try{const b=F.writeBatch(fs);st.data.at=at;b.set(D('espaces/'+eid),{v:V,at,...chg},{merge:true});b.set(D('esprep/'+eid),{eid,name:name(),at,ev:ev(st.data)});
  dit(await wait(b.commit())==='ok'?'Tout est enregistré.':'Pas de réseau : tes changements sont gardés sur cet appareil et partiront dès le retour du réseau.')}
 catch(x){console.warn('espace',x);if(st&&st.eid===eid){for(const p in chg)att[p]={...chg[p],...att[p]};dit("L'envoi a échoué. Nouvel essai dans une minute.");plus(6e4)}}
 finally{sending=false;if(reste()&&etat!=="L'envoi a échoué. Nouvel essai dans une minute."){dit('Enregistrement…');plus(1500)}}}
const vide=()=>{clearTimeout(timer);att={};etat=''};
document.addEventListener('visibilitychange',()=>{if(document.hidden)envoi()});
addEventListener('beforeunload',e=>{if(reste()){envoi();e.preventDefault()}});
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// Le code porte le pseudo de l'appareil qui le crée : le nouvel appareil n'attend pas une nouvelle validation (voir espcodes dans firestore.rules)
async function newCode(){const code=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>AB[b%32]).join(''),exp=Date.now()+6e5,m=okAcc()?acc().mid||'':'',d={eid:st.eid,exp,n:name(),m};
 try{const i=await F.getDoc(D('espids/'+uid()));if(i.exists())d.g=i.data().gid}catch{}
 await F.setDoc(D('espcodes/'+code),d);return{code,exp}}
const clean=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
// Ce que dit un code encore valable, ou null. Un appareil inconnu reçoit d'abord son identifiant anonyme, comme pour une demande d'accès
async function voir(raw){const code=clean(raw);if(code.length!==10)return null;if(!uid())await F.signInAnonymously(FB.auth);
 const s=await F.getDoc(D('espcodes/'+code));return s.exists()&&s.data().exp>Date.now()?{...s.data(),code}:null}
// Renvoie 'ok', 'faux' (code inconnu, expiré ou déjà utilisé), 'deja' (cet appareil ouvre déjà cet espace), 'refus' (accès refusé par un officier) ou 'valide' (code sans pseudo : il faut d'abord l'accès)
async function join(raw){
 const c=await voir(raw);if(!c)return'faux';
 const {eid,code}=c;if(st&&st.eid===eid)return'deja';
 const at=Date.now(),b=F.writeBatch(fs),a=await F.getDoc(D('acces/'+uid())),ouvert=a.exists()&&a.data().st==='ok';
 if(!ouvert&&!FB.who){if(a.exists()&&a.data().st==='non')return'refus';if(!c.n)return'valide'}
 if(!ouvert&&c.n&&!(a.exists()&&a.data().st==='non'))b.set(D('acces/'+uid()),{uid:uid(),name:c.n,mid:c.m,st:'ok',at,by:'appareil',code});
 if(c.g&&!(await F.getDoc(D('espids/'+uid()))).exists())b.set(D('espids/'+uid()),{gid:c.g,at,by:'appareil',code});
 b.set(D('espliens/'+uid()),{eid,at,code});if(off())b.set(D('espliens/'+off()),{eid,at,code});
 b.delete(D('espcodes/'+code));
 // L'ancien espace créé sur cet appareil est remplacé (le joueur l'a confirmé)
 if(st&&st.eid===uid()){b.delete(D('espaces/'+uid()));b.delete(D('esprep/'+uid()))}
 await b.commit();if(allowed())await load();return'ok'}
async function wipe(){const b=F.writeBatch(fs),e=st.eid;b.delete(D('espaces/'+e));b.delete(D('esprep/'+e));
 if(st.uidLink)b.delete(D('espliens/'+uid()));if(st.offLink===e&&off())b.delete(D('espliens/'+off()));await b.commit();st={...st,eid:null,uidLink:null,offLink:null,data:null}}
// Dépannage (Admin et Aide admin) : rattacher un appareil validé à un espace, avec une ligne au journal
async function rescueList(){const docs=async c=>(await F.getDocs(F.collection(fs,c))).docs.map(d=>({...d.data(),id:d.id}));
 const [sp,ac]=await Promise.all([docs('esprep'),docs('acces')]);
 return{sp:sp.sort((a,b)=>String(a.name).localeCompare(String(b.name))),ac:ac.filter(a=>a.st==='ok').sort((a,b)=>(b.at||0)-(a.at||0))}}
async function rescue(eid,to,txt){const t=Date.now(),id=t+'_'+Math.random().toString(36).slice(2,7),b=F.writeBatch(fs);
 b.set(D('espliens/'+to),{eid,at:t,by:off(),log:id});b.set(D('log/'+id),{id,t,by:off(),col:'espliens',doc:to,op:'lien',txt:String(txt).slice(0,140)});await b.commit()}
// Officiers : confirmer l'ID de jeu d'un appareil validé, pour qu'il voie ses propres stats relevées
async function idList(){const docs=async c=>(await F.getDocs(F.collection(fs,c))).docs.map(d=>({...d.data(),id:d.id}));const [ac,ids]=await Promise.all([docs('acces'),docs('espids')]),deja=new Set(ids.map(x=>x.id));
 return ac.filter(a=>a.st==='ok'&&!deja.has(a.id)).sort((a,b)=>String(a.name).localeCompare(String(b.name)))}
async function idOk(to,gid,txt){const t=Date.now(),id=t+'_'+Math.random().toString(36).slice(2,7),b=F.writeBatch(fs);
 b.set(D('espids/'+to),{gid,at:t,by:off()});b.set(D('log/'+id),{id,t,by:off(),col:'espids',doc:to,op:'lien',txt:String(txt).slice(0,140)});await b.commit()}
return{load,relire,idList,idOk,save,put,envoi,vide,get etat(){return etat},newCode,voir,join,wipe,rescueList,rescue,allowed,name,acc,get st(){return st}}})();
