// Mon Espace Sparta, onglet « Mes calculateurs » : ce qu'il manque pour le prochain niveau.
// Les niveaux et les réserves viennent de l'espace du joueur (window.ESPDB). Sans espace, tout reste sur l'appareil (qg-pc-<calculateur>, qg-res).
// Chargé en premier par la page Mon compte : doit marcher seul, même si la base ne répond pas.
window.ESPCAL=(()=>{
const $=id=>document.getElementById(id),zone=$('pcZone');
const LSv=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)??d}catch{return d}},LSs=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const FR=(n,d=0)=>(+n).toLocaleString('fr-FR',{maximumFractionDigits:d});
const big=n=>n>=1e9?FR(n/1e9,2)+' Md':n>=1e6?FR(n/1e6,1)+' M':n>=1e4?FR(n/1e3,1)+' k':FR(n);
const dur=sec=>{sec=Math.round(sec);const d=Math.floor(sec/86400),h=Math.floor(sec%86400/3600),m=Math.floor(sec%3600/60);return d?`${d} j ${h} h`:h?`${h} h ${m} min`:m?`${m} min`:`${sec} s`};
// Fourneau : [niveau de départ, coût d'une étape, coût de la 5e étape si différent]. Coût = [cristaux, cristaux raffinés, viande M, bois M, charbon M, fer M, jours].
// Étape par étape, deux sources concordent (31/12/2026) : heaven-guardian.com (totaux par palier) et outof.games (base de données, étape par étape).
const FUR=[['Niveau 30',[132,0,67,67,13,3.3,7]],['FC1',[158,0,72,72,14,3.6,9]],['FC2',[238,0,79,79,15,3.9,11]],['FC3',[280,0,82,82,16,4.1,12]],['FC4',[335,0,84,84,16,4.2,14]],
 ['FC5',[200,10,96,96,19,4.8,15],[100,20]],['FC6',[240,15,100,100,21,5.4,18],[120,30]],['FC7',[240,20,130,130,26,6.6,20],[120,40]],['FC8',[280,30,140,140,29,7.2,13],[140,60]],['FC9',[350,70,160,160,33,8.4,20],[175,140]]];
const FSTEPS=[{n:'Niveau 30'}];FUR.forEach(([n,c,f],i)=>{for(let j=0;j<5;j++)FSTEPS.push({n:j<4?`${n}-${j+1}`:'FC'+(i+1),c:j===4&&f?[...f,...c.slice(2)]:c})});
const TRD={inf:{n:'Infanterie',t:[[36,27,7,2,12,3],[58,44,10,3,17,4],[92,69,17,4,24,6],[120,90,21,5,32,9],[156,117,27,6,44,13],[186,140,33,7,60,20],[279,210,49,11,83,28],[558,419,98,21,113,38],[1394,1046,244,51,131,50],[2788,2091,488,102,152,66],[6970,5228,1220,253,180,80]]},
 lan:{n:'Lanciers',t:[[32,30,7,2,12,3],[51,48,10,3,17,4],[81,76,16,4,24,6],[105,99,21,5,32,9],[136,129,27,7,44,13],[163,154,32,8,60,20],[244,231,48,11,83,28],[488,461,95,22,113,38],[1220,1151,237,55,131,50],[2440,2301,474,109,152,66],[6099,5751,1185,271,180,80]]},
 mar:{n:'Tireurs',t:[[23,34,6,2,12,3],[36,54,9,4,17,4],[58,86,15,5,24,6],[75,111,19,6,32,9],[97,144,24,8,44,13],[117,173,29,10,60,20],[175,258,44,14,83,28],[349,516,87,28,113,38],[872,1290,217,70,131,50],[1743,2579,433,140,152,66],[4357,6448,1081,349,180,80]]}};
// Équipement du chef : [nom, alliage, solution de polissage, plans, ambre lunaire, puissance]
const GEAR=[['Vert ★0',1500,15,0,0,224400],['Vert ★1',3800,40,0,0,306000],['Bleu ★0',7000,70,0,0,408000],['Bleu ★1',9700,95,0,0,510000],['Bleu ★2',0,0,45,0,612000],['Bleu ★3',0,0,50,0,714000],['Violet ★0',0,0,60,0,816000],['Violet ★1',0,0,70,0,885360],['Violet ★2',6500,65,40,0,954720],['Violet ★3',8000,80,50,0,1024080],
 ['Violet P1 ★0',10000,95,60,0,1093440],['Violet P1 ★1',11000,110,70,0,1162800],['Violet P1 ★2',13000,130,85,0,1232160],['Violet P1 ★3',15000,160,100,0,1301520],['Or ★0',22000,220,40,0,1362720],['Or ★1',23000,230,40,0,1423920],['Or ★2',25000,250,45,0,1485120],['Or ★3',26000,260,45,0,1546320],
 ['Or P1 ★0',28000,280,45,0,1607520],['Or P1 ★1',30000,300,55,0,1668720],['Or P1 ★2',32000,320,55,0,1729920],['Or P1 ★3',35000,340,55,0,1791120],['Or P2 ★0',38000,390,55,0,1852320],['Or P2 ★1',43000,430,75,0,1913520],['Or P2 ★2',45000,460,80,0,1974720],['Or P2 ★3',48000,500,85,0,2040000],
 ['Légendaire ★0',50000,530,85,10,2142000],['Légendaire ★1',52000,560,90,10,2244000],['Légendaire ★2',54000,590,95,10,2346000],['Légendaire ★3',56000,620,100,10,2448000],['Légendaire P1 ★0',59000,670,110,15,2550000],['Légendaire P1 ★1',61000,700,115,15,2652000],['Légendaire P1 ★2',63000,730,120,15,2754000],['Légendaire P1 ★3',65000,760,125,15,2856000],
 ['Légendaire P2 ★0',68000,810,135,20,2958000],['Légendaire P2 ★1',70000,840,140,20,3060000],['Légendaire P2 ★2',72000,870,145,20,3162000],['Légendaire P2 ★3',74000,900,150,20,3264000],['Légendaire P3 ★0',77000,950,160,25,3366000],['Légendaire P3 ★1',80000,990,165,25,3468000],['Légendaire P3 ★2',83000,1030,170,25,3570000],['Légendaire P3 ★3',86000,1070,180,25,3672000],
 ['Légendaire P4 ★0',120000,1500,250,40,3876000],['Légendaire P4 ★1',140000,1650,275,40,4080000],['Légendaire P4 ★2',160000,1800,300,40,4284000],['Légendaire P4 ★3',180000,1950,325,40,4488000],['Légendaire P5 ★0',200000,2100,350,60,4692000],['Légendaire P5 ★1',220000,2250,375,60,4896000],['Légendaire P5 ★2',240000,2400,400,60,5100000],['Légendaire P5 ★3',260000,2550,425,60,5304000],['Légendaire P6 ★0',280000,2700,450,80,5508000],['Légendaire P6 ★1',300000,2850,475,80,5712000],['Légendaire P6 ★2',320000,3000,500,80,5916000],['Légendaire P6 ★3',340000,3150,525,80,6120000]];

// Talismans : coût de chaque niveau [guides, plans, secrets, bonus %, puissance]
const CHARM=[[5,5,0,9,205700],[40,15,0,12,288000],[60,40,0,16,370000],[80,100,0,19,452000],[100,200,0,25,576000],[120,300,0,30,700000],[140,400,0,35,824000],[200,400,0,40,948000],[300,400,0,45,1072000],[420,420,0,50,1196000],[560,420,0,55,1320000],[580,450,15,64,1536000],[580,450,30,73,1752000],[600,500,45,82,1968000],[600,500,70,91,2184000],[650,550,100,100,2400000],[765,630,135,109,2616000],[1300,1130,180,118,2832000]];
// Héros : fragments par étape [étape 1..6][étoile 1..5]
const HSH=[[1,5,15,40,100],[1,5,15,40,100],[2,5,15,40,100],[2,5,15,40,100],[2,5,15,40,100],[2,15,40,100,100]];
const HSTEPS=[{n:'0 étoile',c:0}];for(let st=1;st<=5;st++)for(let t=1;t<=6;t++)HSTEPS.push({n:t<6?`${st-1}★ et ${t}/6`:`${st}★`,c:HSH[t-1][st-1]});
// Animaux : par tranche de 10 niveaux [nourriture, manuels, potions, sérums]
const PETR={c:{n:'Commun (max 50)',t:[[1715,15,0,0],[3180,30,0,0],[5010,45,10,0],[7660,60,20,0],[11310,90,30,10]]},
 n:{n:'Peu commun (max 60)',t:[[2530,20,0,0],[5360,40,0,0],[9020,60,10,0],[14320,90,20,0],[21620,130,30,10],[30920,175,50,20]]},
 r:{n:'Rare (max 70)',t:[[3795,25,0,0],[8040,50,0,0],[13530,75,10,0],[21480,100,20,0],[32430,155,30,10],[46380,200,50,20],[63300,255,80,40]]},
 sr:{n:'Épique (max 80)',t:[[5060,30,0,0],[10720,60,0,0],[18040,95,10,0],[28640,125,20,0],[43240,190,30,10],[61840,250,50,20],[84400,310,80,40],[108480,380,100,60]]},
 ssr:{n:'Mythique (max 100)',t:[[6325,35,0,0],[13400,70,0,0],[22550,110,15,0],[35800,145,35,0],[54050,220,50,10],[77300,290,65,20],[105500,365,85,40],[135600,440,100,60],[172000,585,115,80],[212100,730,135,100]]}};
const EXPS=[['Cyrille','Chasse à l\'ours',275,21150],['Agnes','Économie de la ville',275,21000],['Holger','Arène',440,81000],['Romulus','Militaire',1820,413500],['Baldur','Événements d\'alliance',330,63000],['Fabian','Bataille de la Fonderie',660,156500],['Valeria','Combat SvS',1100,345000],['Ronne','Route commerciale',440,108000],['Kathy','Mines',550,126000],['Gareth','Survie des troupes',2730,1313500],['Justus','Croissance des experts',440,73500]];
const FORGE=Array.from({length:20},(_,i)=>[(i+1)*10,i>=10?i-9:0]);
const VIPP=[0,2500,5000,12500,30000,40000,60000,100000,350000,600000,1200000,2400000];
const PIECES=['Chapeau','Montre','Manteau','Pantalon','Bague','Bâton'];
// Noms relevés dans le jeu (apparence Légendaire P5 et P6)
const EQI=['chapeau','montre','manteau','pantalon','bague','baton'],EQN=['Couronne Polaris','Marque Éternelle','Aube Enneigée','Sentier de Météore','Serment de Lumière','Éclat Majestueux'],EQT=[['lancier','Lanciers'],['inf','Infanterie'],['tireur','Tireurs']];
const EQC={Vert:['#3f8f45','#6fd077','#a9e0a4'],Bleu:['#2a5ea8','#62aef5','#9ccdf2'],Violet:['#6d2bb8','#b27bff','#cfaef0'],Or:['#a3561f','#ff9a5a','#f2c49b'],'Légendaire':['#a8303a','#ff7f84','#eda9a6']};
const ICO={'Alliage trempé':'alliage','Solution de polissage':'solution','Plans de conception':'plans','Ambre lunaire':'ambre','Guides de talisman':'guide','Plans de talisman':'plan-tal','Secrets de talisman':'secret'};
// Lus aussi par Mon Espace Sparta (espace-equip.js)
window.QG_EQ={GEAR,CHARM,PIECES,EQI,EQN,EQT,EQC};window.QG_PET=PETR;
const EXK=['cyrille','agnes','holger','romulus','baldur','fabian','valerie','ronne','kathy','gareth','justus'];

// ----- ce que le QG sait déjà du joueur -----
const D=()=>window.ESPDB&&ESPDB.st&&ESPDB.st.data||null,EQ=()=>D()&&window.ESPEQU,HE=()=>D()&&window.ESPHER,AN=()=>D()&&window.ESPANI,EX=()=>D()&&window.ESPEXP;
// Réserves : [clé, libellé, maximum, ancien champ sur l'appareil, aide]. Dans la base, espaces/<eid>.res.<clé> = nombre écrit en texte.
const RES=Object.fromEntries([['cri','Mes cristaux de feu',1e7,'four.pFc'],['raf','Mes cristaux de feu raffinés',1e6,'four.pRf'],['via','Ma viande (en millions)',1e6],['boi','Mon bois (en millions)',1e6],['cha','Mon charbon (en millions)',1e6],['fer','Mon fer (en millions)',1e6],
 ['vco','Bonus de vitesse de construction (%)',2000,'four.pSp'],['aco','Mes accélérateurs de construction (jours)',1e5],['ven',"Bonus de vitesse d'entraînement (%)",2000,'trp.tSp'],['aen',"Mes accélérateurs d'entraînement (jours)",1e5],
 ['all','Mon alliage trempé',1e9,'gear.gS1'],['sol','Ma solution de polissage',1e8,'gear.gS2'],['pla','Mes plans de conception',1e7,'gear.gS3'],['amb','Mon ambre lunaire',1e6,'gear.gS4'],
 ['gui','Mes guides de talisman',1e7,'charm.cS1'],['pta','Mes plans de talisman',1e7,'charm.cS2'],['sec','Mes secrets de talisman',1e6,'charm.cS3'],['ess',"Mes pierres d'essence",1e6,'forge.fS1'],['myt','Mes équipements mythiques en double',1e5,'forge.fS2'],
 ['nou','Ma nourriture',1e9,'pet.pS1'],['mdr','Mes manuels de dressage',1e7,'pet.pS2'],['pot','Mes potions énergisantes',1e7,'pet.pS3'],['ser','Mes sérums de renforcement',1e7,'pet.pS4'],['sce',"Mes sceaux d'expert",1e6,'exp.eS1'],['liv','Mes livres de savoir',1e9,'exp.eS2'],['vip','Niveau VIP',12,'vip.vA'],['vpt','Points déjà gagnés dans ce niveau',1e7,'vip.vP']].map(([k,l,m,o])=>[k,{l,m,o}]));
const res=k=>{const d=D(),v=d&&d.res&&d.res[k];if(v!==undefined&&v!==null&&v!=='')return +v;let a=LSv('qg-res',{})[k];if(a===undefined&&RES[k].o){const [c,i]=RES[k].o.split('.');a=LSv('qg-pc-'+c,{})[i]}return a===undefined||a===''||a===null||!(+a>=0)?null:+a};
const setRes=(k,v)=>{v=v===null?'':String(Math.round(v*100)/100);if(D())ESPDB.put('res',k,v);else LSs('qg-res',{...LSv('qg-res',{}),[k]:v})};
const fcEsp=()=>{const f=D()&&(D().prof||{}).fc;if(!f)return null;const m=/^FC(\d+)$/.exec(f);return m?+m[1]*5:0};
const pv=k=>LSv('qg-pc-'+k,{});
// Étape du Fourneau : l'espace connaît le palier, l'appareil garde l'étape à l'intérieur du palier
const etape=()=>{const v=pv('four'),l=v.pA===undefined?null:+v.pA,e=fcEsp();return e===null?l:l!==null&&l>=e&&l<e+5?l:e};
const piece=i=>{const q=EQ();if(q){const g=q.chef(i).g;if(g!==null)return g-1}const v=pv('gear')['gA'+i];return v===undefined?-1:+v};
const tals=t=>{const q=EQ();if(!q)return[];return [0,1,2,3,4,5].filter(i=>!t||EQT[i>>1][0]===t).flatMap(i=>q.chef(i).t).filter(x=>x!==null)};
const TYF={l:'Lanciers',i:'Infanterie',t:'Tireurs'};
const forges=t=>{const q=EQ();if(!q)return[];return Object.keys(TYF).filter(c=>!t||c===t).flatMap(c=>[0,1,2,3].map(j=>q.hero(c,j))).filter(d=>d.q>=2&&d.f!==null).map(d=>d.f)};
const betes=()=>{const a=AN();return a?WOS_ANIMAUX.map(x=>({x,n:a.get(x).n})).filter(o=>o.n>0):[]};
const siens=()=>{const h=HE();return h?h.mes().map(({h:x})=>({x,d:h.get(x)})):[]};

// ----- morceaux de formulaire -----
const sel=(id,opts,cur)=>`<select id="${id}">${opts.map(([v,t])=>`<option value="${v}"${String(cur)===String(v)?' selected':''}>${t}</option>`).join('')}</select>`;
const num=(id,cur,ph='')=>`<input id="${id}" type="number" min="0" inputmode="numeric" value="${cur??''}" placeholder="${ph}">`;
const champ=k=>`<label>${RES[k].l}<input data-res="${k}" type="number" min="0" max="${RES[k].m}" step="any" inputmode="decimal" value="${res(k)??''}"></label>`;
const stocks=(t,l)=>`<h4 class="pch">${t}</h4><div class="g2">${l.map(champ).join('')}</div>`;
const repris=on=>on?'<p class="note pcr">Niveaux repris de ton espace.</p>':'';
// need = ce qu'il faut, stock = ce que le joueur a (null = pas donné)
function sumRow(l,need,fmt,stock=null,hi){const m=stock===null?'':need>stock?`<span class="miss">il manque ${fmt(need-stock)}</span>`:`<span class="ok">tu as assez</span>`;
 return `<div class="r${hi?' hi':''}"><span>${ICO[l]?`<img class="mi" src="img/obj/mat-${ICO[l]}.webp" alt="">`:''}${l}</span><div><b>${fmt(need)}</b>${m}</div></div>`}
const M=k=>{const v=res(k);return v===null?null:v*1e6},J=k=>{const v=res(k);return v===null?null:v*86400};
// Rien à calculer : on montre ce que le joueur a en réserve au lieu d'une colonne de zéros
const reserve=l=>{const L=l.filter(([,k])=>res(k)!==null);return L.length?`<p class="pcm">En réserve</p>`+L.map(([n,k,f])=>`<div class="r"><span>${ICO[n]?`<img class="mi" src="img/obj/mat-${ICO[n]}.webp" alt="">`:''}${n}</span><b>${f==='M'?big(res(k)*1e6):f==='J'?dur(res(k)*86400):FR(res(k))}</b></div>`).join(''):''};
const R4=[['Cristaux de feu','cri'],['Cristaux raffinés','raf'],['Viande','via','M'],['Bois','boi','M'],['Charbon','cha','M'],['Fer','fer','M'],['Accélérateurs de construction','aco','J']];

let cur='four',curEq=0;
const CLE=['four','trp','gear','charm','hero','forge','pet','exp','vip'];
const look=(c,p)=>c==='Légendaire'?p>4?7:p>3?6:5:['Vert','Bleu','Violet','Or'].indexOf(c)+1;
function eqUI(){const lv=i=>+$('gA'+i).value,inf=i=>{const n=lv(i);if(n<0)return null;const m=/^(\S+?)(?: P(\d))? ★(\d)$/.exec(GEAR[n][0]);return {c:EQC[m[1]],p:m[2],s:+m[3],n,a:look(m[1],+m[2]||0)}};
 const slot=i=>{const q=inf(i);return `<button type="button" class="eqs${q?'':' no'}" data-eq="${i}" aria-pressed="${i===curEq}" aria-label="${PIECES[i]}"${q?` style="--ra:${q.c[0]};--rb:${q.c[1]};--rc:${q.c[2]}"`:''}><span class="f"><img src="img/obj/eq-${q?q.a:1}-${EQI[i]}.webp" alt=""></span>${q&&q.p?`<span class="p">P${q.p}</span>`:''}${q&&q.s?`<span class="s">${'★'.repeat(q.s)}</span>`:''}<span class="t">${`<img src="img/obj/eq-t-${EQT[i>>1][0]}.webp" alt="">`.repeat(3)}</span></button>`};
 const q=inf(curEq),pw=q?GEAR[q.n][5]:0;
 $('eqBox').innerHTML=`<div class="eqc">${[0,2,4].map(slot).join('')}</div><div class="eqm"><img class="g" src="img/obj/eq-${q?q.a:1}-${EQI[curEq]}.webp" alt=""><b>${q&&pw>=4692000?EQN[curEq]:PIECES[curEq]}</b><span>${q?GEAR[q.n][0]:'Pas encore renseigné'}</span>${q?`<span class="pw">${FR(pw)}</span>`:''}<span class="st">${EQT[curEq>>1][1]}</span>${q?`<span class="st">Attaque et défense +${FR(pw/24000,2)} %</span>`:''}</div><div class="eqc">${[1,3,5].map(slot).join('')}</div>`;
 document.querySelectorAll('[data-eqr]').forEach(e=>e.classList.toggle('on',+e.dataset.eqr===curEq))}
const suiv=(b,a,def,max)=>b!==undefined&&+b>a?+b:Math.min(max,def);
function render(){document.querySelectorAll('#pcTabs [data-pc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pc===cur));const v=pv(cur);let h='';
 if(cur==='four'){const o=FSTEPS.map((x,i)=>[i,x.n]),a=etape()??0,p=D()&&(D().prof||{}).fc;
  h=`<h3>Fourneau</h3><p class="note" style="margin:0 0 10px">Du niveau 30 à FC10, étape par étape. L'Ambassade doit être au même niveau, plus un camp de troupes selon le palier.</p>${repris(fcEsp()!==null)}${p&&+p<30?'<p class="note">Ton Fourneau n\'est pas encore au niveau 30 : ce calcul commence après.</p>':''}
  <div class="g2"><label>Niveau actuel${sel('pA',o,a)}</label><label>Objectif${sel('pB',o,suiv(v.pB,a,(Math.floor(a/5)+1)*5,FSTEPS.length-1))}</label></div>${stocks('Mes réserves',['cri','raf','via','boi','cha','fer','vco','aco'])}`}
 else if(cur==='trp'){const ty=Object.entries(TRD).map(([k,t])=>[k,t.n]),ti=Array.from({length:11},(_,i)=>[i,'T'+(i+1)]),m=/^T(\d+)$/.exec(D()&&(D().prof||{}).trp||''),T=m?Math.min(10,+m[1]-1):9;
  h=`<h3>Entraîner</h3>${repris(!!m)}<div class="g3"><label>Type${sel('tT',ty,v.tT??'inf')}</label><label>Niveau${sel('tL',ti,v.tL??T)}</label><label>Nombre${num('tN',v.tN,'Ex. 5000')}</label></div>
  <h3>Promouvoir</h3><div class="g3"><label>Du niveau${sel('tA',ti,v.tA??Math.max(0,T-1))}</label><label>Au niveau${sel('tB',ti,v.tB??T)}</label><label>Nombre${num('tP',v.tP)}</label></div>
  <p class="note">Une promotion coûte la différence entre les deux niveaux. Le type choisi en haut sert aussi pour la promotion.</p>${stocks('Mes réserves',['via','boi','cha','fer','ven','aen'])}`}
 else if(cur==='charm'){const n=tals().length,m=n?v.cM??'*':'',o=Array.from({length:19},(_,i)=>[i,'Niveau '+i]),mn=n&&m?Math.min(...(tals(m==='*'?'':m).length?tals(m==='*'?'':m):[0])):+(v.cA??0);
  h=`<h3>Talismans du chef</h3><div class="taltop">${EQT.map(e=>`<figure><img src="img/obj/eq-t-${e[0]}.webp" alt=""><figcaption>${e[1]}</figcaption></figure>`).join('')}</div>${n?`${repris(m)}<div class="g2"><label>Quels talismans${sel('cM',[['*','Tous mes talismans'],...EQT,['','Un groupe au choix']],m)}</label>${m?`<label>Objectif${sel('cB',o.slice(1),suiv(v.cB,mn,mn+1,18))}</label>`:'<div></div>'}</div>`:'<p class="note" style="margin:0 0 10px">Chaque pièce d\'équipement porte 3 talismans, soit 18 au total. Calcule pour un groupe de talismans au même niveau.</p>'}
  ${m?'':`<div class="g3" style="margin-top:12px"><label>Nombre de talismans${num('cN',v.cN??3)}</label><label>Niveau actuel${sel('cA',o,v.cA??0)}</label><label>Objectif${sel('cB',o,v.cB??10)}</label></div>`}${stocks('Mes réserves',['gui','pta','sec'])}`}
 else if(cur==='hero'){const o=HSTEPS.map((x,i)=>[i,x.n]),S=siens().filter(s=>(s.d.pas??0)<30),s=v.hH===''?null:S.find(s=>s.x.id===v.hH)||S[0],a=s?s.d.pas??0:+(v.hA??0);
  h=`<h3>Étoiles d'un héros</h3><p class="note" style="margin:0 0 10px">Chaque étoile se monte en 6 étapes. La plupart des héros se débloquent avec 10 fragments.</p>${repris(!!s)}${S.length?`<label style="margin-bottom:12px">Héros${sel('hH',[...S.map(s=>[s.x.id,s.x.n]),['','Un héros au choix']],s?s.x.id:'')}</label>`:''}
  <div class="g3"><label>Niveau actuel${sel('hA',o,a)}</label><label>Objectif${sel('hB',o,suiv(v.hB,a,s?(Math.floor(a/6)+1)*6:30,30))}</label><label>Mes fragments${num('hS',s?s.d.frag:v.hS)}</label></div>`}
 else if(cur==='forge'){const n=forges().length,m=n?v.fM??'*':'',o=Array.from({length:21},(_,i)=>[i,'Niveau '+i]),L=forges(m==='*'?'':m),mn=L.length?Math.min(...L):0;
  h=`<h3>Forge de maîtrise</h3><p class="note" style="margin:0 0 10px">Pour l'équipement mythique des héros. À partir du niveau 11, chaque niveau demande aussi des copies de l'équipement mythique.</p>${n?`${repris(m)}<div class="g2"><label>Quelles pièces${sel('fM',[['*','Toutes mes pièces'],...Object.entries(TYF),['','Un groupe au choix']],m)}</label>${m?`<label>Objectif${sel('fB',o.slice(1),suiv(v.fB,mn,mn+1,20))}</label>`:'<div></div>'}</div>`:''}
  ${m?'':`<div class="g3" style="margin-top:12px"><label>Nombre de pièces${num('fN',v.fN??1)}</label><label>Niveau actuel${sel('fA',o,v.fA??0)}</label><label>Objectif${sel('fB',o,v.fB??10)}</label></div>`}${stocks('Mes réserves',['ess','myt'])}`}
 else if(cur==='pet'){const B=betes(),m=B.length?v.pP??'*':'',b=B.find(o=>o.x.id===m),ra=Object.entries(PETR).map(([k,x])=>[k,x.n]),R=PETR[v.pR||'ssr'],mx=b?b.x.max:m==='*'?100:R.t.length*10,o=Array.from({length:mx/10+1},(_,i)=>[i*10,'Niveau '+(i*10||1)]);
  h=`<h3>Animaux</h3><p class="note" style="margin:0 0 10px">Les coûts se comptent par tranche de 10 niveaux.</p>${B.length?`${repris(m)}<div class="g2"><label>Quels animaux${sel('pP',[['*','Tous mes animaux débloqués'],...B.map(o=>[o.x.id,o.x.n]),['','Un animal au choix']],b?b.x.id:m==='*'?'*':'')}</label>${m?`<label>Objectif${sel('pM',o.slice(1),Math.min(mx,+(v.pM||mx)))}</label>`:'<div></div>'}</div>`:''}
  ${m?'':`<div class="g3" style="margin-top:12px"><label>Rareté${sel('pR',ra,v.pR||'ssr')}</label><label>Niveau actuel${sel('pL',o,v.pL??0)}</label><label>Objectif${sel('pM',o,v.pM??mx)}</label></div>`}${stocks('Mes réserves',['nou','mdr','pot','ser'])}`}
 else if(cur==='exp'){const fini=plein();h=`<h3>Experts</h3><p class="note" style="margin:0 0 10px">Coche les experts que tu veux monter au maximum. Le calcul donne le coût total de zéro au maximum.</p>`+
  EXPS.map((x,i)=>fini.has(i)?`<div class="chk"><span aria-hidden="true">✓</span><span><b>${x[0]}</b> · ${x[1]}</span><small>Déjà au maximum</small></div>`:`<label class="chk"><input type="checkbox" id="eX${i}"${v['eX'+i]==='1'?' checked':''}><span><b>${x[0]}</b> · ${x[1]}</span><small>${FR(x[2])} sceaux · ${big(x[3])} livres</small></label>`).join('')+stocks('Mes réserves',['sce','liv'])}
 else if(cur==='vip'){const o=Array.from({length:12},(_,i)=>[i+1,'VIP '+(i+1)]),a=Math.max(1,res('vip')??1);
  h=`<h3>Niveau VIP</h3><div class="g3"><label>Niveau actuel<select data-res="vip">${o.map(([k,l])=>`<option value="${k}"${k===a?' selected':''}>${l}</option>`).join('')}</select></label>${champ('vpt')}<label>Objectif${sel('vB',o,suiv(v.vB,a,a+1,12))}</label></div>`}
 else{const o=[[-1,'Aucun'],...GEAR.map((g,i)=>[i,g[0]])];
  h=`<h3>Équipement du chef</h3><p class="note" style="margin:0 0 10px">Touche une pièce, puis choisis son niveau actuel et celui que tu vises.</p>${D()?'<p class="note pcr">Niveaux repris de ton espace. Si tu changes un niveau actuel ici, il change aussi dans ton espace.</p>':''}
  <div class="eq" id="eqBox"></div>
  <div class="gearrow"><small>Pièce</small><small>Actuel</small><small>Objectif</small></div>`+PIECES.map((p,i)=>{const a=piece(i),b=v['gB'+i];return `<div class="gearrow" data-eqr="${i}"><b>${p}</b>${sel('gA'+i,o,a)}${sel('gB'+i,o,D()&&a>=0?suiv(b,a,a+1,GEAR.length-1):b??-1)}</div>`}).join('')+stocks('Mes réserves',['all','sol','pla','amb'])}
 $('pcIn').innerHTML='<div class="pc">'+h+'</div><p class="note" data-ehm role="status"></p>';calc()}
const plein=()=>{const x=EX(),s=new Set();if(x)EXK.forEach((k,i)=>{const p=EXPERTS.find(e=>e.k===k),d=p&&x.get(p);if(d&&d.o===1&&d.r===100&&x.max(p).every((m,j)=>d.s[j]===m))s.add(i)});return s};
const coutF=(a,b)=>{const t=[0,0,0,0,0,0,0];for(let i=a+1;i<=b;i++)FSTEPS[i].c.forEach((x,j)=>t[j]+=x);return t};
const coutG=(a,b)=>{const t=[0,0,0,0];for(let k=a+1;k<=b;k++)GEAR[k].slice(1,5).forEach((x,j)=>t[j]+=x);return t};
const coutT=(L,b)=>{const t=[0,0,0];for(const a of L)for(let k=a+1;k<=b;k++)CHARM[k-1].slice(0,3).forEach((x,j)=>t[j]+=x);return t};
const coutM=(L,b)=>{const t=[0,0];for(const a of L)for(let k=a+1;k<=b;k++)FORGE[k-1].forEach((x,j)=>t[j]+=x);return t};
function calc(){const g=id=>$(id)?.value??'',v={};$('pcIn').querySelectorAll('input[id],select[id]').forEach(e=>v[e.id]=e.type==='checkbox'?e.checked?'1':'':e.value);LSs('qg-pc-'+cur,{...pv(cur),...v});let h='',src='';const T=t=>{$('pcSumT').textContent=t};
 if(cur==='four'){const a=+g('pA'),b=+g('pB'),sp=res('vco')||0,n=FSTEPS.length-1;
  if(a>=n){T('Ton Fourneau est au maximum');h=reserve(R4);src='FC10 est le dernier niveau connu du QG.'}
  else{const t=coutF(a,b);T(b>a?`De ${FSTEPS[a].n} à ${FSTEPS[b].n} · ${b-a} étape${b-a>1?'s':''}`:'Choisis un objectif plus haut que ton niveau');
   if(b>a)h=sumRow('Cristaux de feu',t[0],FR,res('cri'),true)+sumRow('Cristaux raffinés',t[1],FR,res('raf'))+sumRow('Viande',t[2]*1e6,big,M('via'))+sumRow('Bois',t[3]*1e6,big,M('boi'))+sumRow('Charbon',t[4]*1e6,big,M('cha'))+sumRow('Fer',t[5]*1e6,big,M('fer'))+sumRow('Temps de construction',t[6]*86400/(1+sp/100),dur,J('aco'));
   src='Coûts de base, identiques dans deux guides le 31 décembre 2026. Les ressources sont arrondies au million.'}}
 else if(cur==='trp'){const X=TRD[g('tT')].t,n=+g('tN')||0,L=+g('tL'),pa=+g('tA'),pb=+g('tB'),pn=+g('tP')||0,sp=res('ven')||0;
  const r=[0,0,0,0,0,0];for(let j=0;j<6;j++)r[j]=n*X[L][j]+(pb>pa?pn*(X[pb][j]-X[pa][j]):0);
  T(n||pn&&pb>pa?`${TRD[g('tT')].n} · ${FR(n)} à entraîner${pn&&pb>pa?' et '+FR(pn)+' à promouvoir':''}`:'Donne un nombre de troupes');
  if(n||pn&&pb>pa)h=sumRow('Viande',r[0],big,M('via'))+sumRow('Bois',r[1],big,M('boi'))+sumRow('Charbon',r[2],big,M('cha'))+sumRow('Fer',r[3],big,M('fer'))+sumRow("Temps d'entraînement",r[4]/(1+sp/100),dur,J('aen'),true)+sumRow('Puissance gagnée',r[5],big);
  src='Coût et temps de base par soldat, relevés en décembre 2026. Les bonus de réduction de coût ne sont pas comptés.'}
 else if(cur==='charm'){const m=g('cM'),b=+g('cB'),A=m?tals(m==='*'?'':m):Array(Math.min(18,+g('cN')||0)).fill(+g('cA')),L=A.filter(x=>x<b),t=coutT(L,b),P=x=>x?CHARM[x-1][4]:0;
  const S=[['Guides de talisman','gui'],['Plans de talisman','pta'],['Secrets de talisman','sec']];
  if(m&&A.length&&A.every(x=>x>=18)){T('Ces talismans sont au maximum');h=reserve(S)}
  else{T(L.length?`${L.length} talisman${L.length>1?'s':''} à monter au niveau ${b}`:'Choisis un objectif plus haut');
   if(L.length)h=S.map(([l,k],i)=>sumRow(l,t[i],FR,res(k),!i)).join('')+sumRow('Puissance gagnée',L.reduce((n,x)=>n+P(b)-P(x),0),big)}
  src='Coûts relevés en décembre 2026.'}
 else if(cur==='hero'){const a=+g('hA'),b=+g('hB'),s=g('hS')===''?null:+g('hS');let t=0;for(let k=a+1;k<=b;k++)t+=HSTEPS[k].c;
  T(b>a?`De ${HSTEPS[a].n} à ${HSTEPS[b].n}`:'Choisis un objectif plus haut');if(b>a)h=sumRow('Fragments du héros',t,FR,s,true);src='Un héros complet demande 1 065 fragments après son déblocage. Jeronimo et Natalia n\'acceptent que leurs propres fragments.'}
 else if(cur==='forge'){const m=g('fM'),b=+g('fB'),A=m?forges(m==='*'?'':m):Array(Math.min(99,+g('fN')||0)).fill(+g('fA')),L=A.filter(x=>x<b),t=coutM(L,b);
  if(m&&A.length&&A.every(x=>x>=20)){T('Ces pièces sont au maximum');h=reserve([["Pierres d'essence",'ess'],['Équipements mythiques','myt']])}
  else{T(L.length?`${L.length} pièce${L.length>1?'s':''} à monter au niveau ${b}`:'Choisis un objectif plus haut');if(L.length)h=sumRow("Pierres d'essence",t[0],FR,res('ess'),true)+sumRow('Équipements mythiques',t[1],FR,res('myt'))}
  src='Monter une pièce de 0 à 20 demande 2 100 pierres et 55 équipements mythiques. Coûts relevés en décembre 2026.'}
 else if(cur==='pet'){const m=g('pP'),b=+g('pM'),B=betes().filter(o=>m==='*'||o.x.id===m),A=m?B.map(o=>[o.x.r,Math.floor(o.n/10)*10,Math.min(b,o.x.max)]):[[g('pR'),+g('pL'),Math.min(b,PETR[g('pR')].t.length*10)]],L=A.filter(([,a,z])=>z>a),t=[0,0,0,0];
  for(const [r,a,z] of L)for(let k=a/10;k<z/10;k++)PETR[r].t[k].forEach((x,j)=>t[j]+=x);
  const S=[['Nourriture','nou'],['Manuels de dressage','mdr'],['Potions énergisantes','pot'],['Sérums de renforcement','ser']];
  if(m&&B.length&&B.every(o=>o.n>=o.x.max)){T(m==='*'?'Tes animaux débloqués sont tous au maximum':'Cet animal est au maximum');h=reserve(S)}
  else{T(!L.length?'Choisis un objectif plus haut':m?`${L.length} ${L.length>1?'animaux':'animal'} à monter`:`${PETR[g('pR')].n.split(' (')[0]} · niveau ${+g('pL')||1} à ${L[0][2]}`);if(L.length)h=S.map(([l,k],i)=>sumRow(l,t[i],FR,res(k),!i)).join('')}
  src='Coûts par tranche de 10 niveaux, relevés en décembre 2026.'}
 else if(cur==='exp'){const t=[0,0];let n=0;EXPS.forEach((x,i)=>{if($('eX'+i)?.checked){t[0]+=x[2];t[1]+=x[3];n++}});const fini=plein().size===EXPS.length;
  T(fini?'Tes experts sont tous au maximum':n?`${n} expert${n>1?'s':''} à monter au maximum`:'Coche au moins un expert');
  h=n?sumRow('Sceaux',t[0],FR,res('sce'),true)+sumRow('Livres de savoir',t[1],big,res('liv')):reserve([['Sceaux','sce'],['Livres de savoir','liv']]);src='Totaux de zéro au maximum, relevés en décembre 2026. Les cadeaux d\'affinité ne sont pas comptés.'}
 else if(cur==='vip'){const a=Math.max(1,res('vip')??1),b=+g('vB'),pp=res('vpt')||0;let t=0;for(let k=a;k<b;k++)t+=VIPP[k];t=Math.max(0,t-pp);
  T(a>=12?'Ton niveau VIP est au maximum':b>a?`De VIP ${a} à VIP ${b}`:'Choisis un objectif plus haut');
  if(b>a)h=sumRow('Points VIP à gagner',t,FR,null,true)+sumRow('Pour le prochain niveau',Math.max(0,VIPP[a]-pp),FR);src='Points par niveau relevés en décembre 2026. Aller de VIP 1 à VIP 12 demande 4 800 000 points.'}
 else{eqUI();const t=[0,0,0,0];let n=0,pw=0,mx=0;PIECES.forEach((_,i)=>{const a=+g('gA'+i),b=+g('gB'+i);if(a===GEAR.length-1)mx++;if(b<=a)return;n+=b-a;coutG(a,b).forEach((x,j)=>t[j]+=x);pw+=GEAR[b][5]-(a>=0?GEAR[a][5]:0)});
  const S=[['Alliage trempé','all'],['Solution de polissage','sol'],['Plans de conception','pla'],['Ambre lunaire','amb']];
  T(mx===6?'Ton équipement est au maximum':n?`${n} amélioration${n>1?'s':''} à faire`:'Choisis un objectif pour au moins une pièce');
  h=n?S.map(([l,k],i)=>sumRow(l,t[i],FR,res(k),!i)).join('')+sumRow('Puissance gagnée',pw,big):reserve(S);
  src='Coûts relevés en décembre 2026 et contrôlés dans le jeu sur trois niveaux P5 et P6.'}
 $('pcSum').innerHTML=h;$('pcSrc').textContent=src}
// Un niveau changé ici est aussi changé dans l'espace : une seule valeur pour tout le QG
function garder(id,v){const d=D();if(!d)return;
 if(id==='pA'){const f=v>=5?'FC'+Math.floor(v/5):'30',p=(d.prof||{}).fc;if(f!==p&&!(f==='30'&&p&&+p<30&&!+v))ESPDB.put('prof','fc',f)}
 else if(/^gA\d$/.test(id)&&EQ()){const i=+id[2],c=EQ().chef(i);c.g=v+1;EQ().putC(i,c)}
 else if((id==='hA'||id==='hS')&&HE()){const s=siens().find(s=>s.x.id===$('hH')?.value);if(!s)return;const x=HE().get(s.x);if(id==='hA')x.pas=v;else x.frag=v;HE().set(s.x,x)}}
$('pcTabs').addEventListener('click',e=>{const b=e.target.closest('[data-pc]');if(b)ouvre(b.dataset.pc)});
$('pcIn').addEventListener('click',e=>{const b=e.target.closest('[data-eq]');if(b){curEq=+b.dataset.eq;eqUI()}});
$('pcIn').addEventListener('input',e=>{if(!e.target.dataset.res&&e.target.tagName!=='SELECT')calc()});
$('pcIn').addEventListener('change',e=>{const t=e.target,k=t.dataset.res;
 if(k){if(t.value.trim()!==''&&!t.checkValidity()){t.reportValidity();return}setRes(k,t.value.trim()===''?null:+t.value);if(k==='vip'){render();$('pcIn').querySelector('[data-res=vip]').focus();return}calc();return}
 const id=t.id;if(id==='hS'&&(!t.checkValidity()||+t.value>9999)){t.reportValidity();return}
 if(/^(pA|gA\d|hA|hS)$/.test(id))garder(id,t.value===''?null:+t.value);
 // Changer de héros, d'animal ou de groupe : l'ancien objectif ne vaut plus
 if(/^(hH|pP|pR|cM|fM)$/.test(id)){const v=pv(cur);v[id]=t.value;for(const x of ['hB','pM','cB','fB'])delete v[x];if(id==='hH')delete v.hA;LSs('qg-pc-'+cur,v);render();$(id)?.focus();return}
 if(/^(pA|hA|gA\d)$/.test(id)){const v=pv(cur);v[id]=t.value;LSs('qg-pc-'+cur,v);render();$(id)?.focus();return}calc()});
function ouvre(k){if(k&&CLE.includes(k))cur=k;render()}

// ----- tableau de bord : le prochain niveau de chaque calculateur -----
// [clé, titre, niveau, coût principal]. Seulement ce qui est connu : rien n'est supposé.
const manq=(l,n,k,f=FR)=>{const s=res(k);return{t:`${f(n)} ${l}`,m:s===null?null:Math.max(0,n-s),f}};
function resume(){if(!D())return[];const o=[];
 const e=etape();if(e!==null){const n=FSTEPS.length-1;if(e>=n)o.push(['four','Fourneau','FC10',null]);else{const b=(Math.floor(e/5)+1)*5,t=coutF(e,b);o.push(['four','Fourneau',`${FSTEPS[e].n} → ${FSTEPS[b].n}`,[manq('cristaux de feu',t[0],'cri'),...(t[1]?[manq('cristaux raffinés',t[1],'raf')]:[])]])}}
 const P=[0,1,2,3,4,5].map(i=>[i,EQ()?EQ().chef(i).g:null]).filter(([,g])=>g!==null).sort((a,b)=>a[1]-b[1]);
 if(P.length){const [i,g]=P[0],a=g-1;if(a>=GEAR.length-1)o.push(['gear','Équipement du chef','Au maximum',null]);else{const t=coutG(a,a+1);o.push(['gear',PIECES[i],`<span>${a<0?'Aucun':GEAR[a][0]}</span> → <span>${GEAR[a+1][0]}</span>`,[manq("d'alliage",t[0],'all'),manq('de solution',t[1],'sol')].filter((_,j)=>t[j])])}}
 const L=tals();if(L.length){const a=Math.min(...L);if(a>=18)o.push(['charm','Talismans','Au maximum',null]);else{const t=coutT([a],a+1);o.push(['charm','Talismans',`Niveau ${a} → ${a+1}`,[manq('guides',t[0],'gui'),manq('plans',t[1],'pta'),...(t[2]?[manq('secrets',t[2],'sec')]:[])]])}}
 const F=forges();if(F.length){const a=Math.min(...F);if(a>=20)o.push(['forge','Forge des héros','Au maximum',null]);else{const t=coutM([a],a+1);o.push(['forge','Forge des héros',`Niveau ${a} → ${a+1}`,[manq("pierres d'essence",t[0],'ess'),...(t[1]?[manq('mythiques',t[1],'myt')]:[])]])}}
 const B=betes();if(B.length){const r=B.filter(x=>x.n<x.x.max).sort((a,b)=>b.n-a.n)[0];if(!r)o.push(['pet','Animaux','Au maximum',null]);else{const a=Math.floor(r.n/10)*10,t=PETR[r.x.r].t[a/10];o.push(['pet',r.x.n,`Niveau ${r.n} → ${a+10}`,[manq('nourriture',t[0],'nou',big),manq('manuels',t[1],'mdr')]])}}
 return o}
const cout=x=>`<small${x.m===null?'':x.m?' class="miss"':' class="ok"'}><span>${x.t}</span>${x.m?` <span>(il manque ${x.f(x.m)})</span>`:x.m===0?' <span aria-hidden="true">✓</span>':''}</small>`;
// q = héros ou animal précis à ouvrir dans le calculateur, im = son image
const tuile=([k,t,n,c,q,im])=>`<button type="button" data-pcv="${k}"${q?` data-pcq="${q}"`:''}>${im||`<span class="pci" data-pc="${k}" aria-hidden="true"></span>`}<b${k==='hero'?' translate="no"':''}>${t}</b><span class="pcn">${n}</span>${c?c.map(cout).join(''):'<small>Rien à dépenser</small>'}</button>`;
const carte=(t,L)=>L.length?`<div class="card pcd"><h3>${t}</h3><div class="pcg">${L.map(tuile).join('')}</div></div>`:'';
const html=()=>carte('Tes prochains niveaux',resume());
// En haut de Mes héros, Mon équipement et Mes animaux : la réponse directe, ou rien si tout est au maximum ou pas encore renseigné
function pour(tab){if(!D())return'';
 if(tab==='her'){const L=siens().filter(s=>s.d.pas!==null&&s.d.pas<30).map(s=>{const b=(Math.floor(s.d.pas/6)+1)*6;let n=0;for(let i=s.d.pas+1;i<=b;i++)n+=HSTEPS[i].c;return{...s,b,n,r:Math.max(0,n-(s.d.frag||0))}}).sort((x,y)=>x.r-y.r||y.x.g-x.x.g).slice(0,4);
  return carte('Les plus proches de leur prochaine étoile',L.map(o=>['hero',o.x.n,`<span>${HSTEPS[o.d.pas].n}</span> → <span>${HSTEPS[o.b].n}</span>`,[{t:`${FR(o.n)} fragment${o.n>1?'s':''}`,m:o.d.frag===null?null:o.r,f:FR}],o.x.id,HE().pic(o.x)]))}
 if(tab==='equ')return carte('Tes prochains niveaux',resume().filter(([k,,,c])=>c&&/^(gear|charm|forge)$/.test(k)));
 if(tab==='ani')return carte('Tes prochains niveaux',betes().filter(o=>o.n<o.x.max).sort((x,y)=>y.n-x.n).slice(0,4).map(o=>{const a=Math.floor(o.n/10)*10,t=PETR[o.x.r].t[a/10];return['pet',o.x.n,`Niveau ${o.n} → ${a+10}`,[manq('nourriture',t[0],'nou',big),manq('manuels',t[1],'mdr')],o.x.id]}));
 return''}
// Ouvre le calculateur sur ce héros ou cet animal
const vise=(k,q)=>{if(q){const v=pv(k);if(k==='hero'){v.hH=q;delete v.hA;delete v.hB}else{v.pP=q;delete v.pM}LSs('qg-pc-'+k,v)}ouvre(k)};
const lisible=()=>Object.fromEntries(Object.entries(RES).filter(([k])=>res(k)!==null).map(([k,r])=>[r.l,res(k)]));
// Lecture seule : aucun repli sur le stock local d'un autre profil.
function coachData(){
 const data=D(), rows=[];
 if(!data)return rows;
 const valid=(x,max)=>Number.isInteger(x)&&x>=0&&x<max;
 const add=(kind,title,level,keys,amounts,extra={})=>{
   const costs=keys.map((key,i)=>({key,need:amounts[i],stock:data.res?.[key]})).filter(c=>c.need>0);
   if(costs.length)rows.push({kind,title,level,costs,...extra});
 };
 const fc=data.prof?.fc;
 if(fc==='30'||/^FC[1-9]$/.test(fc)){
   const a=fcEsp();
   add('four','Fourneau',[FSTEPS[a].n,FSTEPS[a+5].n],
     ['cri','raf','via','boi','cha','fer'],coutF(a,a+5),{estimate:true});
 }
 if(EQ()){
   PIECES.forEach((name,i)=>{
     const {g,t}=EQ().chef(i),unit=['l','i','t'][i>>1];
     if(valid(g,GEAR.length))add('gear',name,[g?GEAR[g-1][0]:'—',GEAR[g][0]],
       ['all','sol','pla','amb'],coutG(g-1,g),{unit,before:g?GEAR[g-1][5]/24000:0,after:GEAR[g][5]/24000});
     t.forEach((a,j)=>{
       if(valid(a,CHARM.length))add('charm',name,[a,a+1],
         ['gui','pta','sec'],coutT([a],a+1),{unit,slot:j+1,before:a?CHARM[a-1][3]:0,after:CHARM[a][3]});
     });
   });
   for(const unit of Object.keys(TYF))['Casque','Gants','Ceinture','Bottes'].forEach((name,j)=>{
     const {q,f}=EQ().hero(unit,j);
     if(q>=2&&valid(f,FORGE.length))add('forge',name,[f,f+1],
       ['ess','myt'],coutM([f],f+1),{unit});
   });
 }
 for(const {x,d} of siens()){
   if(!valid(d.pas,30))continue;
   const b=Math.ceil((d.pas+1)/6)*6;
   const need=HSTEPS.slice(d.pas+1,b+1).reduce((sum,s)=>sum+s.c,0);
   rows.push({kind:'hero',title:x.n,level:[HSTEPS[d.pas].n,HSTEPS[b].n],
     costs:[{key:'frag',need,stock:d.frag}],id:x.id});
 }
 for(const {x,n} of betes()){
   const i=Math.floor(n/10),price=PETR[x.r]?.t[i];
   if(n<x.max&&price)add('pet',x.n,[n,(i+1)*10],['nou','mdr','pot','ser'],price,
     {id:x.id,estimate:true});
 }
 return rows;
}
return{coachData,ouvre,vise,pour,html,resume,RES,res,setRes,lisible}})();
