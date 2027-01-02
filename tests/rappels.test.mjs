// Rappels Discord, sans réseau ni vraie base : node --test tests/rappels.test.mjs
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
import {tourne,calendrier} from '../.github/rappels.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),R=globalThis.QGRap,C=calendrier(html);
const U=s=>Date.parse(s+'Z'),URLH='https://discord.com/api/webhooks/1/abc';
function monde(t0,c={},P={}){let t=U(t0),ver=1;const doc={on:true,url:URLH,...c},M=[];
 const dort=[];let prevu=false;
 // Horloge commune : quand toutes les exécutions dorment, on saute au premier réveil
 const reveil=()=>{if(prevu)return;prevu=true;setImmediate(()=>setImmediate(()=>{prevu=false;dort.sort((x,y)=>x.a-y.a);const d=dort.shift();if(!d)return;t=Math.max(t,d.a);monde.apres?.(t,B);d.ok();if(dort.length)reveil()}))};
 const B={doc,panne:false,async reglages(){if(B.panne||B.lecture)throw Object.assign(new Error('HTTP 429'),{status:429});return {c:{...doc},v:String(ver)}},
  async planning(){return {cal:{},fplan:{},events:[],...P}},
  async ecrire(ch,v){if(B.panne)throw Object.assign(new Error('HTTP 429'),{status:429});if(v!==String(ver))throw Object.assign(new Error('conflit'),{status:400});Object.assign(doc,ch);return String(++ver)}};
 return {B,M,html,now:()=>t,dire(){},sleep:ms=>new Promise(ok=>{dort.push({a:t+ms,ok});reveil()}),envoie:async(u,b)=>{M.push([new Date(t).toISOString().slice(0,16),b])}}}

test('même planning que le site',()=>{const deb=html.indexOf('const wall='),occ=/function occ\([\s\S]*?\n\n/.exec(html)[0],auto=/function autoEvents\(\)\{[\s\S]*?\}\)\}/.exec(html)[0];
 const wall=html.slice(deb,html.indexOf('\n',deb)),y=html.indexOf('const ymd='),ymd=html.slice(y,html.indexOf('\n',y));
 for(const cal of [{hours:{},off:{},shift:0},{hours:{'a-ours1':'18:30','a-svs':'14:00'},off:{'a-fond1':true},shift:1}]){
  const x=vm.createContext({cal,AUTO:C.AUTO,CAL_W1:C.W1});
  const L=vm.runInContext(`const DAY=864e5;${wall}\n${ymd}\n${occ}\n${auto}\n(()=>{const a=Date.UTC(2027,0,1),b=Date.UTC(2027,3,1),o=[];for(const e of autoEvents())if(['ours','fonderie','canyon','svs'].includes(e.type))for(const t of occ({...e,dur:0},a,b))o.push(e.type+t);return o.sort().join()})()`,x);
  const N=R.evenements({...C,cal},U('2027-01-01T00:00'),U('2027-04-01T00:00')).map(e=>e.type+e.t).sort().join();assert.ok(N.length>500);assert.equal(N,L)}});
test('les deux pièges partent à l’heure exacte, sans mention',async()=>{const W=monde('2027-01-03T16:10');assert.equal(await tourne(W),2);
 assert.deepEqual(W.M.map(m=>m[0]),['2027-01-03T19:35','2027-01-03T21:35']);assert.match(W.M[0][1].content,/^🐻 \*\*Piège à Ours 1 à 20:05 UTC/);assert.deepEqual(W.M[0][1].allowed_mentions,{parse:[]})});
test('démarrage en retard : le rappel part encore avant le début, pas après',async()=>{let W=monde('2027-01-03T19:55');await tourne(W);assert.equal(W.M[0][0],'2027-01-03T19:55');
 W=monde('2027-01-03T20:06');await tourne(W);assert.deepEqual(W.M.map(m=>m[0]),['2027-01-03T21:35'])});
test('SvS : veille et 1 h avant, @everyone',async()=>{let W=monde('2027-01-01T11:00');await tourne(W);const v=W.M.find(m=>/@everyone/.test(m[1].content));assert.equal(v[0],'2027-01-01T12:00');assert.match(v[1].content,/^@everyone\n⚔️ \*\*SvS, bataille du château : samedi 2 janvier à 12:00 UTC/);
 W=monde('2027-01-02T09:30');await tourne(W);assert.equal(W.M.at(-1)[0],'2027-01-02T11:00');assert.deepEqual(W.M.at(-1)[1].allowed_mentions,{parse:['everyone']})});
test('deux exécutions ensemble : un seul message',async()=>{const W=monde('2027-01-03T19:36');await Promise.all([tourne(W),tourne(W)]);assert.equal(W.M.length,2);assert.equal(new Set(W.M.map(m=>m[1].content)).size,W.M.length)});
test('coupé, salon absent, ou événement décoché : rien',async()=>{for(const c of [{on:false},{url:''},{ours:{on:false}}]){const W=monde('2027-01-03T19:36',c);await tourne(W);assert.equal(W.M.length,0)}});
test('coupé pendant l’attente : rien',async()=>{const W=monde('2027-01-03T16:10');monde.apres=(t,B)=>{if(t>U('2027-01-03T18:00'))B.doc.on=false};await tourne(W);monde.apres=null;assert.equal(W.M.length,0)});
test('base en panne pendant l’attente : envoyé une fois, noté ensuite',async()=>{const W=monde('2027-01-03T16:10');monde.apres=(t,B)=>{B.panne=t>U('2027-01-03T18:00')&&t<U('2027-01-03T19:50')};await tourne(W);monde.apres=null;
 assert.equal(W.M.length,2);assert.match(W.B.doc.env,/ours_2027-01-03T20:05_avant/)});
test('limite de lectures atteinte le soir : les deux pièges partent quand même, une fois chacun',async()=>{const W=monde('2027-01-03T16:40');monde.apres=(t,B)=>{B.panne=t>U('2027-01-03T18:30')};
 const a=tourne(W),b=W.sleep(36e5).then(()=>tourne(W));await Promise.all([a,b]);monde.apres=null;assert.deepEqual(W.M.map(m=>m[0]),['2027-01-03T19:35','2027-01-03T21:35'])});
test('lectures refusées mais écritures acceptées : le rappel part une fois',async()=>{const W=monde('2027-01-03T16:40');monde.apres=(t,B)=>{B.lecture=t>U('2027-01-03T18:30')};
 await Promise.all([tourne(W),W.sleep(36e5).then(()=>tourne(W))]);monde.apres=null;assert.deepEqual(W.M.map(m=>m[0].slice(0,15)),['2027-01-03T19:3','2027-01-03T21:3'])});
test('exécution arrêtée brutalement : une autre reprend son rappel',async()=>{const W=monde('2027-01-03T18:00',{bail:JSON.stringify({'ours_2027-01-03T20:05_avant':['morte',U('2027-01-03T17:50')]})});await tourne(W);assert.equal(W.M[0][0],'2027-01-03T19:35')});
test('Discord refuse : erreur, et le rappel reste à envoyer',async()=>{const W=monde('2027-01-03T19:36');W.envoie=async()=>{throw new Error('Discord')};await assert.rejects(tourne(W));assert.equal(W.B.doc.env,'{}')});
test('Fonderie : heure de chaque légion, changement d’année, doublon manuel',()=>{const D={...C,cal:{},events:[{type:'fonderie',date:'2027-01-10',time:'19:00'}],fplan:{leg1:{time:'dim. 10/01 14h00 UTC'},leg2:{time:'27/12 19h00'}}};
 const L=R.rappels(D,{},U('2027-01-09T12:00'),U('2027-01-10T20:00')).filter(r=>r.type==='fonderie'&&/veille|avant/.test(r.cle));
 assert.deepEqual(L.map(r=>new Date(r.a).toISOString().slice(0,16)),['2027-01-09T14:00','2027-01-09T19:00','2027-01-10T13:00','2027-01-10T18:00']);assert.match(L[0].txt,/légion 1/);assert.match(L[1].txt,/légion 2/)});
test('messages sous la limite de Discord',()=>{for(const r of R.rappels({...C,cal:{}},{},U('2027-01-01T00:00'),U('2027-02-01T00:00')))assert.ok(r.txt.length<2000)});
test('SvS : chaque étape à la bonne heure, mentions seulement pour les attaques et le château',()=>{const L=R.rappels({...C,cal:{}},{ours:{on:false},fonderie:{on:false},canyon:{on:false}},U('2027-01-24T00:00'),U('2027-01-31T00:00'));
 assert.deepEqual(L.map(r=>[r.cle.split('_')[2],new Date(r.a).toISOString().slice(0,16),!!r.m]),[['avant','2027-01-24T20:00',true],['j2','2027-01-25T20:00',false],['j3','2027-01-26T20:00',false],['j4','2027-01-27T20:00',false],['j5','2027-01-28T20:00',false],['veille','2027-01-29T12:00',true],['portails','2027-01-30T09:00',true],['avant','2027-01-30T11:00',true],['fin','2027-01-30T17:00',false],['triage','2027-01-30T22:00',false]]);
 assert.match(L[6].txt,/dès 10:00 UTC[\s\S]*jusqu’à 22:00 UTC. Bataille du château à 12:00 UTC/);assert.match(L[9].txt,/lundi 1er février à 23:59 UTC/);assert.match(L[4].txt,/samedi 30 janvier à 10:00 UTC/)});
test('Fonderie et Canyon : vote, inscriptions et étapes de la bataille',()=>{const h=(a,b,ty)=>R.rappels({...C,cal:{},fplan:{leg1:{time:'dim. 10/01 14h00'}}},{},U(a),U(b)).filter(r=>r.type===ty).map(r=>r.cle.split('_')[2]+' '+new Date(r.a).toISOString().slice(0,16));
 assert.deepEqual(h('2027-01-04T00:00','2027-01-07T00:00','fonderie'),['vote 2027-01-04T08:00','inscr 2027-01-06T08:00']);
 assert.deepEqual(h('2027-01-10T14:00','2027-01-10T20:00','fonderie').filter(x=>!/veille/.test(x)),['centre 2027-01-10T14:13','avant 2027-01-10T18:00','centre 2027-01-10T19:13']);
 assert.deepEqual(h('2027-01-18T00:00','2027-01-24T00:00','canyon'),['vote 2027-01-18T08:00','inscr 2027-01-20T08:00','veille 2027-01-22T19:00','avant 2027-01-23T18:00','forteresses 2027-01-23T19:18','citadelle 2027-01-23T19:38'])});
test('étapes décochées : seulement la veille et avant le début',()=>{const o={ph:false},L=R.rappels({...C,cal:{}},{fonderie:o,canyon:o,svs:o},U('2027-01-03T00:00'),U('2027-02-01T00:00'));assert.ok(L.length>10);assert.ok(L.every(r=>/_(veille|avant)$/.test(r.cle)))});
test('déjà passé au moment de la mise en ligne : rien en retard, la suite part',async()=>{const W=monde('2027-01-02T13:00',{env:JSON.stringify({'svs_2027-01-02T12:00_avant':U('2027-01-02T11:00')})});await tourne(W);assert.deepEqual(W.M.map(m=>m[0]),['2027-01-02T17:00']);
 const X=monde('2027-01-02T17:30',{env:W.B.doc.env});await tourne(X);assert.deepEqual(X.M.map(m=>m[0]),['2027-01-02T22:00'])});
