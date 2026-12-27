// Stratégie et annonce Discord pour les autres batailles (Canyon, Château SvS, Tyran), officiers seulement.
// Même principe que la Fonderie (fstrat.js) : le texte est proposé, l'officier le relit puis l'enregistre.
// Seuls les joueurs sans poste sont placés : les postes déjà posés ne changent jamais.
(()=>{
const $=id=>document.getElementById(id);
if(!$('bAuto'))return;
const Q=()=>window.__QG;const lv=()=>(Q()&&Q().lvl)||0;
const bar=$('bAuto').parentNode;
const gen=document.createElement('button');gen.type='button';gen.className='ghost';gen.id='bGen';gen.textContent='Générer la stratégie';gen.hidden=true;bar.appendChild(gen);
const drow=$('bNote').closest('.card').querySelector('.drow');
const ann=document.createElement('button');ann.type='button';ann.className='ghost';ann.id='bDisc';ann.textContent='Annoncer sur Discord';ann.hidden=true;drow.insertBefore(ann,$('bSave'));
window.bstratLvl=()=>{gen.hidden=lv()<1;ann.hidden=lv()<1};
const say=t=>{$('bSaved').textContent=t};
const nm=m=>Q().dn(m);const list=a=>a.map(nm).join(', ');
function ctx(){const E=Q().BEV[Q().curBv],L=Q().curBL,pl=Q().bplan[Q().curBv+'_leg'+L]||{};
 const inL=Q().members.filter(m=>Q().bOf(m).legion===L);const act=inL.filter(m=>Q().bOf(m).role!=='sub').sort((a,b)=>Q().pow(b)-Q().pow(a));
 return {E,L,pl,act,subs:inL.filter(m=>Q().bOf(m).role==='sub')}}
// Répartit les joueurs libres sur des postes : [[clé, nombre voulu, rôle]], dans l'ordre, puis le reste sur le dernier groupe.
function fill(act,want,posts,roles){const keep=m=>Q().bOf(m).post;const have=k=>act.filter(m=>(posts[m.id]||keep(m))===k).length;
 const free=act.filter(m=>!keep(m)&&!posts[m.id]);let i=0;
 for(const [k,n,r] of want)while(have(k)<n&&i<free.length){posts[free[i].id]=k;if(r)roles[free[i].id]=r;i++}
 const loop=want.filter(w=>w[3]);let j=0;while(i<free.length&&loop.length){const w=loop[j%loop.length];posts[free[i].id]=w[0];if(w[2])roles[free[i].id]=w[2];i++;j++}}
const by=(act,posts,k)=>act.filter(m=>(posts[m.id]||Q().bOf(m).post)===k);
function plan(){const {E,L,pl,act,subs}=ctx(),v=Q().curBv,n=act.length;if(!n)return {err:'Aucun inscrit pour cette bataille.'};
 const posts={},roles={},lines=[],B=k=>(E.B.find(b=>b.k===k)||{}).n||k;
 const head=E.n+(E.legs.length>1?' · Légion '+L:'')+` (${n} joueurs${subs.length?', '+subs.length+' en réserve':''})`;
 if(v==='chateau'){const nl=Math.min(6,Math.max(2,Math.round(n/5))),ng=Math.min(8,Math.max(2,Math.round(n/5)));
  const T=['tourelle1','tourelle2','tourelle3','tourelle4'],nt=Math.max(1,Math.floor((n-nl-ng)/4));
  fill(act,[['chateau',nl,'lead'],['chateau',nl+ng,'garn'],...T.map(k=>[k,nt,'join',1])],posts,roles);
  const role=m=>roles[m.id]||Q().bOf(m).role;const C=by(act,posts,'chateau');
  lines.push('Stratégie '+head);
  lines.push('Chefs de rallye sur le château : '+list(C.filter(m=>role(m)==='lead'))+'.');
  lines.push('Garnison du château (renforts en continu) : '+list(C.filter(m=>role(m)!=='lead'))+'.');
  T.forEach(k=>{const w=by(act,posts,k);if(w.length)lines.push(`• ${B(k)} : ${list(w)}`)});
  lines.push("Ouverture : les chefs de rallye lancent les rallyes sur le château, tout le monde rejoint. Dès qu'il est pris, la garnison se remplit et ne se vide jamais.");
  lines.push("Les tourelles : prenez-les et tenez-les, car une tourelle ennemie frappe de plus en plus fort notre garnison.");
  lines.push("Tenir le château 2 h 30 d'affilée donne la victoire tout de suite. Si on le perd, on reprend d'abord les tourelles puis on relance les rallyes.");}
 else if(v==='tyran'){const nl=Math.min(6,Math.max(2,Math.round(n/5))),S=['spire1','spire2','spire3','spire4'],ns=Math.max(1,Math.floor((n-nl-2)/4));
  if(!by(act,posts,'dragonite').length&&n>=8)act.filter(m=>!Q().bOf(m).post).slice(-2).forEach(m=>{posts[m.id]='dragonite';roles[m.id]='join'});
  fill(act,[['capitale',nl,'lead'],...S.map(k=>[k,ns,'join',1])],posts,roles);
  lines.push('Stratégie '+head);
  lines.push('Chefs de rallye sur la capitale : '+list(by(act,posts,'capitale'))+". Seul leur temps d'occupation compte pour le titre de Tyran.");
  S.forEach(k=>{const w=by(act,posts,k);if(w.length)lines.push(`• ${B(k)} : ${list(w)}`)});
  const d=by(act,posts,'dragonite');if(d.length)lines.push('• Récolte de Dragonite : '+list(d));
  lines.push("La première heure : on prend et on tient les flèches (+50 % pendant 30 min à l'alliance qui les a tenues le plus longtemps). Elles alternent 30 min attaquables et 30 min protégées.");
  lines.push("Après 1 heure, la capitale s'ouvre : rallyes des chefs, tout le monde rejoint, puis garnison pleine. La Dragonite apparaît 15 min plus tard, puis toutes les 30 min.");
  lines.push("Soignez par lots pendant le réarmement, et pas de bouclier dans la crypte.");}
 else if(v==='canyon'){const ter=pl.terr;if(!ter)return {err:"Choisis d'abord notre territoire (Tempête, Flamme ou Glace) au-dessus de la carte."};
  const mine=E.B.filter(b=>b.ter===ter),k1=t=>mine.filter(b=>b.ty===t).map(b=>b.k),F=k1('F'),Bs=k1('B'),C=k1('C'),R=k1('R'),Sx=k1('S');
  const want=[...F.map(k=>[k,3,'main']),...Bs.map(k=>[k,3,'main']),...C.map(k=>[k,2,'main']),...R.map(k=>[k,1,'main',1]),...Sx.slice(0,6).map(k=>[k,1,'main',1])];
  fill(act,want,posts,roles);
  lines.push('Stratégie '+head+' · territoire '+({S:'Tempête',F:'Flamme',I:'Glace'}[ter]));
  [...F,...Bs,...C,...R,...Sx].forEach(k=>{const w=by(act,posts,k);if(w.length)lines.push(`• ${B(k)} : ${list(w)}`)});
  lines.push("Phase 1 (3-20 min) : chacun prend son bâtiment dans notre territoire, on renforce dès que c'est pris. On ne se déploie que sur un bâtiment relié à un bâtiment qu'on tient déjà.");
  lines.push('Phase 2 (20-40 min) : les plus forts prennent notre forteresse (1 800 points/min) ; les autres tiennent bastion et ruines.');
  lines.push("Phase 3 (40-60 min) : rallyes sur la Citadelle gelée au centre, et on garde ce qu'on tient. Si on est derrière, on vise les bâtiments ennemis qui rapportent le plus.");}
 else return {err:'Pas de générateur pour cette bataille.'};
 lines.push("Avant d'entrer : rappelez vos marches, videz l'infirmerie et renvoyez les renforts reçus.");
 return {posts,roles,text:lines.join('\n')};
}
gen.addEventListener('click',async()=>{if(lv()<1)return;const p=plan();if(p.err){say(p.err);return}
 const cur=$('bNote').value.trim();$('bNote').value=p.text+(cur&&!cur.startsWith('Stratégie ')?'\n\n'+cur:'');$('bNote').focus();
 for(const [id,k] of Object.entries(p.posts)){const pa={post:k};if(p.roles[id])pa.role=p.roles[id];await Q().saveBS(id,pa)}
 say("Stratégie proposée : relis-la, modifie-la si besoin, puis Enregistrer. Les postes déjà posés n'ont pas changé.")});
window.bstratPlan=plan;
// Image jointe à l'annonce : la liste « Qui va où », dessinée en canvas.
function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const TCOL=['#ff9b4a','#5cc3fe','#7dffb5','#e58cff','#ffde46','#ff7a7a'];const tc=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;return TCOL[h%TCOL.length]};
async function listPng(){const {E,L,pl,act}=ctx();const notes=pl.bnotes||{};const grp={};
 E.B.forEach(b=>{const w=act.filter(m=>Q().atP(Q().bOf(m),b.k));if(!w.length)return;const n=notes[b.k]||'',t=(Q().tLabel(n).match(/^(Équipe|Team|Rallyes).*/i)||[''])[0];(grp[t]=grp[t]||[]).push({b,w})});
 const ks=Object.keys(grp).sort((a,b)=>(!a)-(!b)||a.localeCompare(b,'fr'));if(!ks.length)return null;
 try{await document.fonts.load('600 30px "Barlow Condensed"');await document.fonts.load('400 22px Barlow')}catch{}
 const W=1200,c=document.createElement('canvas'),g=c.getContext('2d');const wrap=(t,max)=>{g.font='400 22px Barlow,sans-serif';const out=[];let line='';for(const w of t.split(' ')){const s=line?line+' '+w:w;if(g.measureText(s).width>max&&line){out.push(line);line=w}else line=s}if(line)out.push(line);return out};
 const rows=[];let H=120;for(const k of ks){if(k){rows.push({t:'team',k});H+=54}for(const x of grp[k]){const ln=wrap(x.w.map(nm).join(', '),W-140);rows.push({t:'b',x,ln});H+=44+ln.length*30}}H+=70;
 c.width=W;c.height=H;const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#16273a');bg.addColorStop(1,'#0e1a27');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle='#ff9b4a';g.font='600 40px "Barlow Condensed",sans-serif';g.textBaseline='alphabetic';g.fillText(E.n+(E.legs.length>1?' · Légion '+L:''),40,62);
 g.fillStyle='#c9d6e2';g.font='400 22px Barlow,sans-serif';g.fillText('Qui va où'+(pl.time?' · '+pl.time:''),40,96);
 let y=130;for(const r of rows){if(r.t==='team'){g.font='600 24px "Barlow Condensed",sans-serif';const w=g.measureText(r.k).width+24;g.fillStyle=tc(r.k);roundRect(g,40,y,w,36,8);g.fill();g.fillStyle='#14202c';g.fillText(r.k,52,y+26);y+=54;continue}
  const h=34+r.ln.length*30;g.fillStyle='rgba(11,22,34,.75)';roundRect(g,40,y,W-80,h,10);g.fill();g.fillStyle=r.x.b.c;g.fillRect(40,y,6,h);
  g.fillStyle='#fff';g.font='600 26px "Barlow Condensed",sans-serif';g.fillText(r.x.b.n,62,y+28);g.fillStyle='#e6eef5';g.font='400 22px Barlow,sans-serif';r.ln.forEach((l,i)=>g.fillText(l,62,y+56+i*30));y+=h+10}
 g.fillStyle='#c9a35b';g.font='400 20px Barlow,sans-serif';g.textAlign='right';g.fillText('qg-sparta.web.app',W-40,H-28);
 return new Promise(r=>c.toBlob(r,'image/png'))}
window.bstratPng=listPng;
async function hook(){const FB=window.__FB;if(!FB)return '';try{const s=await FB.F.getDoc(FB.F.doc(FB.fs,'secret/discord'));return s.exists()?s.data().url||'':''}catch{return ''}}
const D=window.QGDisc.ui(ann);
window.bstratLvl=()=>{gen.hidden=lv()<1;ann.hidden=lv()<1;D.box.hidden=lv()<1;const pl=Q().bplan[Q().curBv+'_leg'+Q().curBL]||{};D.rep.hidden=lv()<1||!((pl.disc||{}).ids||[]).length};
const DE={canyon:'Canyon-Konflikt',chateau:'Sonnenfeuer-Schloss (SvS)',tyran:'Frostdrachen-Tyrann'};
function msg(){const {E,L,pl,act}=ctx();const note=$('bNote').value.trim()||pl.note||'';const notes=pl.bnotes||{},v=Q().curBv;
 // Repli si la consigne n'a pas de lignes d'équipe : les équipes du plan, sinon un bloc par poste occupé.
 let T=(pl.teams||[]).map(t=>{const w=t.ids.map(id=>act.find(m=>m.id===id)).filter(Boolean);const posts=[...new Set(w.flatMap(m=>Q().postsOf(Q().bOf(m))))].map(k=>(E.B.find(b=>b.k===k)||{}).n||k);return {n:t.n,zone:posts.join(' + '),names:w.map(nm).join(', ')}}).filter(t=>t.names);
 if(!T.length)T=E.B.map(b=>{const w=act.filter(m=>Q().atP(Q().bOf(m),b.k));const r=(notes[b.k]||'').trim();return w.length?{n:b.n,zone:'',names:w.map(nm).join(', ')+(r?'\n'+r:'')}:null}).filter(Boolean);
 const leg=E.legs.length>1;return {E,L,pl,note,parts:window.QGDisc.build({title:E.n+(leg?' · Légion '+L:''),titleDe:DE[v]+(leg?' · Legion '+L:''),time:pl.time,note,teams:T,de:D.de(),link:'https://qg-sparta.web.app/#batailles'})}}
window.bstratMsg=()=>msg().parts;
async function announce(btn,replace){if(lv()<1)return;const url=await hook();if(!url){say("Aucun salon Discord n'est relié : le Chef l'ajoute dans Admin.");return}
 const {E,L,pl,note,parts}=msg();if(!note){say('Rien à annoncer : la consigne est vide.');return}
 if(btn.dataset.ask!=='1'){btn.dataset.ask='1';btn.dataset.lab=btn.textContent;btn.textContent='Confirmer';say(replace?"Clique encore pour remplacer l'annonce déjà publiée dans Discord.":"Clique encore pour publier la consigne dans le salon Discord de l'alliance.");setTimeout(()=>{if(btn.dataset.ask==='1'){btn.dataset.ask='';btn.textContent=btn.dataset.lab}},8000);return}
 btn.dataset.ask='';btn.textContent=btn.dataset.lab;
 try{const f=Q().curBv+(E.legs.length>1?'-legion'+L:'')+'.png',png=await listPng();const ids=await window.QGDisc.send(url,parts,png,f,replace?(pl.disc||{}).ids:null);await Q().saveBP({disc:{ids,at:Date.now()}});window.bstratLvl();say(replace?'Annonce remplacée sur Discord.':'Annoncé sur Discord.')}
 catch(e){say(/Discord \d/.test(e.message)?"Discord a refusé l'annonce ("+e.message.slice(8)+').':"L'annonce n'est pas partie. Réessaie dans un moment.")}}
ann.addEventListener('click',()=>announce(ann,false));D.rep.addEventListener('click',()=>announce(D.rep,true));
document.getElementById('bTabs').addEventListener('click',()=>setTimeout(window.bstratLvl));
window.bstratLvl();
})();
