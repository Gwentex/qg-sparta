// Calcul du bilan de participation (bilan.js), sans base ni navigateur : node --test tests/bilan.test.mjs
import {test} from 'node:test';import assert from 'node:assert/strict';import '../bilan.js';
const {calc}=globalThis.qgBilan,now=Date.parse('2026-12-31T12:00:00Z');
const M=['a','b','c'].map(id=>({id,name:id.toUpperCase()})),S=(...l)=>l.map(id=>({id,n:id}));
const H=(...l)=>Object.fromEntries(l.map(([id,date,ev='fonderie',leg='1'])=>[id,{id,date,ev,leg}]));
const J=(r,id)=>{const j=r.J.find(x=>x.id===id);return [j.ok,j.abs,j.rem,j.att]};
test('présences et absences comptées',()=>{const r=calc(H(['x','2026-12-20'],['y','2026-12-27']),{x:{signed:S('a','b'),abs:S('b')},y:{signed:S('a','b'),abs:[],ver:1}},M,{now});
 assert.equal(r.n,2);assert.deepEqual(J(r,'a'),[2,0,0,0]);assert.deepEqual(J(r,'b'),[1,1,0,0]);assert.deepEqual(J(r,'c'),[0,0,0,0])});
test("bataille non vérifiée : ni présence ni absence, à vérifier",()=>{const r=calc(H(['x','2026-12-20']),{x:{signed:S('a'),abs:[]}},M,{now});assert.equal(r.n,0);assert.equal(r.todo.length,1);assert.deepEqual(J(r,'a'),[0,0,0,1])});
test('bataille sans inscrits ou sans fiche : ignorée',()=>{const r=calc(H(['x','2026-12-20'],['y','2026-12-21']),{x:{signed:[],abs:[]}},M,{now});assert.equal(r.n+r.todo.length,0)});
test('remplaçant absent : pas compté',()=>{const r=calc(H(['x','2026-12-20']),{x:{signed:[{id:'a',sub:1},{id:'b'}],abs:S('a'),ver:1}},M,{now});assert.deepEqual(J(r,'a'),[0,0,1,0]);assert.deepEqual(J(r,'b'),[1,0,0,0])});
test('même bataille saisie deux fois, ou SvS et Château le même jour : une seule fois',()=>{const r=calc(H(['x','2026-12-20'],['y','2026-12-20'],['s','2026-12-26','svs'],['t','2026-12-26','chateau']),{x:{signed:S('a'),abs:[]},y:{signed:S('a'),abs:[],ver:1},s:{signed:S('a'),abs:[],ver:1},t:{signed:S('a'),abs:[],ver:1}},M,{now});assert.equal(r.n,2);assert.equal(r.todo.length,0);assert.deepEqual(J(r,'a'),[2,0,0,0])});
test('période, bataille, joueurs partis',()=>{const h=H(['x','2026-10-01'],['y','2026-12-27','canyon'],['z','2027-01-05']),p={x:{signed:S('a'),ver:1},y:{signed:S('a','b'),ver:1},z:{signed:S('a'),ver:1}};
 assert.equal(calc(h,p,M,{now}).n,2);assert.equal(calc(h,p,M,{now,days:30}).n,1);assert.equal(calc(h,p,M,{now,ev:'fonderie'}).n,1);assert.deepEqual(calc(h,p,[{id:'a',name:'A',left:5},M[1]],{now}).J.map(j=>j.id),['b'])});
