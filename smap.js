// Carte de toute la région (onglet Région 782 > Carte), vue isométrique comme dans le jeu.
// Joueurs : document Firestore evtplan/smap, relevé depuis wosatlas (chefs des 50 premières alliances),
//   rows = "x|y|puissance M|index alliance|pseudo" séparés par "~" (coordonnées du jeu).
// Occupation des bâtiments : document evtplan/occ {b:{<clé>:{now,next,note,t}}, scan, upd}, modifiable par les officiers.
// Bâtiments en coordonnées du jeu (relevées dans le jeu le 27/12/2026) : complexes x:y:niveau, forts et bastions numérotés comme dans le jeu.
{
// SMAP(box,cfg) : une carte par boîte. cfg.ro = lecture seule (carte d'une autre région), cfg.st = numéro de région, cfg.note = texte sous la carte.
function SMAP(box,cfg){cfg=cfg||{};const I=cfg.id||'sm',RO=!!cfg.ro;
const CPX='590:328:4 818:718:4 389:718:4 389:487:4 818:487:4 590:868:4 488:868:3 329:568:3 770:328:3 869:667:3 329:868:3 329:328:3 869:328:3 869:868:3 329:667:3 488:328:3 869:568:3 770:868:3 770:1039:2 488:958:2 140:748:2 239:487:2 488:139:2 770:238:2 1070:487:2 959:748:2 740:958:2 539:1039:2 239:769:2 140:538:2 440:268:2 668:139:2 959:439:2 1070:667:2 869:1069:2 440:1069:2 140:868:2 140:439:2 368:139:2 869:139:2 1070:328:2 1070:868:2 668:1069:1 140:1039:1 140:667:1 140:139:1 539:139:1 1070:139:1 1070:568:1 1070:1069:1 539:937:1 239:958:1 269:538:1 239:238:1 668:268:1 959:238:1 938:538:1 959:958:1 269:1069:1 89:667:1 140:238:1 539:88:1 959:139:1 1139:568:1 1070:937:1 638:1138:1 329:1039:1 140:958:1 140:328:1 239:139:1 770:139:1 1070:238:1 1070:748:1 959:1069:1'.split(' ').map((t,i)=>{const [x,y,l]=t.split(':').map(Number);return {k:'X'+i,x,y,l,kind:'cpx'}});
const FORTS=[[237,828],[237,606],[237,348],[366,237],[588,237],[846,237],[957,348],[957,606],[957,828],[846,957],[606,957],[366,957]].map(([x,y],i)=>({k:'F'+(i+1),x,y,kind:'fort',n:'Fort n° '+(i+1)}));
const BAST=[[597,800],[400,597],[597,400],[800,597]].map(([x,y],i)=>({k:'B'+(i+1),x,y,kind:'bast',n:'Bastion n° '+(i+1)}));
// Tourelles : vraies coordonnées lues dans le jeu le 31/12/2026 (gx, gy). Elles touchent le château ; on les dessine un peu écartées (x, y) pour les voir sur la carte de la région.
const TOUR=[[560,560,594,594,'Aile Sud'],[640,560,604,594,'Cour Est'],[640,640,604,604,'Terre du Nord'],[560,640,594,604,'Plaine Ouest']].map(([x,y,gx,gy,n],i)=>({k:'T'+(i+1),x,y,gx,gy,kind:'tour',n:'Tourelle '+n}));
const CAST={k:'C',x:600,y:600,gx:597,gy:597,kind:'cast',n:'Château du Feu solaire'};
const ALLB=[...CPX,...FORTS,...BAST,...TOUR,CAST];
const IMG={cpx:'img/complexe.webp',fort:'img/forteresse.webp',bast:'img/bastion.webp',tour:'img/tourelle.webp',cast:'img/chateau.webp'};
const SZ={cpx:l=>46+l*12,fort:()=>92,bast:()=>116,tour:()=>52,cast:()=>230};
const KN={cpx:'Complexe',fort:'Fort',bast:'Bastion',tour:'Tourelle',cast:'Château'};
const CT=['Construction','Armement','Entraînement','Expédition','Défense','Production','Technologie','Récolte','Recherche','Soins'];
let D=null,O={},sel='',q='',showB=true,showP=true,pick=null,vb=null,drag=null;
const COL=['#ff9b4a','#3fa9ff','#ffd23f','#ff4d5e','#45e08a','#b46bff','#ff6fd0','#22d6c8','#f4f1e8','#8f9bff'];
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=v=>v>=1000?(v/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Md':v+' M';
const rows=()=>D&&D.rows?D.rows.split('~').filter(Boolean).map((s,i)=>{const [x,y,p,a,...n]=s.split('|');return {i,x:+x,y:+y,p:+p,a:+a,n:n.join('|')}}):[];
const col=i=>i>=0&&i<COL.length?COL[i]:'#8a9bab';
const al=()=>(D&&D.al)||[];
const tagCol=t=>{if(!t)return '#8a9bab';const i=al().findIndex(a=>a.t===t);return t==='GRC'?'#ff9b4a':col(i<0?99:i)};
// Projection isométrique : (x,y) du jeu -> écran. La région devient un losange, comme dans le jeu.
let K=+(localStorage.getItem('qg-smK')||.72);
// Même sens que le jeu et que la carte du château (chmap.js) : X 0 Y 0 en bas, X 1200 Y 1200 en haut.
const ISO=(x,y)=>[x-y,(2400-x-y)*K];
const FU=()=>{const h=Math.max(1380,2400*K+200),w=h*2520/1380;return {x:-w/2,y:-110,w,h}};
const fit=pts=>{if(!pts.length)return FU();const xs=pts.map(p=>ISO(p.x,p.y)[0]),ys=pts.map(p=>ISO(p.x,p.y)[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);let w=Math.max(150,(x1-x0)*1.4),h=w*FU().h/FU().w;if((y1-y0)*1.5>h){h=(y1-y0)*1.5;w=h*FU().w/FU().h}return {x:(x0+x1)/2-w/2,y:(y0+y1)/2-h/2,w,h}};
const lev=()=>(window.__QG&&window.__QG.lvl)||0;
function occ(k){return O[k]||{}}
function pill(cx,y,t,next,k){if(!t&&!next)return '';const s=Math.max(.55,Math.min(1.6,vb.w/1400));const fs=15*s,ww=(Math.max((t||'').length,1)*fs*.68+fs*1.2);let out='';
 if(t)out+=`<g class="smpill"><rect x="${cx-ww/2}" y="${y}" width="${ww}" height="${fs*1.5}" rx="${fs*.5}" fill="${tagCol(t)}"/><text x="${cx}" y="${y+fs*1.08}" text-anchor="middle" style="font-size:${fs}px">${e(t)}</text></g>`;
 if(next){const w2=(next.length*fs*.68+fs*2.2),y2=y+(t?fs*1.7:0);out+=`<g class="smpill nx"><rect x="${cx-w2/2}" y="${y2}" width="${w2}" height="${fs*1.4}" rx="${fs*.5}" fill="rgba(11,22,34,.85)" stroke="${tagCol(next)}" stroke-dasharray="${fs*.3} ${fs*.2}" stroke-width="${fs*.12}"/><text x="${cx}" y="${y2+fs*1.02}" text-anchor="middle" style="font-size:${fs*.9}px;fill:${tagCol(next)}">→ ${e(next)}</text></g>`}
 return out}
// Ville cherchée : grand repère bien visible, avec ses coordonnées
function markSvg(m){const [x,y]=ISO(m.x,m.y),s=Math.max(.5,vb.w/700),fs=17*s,t=(m.n?m.n+' · ':'')+'X '+m.x+' · Y '+m.y,w=t.length*fs*.56+fs*1.4;
 return `<g class="smmark" pointer-events="none"><ellipse cx="${x}" cy="${y}" rx="${46*s}" ry="${23*s}" fill="none" stroke="${m.c||"#ff3b3b"}" stroke-width="${4*s}"><animate attributeName="rx" values="${30*s};${60*s};${30*s}" dur="1.6s" repeatCount="indefinite"/><animate attributeName="ry" values="${15*s};${30*s};${15*s}" dur="1.6s" repeatCount="indefinite"/></ellipse><path d="M${x} ${y} l${-13*s} ${-30*s} a${15*s} ${15*s} 0 1 1 ${26*s} 0 z" fill="${m.c||"#ff3b3b"}" stroke="#fff" stroke-width="${2.5*s}"/><circle cx="${x}" cy="${y-40*s}" r="${5.5*s}" fill="#fff"/><rect x="${x-w/2}" y="${y-92*s}" width="${w}" height="${fs*1.7}" rx="${fs*.45}" fill="${m.c||"#ff3b3b"}" stroke="#fff" stroke-width="${2*s}"/><text x="${x}" y="${y-92*s+fs*1.22}" text-anchor="middle" style="font:700 ${fs}px Barlow,sans-serif;fill:#fff">${e(t)}</text></g>`}
function bldSvg(){if(!showB)return '';
 // dessin du fond vers l'avant (tri par profondeur isométrique)
 return ALLB.slice().sort((a,b)=>(b.x+b.y)-(a.x+a.y)).map(b=>{const [cx,cy]=ISO(b.x,b.y),w=SZ[b.kind](b.l||0),o=occ(b.k),on=pick===b.k;
  const nm=b.kind==='cpx'?`Complexe niv. ${b.l}${o.t?' ('+o.t+')':''}`:b.n;
  return `<g class="smbd${on?' on':''}${o.now==='GRC'?' ours':''}" data-bk="${b.k}" tabindex="0" role="button" aria-label="${e(nm)}"><title>${e(nm)} · X ${b.gx||b.x} Y ${b.gy||b.y}${o.now?' · tenu par '+o.now:''}${o.next?' · à prendre par '+o.next:''}</title>${on?`<ellipse cx="${cx}" cy="${cy}" rx="${w*.62}" ry="${w*.31}" class="smsel"/>`:''}<image href="${IMG[b.kind]}" x="${cx-w/2}" y="${cy-w*.72}" width="${w}" height="${w}"/>${pill(cx,cy+w*.2,o.now,o.next,b.k)}</g>`}).join('')}
function render(){
 if(!D||D.rows==null){box.innerHTML='<p class="note">La carte de la région sera disponible après la prochaine mise à jour du QG.</p>';return}
 const R=rows(),A=al(),ql=q.trim().toLowerCase();
 const hit=ql?R.filter(r=>r.n.toLowerCase().includes(ql)):[];
 const MK=cfg.mark;if(!vb){if(MK){const [mx,my]=ISO(MK.x,MK.y);const w=Math.min(FU().w,520);vb={x:mx-w/2,y:my-w*FU().h/FU().w/2,w,h:w*FU().h/FU().w}}else vb=FU()}
 const dim=r=>(cfg.mark&&!(r.x===cfg.mark.x&&r.y===cfg.mark.y))||(hit.length&&!hit.includes(r))||(!hit.length&&sel!==''&&r.a!==+sel);
 const k=Math.max(.6,vb.w/1600),kp=vb.w/1600,RAD=r=>Math.max(vb.w/240,(5+Math.sqrt(Math.max(r.p,1))/8)*kp),near=vb.w<420;
 const big=vb.w<1000,huge=vb.w<520;
 const dots=!showP?'':R.slice().sort((a,b)=>dim(b)-dim(a)||(b.x+b.y)-(a.x+a.y)).map(r=>{const [sx,sy]=ISO(r.x,r.y),rad=RAD(r),t=A[r.a]?A[r.a].t:'?',dm=dim(r);
  const fp=near?[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>ISO(r.x+a,r.y+b).join(',')).join(' '):'';
  return `<g class="smpin" data-pr="${r.i}" opacity="${dm?(cfg.mark?.45:.15):1}">${near?`<polygon points="${fp}" fill="${col(r.a)}" fill-opacity=".35" stroke="${col(r.a)}" stroke-width="${vb.w/700}"/>`:''}<ellipse cx="${sx}" cy="${sy+rad*.15}" rx="${rad*1.05}" ry="${rad*.45}" fill="#000" opacity=".35"/><circle cx="${sx}" cy="${sy-rad*.7}" r="${rad}" fill="${col(r.a)}" stroke="${r.a===0?'#fff':'#0b1622'}" stroke-width="${(r.a===0?1.8:1.2)*kp}"/><title>${e(r.n)} [${e(t)}] · ${P(r.p)} · X ${r.x} Y ${r.y}</title></g>`}).join('');
 const nb=[];const names=!showP||!big?'':R.filter(r=>!dim(r)).sort((a,b)=>b.p-a.p).map(r=>{const [sx,sy]=ISO(r.x,r.y),rad=RAD(r),fs=vb.w/78,w=r.n.length*fs*.5,y=sy-rad*1.8-fs*.3;for(const q of nb)if(Math.abs(q[0]-sx)<(q[2]+w)/2&&Math.abs(q[1]-y)<fs*(near?2.1:1.05))return '';nb.push([sx,y,w]);return `<text x="${sx}" y="${y}" text-anchor="middle" class="sml smn" style="font-size:${fs}px;stroke-width:${fs*.28}px">${e(r.n)}${near?`<tspan x="${sx}" dy="${fs*1.05}" style="font-size:${fs*.78}px">${P(r.p)}</tspan>`:''}</text>`}).join('');
 const grp={};R.forEach(r=>{if(r.a>=0&&r.a<10&&!dim(r))(grp[r.a]=grp[r.a]||[]).push(r)});
 const terr=!showP||near?'':Object.entries(grp).map(([a,rs])=>`<g fill="${col(+a)}" opacity=".2">${rs.map(r=>`<circle cx="${r.x}" cy="${r.y}" r="26"/>`).join('')}</g>`).join('');
 const med=v=>{const s=v.slice().sort((x,y)=>x-y);return s[s.length>>1]};
 const placed=[];const alab=!showP?'':Object.entries(grp).filter(([a,rs])=>rs.length>=4).map(([a,rs])=>{const mx=med(rs.map(r=>r.x)),my=med(rs.map(r=>r.y));const near=rs.filter(r=>Math.abs(r.x-mx)+Math.abs(r.y-my)<160);const cx=near.reduce((s,r)=>s+r.x,0)/near.length,cy=near.reduce((s,r)=>s+r.y,0)/near.length;const [sx,sy]=ISO(cx,cy),fs=Math.max(11,Math.min(30,vb.w/60)),t=A[a].t,w=(t.length+2)*fs*.62+fs*.6;
  for(const q of placed)if(Math.abs(q[0]-sx)<w*.9&&Math.abs(q[1]-sy)<fs*1.5)return '';placed.push([sx,sy]);
  return `<g class="smal"><rect x="${sx-w/2}" y="${sy-fs*2.4}" width="${w}" height="${fs*1.35}" rx="${fs*.3}" fill="rgba(11,22,34,.82)" stroke="${col(+a)}" stroke-width="${fs*.1}"/><text x="${sx}" y="${sy-fs*1.36}" text-anchor="middle" style="font-size:${fs}px;fill:${col(+a)}">[${e(t)}]</text></g>`}).join('');
 const labs=(hit.length&&hit.length<=12?hit:[]).map(r=>{const [sx,sy]=ISO(r.x,r.y);return `<text x="${sx+10*k}" y="${sy+5*k}" class="sml" style="font-size:${15*k}px;stroke-width:${4*k}px">${e(r.n)}</text>`}).join('');
 const zones=[150,300,450].map((d,i)=>`<rect x="${600-d}" y="${600-d}" width="${2*d}" height="${2*d}" fill="rgba(255,236,190,${.05-i*.012})" stroke="rgba(255,236,190,.16)" stroke-width="2"/>`).join('');
 const grid=[];for(let g=100;g<1200;g+=100){grid.push(`<line x1="${g}" y1="0" x2="${g}" y2="1200"/><line x1="0" y1="${g}" x2="1200" y2="${g}"/>`)}
 const ticks=[0,200,400,600,800,1000,1200].map(g=>{const [ax,ay]=ISO(g,0),[bx,by]=ISO(0,g);return `<text x="${ax+14}" y="${ay+26}">${g}</text><text x="${bx-14}" y="${by+26}" text-anchor="end">${g}</text>`}).join('');
 const ours=ALLB.filter(b=>occ(b.k).now==='GRC').length,todo=ALLB.filter(b=>occ(b.k).next==='GRC').length;
 box.innerHTML=`<div class="g3" style="align-items:end;margin-bottom:10px"><label>Chercher un joueur<input id="${I}Q" value="${e(q)}" placeholder="Pseudo" autocomplete="off"></label><label>Alliance<select id="${I}A"><option value="">Toutes</option>${A.map((a,i)=>`<option value="${i}"${String(i)===sel?' selected':''}>[${e(a.t)}] ${e(a.n&&a.n!=='null'?a.n:'')}</option>`).join('')}</select></label><div class="tools"><button type="button" class="ghost" id="${I}All">Toute la région</button><button type="button" class="ghost" id="${I}C">${RO?"Leur alliance":"Autour de SPARTA"}</button><button type="button" class="ghost" id="${I}K">Château</button><button type="button" class="ghost" id="${I}V" title="Changer l'angle de vue">${K<.6?'Vue plongeante':'Vue rasante'}</button></div></div>`
  +(ql?`<p class="note" style="margin:0 0 8px">${hit.length?hit.length+' joueur'+(hit.length>1?'s':'')+' trouvé'+(hit.length>1?'s':'')+(hit.length<=5?' : '+hit.map(r=>`${e(r.n)} (X ${r.x} Y ${r.y})`).join(', '):''):'Aucun joueur trouvé. Seuls les membres des 50 premières alliances sont sur la carte.'}</p>`:'')
  +`<div class="smwrap"><svg id="${I}Svg" preserveAspectRatio="xMidYMid slice" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" role="img" aria-label="Carte isométrique de la région ${cfg.st||782}"><defs><pattern id="${I}Ter" patternUnits="userSpaceOnUse" width="400" height="400"><image href="img/terrain.webp" width="400" height="400"/></pattern><radialGradient id="${I}Glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient></defs>
   <g transform="matrix(1 ${-K} -1 ${-K} 0 ${2400*K})"><rect x="-30" y="-30" width="1260" height="1260" fill="#0c1a28" opacity=".55"/><rect x="0" y="0" width="1200" height="1200" fill="url(#${I}Ter)"/><rect x="0" y="0" width="1200" height="1200" fill="rgba(10,26,44,.28)" stroke="rgba(220,240,255,.55)" stroke-width="3"/>${zones}<g stroke="rgba(220,240,255,.07)" stroke-width="1.2">${grid.join('')}</g><circle cx="600" cy="600" r="260" fill="url(#${I}Glow)"/>${terr}</g>
   <g class="smtk">${ticks}</g>${bldSvg()}${dots}${MK?'':names}${MK||near?'':alab}${labs}${MK?markSvg(MK):''}</svg>
   <div class="smzoom"><button type="button" class="ghost" id="${I}Zi" aria-label="Zoomer">+</button><button type="button" class="ghost" id="${I}Zo" aria-label="Dézoomer">−</button></div></div>`
  +`<div id="${I}Info">${info()}</div>`
  +`<div class="smleg">${A.slice(0,10).map((a,i)=>`<button type="button" data-sa="${i}" class="${String(i)===sel?'on':''}"><i style="background:${col(i)}"></i>[${e(a.t)}] ${P(a.p)}</button>`).join('')}<span><i style="background:#8a9bab"></i>Autres alliances</span></div>
   <div class="smleg"><label class="chk"><input type="checkbox" id="${I}B"${showB?' checked':''}> Bâtiments</label><label class="chk"><input type="checkbox" id="${I}P"${showP?' checked':''}> Joueurs</label>${RO?'':`<span>SPARTA tient <b>${ours}</b> bâtiment${ours>1?'s':''}${todo?`, <b>${todo}</b> à prendre`:''}.</span>`}</div>`
  +(RO?`<p class="note" style="margin:8px 0 0">${cfg.note?cfg.note(R,D):''}</p>`:`<p class="note" style="margin:8px 0 0">Touche une ville pour ouvrir la fiche du joueur, un bâtiment pour voir qui le tient${lev()>=1?' et choisir quelle alliance doit le prendre':''}. Glisse pour te déplacer, molette ou boutons pour zoomer. ${R.length} chefs placés (membres des 50 premières alliances), positions relevées${D.scan?' le '+new Date(D.scan).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' UTC':''}, environ une fois par jour.${O._scan?' Occupation relevée dans le jeu le '+new Date(O._scan).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' UTC'+'.':''}</p>`);
 bind(R);
}
// Récompense du fort ou bonus du complexe, et nom complet de l'alliance (forts.js)
const gain=(b,o)=>{const t=window.QG_FORTS&&window.QG_FORTS.gain(b.k,o.t,b.l);return t?`<span>${b.kind==='cpx'?'Bonus':'Récompense'} : </span><b>${e(t)}</b><br>`:''};
const full=t=>{const n=window.QG_FORTS&&window.QG_FORTS.name(t);return n?` <span translate="no">${e(n)}</span>`:''};
function info(){if(!pick)return '';const b=ALLB.find(x=>x.k===pick);if(!b)return '';const o=occ(b.k),A=al();
 const nm=b.kind==='cpx'?`Complexe niveau ${b.l}`:b.n;
 if(RO)return `<div class="smcard"><p class="smi"><b>${e(nm)}</b> · X ${b.gx||b.x} Y ${b.gy||b.y}</p></div>`;
 const tags=[...new Set(['GRC',...A.map(a=>a.t),o.now,o.next].filter(Boolean))];
 const opt=v=>`<option value="">—</option>${tags.map(t=>`<option${t===v?' selected':''}>${e(t)}</option>`).join('')}`;
 const view=`<p class="smi"><b>${e(nm)}</b>${o.t?' · '+e(o.t):''} · X ${b.gx||b.x} Y ${b.gy||b.y}<br>${gain(b,o)}Tenu par : ${o.now?`<span class="tg" translate="no" style="background:${tagCol(o.now)}">${e(o.now)}</span>${full(o.now)}`:'<span class="note">inconnu</span>'} · À prendre par : ${o.next?`<span class="tg" style="background:${tagCol(o.next)}">${e(o.next)}</span>`:'<span class="note">personne</span>'}${o.note?`<br><span class="note">${e(o.note)}</span>`:''}</p>`;
 if(RO||lev()<1)return `<div class="smcard">${view}</div>`;
 return `<form class="smcard" id="${I}F">${view}<div class="g3"><label>Tenu par<select id="${I}Now">${opt(o.now)}</select></label><label>À prendre par<select id="${I}Next">${opt(o.next)}</select></label>${b.kind==='cpx'?`<label>Type<select id="${I}T"><option value="">—</option>${CT.map(t=>`<option${t===o.t?' selected':''}>${t}</option>`).join('')}</select></label>`:''}</div><label>Remarque<input id="${I}N" maxlength="120" value="${e(o.note||'')}"></label><div class="tools" style="margin-top:8px"><button type="submit" class="primary">Enregistrer</button><button type="button" class="ghost" id="${I}X">Fermer</button><span class="note" id="${I}S"></span></div></form>`}
function setVb(n){const mw=45;n.w=Math.max(mw,Math.min(FU().w*1.2,n.w));n.h=n.w*FU().h/FU().w;vb=n;const s=box.querySelector('#'+I+'Svg');if(s)s.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`)}
function zoomAt(f,cx,cy){if(cx==null){cx=vb.x+vb.w/2;cy=vb.y+vb.h/2}const w=vb.w*f,h=w*FU().h/FU().w;setVb({x:cx-(cx-vb.x)*f,y:cy-(cy-vb.y)*f,w,h});clearTimeout(zoomAt.t);zoomAt.t=setTimeout(render,180)}
function bind(R){
 const $$=id=>box.querySelector('#'+id);
 const qi=$$(I+'Q');qi.addEventListener('input',()=>{q=qi.value;const h=q.trim()?R.filter(r=>r.n.toLowerCase().includes(q.trim().toLowerCase())):[];if(h.length)vb=fit(h);render();const n=$$(I+'Q');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 $$(I+'A').addEventListener('change',ev=>{sel=ev.target.value;vb=sel!==''?fit(R.filter(r=>r.a===+sel)):FU();render()});
 $$(I+'B').addEventListener('change',ev=>{showB=ev.target.checked;render()});
 $$(I+'P').addEventListener('change',ev=>{showP=ev.target.checked;render()});
 $$(I+'V').addEventListener('click',()=>{const c=vb?[vb.x+vb.w/2,vb.y+vb.h/2]:null;const old=K;K=K<.6?.72:.5;localStorage.setItem('qg-smK',K);if(c){const gy=c[1]/old;vb={...vb,y:gy*K-vb.h/2}}render()});
 $$(I+'All').addEventListener('click',()=>{sel='';q='';vb=FU();render()});
 $$(I+'C').addEventListener('click',()=>{if(RO){q='';if(sel==='')sel='0';vb=fit(R.filter(r=>r.a===+sel));render();return}sel='';q='';const A=al();vb=fit([...R.filter(r=>A[r.a]&&A[r.a].t==='GRC'),...ALLB.filter(b=>occ(b.k).now==='GRC')]);render()});
 $$(I+'K').addEventListener('click',()=>{const [cx,cy]=ISO(600,600);setVb({x:cx-330,y:cy-200,w:660,h:0});render()});
 $$(I+'Zi').addEventListener('click',()=>zoomAt(.7));$$(I+'Zo').addEventListener('click',()=>zoomAt(1/.7));
 box.querySelectorAll('[data-sa]').forEach(b=>b.addEventListener('click',()=>{sel=sel===b.dataset.sa?'':b.dataset.sa;q='';vb=sel!==''?fit(R.filter(r=>r.a===+sel)):FU();render()}));
 const svg=$$(I+'Svg');
 const toSvg=(ev)=>{const r=svg.getBoundingClientRect();return [vb.x+(ev.clientX-r.left)/r.width*vb.w,vb.y+(ev.clientY-r.top)/r.height*vb.h]};
 svg.addEventListener('wheel',ev=>{ev.preventDefault();const [cx,cy]=toSvg(ev);zoomAt(ev.deltaY>0?1.15:1/1.15,cx,cy)},{passive:false});
 const PT=new Map();let pinch=null;
 svg.addEventListener('pointerdown',ev=>{PT.set(ev.pointerId,[ev.clientX,ev.clientY]);if(PT.size===2){const [a,b]=[...PT.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),vb:{...vb}};drag=null;return}const tg=ev.target.closest&&ev.target.closest('[data-bk]'),pp=ev.target.closest&&ev.target.closest('[data-pr]');drag={x:ev.clientX,y:ev.clientY,vx:vb.x,vy:vb.y,moved:false,bk:tg?tg.dataset.bk:null,pr:pp?+pp.dataset.pr:null};svg.setPointerCapture(ev.pointerId)});
 svg.addEventListener('pointercancel',ev=>{PT.delete(ev.pointerId);if(PT.size<2)pinch=null});
 svg.addEventListener('pointermove',ev=>{if(PT.has(ev.pointerId))PT.set(ev.pointerId,[ev.clientX,ev.clientY]);if(pinch&&PT.size===2){const [a,b]=[...PT.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>10){const r=svg.getBoundingClientRect(),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,o=pinch.vb,cx=o.x+(mx-r.left)/r.width*o.w,cy=o.y+(my-r.top)/r.height*o.h,f=pinch.d/d,w=o.w*f;setVb({x:cx-(cx-o.x)*f,y:cy-(cy-o.y)*f,w,h:0});clearTimeout(zoomAt.t);zoomAt.t=setTimeout(render,180)}return}if(!drag)return;const r=svg.getBoundingClientRect(),dx=(ev.clientX-drag.x)/r.width*vb.w,dy=(ev.clientY-drag.y)/r.height*vb.h;if(Math.abs(ev.clientX-drag.x)+Math.abs(ev.clientY-drag.y)>4)drag.moved=true;if(drag.moved)setVb({...vb,x:drag.vx-dx,y:drag.vy-dy})});
 svg.addEventListener('pointerup',ev=>{PT.delete(ev.pointerId);if(pinch){if(PT.size<2)pinch=null;return}const d=drag;drag=null;if(d&&!d.moved&&d.pr!=null&&!d.bk){const r=rows()[d.pr];if(r&&window.qgPlayer){const A=al();window.qgPlayer('n:'+(cfg.st||782)+':'+r.n,{p:r.p*1e6,x:r.x,y:r.y,at:A[r.a]?A[r.a].t:'',an:A[r.a]&&A[r.a].n!=='null'?A[r.a].n:'',st:String(cfg.st||782)})}return}if(d&&!d.moved&&d.bk){{pick=pick===d.bk?null:d.bk;render();const i=box.querySelector('#'+I+'Info');if(i&&pick)i.scrollIntoView({block:'nearest'})}}});
 svg.addEventListener('keydown',ev=>{const g=ev.target.closest&&ev.target.closest('[data-bk]');if(g&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();pick=g.dataset.bk;render()}});
 const x=$$(I+'X');if(x)x.addEventListener('click',()=>{pick=null;render()});
 const f=$$(I+'F');if(f)f.addEventListener('submit',async ev=>{ev.preventDefault();const s=$$(I+'S');const v={now:$$(I+'Now').value,next:$$(I+'Next').value,note:$$(I+'N').value.trim().slice(0,120)};const t=$$(I+'T');if(t)v.t=t.value;
  O[pick]={...occ(pick),...v};s.textContent='Enregistrement…';
  try{const FB=window.__FB;await FB.F.setDoc(FB.F.doc(FB.fs,'evtplan/occ'),{id:'occ',b:{[pick]:v},upd:Date.now()},{merge:true});s.textContent='Enregistré.';render()}catch{s.textContent="Échec de l'enregistrement."}});
}
const api={data:()=>D,render,tagCol,cpx:()=>CPX,
 bld:k=>{const b=ALLB.find(x=>x.k===k);if(!b)return;showB=true;pick=k;q='';sel='';const [cx,cy]=ISO(b.x,b.y);setVb({x:cx-450,y:cy-240,w:900,h:0});render()},
 set:d=>{D=d;if(!box.contains(document.activeElement))render()},occ:d=>{O={...(d.b||{}),_scan:d.scan};if(!box.contains(document.activeElement))render()},
 pick:i=>{sel=i==null?'':String(i);q='';vb=sel!==''?fit(core(rows().filter(r=>r.a===+sel))):FU();render()}};
// le gros du groupe (sans les villes isolées loin du reste)
function core(rs){if(rs.length<5)return rs;const md=v=>{const s=v.slice().sort((a,b)=>a-b);return s[s.length>>1]};const mx=md(rs.map(r=>r.x)),my=md(rs.map(r=>r.y));const c=rs.filter(r=>Math.abs(r.x-mx)+Math.abs(r.y-my)<50);return c.length>=rs.length*.5?c:rs}
if(!RO){window.smapRender=()=>render();window.smapSet=api.set;window.smapOcc=api.occ}
if(cfg.data)D=cfg.data;if(cfg.sel!=null){api.pick(cfg.sel)}else render();
return api}
window.SMAP=SMAP;
const box0=document.getElementById('smapBox');if(box0)window.SMAP0=SMAP(box0);
}
