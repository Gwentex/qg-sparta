import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

function setup(data={}){
 const ctx=vm.createContext({
   document:{getElementById:()=>({addEventListener(){}}),documentElement:{lang:'fr'}},
   ESPDB:{st:{data}},WOS_ANIMAUX:[],
   ESPEQU:{chef:()=>({g:null,t:[]}),hero:()=>({q:null,f:null})},
 });
 ctx.window=ctx;
 for(const file of ['espace-calcul.js','coach.js'])
   vm.runInContext(readFileSync(new URL('../'+file,import.meta.url),'utf8'),ctx);
 return ctx;
}
test('Empty and max profiles',()=>{
 const c=setup({prof:{fc:'FC10'}});
 c.ESPEQU.chef=()=>({g:c.QG_EQ.GEAR.length,t:[18,18,18]});
 assert.equal(c.ESPCAL.coachData().length,0);
 assert.match(c.SpartaCoach.html([],{}),/Aucun palier/);
 c.ESPDB.st=null;
 assert.equal(c.ESPCAL.coachData().length,0);
});
test('Unknown is distinct from zero and designs are mandatory',()=>{
 const c=setup({res:{}});
 c.ESPEQU.chef=()=>({g:4,t:[]});
 const first=()=>c.SpartaCoach.plan(c.ESPCAL.coachData(),'def')[0];
 assert.equal(first().state,2);
 c.ESPDB.st.data.res.pla=0;
 assert.equal(first().costs[0].gap,45);
 c.ESPDB.st.data.res.pla=45;
 assert.equal(first().state,0);
 assert.equal(first().unit,'i');
 assert.equal(c.SpartaCoach.plan(c.ESPCAL.coachData(),'bear')[0].unit,'t');
});
test('Full furnace tier, no FC advice below 30, no profile write',()=>{
 const data={prof:{fc:'29'},res:{cri:660}};
 const c=setup(data);
 assert.equal(c.ESPCAL.coachData().length,0);
 data.prof.fc='30';
 const before=JSON.stringify(data);
 const [row]=c.SpartaCoach.plan(c.ESPCAL.coachData(),'svs');
 assert.equal(row.costs[0].gap,0);
 assert.equal(row.costs.length,5);
 assert.equal(row.state,2);
 assert.equal(JSON.stringify(data),before);
});
test('Six families, goals, translations and safe labels',()=>{
 const c=setup({prof:{fc:'FC2'},res:{gui:5,pta:5}});
 c.ESPEQU.chef=()=>({g:0,t:[0,1,2]});
 c.ESPEQU.hero=()=>({q:2,f:10});
 c.ESPHER={mes:()=>[{h:{n:'<b>X</b>',id:'x'}}],get:()=>({pas:5,frag:0})};
 c.WOS_ANIMAUX=[{id:'p',n:'Wolf',r:'c',max:50}];
 c.ESPANI={get:()=>({n:45})};
 const rows=c.ESPCAL.coachData(), plan=c.SpartaCoach.plan(rows,'rally');
 assert.equal(plan.length,6);
 assert.equal(plan[0].kind,'charm');
 assert.equal(plan.find(x=>x.kind==='pet').costs.length,4);
 assert.equal(plan.find(x=>x.kind==='forge').costs.length,2);
 for(const lang of ['fr','de','en']){
   c.document.documentElement.lang=lang;
   for(const g of ['pvp','def','bear','rally','svs','evo','f2p']){
     const html=c.SpartaCoach.html(rows,{},g);
     assert.doesNotMatch(html,/<b>X|NaN|undefined/);
     assert.match(html,/data-pcq="x"/);
     assert.equal(html.match(/aria-pressed="true"/g).length,1);
   }
 }
});

test('Mon Espace renders coach only for validated players and changes goal',async()=>{
 for(const allowed of [true,false]){
   const c=setup({prof:{fc:'FC3',obj:'def'}});
   const noop=()=>{};
   let click;
   const box={addEventListener:(name,fn)=>{if(name==='click')click=fn},querySelector:()=>null};
   Object.assign(c,{__ACC:true,__FB:{uid:()=>'demo'},ESP_TAB:'coach',ESPHER:{reset:noop,mes:()=>[]},
     ESPANI:{},ESPEXP:{reset:noop},ESPREL:{},ESPIMP:{reset:noop},ESPLIEN:{},setInterval:noop});
   Object.assign(c.ESPDB,{allowed:()=>allowed,load:noop,vide:noop});
   Object.assign(c.document,{addEventListener:noop,getElementById:id=>id==='espBox'?box:{addEventListener:noop}});
   await vm.runInContext(readFileSync(new URL('../espace.js',import.meta.url),'utf8'),c);
   if(!allowed){assert.doesNotMatch(box.innerHTML,/data-coach/);continue}
   assert.match(box.innerHTML,/data-coach="def" aria-pressed="true"/);
   click({target:{closest:s=>s==='[data-coach]'?{dataset:{coach:'bear'}}:null}});
   assert.match(box.innerHTML,/data-coach="bear" aria-pressed="true"/);
   assert.equal(c.ESPDB.st.data.prof.obj,'def');
 }
});
