// Pont entre le site et Firebase : remplace window.claude pour la version GitHub.
(function(){
const F=window.FBX;const app=F.initializeApp(window.__FBCFG);const fs=F.initializeFirestore(app,{});const auth=F.getAuth(app);
let who=null;// {role,oid,name,mid}
const strip=o=>{const r={...o};delete r._del;delete r._t;return r};
const wrapQ=q=>({docs:q.docs.filter(d=>!d.data()._del).map(d=>({id:d.id,data:()=>strip(d.data())}))});
const DB={
 collection:c=>({onSnapshot:(cb,err)=>F.onSnapshot(F.collection(fs,c),q=>cb(wrapQ(q)),e=>err&&err(e)),get:async()=>wrapQ(await F.getDocs(F.collection(fs,c)))}),
 doc:p=>{const r=F.doc(fs,p);return{
  get:async()=>{const s=await F.getDoc(r);const d=s.exists()?s.data():null;return{exists:!!d&&!d._del,data:()=>d&&strip(d)}},
  set:async v=>F.setDoc(r,{...v,_t:Date.now()}),
  update:async v=>F.setDoc(r,{...v,_t:Date.now()},{merge:true}),
  delete:async()=>F.setDoc(r,{_del:true,_t:Date.now()})}}};
async function loadWho(u){who=null;if(!u)return null;try{const s=await F.getDoc(F.doc(fs,'sessions/'+u.uid));if(!s.exists())return null;const se=s.data();const o=await F.getDoc(F.doc(fs,'officers/'+se.oid));if(!o.exists()||!o.data().active)return null;who={role:se.role,oid:se.oid,...strip(o.data())};return who}catch{return null}}
const ready=new Promise(res=>{const un=F.onAuthStateChanged(auth,async u=>{un();await loadWho(u);res()})});
const USER={isOwner:async()=>{await ready;return who?.role==='chef'},canEdit:async()=>{await ready;return who?.role==='chef'},can:async n=>{await ready;return n==='data.write'?!!who:false},
 me:async()=>{await ready;return{id:who?'o_'+who.oid:null,name:who?.name||'',avatarUrl:'',color:'#ff9b4a',email:null,isOwner:who?.role==='chef',canEdit:who?.role==='chef'}},
 id:async()=>{await ready;return who?'o_'+who.oid:null},profiles:async ids=>Object.fromEntries([].concat(ids).map(i=>[i,{id:i,name:'',avatarUrl:'',isMe:false,guest:false,roles:null}]))};
const DL={save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}};
window.__FB={fs,F,auth,ready,get who(){return who},
 uid:()=>auth.currentUser?auth.currentUser.uid:null,
 reqAccess:async(name,mid)=>{const u=auth.currentUser||(await F.signInAnonymously(auth)).user;await F.setDoc(F.doc(fs,'acces/'+u.uid),{uid:u.uid,name:String(name).slice(0,40),mid:String(mid||'').slice(0,40),st:'attente',at:Date.now()});return u.uid},
 myAccess:async()=>{await ready;const u=auth.currentUser;if(!u)return null;try{const s=await F.getDoc(F.doc(fs,'acces/'+u.uid));return s.exists()?s.data():null}catch{return null}},
 setAccess:async(uid,st,name)=>{await F.setDoc(F.doc(fs,'acces/'+uid),{st,by:who?'o_'+who.oid:'',dt:Date.now()},{merge:true});
  // Journal : qui a validé, refusé ou retiré l'accès de quel joueur
  if(who)try{const t=Date.now(),id=t+'_'+Math.random().toString(36).slice(2,7);await F.setDoc(F.doc(fs,'log/'+id),{id,t,by:'o_'+who.oid,col:'acces',doc:uid,op:st==='ok'?'ok':'non',txt:String((st==='ok'?'Accès validé : ':st==='non'?'Accès refusé ou retiré : ':'Accès remis en attente : ')+(name||uid)).slice(0,140)})}catch{}},
 setLock:async on=>F.setDoc(F.doc(fs,'meta/lock'),{on:!!on,by:who?'o_'+who.oid:'',at:Date.now()}),
 login:async code=>{code=String(code||'').trim();if(!code)return null;let k;try{k=await F.getDoc(F.doc(fs,'keys/'+code))}catch{return null}if(!k.exists())return null;const kd=k.data();
  const cred=auth.currentUser||(await F.signInAnonymously(auth)).user;await F.setDoc(F.doc(fs,'sessions/'+cred.uid),{code,oid:kd.oid,role:kd.role,at:Date.now()});return loadWho(cred)},
 logout:async()=>{try{if(auth.currentUser){await F.deleteDoc(F.doc(fs,'sessions/'+auth.currentUser.uid));await F.signOut(auth)}}catch{}location.reload()},
 newOfficer:async(name,mid,role)=>{const oid='o'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const code='SPARTA-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('').replace(/(...)(...)/,'$1-$2');
  await F.setDoc(F.doc(fs,'officers/'+oid),{id:oid,name,mid:mid||'',role:role||'r4',active:true,at:Date.now()});await F.setDoc(F.doc(fs,'keys/'+code),{oid,role:role||'r4'});return code},
 setActive:async(oid,active)=>F.setDoc(F.doc(fs,'officers/'+oid),{active,_t:Date.now()},{merge:true})};
window.claude={use:async k=>k==='db'?DB:k==='user'?USER:k==='downloads'?DL:null};
})();
