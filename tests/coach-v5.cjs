// Depuis la racine du dépôt, avec jsdom 26 installé : node tests/coach-v5.cjs
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),index=read('index.html');
const scores=index.slice(index.indexOf('const SP=',index.indexOf('// ---------- calculateurs')),index.indexOf('let curCalc='));
for(const k of [null,0,9,47,51,54]){
 const dom=new JSDOM('<div id="espBox"></div><div id="pcTabs"></div><div id="pcIn"></div><div id="pcZone"></div><iframe id="spartaV5"></iframe>',{url:'https://demo.invalid/',runScripts:'outside-only'});
 const a=dom.window,f=a.frames[0],d=f.document;
 const data=k===null?{}:{prof:{fc:'FC4',trp:'T9'},res:{all:'60000',sol:600,pla:120,amb:10,ess:100,liv:8200,cri:420},equ:{}};
 const before=JSON.stringify(data);
 a.ESPDB={allowed:()=>true,st:{data},name:()=>'Demo & test'};
 a.ESPEQU={chef:()=>({g:k,t:[0,1,2].map(()=>k==null?k:Math.min(18,Math.floor(k/3)))}),hero:()=>({q:2,f:k==null?k:Math.floor(k/3)})};
 a.ESPHER={mes:()=>k?[{h:{n:'Test',id:'ok'}}]:[],get:()=>({pas:4,frag:0})};
 a.ESPEXP={get:()=>({o:1,s:[4,3,2,1]})};a.ESPANI={get:()=>({n:k?30:null}),effets:()=>[]};
 a.eval(read('experts.js')+';window.meta=EXPERTS;window.labels=Object.fromEntries(EXP_EV)');a.eval(read('wos/experts.js'));a.ESPEXP.catalog=a.meta;a.ESPEXP.labels=a.labels;
 a.eval(scores);a.eval(read('espace-calcul.js'));a.eval(read('wos/animaux.js'));
 f.HTMLElement.prototype.scrollIntoView=()=>{};
 f.addEventListener('error',e=>{console.error(e.message);process.exitCode=1});
 d.open();d.write(read('coach-v5.html'));d.close();f.eval(read('coach-v5.js'));
 const click=s=>{assert(d.querySelector(s),s);d.querySelector(s).click()};
 const ok=()=>assert(!/NaN|undefined|El cafard|Infinity/.test(d.body.textContent),d.body.textContent.match(/.{0,30}(?:NaN|undefined|El cafard|Infinity).{0,30}/)?.[0]);
 const choose=v=>{let e=d.querySelector('#chooseGoal');e.value=v;e.dispatchEvent(new f.Event('input',{bubbles:true}));ok()};
 for(const stat of ['atk','hp','let','def'])for(const u of ['t','l','i']){click('[data-stat="'+stat+'"]');click('[data-unit="'+u+'"]');ok()}
 click('[data-lens=pets]');assert.equal(d.querySelectorAll('#insights details').length,14);ok();
 click('[data-lens=experts]');assert.equal(d.querySelectorAll('#insights details').length,11);ok();
 click('[data-lens=overview]');
 for(const opt of Array.from(d.querySelector('#chooseGoal').options))choose(opt.value);
 for(const tab of ['svs','duel','mobil','coach']){click('[data-tab="'+tab+'"]');ok()}
 assert.equal(JSON.stringify(data),before);
 console.log('OK',k);dom.window.close()
}
