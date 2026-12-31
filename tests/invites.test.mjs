// La copie des invités ne contient que la région ennemie. node --test tests/invites.test.mjs (sans émulateur ni module)
import {test} from 'node:test';import assert from 'node:assert';import {copie} from '../.github/invites.mjs';
const P={},p={};for(let i=0;i<30;i++){P['a'+i]={st:'782',at:i<10?'GRC':'SCF',p:100-i};P['b'+i]={st:'876',at:'ENN',p:90-i};for(const k of ['a'+i,'b'+i])p[k]={n:k,g:[1],h:[2],s:{troop_power:[1e6,1]}}}
P.c={st:'876',at:'GRC',p:1};p.c={n:'c',s:{}};
test('seulement les ennemis, avec équipement et héros',()=>{const c=copie({at:1,p,b:{782:{kills:[]},876:{kills:[1]}}},P,'876');assert.equal(Object.keys(c.p).length,30);assert.ok(Object.keys(c.p).every(k=>k[0]==='b'));assert.deepEqual(c.p.b0.g,[1]);assert.deepEqual(Object.keys(c.b),['876']);assert.equal(c.cmp.n,30);assert.deepEqual(c.cmp.v.troop_power,[3e7,3e7]);assert.ok(!/"a\d/.test(JSON.stringify(c)))});
test('région ennemie inconnue ou la nôtre : aucune fiche',()=>{for(const s of ['','782'])assert.deepEqual(copie({p},P,s).p,{})});
