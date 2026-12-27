// Générateur de stratégie pour la Bataille de la Fonderie (officiers seulement).
// Règles écrites dans le code, d'après le fonctionnement de l'événement (guides Heaven Guardian, BlueStacks) :
// phase 1 : sites de prototype, ateliers de réparation, salle des chaudières, station de transit ;
// phase 2 : Fonderie impériale, entrepôt de munitions, camp de mercenaires ; phase 3 : ateliers d'armes à ramasser.
// Le texte est proposé à l'officier, qui le relit et le modifie avant de l'enregistrer.
// Annonce Discord : webhook du salon, gardé dans Firestore secret/discord (lisible par les officiers seulement).
(()=>{
const $=id=>document.getElementById(id);
if(!$('fAuto'))return;
const bar=$('fAuto').parentNode;
const gen=document.createElement('button');gen.type='button';gen.className='ghost';gen.id='fGen';gen.textContent='Générer la stratégie';gen.hidden=true;bar.appendChild(gen);
const card=$('fNote').closest('.card');const drow=card.querySelector('.drow');
const ann=document.createElement('button');ann.type='button';ann.className='ghost';ann.id='fDisc';ann.textContent='Annoncer sur Discord';ann.hidden=true;drow.insertBefore(ann,drow.lastElementChild);
const Q=()=>window.__QG;const lv=()=>(Q()&&Q().lvl)||0;
window.fstratLvl=()=>{gen.hidden=lv()<1;ann.hidden=lv()<1};
// Postes à tenir en phase 1, par ordre d'importance, avec le nombre de joueurs voulus pour 30 combattants.
const HOLD=[['proto1',3],['proto2',3],['repar1',2],['repar2',2],['repar3',2],['repar4',2],['chaud',2],['transit',1]];
const NAME=k=>(Q().FBk[k]||{}).n||k;
function plan(L){
 const all=Q().members.filter(m=>Q().fOf(m).legion===L&&Q().fOf(m).role!=='sub').sort((a,b)=>Q().pow(b)-Q().pow(a));
 const subs=Q().members.filter(m=>Q().fOf(m).legion===L&&Q().fOf(m).role==='sub');
 const n=all.length;if(!n)return null;
 const posts={};const keep=m=>Q().fOf(m).post;
 // Rallyes : les 3 plus forts (ou ceux déjà placés en attaque mobile), qui pillent et prennent la Fonderie impériale.
 const lead=all.filter(m=>keep(m)==='mobile');for(const m of all){if(lead.length>=Math.min(3,Math.ceil(n/7)))break;if(!keep(m)&&!lead.includes(m))lead.push(m)}
 lead.forEach(m=>{if(!keep(m))posts[m.id]='mobile'});
 // Ramassage : les 2 plus faibles, sans poste.
 const free=all.filter(m=>!keep(m)&&!lead.includes(m));
 const col=free.slice(-Math.min(2,Math.max(0,free.length-6)));col.forEach(m=>posts[m.id]='collecte');
 // Bâtiments : on répartit le reste, les plus forts sur les sites de prototype, en tenant compte des postes déjà posés.
 const rest=free.filter(m=>!col.includes(m));
 const scale=Math.max(.5,rest.length/17);const want=HOLD.map(([k,c])=>[k,Math.max(1,Math.round(c*scale))]);
 const have=k=>all.filter(m=>(posts[m.id]||keep(m))===k).length;
 let i=0;for(const m of rest){let tries=0;while(tries<want.length&&have(want[i%want.length][0])>=want[i%want.length][1]){i++;tries++}const k=tries>=want.length?want[i%want.length][0]:want[i%want.length][0];posts[m.id]=k;i++}
 const by=k=>all.filter(m=>(posts[m.id]||keep(m))===k).map(m=>m.aka||m.name);
 const lines=[];
 lines.push(`Stratégie Légion ${L} (${n} combattants${subs.length?', '+subs.length+' remplaçants':''})`);
 lines.push(`Rallyes et attaque mobile : ${lead.map(m=>m.aka||m.name).join(', ')}.`);
 lines.push('Début (phase 1) : chacun prend son bâtiment tout de suite, on ne se met pas tous au même endroit. Dès qu\'un bâtiment est pris, on le renforce au lieu d\'attendre de le reprendre.');
 HOLD.forEach(([k])=>{const v=by(k);if(v.length)lines.push(`• ${NAME(k)} : ${v.join(', ')}`)});
 const c=by('collecte');if(c.length)lines.push(`• Ramassage des fournitures d'arsenal : ${c.join(', ')}`);
 lines.push('Ramassez les fournitures d\'arsenal qui tombent quand un bâtiment change de main.');
 lines.push('Phase 2 : les rallyes prennent la Fonderie impériale (grosse source de points), puis l\'entrepôt de munitions. Les gardiens restent sur leur bâtiment et se renforcent.');
 lines.push('Phase 3 : les ateliers d\'armes apparaissent : ramassage dès qu\'ils sortent, les rallyes pillent les bâtiments ennemis les plus chargés en points.');
 lines.push('Si on mène : on protège nos sources de points. Si on est derrière : on vise les bâtiments ennemis pleins de points et les ateliers d\'armes.');
 lines.push('Avant d\'entrer : rappelez vos marches, videz l\'infirmerie et renvoyez les renforts reçus.');
 return {posts,text:lines.join('\n')};
}
gen.addEventListener('click',async()=>{if(lv()<1)return;const p=plan(Q().curLeg);if(!p){Q().setSync('Aucun inscrit dans cette légion.');return}
 const cur=$('fNote').value.trim();
 $('fNote').value=p.text+(cur&&!cur.startsWith('Stratégie Légion')?'\n\n'+cur:'');$('fNote').focus();
 for(const [id,k] of Object.entries(p.posts))await Q().saveSign(id,{post:k});
 $('fSaved').textContent='Stratégie proposée : relis-la, modifie-la si besoin, puis Enregistrer. Les postes déjà posés n\'ont pas changé.'});

// Image de la carte de la légion (dessinée en canvas) jointe à l'annonce Discord.
const ldImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
async function mapPng(L){const W=1400,H=1400,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#c9d6e0';g.fillRect(0,0,W,H);const bgi=await ldImg('img/fonderie-carte.webp');if(bgi)g.drawImage(bgi,0,0,W,H);
 try{await document.fonts.load('600 20px "Barlow Condensed"');await document.fonts.load('500 18px Barlow')}catch{}
 const pl=Q().fplan['leg'+L]||{},bn=pl.bnotes||{},ms=Q().members.filter(m=>{const f=Q().fOf(m);return f.legion===L&&f.role!=='sub'});
 const FT=Q().teamsOf('fb');const tc=t=>Q().teamCol(t,FT);
 const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 const wrap=(t,max)=>{const out=[];let cur='';for(const w of t.split(', ')){const n=cur?cur+', '+w:w;if(g.measureText(n).width>max&&cur){out.push(cur+',');cur=w}else cur=n}if(cur)out.push(cur);return out};
 const box=(txt,cx,y,font,fg,bg,pad)=>{g.font=font;const w=g.measureText(txt).width+(pad||16);g.fillStyle=bg;rr(cx-w/2,y-15,w,30,5);g.fill();g.fillStyle=fg;g.fillText(txt,cx,y);return w};
 const fr=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
 g.textAlign='center';g.textBaseline='middle';
 for(const b of Object.values(Q().FBk)){if(b.ph===0&&!ms.some(m=>Q().atP(Q().fOf(m),b.k)))continue;
  const main=b.k==='fonderie',sz=main?210:130,cx=Math.min(W-150,Math.max(150,b.x/100*W)),cy=Math.min(H-200,b.y/100*H)-sz*.3;
  const who0=ms.filter(m=>Q().atP(Q().fOf(m),b.k)),solo=b.ph===0,tn=who0.length&&!solo?Q().bTeams(FT,who0,bn[b.k]):[],imp=b.k==='fonderie'||solo,IC=solo?'#ff7ad9':'#ff4d4d',vide=!who0.length&&!imp,hc=imp?[IC]:tn.map(tc);
  if(hc.length){const ey=cy+sz*.33,rx=sz*.6,ry=sz*.24;g.save();g.filter='blur(4px)';g.shadowBlur=30;hc.forEach((c,i)=>{g.shadowColor=c;g.fillStyle=c;g.globalAlpha=.85;g.beginPath();g.moveTo(cx,ey);g.ellipse(cx,ey,rx,ry,0,2*Math.PI*i/hc.length-Math.PI/2,2*Math.PI*(i+1)/hc.length-Math.PI/2);g.closePath();g.fill()});g.restore()}
  const im=await ldImg('img/'+b.k.replace(/\d$/,'')+'.webp');if(im){if(vide)g.filter='grayscale(1) brightness(.85)';g.drawImage(im,cx-sz/2,cy-sz*.55,sz,sz);g.filter='none'}
  let y=cy+sz*.42;box(MT(b.n),cx,y,'600 '+(main?27:23)+'px "Barlow Condensed",sans-serif',imp?IC:tn.length?tc(tn[0]):vide?'#aab4bd':b.c,'rgba(11,22,34,.9)');
  if(b.fc){y+=28;const t1=MT('1er contrôle +{0} ·',fr(b.fc))+'  ',t2='+'+fr(b.pm)+'/min';g.font='600 17px "Barlow Condensed",sans-serif';const w1=g.measureText(t1).width,w2=g.measureText(t2).width,W0=w1+w2+14;g.fillStyle='rgba(11,22,34,.8)';rr(cx-W0/2,y-15,W0,30,5);g.fill();g.textAlign='left';g.fillStyle='#f2f5f8';g.fillText(t1,cx-W0/2+7,y);g.fillStyle='#f2f5f8';g.fillText(t2,cx-W0/2+7+w1,y);g.textAlign='center'}
  const who=(solo?who0:Q().shownWho(who0,FT)).map(m=>m.aka||m.name);y+=32;
  if(who.length){g.font='500 19px Barlow,sans-serif';const ls=wrap(who.join(', '),290),lw=Math.max(...ls.map(l=>g.measureText(l).width))+18;g.fillStyle='rgba(11,22,34,.88)';rr(cx-lw/2,y-14,lw,ls.length*24+6,5);g.fill();g.fillStyle='#eef3f7';ls.forEach((l,i)=>g.fillText(l,cx,y+i*24));y+=ls.length*24+12}
  if(tn.length){g.font='600 18px "Barlow Condensed",sans-serif';const ws=tn.map(t=>g.measureText(t).width+16),tot=ws.reduce((a,b)=>a+b,0)+(tn.length-1)*6;let x=cx-tot/2;tn.forEach((t,i)=>{g.fillStyle=tc(t);rr(x,y-12,ws[i],24,4);g.fill();g.fillStyle='#0f1b27';g.fillText(t.replace(/^Équipe /,MT('Équipe')+' '),x+ws[i]/2,y);x+=ws[i]+6})}}
 g.fillStyle='rgba(11,22,34,.85)';g.fillRect(0,H-64,W,64);
 g.font='600 30px "Barlow Condensed",sans-serif';g.textAlign='left';g.fillStyle='#ff9b4a';g.fillText(MT('Bataille de la Fonderie')+' · '+MT('Légion {0}',L)+(pl.time?' · '+pl.time:''),28,H-32);g.textAlign='right';g.fillStyle='#c9a35b';g.font='500 20px Barlow,sans-serif';g.fillText('qg-sparta.web.app',W-28,H-32);
 return new Promise(r=>c.toBlob(r,'image/png'))}
const MT=(...a)=>(window.QG_MT||(t=>t))(...a);
window.fstratMap=mapPng;
async function hook(){const FB=window.__FB;if(!FB)return '';try{const s=await FB.F.getDoc(FB.F.doc(FB.fs,'secret/discord'));if(s.exists())window.__discChan=s.data().chan||'';return s.exists()?s.data().url||'':''}catch{return ''}}
const D=window.QGDisc.ui(ann);
window.fstratLvl=()=>{gen.hidden=lv()<1;ann.hidden=lv()<1;D.box.hidden=lv()<1;D.rep.hidden=lv()<1||!(((Q().fplan['leg'+Q().curLeg]||{}).disc||{}).ids||[]).length};
function msg(){const L=Q().curLeg,pl=Q().fplan['leg'+L]||{};const note=$('fNote').value.trim()||pl.note||'';
 const T=(pl.teams||[]).map(t=>({n:t.n,zone:'',names:t.ids.map(id=>Q().members.find(m=>m.id===id)).filter(Boolean).map(m=>m.aka||m.name).join(', ')}));
 return {L,pl,note,parts:window.QGDisc.build({title:'Fonderie · Légion '+L,titleDe:'Gießerei · Legion '+L,time:pl.time,note,teams:T,de:D.de(),link:'https://qg-sparta.web.app/#batailles'})}}
window.fstratMsg=()=>msg().parts;
async function announce(btn,replace){if(lv()<1)return;const url=await hook();if(!url){$('fSaved').textContent="Aucun salon Discord n'est relié : le Chef l'ajoute dans Admin.";return}
 const {L,pl,note,parts}=msg();if(!note){$('fSaved').textContent='Rien à annoncer : la consigne est vide.';return}
 const lab=btn.textContent;if(btn.dataset.ask!=='1'){btn.dataset.ask='1';btn.dataset.lab=lab;btn.textContent='Confirmer';$('fSaved').textContent=replace?"Clique encore pour remplacer l'annonce déjà publiée dans Discord.":"Clique encore pour publier la consigne dans le salon Discord de l'alliance.";setTimeout(()=>{if(btn.dataset.ask==='1'){btn.dataset.ask='';btn.textContent=btn.dataset.lab}},8000);return}
 btn.dataset.ask='';btn.textContent=btn.dataset.lab;
 try{const png=await mapPng(L);const ids=await window.QGDisc.send(url,parts,png,'fonderie-legion'+L+'.png',replace?(pl.disc||{}).ids:null);await Q().savePlan({disc:{ids,at:Date.now()}});window.fstratLvl();$('fSaved').textContent=replace?'Annonce remplacée sur Discord.':'Annoncé sur Discord.'}
 catch(e){$('fSaved').textContent=/Discord \d/.test(e.message)?"Discord a refusé l'annonce ("+e.message.slice(8)+').':"L'annonce n'est pas partie. Réessaie dans un moment."}}
ann.addEventListener('click',()=>announce(ann,false));$('fLeg').addEventListener('change',()=>window.fstratLvl());D.rep.addEventListener('click',()=>announce(D.rep,true));
// Admin : le Chef relie le salon Discord (adresse du webhook, jamais affichée en entier).
const adm=$('accPanel');
if(adm){const box=document.createElement('div');box.className='panel';box.id='discPanel';box.style.marginTop='18px';box.hidden=true;adm.parentNode.insertBefore(box,adm);
 window.fstratAdm=async()=>{const FB=window.__FB;box.hidden=!(FB&&FB.who&&FB.who.role==='chef');if(box.hidden)return;const u=await hook();
  box.innerHTML=`<h3>Salon Discord de l'alliance</h3><p class="note" style="margin-top:0">Pour annoncer les stratégies, crée un webhook dans Discord (Paramètres du salon > Intégrations > Webhooks > Nouveau webhook > Copier l'URL) et colle son adresse ici. Seuls les officiers peuvent la lire.</p><form id="discF" class="pick" style="flex-wrap:wrap"><input id="discU" type="url" placeholder="${u?'Relié : '+u.slice(0,45)+'…':'https://discord.com/api/webhooks/…'}" style="flex:1;min-width:220px" autocomplete="off"><input id="discC" placeholder="Nom du salon, ex. #test" value="${(window.__discChan||'').replace(/"/g,'&quot;')}" maxlength="40" style="width:200px" autocomplete="off"><button type="submit" class="primary">Enregistrer</button></form><p class="note" id="discM"></p>`;
  $('discF').addEventListener('submit',async ev=>{ev.preventDefault();const v=$('discU').value.trim();if(v&&!/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(v)){$('discM').textContent="Ce n'est pas une adresse de webhook Discord.";return}
   const ch=$('discC').value.trim().slice(0,40);
   try{if(!v&&u){await FB.F.setDoc(FB.F.doc(FB.fs,'secret/discord'),{chan:ch,at:Date.now()},{merge:true});window.__discChan=ch;$('discM').textContent='Nom du salon enregistré.';window.QGDisc.refresh();return}
    await FB.F.setDoc(FB.F.doc(FB.fs,'secret/discord'),{url:v,chan:ch,at:Date.now()});window.__discChan=ch;$('discM').textContent=v?'Salon relié'+(ch?' : '+ch:'')+'.':'Salon retiré.';$('discU').value='';window.QGDisc.refresh()}catch{$('discM').textContent="Échec : les règles de la base ne sont peut-être pas encore publiées."}})};
}
window.fstratPlan=plan;window.fstratLvl();
})();
