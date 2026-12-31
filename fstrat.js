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

// Image de la carte de la légion jointe à l'annonce Discord : copie fidèle de la carte du site (#fMap).
// La carte est recopiée dans un cadre caché de 1000 px (mise en page ordinateur, même sur téléphone), puis chaque élément est redessiné en canvas.
const ldImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
async function mapPng(L){const src=document.getElementById('fMap');if(!src)return null;
 const css=[...document.querySelectorAll('style')].map(x=>x.textContent).join('\n');
 const ifr=document.createElement('iframe');ifr.setAttribute('aria-hidden','true');ifr.tabIndex=-1;ifr.style.cssText='position:fixed;left:-4000px;top:0;width:1000px;height:1200px;border:0;pointer-events:none';
 ifr.srcdoc=`<!DOCTYPE html><html><head><base href="${location.href.replace(/[#?].*$/,'')}"><style>${css}</style><style>body{margin:0;padding:20px;background:#160e09}#fMap{width:940px!important;margin:0!important}</style></head><body><div class="mapwrap"><div class="map" id="fMap">${src.innerHTML.replace(/ loading="lazy"/g,'')}</div></div></body></html>`;
 document.body.appendChild(ifr);
 try{await new Promise(r=>{ifr.onload=r;setTimeout(r,4000)});const d=ifr.contentDocument,w=ifr.contentWindow;
  await Promise.all([...d.images].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r;setTimeout(r,4000)})));
  try{await d.fonts.ready}catch{}
  const M=d.getElementById('fMap'),R=M.getBoundingClientRect(),S=1400/R.width,W=1400,MH=Math.round(R.height*S),H=MH+64;
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.fillStyle='#c9d6e0';g.fillRect(0,0,W,MH);const bgi=await ldImg('img/fonderie-carte.webp');if(bgi)g.drawImage(bgi,0,0,W,MH);
  const X=v=>(v-R.left)*S,Y=v=>(v-R.top)*S,px=v=>parseFloat(v)||0;
  const shown=el=>{for(let e=el;e&&e!==M;e=e.parentElement){const k=w.getComputedStyle(e);if(k.display==='none'||k.visibility==='hidden')return false}return true};
  const colors=t=>(t.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi)||[]);
  const rr=(x,y,ww,hh,r)=>{g.beginPath();g.roundRect(x,y,ww,hh,Math.min(r,hh/2,ww/2))};
  for(const el of M.querySelectorAll('*')){if(!shown(el))continue;const k=w.getComputedStyle(el),b=el.getBoundingClientRect();if(!b.width||!b.height)continue;
   const x=X(b.left),y=Y(b.top),bw=b.width*S,bh=b.height*S;g.save();g.globalAlpha=+k.opacity||1;
   if(el.classList.contains('wk')){const cx=x+bw/2,cy=y+bh/2,a=12*S;g.translate(cx,cy);g.rotate(Math.PI/4);g.fillStyle='rgba(255,169,77,.25)';g.fillRect(-a/2,-a/2,a,a);g.strokeStyle='#ffa94d';g.lineWidth=2*S;g.strokeRect(-a/2,-a/2,a,a);g.restore();continue}
   if(el.classList.contains('thalo')){const cs=colors(el.getAttribute('style')||'').filter((v,i,a)=>a.indexOf(v)===i),tc=k.getPropertyValue('--tc').trim()||cs[0];const ex=x+bw/2,ey=y+bh/2;
    g.filter=`blur(${3*S}px)`;g.shadowColor=tc;g.shadowBlur=24*S;const list=cs.length>1?cs.slice(0,-0||undefined):[cs[0]||tc];
    list.forEach((col,i)=>{g.fillStyle=col;g.beginPath();if(list.length>1){g.moveTo(ex,ey);g.ellipse(ex,ey,bw/2,bh/2,0,2*Math.PI*i/list.length-Math.PI/2,2*Math.PI*(i+1)/list.length-Math.PI/2);g.closePath()}else g.ellipse(ex,ey,bw/2,bh/2,0,0,2*Math.PI);g.fill()});g.restore();continue}
   if(el.tagName==='IMG'){const im=await ldImg(el.currentSrc||el.src);if(im){const r=Math.min(bw/im.naturalWidth,bh/im.naturalHeight),iw=im.naturalWidth*r,ih=im.naturalHeight*r;
     g.filter=(k.filter&&k.filter!=='none'?k.filter:'none').replace(/(-?[\d.]+)px/g,(_,n)=>(n*S)+'px');g.drawImage(im,x+(bw-iw)/2,y+(bh-ih)/2,iw,ih)}g.restore();continue}
   const bg=k.backgroundColor,hasBg=bg&&!/rgba\(.*,\s*0\)$/.test(bg)&&bg!=='transparent',rad=px(k.borderTopLeftRadius)*S,bt=px(k.borderTopWidth),bb=px(k.borderBottomWidth);
   const sh=k.boxShadow&&k.boxShadow!=='none'?k.boxShadow:'';
   if(hasBg||bt||bb||sh){
    if(sh){const m=/(rgba?\([^)]*\)|#\w+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px(?:\s+([\d.]+)px)?/.exec(sh);if(m){const blur=+m[4],spread=+(m[5]||0);
      if(spread&&!blur){g.fillStyle=m[1];rr(x-spread*S,y-spread*S,bw+2*spread*S,bh+2*spread*S,rad+spread*S);g.fill()}
      else if(blur){g.save();g.shadowColor=m[1];g.shadowBlur=blur*S;g.fillStyle=hasBg?bg:m[1];rr(x,y,bw,bh,rad);g.fill();g.restore()}}}
    if(bt){g.fillStyle=k.borderTopColor;rr(x,y,bw,bh,rad);g.fill()}
    if(bb>bt){g.fillStyle=k.borderBottomColor;rr(x,y+bh-Math.max(bb*S,rad*2),bw,Math.max(bb*S,rad*2),rad);g.fill()}
    if(hasBg){g.fillStyle=bg;rr(x+bt*S,y+bt*S,bw-2*bt*S,bh-bt*S-Math.max(bb,bt)*S,Math.max(0,rad-bt*S));g.fill()}}
   const fs=px(k.fontSize);g.font=`${k.fontStyle} ${k.fontWeight} ${fs*S}px ${k.fontFamily}`;g.fillStyle=k.color;g.textBaseline='middle';g.textAlign='left';
   if(k.textShadow&&k.textShadow!=='none'){g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=2*S;g.shadowOffsetY=1*S}
   for(const n of el.childNodes){if(n.nodeType!==3||!n.nodeValue.trim())continue;const t=n.nodeValue,rg=d.createRange(),lines=[];
    const re=/\S+/g;let m;while(m=re.exec(t)){rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);const q=rg.getBoundingClientRect();if(!q.width)continue;
     const ln=lines.find(l=>Math.abs(l.top-q.top)<fs*.5);if(ln){ln.end=m.index+m[0].length;ln.bot=Math.max(ln.bot,q.bottom)}else lines.push({top:q.top,bot:q.bottom,left:q.left,start:m.index,end:m.index+m[0].length})}
    for(const l of lines)g.fillText(t.slice(l.start,l.end),X(l.left),Y((l.top+l.bot)/2))}
   g.restore()}
  const pl=Q().fplan['leg'+L]||{};
  g.fillStyle='#160e09';g.fillRect(0,MH,W,64);
  g.font='600 30px "Barlow Condensed",sans-serif';g.textBaseline='middle';g.textAlign='left';g.fillStyle='#ff9b4a';g.fillText(MT('Bataille de la Fonderie')+' · '+MT('Légion {0}',L)+(pl.time?' · '+pl.time:''),28,MH+32);
  g.textAlign='right';g.fillStyle='#c9a35b';g.font='500 20px Barlow,sans-serif';g.fillText('qg-sparta.web.app',W-28,MH+32);
  return await new Promise(r=>c.toBlob(r,'image/png'))}
 finally{ifr.remove()}}
const MT=(...a)=>(window.QG_MT||(t=>t))(...a);
window.fstratMap=mapPng;
async function hook(){const FB=window.__FB;if(!FB)return '';try{const s=await FB.F.getDoc(FB.F.doc(FB.fs,'secret/discord'));if(s.exists())window.__discChan=s.data().chan||'';return s.exists()?s.data().url||'':''}catch{return ''}}
const D=window.QGDisc.ui(ann);
window.fstratLvl=()=>{gen.hidden=lv()<1;ann.hidden=lv()<1;D.box.hidden=lv()<1;D.rep.hidden=lv()<1||!(((Q().fplan['leg'+Q().curLeg]||{}).disc||{}).ids||[]).length};
function msg(){const L=Q().curLeg,pl=Q().fplan['leg'+L]||{};const note=$('fNote').value.trim()||pl.note||'';
 const T=(pl.teams||[]).map(t=>({n:t.n,zone:'',names:t.ids.map(id=>Q().members.find(m=>m.id===id)).filter(Boolean).map(m=>m.aka||m.name).join(', ')}));
 const ms=Q().members.filter(m=>{const f=Q().fOf(m);return f.legion===L&&f.role!=='sub'});
 const posts=Object.values(Q().FBk).map(b=>({n:MT(b.n),names:ms.filter(m=>Q().atP(Q().fOf(m),b.k)).map(m=>m.aka||m.name).join(', ')}));
 return {L,pl,note,parts:window.QGDisc.build({posts,title:'Fonderie · Légion '+L,titleDe:'Gießerei · Legion '+L,time:pl.time,note,teams:T,de:D.de(),link:'https://qg-sparta.web.app/#batailles'})}}
window.fstratMsg=()=>msg().parts;
async function announce(btn,replace){if(lv()<1)return;const url=await hook();if(!url){$('fSaved').textContent="Aucun salon Discord n'est relié : l'Admin l'ajoute dans l'onglet Admin.";return}
 const {L,pl,note,parts}=msg();if(!note){$('fSaved').textContent='Rien à annoncer : la consigne est vide.';return}
 const lab=btn.textContent;if(btn.dataset.ask!=='1'){btn.dataset.ask='1';btn.dataset.lab=lab;btn.textContent='Confirmer';$('fSaved').textContent=replace?"Clique encore pour remplacer l'annonce déjà publiée dans Discord.":"Clique encore pour publier la consigne dans le salon Discord de l'alliance.";setTimeout(()=>{if(btn.dataset.ask==='1'){btn.dataset.ask='';btn.textContent=btn.dataset.lab}},8000);return}
 btn.dataset.ask='';btn.textContent=btn.dataset.lab;
 try{const png=await mapPng(L);const ids=await window.QGDisc.send(url,parts,png,'fonderie-legion'+L+'.png',replace?(pl.disc||{}).ids:null);await Q().savePlan({disc:{ids,at:Date.now()}});window.fstratLvl();$('fSaved').textContent=replace?'Annonce remplacée sur Discord.':'Annoncé sur Discord.'}
 catch(e){$('fSaved').textContent=/Discord \d/.test(e.message)?"Discord a refusé l'annonce ("+e.message.slice(8)+').':"L'annonce n'est pas partie. Réessaie dans un moment."}}
ann.addEventListener('click',()=>announce(ann,false));$('fLeg').addEventListener('change',()=>window.fstratLvl());D.rep.addEventListener('click',()=>announce(D.rep,true));
// Admin : le Chef relie le salon Discord (adresse du webhook, jamais affichée en entier).
const adm=$('accPanel');
if(adm){const box=document.createElement('div');box.className='panel';box.id='discPanel';box.style.marginTop='18px';box.hidden=true;adm.parentNode.insertBefore(box,adm);
 window.fstratAdm=async()=>{const FB=window.__FB;box.hidden=!(FB&&FB.adm);if(box.hidden)return;const u=await hook();
  box.innerHTML=`<h3>Salon Discord de l'alliance</h3><p class="note" style="margin-top:0">Pour annoncer les stratégies, crée un webhook dans Discord (Paramètres du salon > Intégrations > Webhooks > Nouveau webhook > Copier l'URL) et colle son adresse ici. Seuls les officiers peuvent la lire.</p><form id="discF" class="pick" style="flex-wrap:wrap"><input id="discU" type="url" placeholder="${u?'Relié : '+u.slice(0,45)+'…':'https://discord.com/api/webhooks/…'}" style="flex:1;min-width:220px" autocomplete="off"><input id="discC" placeholder="Nom du salon, ex. #test" value="${(window.__discChan||'').replace(/"/g,'&quot;')}" maxlength="40" style="width:200px" autocomplete="off"><button type="submit" class="primary">Enregistrer</button></form><p class="note" id="discM"></p>`;
  // Rappels automatiques : rappels.js n'est chargé que pour l'Admin et l'Aide admin
  if(window.QGRap)QGRap.panneau(box);else if(!window.__rapJs){window.__rapJs=1;const j=document.createElement('script');j.src='rappels.js?v=1';j.onload=()=>QGRap.panneau(box);document.head.append(j)}
  $('discF').addEventListener('submit',async ev=>{ev.preventDefault();const v=$('discU').value.trim();if(v&&!/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(v)){$('discM').textContent="Ce n'est pas une adresse de webhook Discord.";return}
   const ch=$('discC').value.trim().slice(0,40);
   try{if(!v&&u){await FB.F.setDoc(FB.F.doc(FB.fs,'secret/discord'),{chan:ch,at:Date.now()},{merge:true});window.__discChan=ch;$('discM').textContent='Nom du salon enregistré.';window.QGDisc.refresh();return}
    await FB.F.setDoc(FB.F.doc(FB.fs,'secret/discord'),{url:v,chan:ch,at:Date.now()});window.__discChan=ch;$('discM').textContent=v?'Salon relié'+(ch?' : '+ch:'')+'.':'Salon retiré.';$('discU').value='';window.QGDisc.refresh()}catch{$('discM').textContent="Échec : les règles de la base ne sont peut-être pas encore publiées."}})};
}
window.fstratPlan=plan;window.fstratLvl();
})();
