// Le cadre ne reçoit que les données utiles au calcul. Aucun stockage persistant.
(()=>{
'use strict';
const app=window.parent;
if(app===window || window.frameElement?.id!=='spartaV5'||!app.ESPDB?.allowed()||!app.ESPDB.st?.data){
 document.querySelector('main').textContent='Ouvre le coach dans Mon compte → Mon Espace → Coach SPARTA.';
 return;
}
const {C,TP}=app.SPARTA_SCORES;
const {GEAR,CHARM}=app.QG_EQ;
const source=app.ESPCAL.coachData();
const profile=app.ESPDB.st.data.prof||{};
const read=n=>n==null||String(n).trim()===''||!Number.isFinite(+n)||+n<0?'':+n;
const base=Object.fromEntries(Object.entries(app.ESPDB.st.data.res||{}).map(([k,v])=>[k,read(v)]));
const exp=k=>{const x=app.ESPEXP.get({k});return x.o===1?x.s:[]};
const tier=Math.max(0,Math.min(11,Number(String(profile.trp||'T1').slice(1)) -1 ||0));
const unitNames={i:'Infanterie',l:'Lanciers',t:'Tireurs'};
const troopGear=['l','i','t'];
const getSkill=(k,n)=>exp(k)[n]??null;
const grade=(name)=>{const a=app.WOS_ANIMAUX.find(x=>x.id===name);if(!a)return '';
 const d=app.ESPANI.get(a),t=app.ESPANI.effets(a,d.n);
 return t.length?a.n+' · '+t.map(x=>x.l+' '+x.t).join(' · '):''};
const petNames={hp:'gorille',let:'tigre',atk:'lion',def:'mammouth'};
const forgeProfile=Object.keys(unitNames).map(k=>[unitNames[k],({i:'#ffbd6d',t:'#80e4db',l:'#c8a9ff'})[k],[0,1,2,3].map(j=>app.ESPEQU.hero(k,j).f)]);
function totalFor(kind,k,progress){
 let total=0;
 for(let i=0;i<6;i++)if(troopGear[i>>1]===k){
  const {g,t}=app.ESPEQU.chef(i);
  if(kind==='gear'){
   if(g===null)return null;
   total+=(g?GEAR[g-1][5]/24000:0)+(progress[app.QG_EQ.PIECES[i]]||0)*1.7;
  }else{
   if(t.some(x=>x===null))return null;
   for(const a of t)total+=a?CHARM[a-1][3]:0;
  }
 }
 return total;
}
const inventoryKeys=['all','sol','pla','amb','gui','pta','sec','ess','myt','liv','raf','nou','mdr','pot','ser','cri','via','boi','cha','fer'];
for(const k of inventoryKeys)base[k]??='';
const portraits={head:'obj/eq-h-casque',ring:'obj/eq-7-bague',coat:'obj/eq-7-manteau',pants:'obj/eq-7-pantalon',hat:'obj/eq-7-chapeau',spear:'obj/mat-tal-lancier',staff:'obj/eq-7-baton',watch:'obj/eq-7-montre',boot:'obj/eq-h-bottes',glove:'obj/eq-h-gants',belt:'obj/eq-h-ceinture',shot:'obj/mat-tal-tireur',wall:'obj/mat-tal-inf',tech:'nav/calculs',hero:'obj/eqhero',val:'experts/valerie-640',rom:'experts/romulus-640',pet:'obj/animal',four:'obj/cristal'};
const pics=Object.fromEntries(Object.entries(portraits).map(([k,v])=>[k,'img/'+v+'.webp']));
const art=Object.fromEntries(Object.entries({t:'eq-t-tireur',i:'eq-t-inf',l:'eq-t-lancier',all:'mat-alliage',sol:'mat-solution',pla:'mat-plans',amb:'mat-ambre',gui:'mat-guide',pta:'mat-plan-tal',sec:'mat-secret',ess:'eqhero',myt:'eq-h-casque'}).map(([k,v])=>[k,'img/obj/'+v+'.webp']));
const icons=['cristal','guerrier','gemme','exp'].map(n=>'img/obj/'+n+'.webp');
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
document.getElementById('who').textContent=app.ESPDB.name()||'Mon espace';
document.getElementById('overview').textContent=[profile.fc&&(/^FC/.test(profile.fc)?profile.fc:'Fourneau '+profile.fc),profile.trp,profile.gen&&'Gén. '+profile.gen,profile.nbm&&profile.mar&&profile.nbm+' marches de '+Number(profile.mar).toLocaleString('fr-FR')].filter(Boolean).join('　·　')||'Complète ton profil pour affiner les conseils.';


const $=id=>document.getElementById(id),fmt=n=>Math.round(n).toLocaleString('fr-FR'),num=x=>Math.min(1e9,Math.max(0,Math.floor(+x||0)));
const input=(id,v,label,max=1e9)=>'<label>'+label+'<input min="0" max="'+max+'" step="1" type="number" inputmode="numeric" id="'+id+'" value="'+v+'" placeholder="?"></label>';
const opts=(a,v)=>a.map((s,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+s+'</option>').join('');
const bar=(n,m)=>'<span class="track '+(n>=m?'done':'')+'"><i style="width:'+Math.min(100,n*100/(m||1))+'%"></i></span>';
const sc=(n,l,s)=>'<div class="box"><small>'+l+'</small><strong>'+n+'</strong><small>'+s+'</small></div>';
const line=(a,b)=>'<div class="cardline"><div>'+a+'</div><div class="right">'+b+'</div></div>';
const keys=['Cristal de feu (bâtiments)','Cristal raffiné','Minute de vitesse construction','Minute de vitesse entraînement','Livre de savoir',"Pierre d'essence"];
const normal=n=>n.startsWith('Cristal raffiné')||n.startsWith('Cristal de feu raffiné')?keys[1]:n;
const rates={};for(const mode of ['svs','duel']){
 const days=C[mode].days;
 const r=rates[mode]={};
 days.forEach((d,i)=>d.it.forEach(([n,p])=>{
  const names=n==='Minute de vitesse (toutes)'?[keys[2],keys[3],'Minute de vitesse recherche','Minute de vitesse experts','Minute de vitesse universelle']:[normal(n)];
  for(const name of names)(r[name]??=Array(days.length).fill(0))[i]=p;
 }));
}
const troop='Troupes entraînées',promo='Troupes promues';
rates.svs[troop]=[0,0,0,94,0];rates.svs[promo]=[0,0,0,19,0];
const initial=Object.fromEntries(['cri','raf','aco','aen','liv','ess'].map((k,i)=>[keys[i],base[k]==null||base[k]===''?'':Math.floor(base[k]*(i===2||i===3?1440:1))]));
const strategies=['Coffres en priorité','Maximum de points','Garder 25 %','Garder 50 %','Objectif alliance','Sur mesure'];
let mode='coach',state={},stock={},caps={},day=0,current,gear={},focus='evo',multi=[],missions=[];
const blank=()=>({strategy:0,bonus:0,keep:10,target:2000000,t:tier,a:Math.max(0,tier-1),b:tier});
function reset(){
 state={svs:blank(),duel:{...blank(),strategy:1}};stock={...initial};caps={[keys[5]]:0};
 gear={...base};focus='evo';day=0;multi=[];multi.level=getSkill('baldur',0)??0;missions=[];startCoach();state.svs.bonus=getSkill('valerie',0)??0;mount()
}
function solve(event,st,strategy=st.strategy){
 const days=C[event].days,sv=event==='svs',b=sv?st.bonus:0,bonus=1+b*.02;
 const rr={...rates[event]};
 if(sv){rr[troop]=[0,0,0,TP[st.t],0];rr[promo]=[0,0,0,Math.max(0,TP[st.b]-TP[st.a]),0]}
 const keep=({2:25,3:50,5:st.keep})[strategy]||0;
 const pool=Object.entries(rr).map(([name,v])=>{
  const q=num(stock[name]),lim=caps[name];
  const usable=Math.min(Math.floor(q*(100-keep)/100),lim==null||lim===''?q:num(lim));
  return {name,v,q,usable,left:usable,n:v.filter(Boolean).length};
 });
 const buckets=days.map((d,i)=>({i,raw:0,items:[],ms:sv?[...d.ms,...(b?[350000]:[]),...(b>=6?[450000]:[]),...(b===10?[600000]:[])]:[]}));
 const score=d=>Math.round(d.raw*bonus),total=()=>buckets.reduce((s,d)=>s+score(d),0);
 function use(x,d,q){
   if(!q||!x.v[d.i])return;
   const pts=q*x.v[d.i];d.raw+=pts;x.left-=q;
   const prev=d.items.find(y=>y.name===x.name);
   if(prev){prev.q+=q;prev.pts+=pts}else d.items.push({name:x.name,q,pts,rate:x.v[d.i]});
 }
 // Les ressources les moins flexibles passent avant celles utilisables plusieurs jours.
 const order=[...pool].sort((a,b)=>a.n-b.n||Math.max(...b.v)-Math.max(...a.v));
 function fill(d,goal){
   const need=()=>Math.ceil((goal-.5)/bonus)-d.raw;
   const candidates=order.filter(x=>x.left&&x.v[d.i]);
   for(const x of candidates)if(need()>0)use(x,d,Math.min(x.left,Math.floor(need()/x.v[d.i])));
   if(need()>0){
    const x=candidates.filter(x=>x.left).sort((a,b)=>a.v[d.i]-b.v[d.i])[0];
    if(x)use(x,d,1);
   }
 }
 const target=strategy===4?st.target:Infinity;
 if(sv){
   const seq=[2,3,1,0,4].map(i=>buckets[i]);
   for(let p=0;p<buckets[0].ms.length;p++)for(const d of seq){
     if(total()>=target)break;
     fill(d,Math.min(d.ms[p],score(d)+target-total()));
   }
 }
 if(strategy!==0||!sv)for(const x of order){
   if(!x.left||!x.n||total()>=target)continue;
   const best=Math.max(...x.v);
   const d=buckets.filter(d=>x.v[d.i]===best).sort((a,b)=>a.raw-b.raw)[0];
   use(x,d,Math.min(x.left,Math.max(0,Math.ceil(((score(d)+target-total()-.5)/bonus-d.raw)/best))));
 }
 for(const r of pool)r.left+=r.q-r.usable;
 for(const d of buckets){d.score=score(d);d.won=d.ms.filter(m=>m<=d.score).length}
 const count=k=>buckets.reduce((s,d)=>s+(k?d.ms.length:d.won),0);
 return {pool,buckets,total:total(),won:count(false),possible:count(true),keep,bonus};
}
function mount(){
 const names={coach:'Mes priorités',svs:'Préparation SvS',duel:'Duel d’alliances',mobil:'Mobilisation'};
 $('tabs').innerHTML=Object.entries(names).map(([m,t],i)=>'<button data-tab="'+m+'" class="'+(mode===m?'on':'')+'"><img alt="" src="'+icons[(i+3)%4]+'">'+t+'</button>').join('');
 $('event').hidden=!state[mode];$('missions').hidden=mode!=='mobil';$('coach').hidden=mode!=='coach';
 if(mode==='mobil')return missionUI();
 if(mode==='coach')return coachUI();
 const s=state[mode],sv=mode==='svs';
 $('eventName').textContent=names[mode];$('mode').textContent=sv?'5 jours':'6 étapes';
 let sel=(k,l,a)=>'<label>'+l+'<select id="'+k+'">'+opts(a,s[k])+'</select></label>';
 $('settings').innerHTML=sel('strategy','Stratégie',strategies).replace(sv?'___':'value="0"','value="0" disabled')+
 (sv?sel('bonus','Valérie · niveau à vérifier',Array.from({length:11},(_,i)=>i+'  (+'+i*2+' %)')):'')+
 (s.strategy===4?input('target',s.target,'Objectif en points',1e12):s.strategy===5?input('keep',s.keep,'Épargne par ressource (%)',100):'');
 $('advice').innerHTML='<b>Vérifie tes dépenses possibles.</b> Le stock ne garantit pas une amélioration disponible. Limite les cristaux et les minutes de construction aux chantiers éligibles. '+(sv?'Les pierres restent bloquées tant que tu ne modifies pas leur plafond. Les vitesses saisies sont en minutes entières.':'Les étapes se partagent un seul stock. Les points d’entraînement non publiés sont exclus.');
 const items=Object.keys(rates[mode]),tiers=TP.map((v,i)=>'T'+(i+1)+' · '+v+' pts');
 $('inv').innerHTML=(sv?'<div class="grid">'+sel('t','Entraînement J4',tiers)+sel('a','Promotion depuis',tiers)+sel('b','Promotion vers',tiers)+'</div><p id="tiers"></p>':'')+
 '<div class="formrow"><b>Ressource / action</b><b>Stock</b><b>Plafond</b></div>'+items.map((n,i)=>'<div class="formrow"><span>'+n+'</span>'+['stock','cap'].map((k,j)=>'<input aria-label="'+(j?'Plafond ':'Stock ')+n+'" data-'+k+'="'+i+'" type="number" min="0" max="1000000000" placeholder="'+(j?'Tout':'?')+'" value="'+((j?caps:stock)[n]??'')+'">').join('')+'</div>').join('')+'<p class="muted">? = non renseigné, exclu du calcul. Minutes estimées à partir des jours saisis dans tes réserves.</p><button id="back">Voir les résultats ↑</button>';
 render()
}
function render(){
 const s=state[mode],sv=mode==='svs',p=current=solve(mode,s),d=p.buckets[day],name=i=>C[mode].days[i].n.split(' · ').pop(),prefix=sv?'J':'É';
 if(sv)$('tiers').textContent=s.b<=s.a?'Promotion non valide, aucun point compté.':'Promotion = '+(TP[s.b]-TP[s.a])+' points par troupe. Ne recompte pas les mêmes troupes en entraînement.';
 const missing=p.pool.filter(x=>x.left<x.q),goal=s.strategy===4?s.target:solve(mode,s,1).total;
 let h='<div class="stats">'+sc(fmt(p.total),'Points estimés',s.strategy===4?'Reste à faire · '+fmt(Math.max(0,goal-p.total)):'Maximum autorisé · '+fmt(goal))+
 sc(sv?p.won+' / '+p.possible:p.buckets.filter(x=>x.score).length+' / 6',sv?'Paliers atteints':'Étapes actives',sv?'Avec le bonus de Valérie':'Hors entraînement')+
 sc(missing.length+' / '+p.pool.filter(x=>x.q>0).length,'Stocks utilisés','Épargne minimale · '+p.keep+' %')+'</div>';
 if(sv&&p.buckets[3].score===0)h+='<div class="note"><b>J4 · Aucun point prévu.</b> Pour viser le dernier palier de cette journée, prévois '+fmt(Math.ceil((p.buckets[3].ms.at(-1)-.5)/p.bonus/TP[s.t]))+' nouvelles troupes T'+(s.t+1)+' si tu peux les entraîner. Les accélérateurs ne donnent pas à eux seuls ce nombre de troupes. <button data-j4="1">Simuler ce volume</button></div>';
 h+='<div class="days">'+p.buckets.map(x=>'<button data-day="'+x.i+'" class="'+(day===x.i?'selected':'')+'"><span class="ey">'+prefix+(x.i+1)+'</span><span>'+name(x.i)+'</span><strong>'+fmt(x.score)+'</strong>'+bar(x.score,sv?x.ms.at(-1):Math.max(1,...p.buckets.map(z=>z.score)))+'<small>'+(sv?x.won+' / '+x.ms.length+' paliers':x.items.length+' actions')+'</small></button>').join('')+'</div>';
 h+='<div class="split"><div class="box"><div class="ey">Détail du plan</div><h2>'+C[mode].days[day].n+'</h2>'+(d.items.map(x=>line(x.name+'<br><small>'+fmt(x.q)+' × '+fmt(x.rate)+'</small>','<b>'+fmt(x.pts)+'</b>')).join('')||'<p>Aucune dépense affectée. Vérifie les stocks éligibles et les plafonds.</p>')+
 (s.bonus?line('Bonus de Valérie','+'+fmt(d.score-d.raw)):'')+line('Total estimé','<b class="big">'+fmt(d.score)+'</b>')+'<p class="muted">'+(C[mode].days[day].tip||'Les ressources sont déjà déduites des autres étapes.')+'</p>'+
 d.ms.map((m,i)=>line('Palier '+(i+1)+' · '+fmt(m),d.score>=m?'<span class="ok">Atteint ✓</span>':'Manque '+fmt(m-d.score))).join('')+'</div>';
 h+='<div class="box"><div class="ey">À stock identique</div><h2>Comparer les stratégies</h2>'+strategies.map((n,i)=>{
 if(!sv&&!i)return '';
 const q=solve(mode,s,i);return line('<button class="compact '+(i===s.strategy?'on':'')+'" data-strat="'+i+'">'+n+'</button>','<b>'+fmt(q.total)+'</b><br><small>'+(sv?q.won+' paliers · ':'')+(i===4?'cible '+fmt(s.target):q.keep+' % gardés')+'</small>')}).join('')+
 '<p class="muted">La répartition privilégie les ressources utilisables sur le moins de jours. Elle recherche les paliers par ordre croissant, sans garantie du coût minimal. Le duel n’a pas de seuils publiés dans le QG.</p></div></div>';
 $('results').innerHTML=h;
 $('ledger').innerHTML='<div class="box"><h2>Après l’événement</h2>'+p.pool.filter(x=>x.q).map(x=>line(x.name+'<br><small>'+fmt(x.q)+' au départ · '+fmt(x.q-x.left)+' utilisés</small>','<b>'+fmt(x.left)+'</b> restants')).join('')+'</div>';
}
function missionUI(){
 const d=C.mobil.days[0];
 $('missions').innerHTML='<div class="box"><h2>Mobilisation d’alliance</h2><p>'+d.tip+'</p><div id="mt"></div><label>Baldur · niveau de la compétence<select id="bal">'+opts(Array.from({length:11},(_,i)=>i+' (+'+i*2+' %)'),multi.level||0)+'</select></label></div><div class="box"><div class="formrow"><b>Mission</b><b>Nombre</b><b>Taux</b></div>'+d.it.map(([n,v],i)=>'<div class="formrow"><span>'+n+'<br><small>'+fmt(v)+' pts</small></span><input aria-label="'+n+'" type="number" min="0" data-m="'+i+'" value="'+(missions[i]||'')+'" placeholder="0"><select aria-label="Taux '+n+'" data-u="'+i+'">'+opts(['100 %','120 %','200 %'],multi[i]||0)+'</select></div>').join('')+'</div>';
 missionScore()
}
function missionScore(){
 let count=0,x2=0,v=0;
 C.mobil.days[0].it.forEach(([,p],i)=>{let q=missions[i]||0;count+=q;if(multi[i]===2)x2+=q;v+=q*(multi[i]===1?Math.ceil(p*1.2/10)*10:multi[i]===2?2*p:p)});
 $('mt').innerHTML='<div class="stats">'+sc(fmt(v*(1+.02*(multi.level||0))),'Points de missions','Avec bonus')+sc(count,'Tentatives',Math.max(0,count-9)+' au-delà des 9 initiales')+sc(x2,'Exclusives ×2','Une par jour au maximum')+'</div><p>Vérifie les missions proposées et tes tentatives. Ces quantités sont indépendantes des autres simulations.</p>';
}
const materials={sce:'Sceaux',all:'Alliage',sol:'Solution',pla:'Plans',amb:'Ambre',gui:'Guides',pta:'Plans de talisman',sec:'Secrets',ess:'Pierres d’essence',myt:'Doublons mythiques',frag:'Fragments du héros proposé',nou:'Nourriture',mdr:'Manuels',pot:'Potions',ser:'Sérums',cri:'Cristaux de feu',via:'Viande (M)',boi:'Bois (M)',cha:'Charbon (M)',fer:'Fer (M)',liv:'Livres de savoir',raf:'Cristaux raffinés',steel:'Acier',shard:'Éclats de cristal'};
let simulated4=null;let stat='atk',unit='l',scope='step',pin='',steps={};
const statNames={let:'Létalité',hp:'Santé',atk:'Attaque',def:'Défense'},units4={i:'Infanterie',l:'Lanciers',t:'Tireurs'};
const pieces4={'Montre':'watch','Bâton':'staff','Chapeau':'hat','Bague':'ring','Manteau':'coat','Pantalon':'pants','Casque':'head','Gants':'glove','Ceinture':'belt','Bottes':'boot'};
const fr4=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:2});
const stepsOK=x=>['Légendaire P5 ★0','Légendaire P5 ★3','Légendaire P6 ★0'].includes(x.level[0]);
function candidates4(){
 const chief=stat==='atk'||stat==='def',entries=[];
 const seen=new Set();
 for(const x of source.filter(x=>x.unit===unit)){
   const a=x.level[0],id=x.kind+x.title+a;
   if(seen.has(id))continue;
   seen.add(id);
   const p={id,title:x.title,img:pieces4[x.title],level:x.level.join(' → '),cost:x.costs,kind:x.kind,source:'',delta:null};
   if(chief&&x.kind==='gear'){
     const full=scope==='full'||!stepsOK(x),done=stepsOK(x)?steps[x.title]||0:0;
     const n=full?5-done:1;
     p.start=x.before+done*1.7;p.delta=full?x.after-p.start:1.7;
     p.cost=x.costs.map(c=>({...c,need:Math.round(c.need*n/5)}));
     p.title=x.title+' · '+(full?'finir le palier':'étape '+(done+1)+'/5');
     p.level=full?p.level:a+' · '+done+'/5 → '+(done+1)+'/5';p.desc='Attaque et défense progressent ensemble. '+(full?'Coût restant pour atteindre '+x.level[1]+'.':'Une seule étape, pas toute l’étoile.')+' Hors éventuel bonus de lot.';
     p.source=full&&!done?'gear':'step';p.slot=x.title;
   }else if(!chief&&x.kind==='charm'){
     p.start=x.before;p.delta=x.after-x.before;
     p.title=x.title+' · talisman '+x.slot;
     p.img=unit==='t'?'shot':unit==='i'?'wall':'spear';
     p.desc='Une seule amélioration donne le même bonus de santé et de létalité. Les emplacements au même niveau sur cette pièce ont été regroupés.';
     p.source='charm';
   }else if(!chief&&x.kind==='forge'&&(stat==='let'?['Casque','Bottes']:['Gants','Ceinture']).includes(x.title)){
     p.title=(x.title==='Casque'?'Casque / lunettes':x.title)+' · forge';
     p.desc='En expédition, cette pièce agit sur la '+statNames[stat].toLowerCase()+'. Le gain exact dépend de la pièce équipée. Vérifie l’aperçu en jeu, notamment si un palier légendaire ajoute un bonus.';
     p.source='forge';
   }else continue;
   p.list=p.cost.map(({key:k,need:n})=>{
     const v=gear[k]??'';return {k,n,v,gap:v===''||v==null?null:Math.max(0,n-v)}
   });
   p.unknown=p.list.filter(c=>c.gap===null);
   p.wall=p.list.filter(c=>c.gap>0).sort((a,b)=>b.gap/b.n-a.gap/a.n)[0];
   p.ready=!p.wall&&!p.unknown.length;
   p.cover=p.wall?1-p.wall.gap/p.wall.n:1;
   entries.push(p);
 }
 // Les stocks connus sont comparés sur la ressource la moins couverte.
 return entries.sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(!!a.unknown.length)-Number(!!b.unknown.length)||b.cover-a.cover||a.cost[0].need-b.cost[0].need)
}
const ref4={
 step:['Étape · une source','https://tatsuyaki.com/encyclopedia/chief-gear','Détail des cinquièmes'],
 gear:['Palier · recoupé','https://tatsuyaki.com/encyclopedia/chief-gear','Tatsu','https://wosatlas.com/calculators/gear/chief-gear-marksman','WoS Atlas'],
 charm:['Palier · recoupé','https://wiki.wosforge.org/wiki/Chief_Charms','WoS Forge','https://whiteout-survival-wiki.com/chief-gear/charms/','Wiki'],
 forge:['Coût vérifié · effet à mesurer','https://whiteout-companion.com/en/guides/hero-gear/','Coût','https://wosunraveled.com/en/upgrades/hero-gear','Effet']
};
function link4(p){
 const [title,a,b,c,d]=ref4[p.source];
 return '<small>'+title+' · <a target="_blank" rel="noopener" href="'+a+'">'+b+'</a>'+(c?' / <a target="_blank" rel="noopener" href="'+c+'">'+d+'</a>':'')+'</small>'
}
function picker4(){
 const shapes={let:'M12 2a8 8 0 0 0-5 14v5h10v-5a8 8 0 0 0-5-14 M8 10h1m6 0h1m-6 8v3m4-3v3',hp:'M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z M6 12h4l2-4 2 7 1-3h3',atk:'M6 15 18 3l4-1-1 5L9 18M4 13l7 7M3 21l4-4M2 20l2 2',def:'M12 2 3 6v5q1 7 9 11 8-4 9-11V6Z M12 6v11'};
 const buttons=(o,current,k)=>Object.entries(o).map(([v,n])=>'<button data-'+k+'="'+v+'" aria-pressed="'+(v===current)+'" class="'+(v===current?'on':'')+'">'+(k==='stat'?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[v]+'"/></svg>':k==='unit'?'<img alt="" src="'+art[v]+'">':'')+n+'</button>').join('');
 return '<div class="ey group">Statistique</div><div class="choices">'+buttons(statNames,stat,'stat')+'</div><div class="ey group">Troupes</div><div class="choices troop">'+buttons(units4,unit,'unit')+'</div>'+
 (['atk','def'].includes(stat)?'<div class="ey group">Progression</div><div class="choices scope">'+buttons({step:'Une étape',full:'Palier entier'},scope,'scope')+'</div><details><summary>Étapes déjà faites</summary><small>À confirmer dans le jeu.</small><div class="grid">'+source.filter(x=>x.kind==='gear'&&x.unit===unit&&stepsOK(x)).map(x=>'<label>'+x.title+'<select data-piece="'+x.title+'">'+opts(['0/5','1/5','2/5','3/5','4/5'],steps[x.title]||0)+'</select></label>').join('')+'</div></details>':'');
}
let lens='overview',quotes={}
function insights(ranked){
 const target=statNames[stat], rows=[], pets=[], experts=[]
 const cost=(k,n)=>{
 const v=k==='liv'?stock[keys[4]]:gear[k]??extra[k]??''
 return line(materials[k]||'Sceaux',(v===''?'?':fmt(v))+' / '+fmt(n)+(v===''?' · stock inconnu':v<n?' · manque '+fmt(n-v):' ✓'))
 }
 const effect=([l,g,v,u],i,j,add)=>{
 const at=n=>n===0?0:Array.isArray(v)?v[n-1]:v*n
 const a=at(i),b=at(j),view=x=>x==null?'?':g+fr4(x)+u
 if(j>i&&l.toLowerCase().includes(target.toLowerCase())&&g==='+'&&u.trim()==='%')add(a==null||b==null?null:b-a)
 return line(l,view(a)+(i===j?'':' → '+view(b)))
 }
 for(const a of app.WOS_ANIMAUX){
 const n=app.ESPANI.get(a).n,i=Math.floor(n/10),j=Math.min(i+1,a.max/10),match=a.id===petNames[stat]
 let body=n?a.eff.map(f=>effect(f,i,j,d=>rows.push([a.n,d,'Activation · '+a.d+' · niveau '+j*10,true]))).join(''):''
 const price=app.QG_PET[a.r]?.t[i]
 if(n&&j>i&&price)body+='<p>Tranche '+i*10+' → '+j*10+(n%10?' · coût complet, déduis les dépenses déjà faites en jeu':' · stock / coût')+'</p>'+price.map((v,k)=>v?cost(['nou','mdr','pot','ser'][k],v):'').join('')
 pets.push([match,'<details '+(match?'open':'')+'><summary>'+a.n+' · '+(!n?n===0?'Verrouillé':'À renseigner':n===a.max?'Maximum · '+n:n+' → '+j*10)+'</summary><p>'+a.c+(a.d?' · durée '+a.d:'')+(a.re?' · recharge '+a.re:'')+'</p>'+body+'</details>'])
 }
 for(const x of app.ESPEXP.catalog||[]){
 const w=app.WOS_EXPERTS[x.k],p=app.ESPEXP.get(x),context=x.ev.map(e=>app.ESPEXP.labels[e]).join(' · ')
 let match=false
 const block=(title,n,max,fx,key,rel=false)=>{
 if(n==null)return line(title,'À renseigner')
 const i=rel?1+Math.floor(n/10):n,j=Math.min(i+1,rel?11:max),end=rel?(j-1)*10:j
 const special=!['romulus','gareth'].includes(x.k)
 const label=title+' · '+n+(n===max?' (max)':' → '+end)
 const effects=fx.map(f=>effect(f,i,j,d=>{
 match=true
 rows.push([x.n+' · '+label,d,(special?context:'Troupes')+' · '+(!n&&!rel?'déblocage requis':'prérequis à vérifier'),special])
 })).join('')
 const k=rel?'sce':'liv',amount=quotes[key]??(key==='valerie0'&&n===6?3000:'')
 return '<div class="skill6"><b>'+label+'</b>'+effects+(n===max?'':'<label>'+ (rel?'Sceaux':'Livres')+' requis en jeu <input type="number" min="0" data-quote="'+key+'" value="'+amount+'" placeholder="?"></label><div class="balance">'+(amount===''?'':cost(k,amount))+'</div>')+'</div>'
 }
 const body=p.o===1?block('Relation',p.r,100,w.t,x.k+'r',true)+w.s.map(([m,fx],i)=>block(x.s[i][0],p.s[i],m,fx,x.k+i)).join(''):'Renseigne ton profil dans Mes experts.'
 experts.push([match,'<details><summary><img src="img/experts/'+x.k+'-640.webp" alt="">'+x.n+' · '+(p.o===0?'Verrouillé':p.o!==1?'À renseigner':context)+(match?' · '+target:'')+'</summary>'+body+'</details>'])
 }
 for(const x of ranked)rows.push([x.title,x.delta,x.ready?'Stock suffisant':x.unknown.length?'Stock à préciser':fmt(x.wall.gap)+' '+materials[x.wall.k]+' à réunir',false])
 if(unit==='t'&&stat==='let'&&extra.tech!=='5'){
 const t=proposals().tech
 rows.push(['Exalted Cadence',extra.tech===''?null:3,t.status,false])
 }
 const group=(title,list)=>list.length?'<h3>'+title+'</h3>'+list.map(([name,d,note])=>line(name+'<br><small>'+note+'</small>',d==null?'À vérifier':'+'+fr4(d)+' pt'+(d>1?'s':''))).join(''):''
 rows.sort((a,b)=>(b[1]??-1)-(a[1]??-1))
 const cards=list=>list.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('')
 const out=$('insights')
 out.innerHTML='<div class="ey">'+target+' · '+units4[unit]+'</div><div class="row">'+Object.entries({overview:'Comparer les gains',pets:'Animaux',experts:'Experts'}).map(([k,v])=>'<button data-lens="'+k+'" aria-pressed="'+(lens===k)+'">'+v+'</button>').join('')+'</div>'+
 (lens==='pets'?'<p>Compétences activables · priorité au bonus choisi. Affinage exclu.</p>'+cards(pets):lens==='experts'?'<p>Vérifie les conditions de relation et de déblocage en jeu. Saisis les coûts du prochain palier pour simuler chaque dépense séparément. Stock de livres · '+(stock[keys[4]]===''?'?':fmt(stock[keys[4]]))+'</p>'+cards(experts):
 '<p>Gain brut par palier en points de pourcentage. Les coûts et conditions diffèrent.</p>'+group('Bonus de troupes',rows.filter(r=>!r[3]&&r[1]>0))+group('Activations et événements',rows.filter(r=>r[3]&&r[1]>0))+group('Gain à confirmer',rows.filter(r=>r[1]==null))+(rows.length?'':'Aucun gain connu pour cette sélection.')+'<small>Recherche couverte · Exalted Cadence pour la létalité des tireurs. Les niveaux inconnus et les paliers terminés sont exclus.</small>')+
 '<p><small>Tables du QG · <a target="_blank" href="wos/animaux.js">Animaux</a> · <a target="_blank" href="wos/experts.js">Experts</a> · ? = valeur inconnue</small></p>'
 out.onclick=e=>{if(e.target.dataset.lens){lens=e.target.dataset.lens;insights(ranked)}}
 out.oninput=e=>{const el=e.target,k=el.dataset.quote;if(!k)return;quotes[k]=read(el.value);el.parentNode.nextElementSibling.innerHTML=quotes[k]===''?'':cost(k.endsWith('r')?'sce':'liv',quotes[k])}
}
function draw4(){
 insights(candidates4())
 const ranked=candidates4(),p=ranked.find(x=>x.id===pin)||ranked[0];
 if(!p){
  $('priorities').innerHTML='<div class="box"><h2>'+statNames[stat]+' · '+units4[unit]+'</h2><p>Aucun palier calculable. Vérifie les niveaux dans Mon équipement. Les pièces au maximum sont exclues.</p><button data-tab="svs">Calculer mes points</button></div>';
  $('comparison').innerHTML=$('diag').innerHTML='';return
 }
 const title=statNames[stat]+' · '+units4[unit];
 const gain=x=>x.delta===null?'Effet à mesurer':('+'+fr4(x.delta)+' pts de %');
 const points=x=>x.delta===null?'Bonus exact non renseigné':fr4(x.start)+' % → '+fr4(x.start+x.delta)+' %';
 const explain=x=>x.ready?'Stock suffisant':x.unknown.length?'Stock incomplet':fmt(x.wall.gap)+' '+materials[x.wall.k].toLowerCase()+' à réunir';
 const threshold=x=>x.unknown.length?'À confirmer':x.ready?'Disponible':x.cover>=.7?'Proche du palier':'À préparer';
 const sum=totalFor(p.kind,unit,steps);
 const buff=grade(petNames[stat]);
 const blocker=p.wall||p.unknown[0];
 const icon=c=>'<img alt="" src="'+(art[c.k]||pics[p.img])+'">';
 const nouns={all:'unités d’alliage',sol:'doses de solution',amb:'ambres lunaires',pla:'plans',ess:'pierres d’essence',myt:'doublons mythiques',gui:'guides',pta:'plans de talisman',sec:'secrets'};
 const tip=p.ready?'Ressources réunies':p.wall?(p.wall.k==='amb'&&p.wall.gap===1?'Il te manque 1 ambre lunaire':'À réunir · '+fmt(p.wall.gap)+' '+nouns[p.wall.k]):'Stock à confirmer';
 const remaining=p.list.filter(c=>c!==blocker&&c.gap!==0);
 const caption=p.ready?'Vérifie le palier dans le jeu avant de dépenser.':remaining.length?'Autres ressources à vérifier ci-dessous.':p.wall?'Tous les autres matériaux sont disponibles.':'Vérifie ton inventaire avant de continuer.';
 $('priorities').innerHTML='<article class="focuscard"><div class="focushead"><div class="frame">'+portrait(p)+'</div><div><div class="ey">'+title+'</div><h2>'+p.title+'</h2><span>'+p.level+'</span></div><div class="gain"><strong>'+gain(p).replace(' pts de %','')+'</strong><small>'+(p.delta===null?'Aperçu en jeu':'points de pourcentage')+'</small></div></div><div class="inside"><div class="advice">'+(blocker?icon(blocker):'<span class="ok big">✓</span>')+'<div><h3>'+tip+'</h3>'+caption+'</div></div>'+
 '<div class="ey">Matériaux · en stock / requis</div>'+p.list.map(c=>'<div class="mat">'+icon(c)+'<div><div class="line"><span>'+materials[c.k]+'</span><b>'+(c.gap===null?'?':fmt(c.v))+' / '+fmt(c.n)+'</b></div>'+bar(c.gap===null?0:c.v,c.n)+'</div><div class="right '+(c.gap===0?'ok':'warn')+'">'+(c.gap===null?'À renseigner':c.gap?'Manque '+fmt(c.gap):'✓ Reste '+fmt(c.v-c.n))+'</div></div>').join('')+
 '<div class="recap"><div><small>Bonus de la pièce</small><strong>'+points(p)+'</strong></div><div><small>'+(p.kind==='gear'?'Cumul des deux pièces':'Cumul des six talismans')+'</small><strong>'+(sum===null?'Incomplet':fr4(sum)+' %'+(p.delta===null?'':' → '+fr4(sum+p.delta)+' %'))+'</strong></div><span class="chip">'+(p.kind==='gear'?'SvS · J5':p.kind==='charm'?'SvS · J1, J3, J4':'SvS · J4, J5')+'</span></div>'+
 '<div class="row controls"><button class="primary4" id="s4" '+(p.ready&&!simulated4?'disabled':'')+'>'+(simulated4?'Annuler la simulation':p.ready?'Stock suffisant':'Simuler les stocks requis')+'</button><button id="edit4">Ajuster mes réserves</button></div><p class="footnote">'+p.desc+' '+(p.kind==='gear'?'Étapes déjà faites : '+(steps[p.slot]||0)+'/5, à confirmer. ':'')+'Bonus d’expédition, hors synergies et dégâts finaux.</p>'+link4(p)+'</div></article>'+
 '<h2>Comparer mes pièces</h2><div class="alts">'+ranked.map(x=>'<button data-option="'+x.id+'" aria-pressed="'+(p.id===x.id)+'">'+portrait(x)+'<span>'+x.title+'</span><b>'+gain(x)+'</b><small>'+explain(x)+'</small></button>').join('')+'</div><p class="muted">Chaque pièce utilise le même stock de départ. Le classement favorise les stocks renseignés et la ressource la moins couverte.</p>';

 $('comparison').innerHTML=buff?'<div class="box"><h3>Avant le combat · 2 h</h3><p>'+esc(buff)+'. Bonus temporaire, hors cumul permanent.</p></div>':'';
 const skill=['let','hp'].includes(stat)?2:1,lv=getSkill('romulus',skill);
 $('diag').innerHTML='<div class="box"><h3>Autres leviers</h3><p>Romulus · compétence '+(skill+1)+' · '+(lv===null?'à renseigner':lv===20?'maximum':'niveau '+lv+' → '+(lv+1)+' · +0,5 point selon le QG, à vérifier en jeu')+'</p>'+(unit==='t'&&stat==='let'?'<button data-goal="research">Vérifier Exalted Cadence →</button>':'')+'</div>';
 $('edit4').onclick=()=>{$('materials').open=true;$('materials').scrollIntoView()};
 $('s4').onclick=()=>{
 if(simulated4){for(const [k,v] of simulated4)changeStock(k,v);simulated4=null}
 else{pin=p.id;simulated4=p.list.filter(c=>c.gap!==0).map(c=>[c.k,c.v]);for(const c of p.list)if(c.gap!==0)changeStock(c.k,c.n)}
 coachUI()};
}


const goals={
 stats:['Par statistique','Choisis une troupe et une statistique pour comparer les gains permanents.',''],
 bear:['Ours','Bottes, puis létalité des tireurs.','boot shot tech staff'],
 def:['Défense','Gants et ceinture renforcent la santé de l’infanterie. Compare-les au talisman avant de dépenser.','glove belt wall'],
 pvp:['PvP','Travaille la santé de ta première ligne et la létalité de tes tireurs, avec deux budgets distincts.','glove shot staff boot'],
 rally:['Ralliements','Si tu lances, regarde la capacité de ton ralliement avant de choisir une pièce.','rom boot shot'],
 svs:['SvS','Monte le bonus de préparation avant les dépenses, puis garde tes ressources pour les jours éligibles.','val boot watch shot'],
 research:['Recherche','Vérifie d’abord les prérequis réels de l’Académie de guerre. Compare le gain des tireurs aux autres options.','tech shot staff boot'],
 growth:['Puissance','Compare les paliers disponibles. Elle ne prédit pas tes dégâts.','shot watch staff wall coat lance four pet'],
 free:['Sans achat','Commence par les stocks disponibles et les ressources proches du seuil.','val boot shot watch hero four pet'],
 arena:['Arène','Vérifie que le héros fait partie de ton équipe avant de lui attribuer des fragments.','hero boot glove']
};
let extra,tracking,versus,goal='stats';
function startCoach(){quotes={};lens='overview';simulated4=null;stat='atk';unit='l';pin='';steps={};scope='step';
 extra={steel:'',shard:'',frag:'',tech:'',academy:'',garb:'',rom:''};tracking='';versus='';goal='stats'
}
function proposals(){
 const r={};
 const make=(name,img,level,benefit,why,when,costs,reason='')=>({name,img,level,benefit,why,when,costs,reason});
 const use=row=>Object.fromEntries(row.costs.map(c=>[c.key,c.need]));
 const rows=source.slice().sort((a,b)=>a.costs[0].need-b.costs[0].need);
 const boosted=(k,kind,u,title,why,when)=>{
   const x=rows.find(y=>y.kind===kind&&(!u||y.unit===u)&&(!title||title.includes(y.title)));
   if(!x)return;
   const img=kind==='charm'?({i:'wall',l:'spear',t:'shot'})[u]:pieces4[x.title]||kind;
   const unit=x.unit?' · '+unitNames[x.unit]:'';
   const label=x.title+(x.slot?' · talisman '+x.slot:'')+unit;
   const benefit=kind==='charm'?'Santé et létalité':kind==='gear'?'Attaque et défense':kind==='forge'?(x.title==='Gants'||x.title==='Ceinture'?'Santé':'Létalité'):'Progression';
   r[k]=make(esc(label),img,esc(x.level.join(' → ')),benefit,why,when,use(x),x.estimate?'Budget du palier complet, à vérifier':'');
 };
 const combat='Compare le bonus dans le jeu sur la pièce de ta marche principale.';
 boosted('boot','forge','t',['Bottes','Casque'],combat,'SvS J4 ou J5');
 boosted('glove','forge','i',['Gants'],combat,'SvS J4 ou J5');
 boosted('belt','forge','i',['Ceinture'],combat,'SvS J4 ou J5');
 for(const [k,u] of [['shot','t'],['wall','i'],['lance','l']])boosted(k,'charm',u,null,'Un seul emplacement à améliorer.','SvS J1, J3 ou J4');
 for(const [k,u] of [['watch','l'],['staff','t'],['coat','i']])boosted(k,'gear',u,null,'Budget de l’étoile complète. Vérifie les étapes déjà réalisées.','SvS J5');
 boosted('four','four',null,null,'Vérifie les bâtiments requis et le temps de construction.','SvS J1');
 boosted('pet','pet',null,null,'Coût de la tranche de dix niveaux. Vérifie le coût restant.','SvS J3 ou J5');
 const near=rows.filter(x=>x.kind==='hero').sort((x,y)=>Math.max(0,x.costs[0].need-(x.costs[0].stock||0))-Math.max(0,y.costs[0].need-(y.costs[0].stock||0)))[0];
 if(near)r.hero=make(esc(near.title),'hero',esc(near.level.join(' → ')),'Étoile suivante','Seulement si ce héros joue dans ta formation. Les fragments sont propres à ce héros.','SvS J2 ou J3',use(near));
 const val=getSkill('valerie',0),rom=getSkill('romulus',3);
 if(val!==null&&val<10)r.val=make('Valérie · préparation','val',val+' → '+(val+1),'+'+(val*2)+' % → +'+(val*2+2)+' %','Vérifie les conditions de relation et de compétence avant de réserver tes livres.','Avant la préparation SvS',val===6?{liv:3000}:{},val===6?'':'Coûts à vérifier en jeu');
 if(rom!==null&&rom<20)r.rom=make('Romulus · capacité','rom',rom+' → '+(rom+1),'+5 000 places de ralliement','À privilégier si tu lances le ralliement.','Avant le combat',extra.rom?{liv:+extra.rom}:{},'Prérequis à vérifier');
 const a=extra.tech===''?null:+extra.tech;





















 r.tech=make('Exalted Cadence','tech',a===null?'Niveau à préciser':a===5?'5 / 5':a+' → '+(a+1),a===5?'Létalité des tireurs +15 %':'+3 pts de % de létalité des tireurs',
 'Académie de guerre FC9 minimum. Le premier niveau exige Exalted War Garb 5. Ton Fourneau FC10 ne prouve pas que cette recherche est ouverte.','SvS J1, J2 ou J5 · recherche',a===null||a===5?{}:{steel:[36000,36000,54000,72000,108000][a],raf:[10,10,15,20,30][a],shard:[70,70,105,140,210][a]},a===null?'Renseigne ton niveau':a===5?'Au maximum':extra.academy!=='oui'?'Académie FC9 à confirmer':!a&&extra.garb!=='oui'?'Exalted War Garb 5 requis':'')
 ;
 for(const [id,p] of Object.entries(r)){
  p.id=id;p.list=Object.entries(p.costs).map(([k,n])=>{
   const v=k==='frag'&&extra.frag===''?read(near?.costs[0].stock):k==='liv'?stock[keys[4]]:k==='raf'?stock[keys[1]]:gear[k]??extra[k]??'';
   return {k,n,v,gap:v===''||v==null?null:Math.max(0,n-v)}
  });
  const missing=p.list.filter(c=>c.gap>0).sort((a,b)=>b.gap/b.n-a.gap/a.n);
  p.wall=missing[0];p.unknown=p.list.filter(c=>c.gap===null);
  p.ready=!p.reason&&!p.wall&&!p.unknown.length;
  p.near=p.wall&&p.wall.gap/p.wall.n<=.3;
  p.status=p.reason||(p.ready?'Stock suffisant':p.near?'À portée'+(p.unknown.length?' · à confirmer':''):p.wall?'À préparer':'Stock à préciser');
 }
 return r
}
const portrait=p=>'<img class="pic" src="'+pics[p.img]+'" alt="">';
function gaps(p){
 return p.list.map(c=>'<div class="line"><span>'+materials[c.k]+'</span><b>'+(c.gap===null?'?':fmt(c.v))+' / '+fmt(c.n)+'</b></div>'+bar(c.gap===null?0:c.v,c.n)+'<small>'+(c.gap===null?'À renseigner':c.gap?'Manque '+fmt(c.gap):'Couvert · reste '+fmt(c.v-c.n))+'</small>').join('')
}
function summary(p){
 return p.ready?'Toutes les ressources indiquées sont réunies.':(p.wall?'<b>'+fmt(p.wall.gap)+' '+materials[p.wall.k].toLowerCase()+'</b> à réunir. ':'')+p.unknown.map(c=>materials[c.k]+' à vérifier ('+fmt(c.n)+' requis).').join(' ')+(p.reason?' '+p.reason+'.':'')
}
function coachUI(){
 $('coach').className=goal==='stats'?'statmode':'';

 const stockNames=Object.keys(materials).concat('rom');
 const choice=(key,label,options)=>'<label>'+label+'<select id="ex_'+key+'">'+options.map(([k,t])=>'<option value="'+k+'" '+(String(extra[key])===String(k)?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 const yn=[['','À préciser'],['oui','Oui'],['non','Non']];
 $('coach').innerHTML='<div class="box" id="filters"><label class="ey">Mon objectif<select id="chooseGoal">'+Object.entries(goals).map(([k,g])=>'<option value="'+k+'" '+(goal===k?'selected':'')+'>'+g[0]+'</option>').join('')+'</select></label>'+(goal==='stats'?'':'<p>'+goals[goal][1]+'</p>')+(goal==='stats'?picker4():'')+'<div class="row" '+(goal==='stats'?'hidden':'')+'><button id="editMat">Mes stocks et recherches ↓</button><button id="compare">Comparer deux paliers ↓</button></div></div>'+(goal==='stats'?'<section id="insights" class="box"></section>':'')+'<div id="priorities"></div><details id="materials"><summary>Stocks, niveaux de recherche et coûts à confirmer</summary><div class="grid">'+
 choice('tech','Exalted Cadence',[['','Inconnu'],...Array.from({length:6},(_,i)=>[i,'Niveau '+i])])+choice('academy','Académie de guerre FC9 ou +',yn)+choice('garb','Exalted War Garb 5',yn)+stockNames.map(k=>input('ex_'+k,k==='liv'?stock[keys[4]]:k==='raf'?stock[keys[1]]:gear[k]??extra[k]??'',materials[k]||'Livres requis · Romulus')).join('')+'</div><p>Une case vide signifie « inconnu ». Les stocks sont simulés localement. Les options comparent des dépenses alternatives, jamais cumulées.</p><button id="returnCoach">Voir les priorités ↑</button></details><div id="comparison"></div><div id="diag"></div>';
 draw();
 $('editMat').onclick=()=>{$('materials').open=true;$('materials').scrollIntoView()};
 $('compare').onclick=()=>$('comparison').scrollIntoView();
 $('returnCoach').onclick=()=>$('priorities').scrollIntoView()
}
function draw(){if(goal==='stats')return draw4();
 const all=proposals(),set=goals[goal][2].split(' ').map(k=>all[k]).filter(p=>p&&p.reason!=='Au maximum');
 if(!set.length){
  $('priorities').innerHTML='<div class="box">Aucune cible calculable pour cet objectif. Complète les niveaux de ton espace ou vérifie les paliers déjà au maximum.</div>';
  $('comparison').innerHTML=$('diag').innerHTML='';return
 }
 const rank=p=>p.ready?0:p.near&&!p.reason?1:p.reason?3:2;
 if(goal!=='rally'&&goal!=='research'&&goal!=='arena')set.sort((a,b)=>rank(a)-rank(b));
 const top=set.slice(0,3),active=all[tracking]||top[0];
 const choose=(p)=>'<button data-track="'+p.id+'" class="'+(p.id===tracking?'on':'')+'">'+(p.id===tracking?'Suivi ✓ · libérer':'Suivre cet objectif')+'</button>';
 $('priorities').innerHTML='<div class="box lead"><div class="ey">'+(tracking?'Objectif épinglé · indépendant du classement':'Prochaine action')+'</div><div class="row">'+portrait(active)+'<div><h2>'+active.name+'</h2>'+active.level+'</div></div><b>'+active.benefit+'</b><p>'+summary(active)+'</p><p>'+active.why+'</p><div class="row">'+choose(active)+'<button id="doSim">Simuler les matériaux manquants</button></div><small>La simulation complète les quantités connues, sans valider les prérequis.</small></div>'+
 '<h2>Mes priorités</h2><div class="cards">'+top.map((p,i)=>'<div class="box"><div class="ey">0'+(i+1)+'　·　'+p.status+'</div>'+portrait(p)+'<h3>'+p.name+'</h3><p>'+p.level+'</p><b>'+p.benefit+'</b><p>'+p.why+'</p><span class="chip">'+p.when+'</span>'+gaps(p)+'<p>'+choose(p)+'</p></div>').join('')+'</div><p class="muted">Classement indicatif par objectif puis disponibilité. Ralliements, Arène et Recherche gardent la spécialité en tête. Aucun pourcentage de dégâts réels n’est déduit des niveaux.</p>'+
 '<div class="split"><div class="box"><h3>Ma liste de courses</h3><p>Pour '+active.name+'</p>'+active.list.filter(c=>c.gap!==0).map(c=>line(materials[c.k],c.gap===null?'Vérifier le stock':'+'+fmt(c.gap))).join('')+(active.ready?'<p class="ok">Aucun achat nécessaire pour les coûts listés.</p>':'')+'<p class="muted">'+active.when+'</p></div><div class="box"><h3>À éviter</h3><p>'+({bear:'Ne monte pas une pièce de santé pour augmenter la létalité de tes tireurs. Vérifie que le héros équipé part à la chasse.',svs:'Ne compte pas les mêmes livres pour monter Valérie avant le SvS et pour marquer des points pendant le SvS.',def:'Ne dépense pas deux fois les mêmes pierres pour les gants et la ceinture. Ce sont deux choix concurrents.',research:'Ne confonds pas les cristaux de feu avec les éclats de recherche.',arena:'Vérifie les niveaux de Holger avant de lui réserver des livres.',rally:'Si tu rejoins un ralliement, ne priorise pas la capacité du lanceur.',growth:'La puissance ne mesure pas à elle seule la qualité de ta marche.',free:'Un stock inconnu ne justifie pas un achat.',pvp:'Ne choisis pas simplement la pièce la plus basse sans vérifier le type de troupe.'})[goal]+'</p><button data-tab="svs">Simuler mes points SvS →</button></div></div>';
 $('doSim').disabled=!active.list.length||active.ready;
 $('doSim').onclick=()=>{tracking=active.id;for(const c of active.list)if(c.gap!==0)changeStock(c.k,c.n);coachUI()};
 const other=all[versus]&&versus!==active.id?all[versus]:top.find(p=>p.id!==active.id)||Object.values(all).find(p=>p!==active);
 if(other){ $('comparison').innerHTML='<div class="box"><div class="ey">Comparateur · une option à la fois</div><h2>'+active.name+' ou…</h2><select aria-label="Seconde amélioration" id="vs">'+Object.values(all).filter(z=>z.id!==active.id).map(z=>'<option value="'+z.id+'" '+(z===other?'selected':'')+'>'+z.name+'</option>').join('')+'</select><div class="split">'+[active,other].map(p=>'<div class="box"><h3>'+p.name+'</h3><p>'+p.level+'</p><b>'+p.benefit+'</b><p>'+summary(p)+'</p>'+gaps(p)+'</div>').join('')+'</div></div>';
 $('vs').onchange=e=>{versus=e.target.value;draw()};}else $('comparison').innerHTML='';
 const buffs=grade(({bear:'tigre',rally:'rhino',def:'gorille',pvp:'mammouth'})[goal]);
 $('diag').innerHTML='<div class="split"><div class="box"><h2>Profil de forge</h2>'+radar()+'</div><div class="box"><h2>Mon espace</h2>'+line('Héros',app.ESPHER.mes().length)+line('Valérie · préparation',getSkill('valerie',0)??'?')+line('Romulus · capacité',getSkill('romulus',3)??'?')+(buffs?'<p>'+esc(buffs)+'</p>':'')+'</div></div>'+
 '<details><summary>Repères et sources</summary><p>Coûts et niveaux issus de ton relevé et des <a href="https://github.com/Gwentex/qg-sparta/blob/4b62991/espace-calcul.js">tables du QG</a>. <a href="https://wosunraveled.com/en/upgrades/hero-gear">Rôle des pièces</a> · <a href="https://tatsuyaki.com/encyclopedia/experts/valeria">Valérie</a> · <a href="https://outof.games/realms/whiteoutsurvival/database/research/flame-tech/exalted-cadence/">Exalted Cadence</a>. Les données du jeu priment. Les chiffres de recherche sont limités à cette branche et les coûts de Romulus sont à saisir.</p></details>'
}
function changeStock(k,v){
 if(k==='cri')stock[keys[0]]=gear.cri=v;else if(k==='liv')stock[keys[4]]=gear.liv=v;
 else if(k==='raf')stock[keys[1]]=gear.raf=v;
 else if(k in gear){gear[k]=v;if(k==='ess')stock[keys[5]]=v}
 else extra[k]=v
}
function radar(){
 const poly=a=>a.map((v,i)=>[155+v*5*Math.sin(i*Math.PI/2),124-v*5*Math.cos(i*Math.PI/2)].join(',')).join(' ');
 const groups=forgeProfile;if(groups.some(g=>g[2].some(x=>x==null)))return '<p>Complète les douze niveaux de forge pour afficher le graphique.</p>';
 return '<svg viewBox="0 0 310 251" width="100%" style="max-height:250px" aria-label="Niveaux des quatre pièces"><g fill="none" stroke="#78543c">'+[5,10,15,20].map(v=>'<polygon points="'+poly([v,v,v,v])+'"/>').join('')+groups.map(([n,c,a],i)=>'<polygon stroke="'+c+'" stroke-width="2.5" stroke-dasharray="'+(i?'6 3':'none')+'" fill="'+c+'12" points="'+poly(a)+'"/>').join('')+'</g><g text-anchor="middle" fill="#ffe1c1" font-size="13"><text x="155" y="15">Casque</text><text x="283" y="128">Gants</text><text x="155" y="244">Ceinture</text><text x="25" y="128">Bottes</text></g></svg>'+groups.map(([n,c,a])=>line('<span style="color:'+c+'">'+n+'</span>',a.join(' / '))).join('')
}

function showPlan(){mount();$('event').hidden?$(mode==='coach'?'coach':'missions').scrollIntoView():$('event').scrollIntoView()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const x=b.dataset;
 if(x.j4){const s=state.svs;stock[troop]=Math.ceil((current.buckets[3].ms.at(-1)-.5)/current.bonus/TP[s.t]);caps[troop]='';s.strategy=0;day=3;showPlan();return}
 if(x.tab){mode=x.tab;day=0;showPlan()}
 if(x.stat||x.unit||x.scope||x.option){
   stat=x.stat||stat;unit=x.unit||unit;scope=x.scope||scope;pin=x.option||'';coachUI();if(pin)$('priorities').scrollIntoView();return
 }
 if(x.goal){pin='';goal=x.goal;tracking='';versus='';coachUI()}
 if(x.track){tracking=x.track===tracking?'':x.track;draw();$('priorities').scrollIntoView()}
 if(x.day!=null){day=+x.day;render()}
 if(x.strat!=null){state[mode].strategy=+x.strat;showPlan()}
 if(b.id==='edit'){$('inventory').open=true;$('inventory').scrollIntoView()}
 if(b.id==='back')$('results').scrollIntoView();
 if(b.id==='reset'&&confirm('Restaurer le relevé du joueur et effacer toutes les simulations ?')){mode='coach';reset()}
 if(b.id==='export'){
  const lines=['Étape;Action;Quantité;Points unitaires;Points bruts;Total étape avec bonus'];
  current.buckets.forEach(d=>{for(const r of d.items)lines.push([d.i+1,r.name.replace(/^\+/,'Gain '),r.q,r.rate,r.pts,''].join(';'));lines.push([d.i+1,'Total','','','',d.score].join(';'))});
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Plan-SPARTA-'+mode+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
});
document.addEventListener('input',e=>{
 const el=e.target,{id,dataset:x}=el,v=Math.min(+(el.max||1e9),Math.floor(Math.max(0,+el.value||0)));
 if(el.tagName==='INPUT'&&el.value!==''&&+el.value!==v)el.value=v;
 if(id==='chooseGoal'){goal=el.value;tracking='';pin='';versus='';coachUI();return}
 if(x.piece){steps[x.piece]=v;pin='';draw();return}
 if(id.startsWith('ex_')){simulated4=null;
   const k=id.slice(3);changeStock(k,el.tagName==='SELECT'||el.value===''?el.value:v);draw();return
 }
 if(mode==='mobil'){if(id==='bal')multi.level=v;if(x.m!=null)missions[x.m]=v;if(x.u!=null)multi[x.u]=v;missionScore();return}
 if(!state[mode])return;
 if(x.stock!=null||x.cap!=null){
   const key=Object.keys(rates[mode])[+(x.stock??x.cap)];
   (x.stock!=null?stock:caps)[key]=el.value===''?'':v;
   if(key===keys[5])gear.ess=stock[key];if(key===keys[0])gear.cri=stock[key];
 }else if(Object.hasOwn(state[mode],id))state[mode][id]=v;
 if(id==='strategy')mount();else render()
});
reset();
if(typeof ResizeObserver!=='undefined'){
 const observer=new ResizeObserver(()=>{if(window.frameElement)window.frameElement.style.height=Math.ceil(document.querySelector('main').getBoundingClientRect().height+8)+'px'});
 observer.observe(document.querySelector('main'));
}
})();