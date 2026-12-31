// Tests des règles de sécurité, sur l'émulateur Firestore (jamais sur la vraie base). Voir tests/README.md
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,getDoc,getDocs,setDoc,deleteDoc,collection,writeBatch,query,where} from 'firebase/firestore';
import {readFileSync} from 'node:fs';import {test,before,beforeEach,after} from 'node:test';
const env=await initializeTestEnvironment({projectId:'demo-regles',firestore:{host:'127.0.0.1',port:8080,rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const db=u=>(u?env.authenticatedContext(u):env.unauthenticatedContext()).firestore();
const yes=assertSucceeds,no=assertFails,now=()=>Date.now();
const acc=(uid,name,st='ok',mid='')=>({uid,name,mid,st,at:1});
const PROF={dep:'f2p',fc:'FC5',gen:8,pw:320.5},ESP=()=>({v:1,at:now(),prof:PROF}),REP=(eid,name)=>({eid,name,at:now(),ev:{}});
const CODE='ABCDEFGH23';
beforeEach(async()=>{await env.clearFirestore();await env.withSecurityRulesDisabled(async c=>{const d=c.firestore(),S=(p,v)=>setDoc(doc(d,p),v);
 await Promise.all([S('meta/init',{at:1}),S('meta/lock',{on:true}),
 S('acces/a1',acc('a1','Alice')),S('acces/a2',acc('a2','Alice')),S('acces/b1',acc('b1','Bob')),S('acces/w1',acc('w1','Attente','attente')),S('acces/n1',acc('n1','Refus','non')),
 S('keys/C1',{oid:'oA',role:'chef'}),S('keys/C2',{oid:'oR',role:'r4'}),
 S('officers/oA',{id:'oA',name:'Admin',role:'chef',active:true}),S('officers/oR',{id:'oR',name:'Ruth',role:'r4',active:true}),
 S('sessions/adm',{code:'C1',oid:'oA',role:'chef'}),S('sessions/r1',{code:'C2',oid:'oR',role:'r4'}),S('sessions/r2',{code:'C2',oid:'oR',role:'r4'}),
 S('members/m1',{id:'m1',name:'Alice'}),S('events/e1',{id:'e1'}),
 S('espliens/a1',{eid:'a1',at:1}),S('espaces/a1',{v:1,at:1,prof:PROF}),S('esprep/a1',{eid:'a1',name:'Alice',at:1,ev:{}})])})});
after(()=>env.cleanup());
const open=(u,name)=>{const b=writeBatch(db(u));b.set(doc(db(u),'espliens/'+u),{eid:u,at:now()});return b};
// ----- l'existant ne change pas -----
test('existant : membre validé lit le QG, visiteur et refusé non',async()=>{await yes(getDoc(doc(db('a1'),'members/m1')));await yes(getDocs(collection(db('a1'),'events')));for(const u of [null,'x','w1','n1'])await no(getDoc(doc(db(u),'members/m1')))});
test("existant : demande d'accès et session par code",async()=>{await yes(setDoc(doc(db('new'),'acces/new'),acc('new','Nouveau','attente')));await no(setDoc(doc(db('new2'),'acces/new2'),acc('new2','Triche','ok')));await yes(setDoc(doc(db('z'),'sessions/z'),{code:'C2',oid:'oR',role:'r4',at:1}));await no(setDoc(doc(db('z'),'sessions/z'),{code:'C2',oid:'oR',role:'chef',at:1}));await yes(setDoc(doc(db('r1'),'acces/w1'),{st:'ok',by:'o_oR',dt:1},{merge:true}))});
test('existant : membre ne modifie ni les membres ni le planning',async()=>{await no(setDoc(doc(db('a1'),'members/m1'),{id:'m1',name:'x'}));await no(setDoc(doc(db('a1'),'events/e1'),{id:'e1'}));await yes(setDoc(doc(db('r1'),'events/e1'),{id:'e1'}))});
// ----- espaces -----
test('espace : le joueur lit et modifie le sien',async()=>{await yes(getDoc(doc(db('a1'),'espaces/a1')));await yes(setDoc(doc(db('a1'),'espaces/a1'),ESP()))});
test("espace : personne d'autre ne le lit ni ne le modifie",async()=>{for(const u of [null,'x','b1','a2','w1','n1','r1','adm']){await no(getDoc(doc(db(u),'espaces/a1')));await no(setDoc(doc(db(u),'espaces/a1'),ESP()));await no(getDocs(collection(db(u),'espaces')))}});
test("espace : suppression par le joueur ou l'Admin seulement",async()=>{for(const u of [null,'b1','a2','r1'])await no(deleteDoc(doc(db(u),'espaces/a1')));await yes(deleteDoc(doc(db('a1'),'espaces/a1')))});
test('espace : première ouverture en un envoi',async()=>{const d=db('b1'),b=writeBatch(d);b.set(doc(d,'espliens/b1'),{eid:'b1',at:now()});b.set(doc(d,'espaces/b1'),ESP());b.set(doc(d,'esprep/b1'),REP('b1','Bob'));await yes(b.commit());await yes(getDoc(doc(d,'espaces/b1')))});
test('espace : refusé sans accès validé',async()=>{for(const u of ['w1','n1','x']){const d=db(u),b=writeBatch(d);b.set(doc(d,'espliens/'+u),{eid:u,at:now()});b.set(doc(d,'espaces/'+u),ESP());await no(b.commit())}});
test("espace : accès retiré, l'espace se ferme",async()=>{await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),'acces/a1'),acc('a1','Alice','non')));await no(getDoc(doc(db('a1'),'espaces/a1')));await no(setDoc(doc(db('a1'),'espaces/a1'),ESP()))});
test('espace : forme des données contrôlée',async()=>{const d=db('a1'),r=doc(d,'espaces/a1');await no(setDoc(r,{...ESP(),x:1}));await no(setDoc(r,{...ESP(),prof:{...PROF,x:1}}));await no(setDoc(r,{...ESP(),prof:{...PROF,pw:'1'}}));await no(setDoc(r,{...ESP(),prof:{...PROF,fc:'x'.repeat(9)}}));await no(setDoc(r,{...ESP(),prof:'x'}))});
test('héros : ajoutés sans toucher au profil, et le profil sans toucher aux héros',async()=>{const d=db('a1'),r=doc(d,'espaces/a1');await yes(setDoc(r,{v:1,at:now(),her:{gwen:'1,80,24,12,555,543',smith:'0,,,,xx,xx'}},{merge:true}));await yes(setDoc(r,{v:1,at:now(),her:{gwen:'1,80,30,0,555,555'}},{merge:true}));await yes(setDoc(r,{v:1,at:now(),prof:{gen:9}},{mergeFields:['v','at','prof']}));const x=(await getDoc(r)).data();if(x.her.gwen!=='1,80,30,0,555,555'||!x.her.smith||x.prof.gen!==9||x.prof.dep)throw Error(JSON.stringify(x))});
test('héros : forme contrôlée',async()=>{const r=doc(db('a1'),'espaces/a1'),h=x=>setDoc(r,{...ESP(),her:x});await yes(h({}));await yes(h({gwen:'1,80,30,0,555,555,10'}));for(const x of ['x',{gwen:'1,80,30,0,555,555,100'},{gwen:1},{gwen:{a:1}},{gwen:'2,80,30,0,555,555'},{gwen:'1,80,30,0,559,555'},{gwen:'1,80'},{gwen:'1,80,30,0,555,555;'+'a'.repeat(50)},{'Gwen!':'1,80,30,0,555,555'},Object.fromEntries(Array.from({length:151},(_,i)=>['a'+String.fromCharCode(97+i%26,97+(i/26|0)),'0,,,,,']))])await no(h(x));await yes(h(Object.fromEntries(Array.from({length:120},(_,i)=>['a'+String.fromCharCode(97+i%26,97+(i/26|0)),'1,80,30,9999,5555,5555']))))});
test('héros : un autre joueur ou un officier ne les lit ni ne les change',async()=>{for(const u of [null,'x','b1','a2','w1','r1','adm']){await no(setDoc(doc(db(u),'espaces/a1'),{v:1,at:now(),her:{gwen:'1,80,30,0,555,555'}},{merge:true}));await no(getDoc(doc(db(u),'espaces/a1')))}});
test('équipement : enregistré à part, forme contrôlée',async()=>{const r=doc(db('a1'),'espaces/a1'),m=x=>setDoc(r,{v:1,at:now(),equ:x},{merge:true}),h=x=>setDoc(r,{...ESP(),equ:x});await yes(m({c0:'50,18,18,17',hl3:'3,99,12'}));await yes(m({c1:',,,'}));const x=(await getDoc(r)).data();if(x.equ.c0!=='50,18,18,17'||x.prof.dep!=='f2p')throw Error(JSON.stringify(x));for(const x of ['x',{c6:'1,1,1,1'},{hx0:'1,1,1'},{c0:1},{c0:'a,1,1,1'},{c0:'1,1'},{c0:'1000,1,1,1'},{c0:'1,1,1,1,1'}])await no(h(x));for(const u of ['b1','a2','r1','adm'])await no(setDoc(doc(db(u),'espaces/a1'),{v:1,at:now(),equ:{c0:'1,1,1,1'}},{merge:true}))});
test('animaux et experts : enregistrés à part, forme contrôlée',async()=>{const r=doc(db('a1'),'espaces/a1'),m=x=>setDoc(r,{v:1,at:now(),...x},{merge:true});
 await yes(m({ani:{hyene:'50,4',cameleon:'0,',loup:','},exp:{romulus:'1,70,9,12,15,13',justus:'0,,,,,',agnes:',,,,,'}}));const x=(await getDoc(r)).data();if(x.ani.hyene!=='50,4'||x.prof.dep!=='f2p')throw Error(JSON.stringify(x));
 for(const y of [{ani:'x'},{ani:{hyene:5}},{ani:{hyene:'50'}},{ani:{hyene:'5000,1'}},{ani:{H1:'5,1'}},{exp:{romulus:'2,70,9,12,15,13'}},{exp:{romulus:'1,70,9,12,15'}},{exp:{romulus:'1,a,9,12,15,13'}},{autre:{}}])await no(m(y));
 for(const u of ['b1','a2','r1','adm'])await no(setDoc(doc(db(u),'espaces/a1'),{v:1,at:now(),ani:{hyene:'1,'}},{merge:true}))});
// ----- stats relevées -----
const INFO=()=>env.withSecurityRulesDisabled(async c=>{for(const g of ['11111111','22222222'])await setDoc(doc(c.firestore(),'espinfo/'+g),{at:1,s:'{}'})});
const lie=(u,to,gid,x={})=>setDoc(doc(db(u),'espids/'+to),{gid,at:now(),by:u==='adm'?'o_oA':'o_oR',...x});
test('stats relevées : le joueur ne lit que les siennes, avec un ID confirmé',async()=>{await INFO();const g=(u,i)=>getDoc(doc(db(u),'espinfo/'+i));await no(g('a1','11111111'));await yes(lie('r1','a1','11111111'));await yes(g('a1','11111111'));await no(g('a1','22222222'));
 for(const u of [null,'x','b1','a2','w1','n1'])await no(g(u,'11111111'));for(const u of ['a1','r1','adm'])await no(getDocs(collection(db(u),'espinfo')));for(const u of ['a1','r1','adm'])await no(setDoc(doc(db(u),'espinfo/11111111'),{at:2,s:'{}'}));
 await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),'acces/a1'),acc('a1','Alice','non')));await no(g('a1','11111111'))});
test("ID confirmé : par un officier seulement, l'ID tapé par le joueur n'ouvre rien",async()=>{await INFO();
 for(const u of ['a1','b1',null])await no(setDoc(doc(db(u),'espids/a1'),{gid:'11111111',at:now(),by:'o_oR'}));await yes(setDoc(doc(db('a1'),'acces/a1'),{mid:'11111111'},{merge:true}));await no(getDoc(doc(db('a1'),'espinfo/11111111')));
 await no(lie('r1','w1','11111111'));await no(lie('r1','a1','abc'));await no(lie('r1','a1','11111111',{by:'o_oA'}));await no(lie('r1','a1','11111111',{x:1}));await yes(lie('r1','a1','11111111'));await yes(getDoc(doc(db('a1'),'espids/a1')));await no(getDoc(doc(db('b1'),'espids/a1')));await no(getDocs(collection(db('a1'),'espids')));await no(setDoc(doc(db('a1'),'espids/a1'),{gid:'22222222'},{merge:true}))});
// ----- liens -----
test("lien : impossible de se lier à l'espace d'un autre",async()=>{for(const u of ['b1','a2','r1'])await no(setDoc(doc(db(u),'espliens/'+u),{eid:'a1',at:now()}));await no(setDoc(doc(db('r1'),'espliens/o_oR'),{eid:'a1',at:now()}));await no(setDoc(doc(db('b1'),'espliens/a1'),{eid:'b1',at:now()}));await no(getDoc(doc(db('b1'),'espliens/a1')));await no(getDocs(collection(db('r1'),'espliens')))});
test('officier : son code retrouve son espace sur un autre appareil, pas un collègue',async()=>{const d=db('r1'),b=writeBatch(d);b.set(doc(d,'espliens/r1'),{eid:'r1',at:now()});b.set(doc(d,'espliens/o_oR'),{eid:'r1',at:now()});b.set(doc(d,'espaces/r1'),ESP());b.set(doc(d,'esprep/r1'),REP('r1','Ruth'));await yes(b.commit());await yes(getDoc(doc(db('r2'),'espaces/r1')));await yes(setDoc(doc(db('r2'),'espaces/r1'),ESP()));await no(getDoc(doc(db('adm'),'espaces/r1')));await no(getDoc(doc(db('a1'),'espaces/r1')))});
// ----- code d'association -----
const mk=(exp=now()+6e5)=>setDoc(doc(db('a1'),'espcodes/'+CODE),{eid:'a1',exp});
const use=(u,code=CODE,eid='a1',del=true)=>{const d=db(u),b=writeBatch(d);b.set(doc(d,'espliens/'+u),{eid,at:now(),code});if(del)b.delete(doc(d,'espcodes/'+code));return b.commit()};
test('code : ouvre le même espace, une seule fois',async()=>{await yes(mk());await yes(use('a2'));await yes(getDoc(doc(db('a2'),'espaces/a1')));await no(use('b1'))});
test('code : doit être consommé, exact, et pour un joueur validé',async()=>{await yes(mk());await no(use('a2',CODE,'a1',false));await no(use('a2','ZZZZZZZZ22'));await no(use('a2',CODE,'b1'));await no(use('w1'));await no(use('x'))});
test('code : expiré refusé, durée limitée',async()=>{await yes(mk(now()-1000));await no(use("a2"))});
test("code : durée trop longue, espace d'un autre, liste",async()=>{await no(mk(now()+36e5));await no(setDoc(doc(db('b1'),'espcodes/'+CODE),{eid:'a1',exp:now()+6e5}));await yes(mk());for(const u of ['a1','b1','r1','adm'])await no(getDocs(collection(db(u),'espcodes')));await no(getDoc(doc(db('w1'),'espcodes/'+CODE)));await no(setDoc(doc(db('a1'),'espcodes/'+CODE),{eid:'a1',exp:now()+5e5}))});
// ----- dépannage -----
const fix=(u,uid,log,extra={})=>{const d=db(u),b=writeBatch(d),id='L'+Math.random().toString(36).slice(2);b.set(doc(d,'espliens/'+uid),{eid:'a1',at:now(),by:u==='adm'?'o_oA':'o_oR',log:id,...extra});if(log)b.set(doc(d,'log/'+id),{id,t:now(),by:u==='adm'?'o_oA':'o_oR',col:'espliens',doc:uid,op:'lien',txt:'x'});return b.commit()};
test('dépannage : Admin seulement, avec une ligne au journal',async()=>{await no(fix('adm','a2',false));await no(fix('r1','a2',true));await no(fix('adm','a2',true,{eid:'zz'}));await yes(fix('adm','a2',true));await yes(getDoc(doc(db('a2'),'espaces/a1')))});
// ----- résumé -----
test('résumé : officiers et joueur seulement, pseudo non falsifiable',async()=>{await yes(getDocs(collection(db('r1'),'esprep')));for(const u of [null,'b1','w1']){await no(getDoc(doc(db(u),'esprep/a1')));await no(getDocs(collection(db(u),'esprep')))}await yes(setDoc(doc(db('a1'),'esprep/a1'),REP('a1','Alice')));await no(setDoc(doc(db('a1'),'esprep/a1'),REP('a1','Bob')));await no(setDoc(doc(db('b1'),'esprep/a1'),REP('a1','Bob')));await no(setDoc(doc(db('a1'),'esprep/a1'),{...REP('a1','Alice'),prof:PROF}))});
// ----- historique des connexions -----
const AIDE=()=>env.withSecurityRulesDisabled(async c=>{const d=c.firestore();await setDoc(doc(d,'keys/C3'),{oid:'oS',role:'aide'});await setDoc(doc(d,'officers/oS'),{id:'oS',name:'Sam',role:'aide',active:true});await setDoc(doc(d,'sessions/aid'),{code:'C3',oid:'oS',role:'aide'});await setDoc(doc(d,'keys/C4'),{oid:'oK',role:'ca'});await setDoc(doc(d,'officers/oK'),{id:'oK',name:'Kim',role:'ca',active:true});await setDoc(doc(d,'sessions/ca'),{code:'C4',oid:'oK',role:'ca'});await setDoc(doc(d,'connex/v0'),{id:'v0',uid:'a1',s:1,at:2})});
const CX=(uid,x={})=>({id:'v1',uid,n:'',st:'',o:'',r:'',s:now()-1000,at:now(),pg:['planning'],sys:'Android',nav:'Chrome',app:false,lg:'fr',...x});
const cx=(u,d)=>setDoc(doc(db(u),'connex/v1'),d);
test("connexions : l'Admin seul lit et efface",async()=>{await AIDE();for(const u of [null,'x','a1','w1','r1','ca','aid']){await no(getDoc(doc(db(u),'connex/v0')));await no(getDocs(collection(db(u),'connex')));await no(deleteDoc(doc(db(u),'connex/v0')))}
 await yes(getDocs(collection(db('adm'),'connex')));await yes(deleteDoc(doc(db('adm'),'connex/v0')))});
test('connexions : chacun écrit sa visite, sous son vrai nom',async()=>{await AIDE();const A={n:'Alice',st:'ok'};const d=CX('a1',A);await yes(cx('a1',d));await yes(cx('a1',{...d,at:now(),pg:['planning','membres']}));
 for(const x of [{n:'Bob'},{n:''},{st:'attente'},{o:'Admin',r:'chef'},{uid:'b1'},{s:d.s-5},{z:1},{pg:'x'},{sys:'x'.repeat(21)}])await no(cx('a1',{...d,...x}));
 await no(cx('b1',CX('b1',{n:'Bob',st:'ok',s:d.s})));await no(cx(null,CX('')))});
test("connexions : officiers, demande en attente, visiteur sans demande",async()=>{await AIDE();const w=(u,x)=>setDoc(doc(db(u),'connex/v-'+u),{...CX(u,x),id:'v-'+u});
 await yes(w('r1',{o:'Ruth',r:'r4'}));await yes(w('aid',{o:'Sam',r:'aide'}));await yes(w('adm',{o:'Admin',r:'chef'}));await yes(w('w1',{n:'Attente',st:'attente'}));await yes(w('x',{}));await no(w('ca',{}))});
test("Aide admin : ne peut pas se donner l'accès de l'Admin",async()=>{await AIDE();const d=db('aid'),S=(p,v)=>setDoc(doc(d,p),v);
 await no(S('keys/N1',{oid:'oA',role:'chef'}));await no(S('keys/N1',{oid:'oA',role:'aide'}));await no(S('keys/N1',{oid:'oS',role:'chef'}));await no(S('officers/oN',{id:'oN',name:'N',role:'chef',active:true}));await no(S('officers/oN',{id:'oN',name:'N',active:true}));await no(setDoc(doc(d,'officers/oS'),{role:'chef'},{merge:true}));
 for(const [r,i] of [['r4',1],['ca',2],['aide',3]]){await yes(S('officers/n'+i,{id:'n'+i,name:'N',role:r,active:true}));await yes(S('keys/K'+i,{oid:'n'+i,role:r}))}
 const m=db('adm');await yes(setDoc(doc(m,'officers/nA'),{id:'nA',name:'N',role:'r4',active:true}));await yes(setDoc(doc(m,'keys/KA'),{oid:'nA',role:'r4'}))});
test("présence en direct : l'Admin seul lit, chacun écrit",async()=>{await AIDE();const P={id:'v9',n:'',o:'',r:'',p:'planning',m:true,at:now()};await yes(setDoc(doc(db('a1'),'presence/v9'),P));for(const u of [null,'a1','r1','ca','aid']){await no(getDocs(collection(db(u),'presence')));await no(getDoc(doc(db(u),'presence/v9')))}await yes(getDocs(collection(db('adm'),'presence')))});
