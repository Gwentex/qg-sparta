// Calculs des rallyes synchronisés, sans réseau ni vraie base : node --test tests/rallye.test.mjs
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const ctx={Number,Math,NaN,String};ctx.globalThis=ctx;vm.runInNewContext(readFileSync(new URL('../rallye.js',import.meta.url),'utf8'),ctx);const C=ctx.__RAL,eq=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b);
const L=[{k:'a',n:'A',m:80},{k:'b',n:'B',m:65},{k:'c',n:'C',m:30}];
test('lecture des temps',()=>{for(const [s,v] of [['1:05',65],['65',65],['0:45',45],['1m05',65],['2m',120],[' 4 : 40 ',280],['0',0]])assert.equal(C.lire(s),v,s);for(const s of ['','abc','1:75','-5','1:2:3'])assert.ok(Number.isNaN(C.lire(s)),s);assert.equal(C.ms(65),'1:05');assert.equal(C.ms(0),'0:00')});
test('le plus long trajet part en premier, arrivées espacées',()=>{const P=C.plan(L,1);eq(P.map(x=>x.r),[0,16,52]);eq(P.map(x=>x.r+x.m),[80,81,82])});
test("l'ordre d'arrivée prime : le plus loin en dernier",()=>{const P=C.plan([L[2],L[1],L[0]],2);eq(P.map(x=>x.r+x.m-P[0].r-P[0].m),[0,2,4]);assert.equal(Math.min(...P.map(x=>x.r)),0)});
test('attaque : calée sur celui qui est parti, premier ou non',()=>{eq(C.attaque(L,1,'a',1e6).map(x=>x.t),[1e6,1016e3,1052e3]);eq(C.attaque(L,1,'b',1e6).map(x=>x.t),[984e3,1e6,1036e3])});
test('contre-rallye : une seconde après eux, puis un par seconde',()=>{const H=1e9,P=C.contre(L,1,300,H,1);eq(P.map(x=>(x.t-H)/1000+300+x.m),[1,2,3])});
test('heure commune : à moins de 0,1 s malgré une horloge fausse de 7 s',()=>{const vrai=7123;let I=[-1e12,1e12],loc=1e12+37;for(let i=0;i<9;i++){const mid=(I[0]+I[1])/2;if(I[1]-I[0]<1e6){if(I[1]-I[0]<160)break;loc+=(1000-((loc+mid)%1000+1000)%1000)%1000}const t0=loc,S=Math.floor((loc+20+vrai)/1000)*1000;loc+=45;I=C.borne(I,S,t0,loc);assert.ok(I)}assert.ok(Math.abs((I[0]+I[1])/2-vrai)<100,String(I))});
