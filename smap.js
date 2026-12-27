// Carte de toute la région (onglet Région 782 > Carte). Données : document Firestore evtplan/smap,
// relevé depuis wosatlas (positions des chefs des 50 premières alliances de la région).
// rows = "x|y|puissance M|index alliance|pseudo" séparés par "~".
{
const box=document.getElementById('smapBox');
if(box){
let D=null,sel='',q='',zoom=null;
// Bâtiments de la carte de région (même plan pour chaque région) : complexes x:y:niveau, forts, bastions, tourelles, château au centre.
const CPX='590:872:4 818:482:4 389:482:4 389:713:4 818:713:4 590:332:4 488:332:3 329:632:3 770:872:3 869:533:3 329:332:3 329:872:3 869:872:3 869:332:3 329:533:3 488:872:3 869:632:3 770:332:3 770:161:2 488:242:2 140:452:2 239:713:2 488:1061:2 770:962:2 1070:713:2 959:452:2 740:242:2 539:161:2 239:431:2 140:662:2 440:932:2 668:1061:2 959:761:2 1070:533:2 869:131:2 440:131:2 140:332:2 140:761:2 368:1061:2 869:1061:2 1070:872:2 1070:332:2 668:131:1 140:161:1 140:533:1 140:1061:1 539:1061:1 1070:1061:1 1070:632:1 1070:131:1 539:263:1 239:242:1 269:662:1 239:962:1 668:932:1 959:962:1 938:662:1 959:242:1 269:131:1 89:533:1 140:962:1 539:1112:1 959:1061:1 1139:632:1 1070:263:1 638:62:1 329:161:1 140:242:1 140:872:1 239:1061:1 770:1061:1 1070:962:1 1070:452:1 959:131:1'.split(' ').map(t=>t.split(':').map(Number)),FORTS='240:369 240:591 240:849 369:960 591:960 849:960 960:849 960:591 960:369 849:240 609:240 369:240'.split(' ').map(t=>t.split(':').map(Number)),BAST='600:397 403:600 600:797 803:600'.split(' ').map(t=>t.split(':').map(Number)),TOUR='595:605 595:595 605:605 605:595'.split(' ').map(t=>t.split(':').map(Number));
let showB=true;

const COL=['#ff9b4a','#5cc3fe','#f5c542','#ff6b5a','#7fe0a0','#c58cff','#ff8fc8','#4fd1c5','#e8e2d0','#9fb2ff'];
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=v=>v>=1000?(v/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Md':v+' M';
const rows=()=>D&&D.rows?D.rows.split('~').map(s=>{const [x,y,p,a,...n]=s.split('|');return {x:+x,y:+y,p:+p,a:+a,n:n.join('|')}}):[];
const col=i=>i<COL.length?COL[i]:'#6c7f91';
function render(){
 if(!D||!D.rows){box.innerHTML='<p class="note">La carte de la région sera disponible après la prochaine mise à jour du QG.</p>';return}
 const R=rows(),al=D.al||[],ql=q.trim().toLowerCase();
 const hit=ql?R.filter(r=>r.n.toLowerCase().includes(ql)):[];
 let foc=hit.length?hit:sel!==''?R.filter(r=>r.a===+sel):null;
 let vx=0,vy=0,sp=1200;
 if(zoom==='c'||(foc&&foc.length)){const L=zoom==='c'?R.filter(r=>al[r.a]&&al[r.a].t==='GRC'):foc;const qn=(v,f)=>{v=v.slice().sort((a,b)=>a-b);return v[Math.floor(f*(v.length-1))]},lo=L.length>12?.05:0,hi=1-lo,xs=L.map(r=>r.x),ys=L.map(r=>r.y);const x0=qn(xs,lo),x1=qn(xs,hi),y0=qn(ys,lo),y1=qn(ys,hi);sp=Math.min(1200,Math.max(60,x1-x0,y1-y0)*(zoom==='c'?2.2:1.35));vx=(x0+x1)/2-sp/2;vy=(y0+y1)/2-sp/2}
 const k=sp/600,grid=[],step=sp>500?100:sp>150?50:10;
 for(let g=Math.ceil(vx/step)*step;g<=vx+sp;g+=step)grid.push(`<line x1="${g}" y1="${vy}" x2="${g}" y2="${vy+sp}"/><text x="${g+2*k}" y="${vy+sp-4*k}" style="font-size:${10*k}px">${g}</text>`);
 for(let g=Math.ceil(vy/step)*step;g<=vy+sp;g+=step)grid.push(`<line x1="${vx}" y1="${g}" x2="${vx+sp}" y2="${g}"/><text x="${vx+2*k}" y="${g-2*k}" style="font-size:${10*k}px">${g}</text>`);
 const dim=r=>(hit.length&&!hit.includes(r))||(!hit.length&&sel!==''&&r.a!==+sel);
 const dots=R.slice().sort((a,b)=>dim(b)-dim(a)||a.p-b.p).map(r=>{const rad=(1.6+Math.sqrt(Math.max(r.p,1))/9)*k,t=al[r.a]?al[r.a].t:'?';return `<circle cx="${r.x}" cy="${r.y}" r="${rad}" fill="${col(r.a)}" opacity="${dim(r)?.15:.9}" stroke="#0b1622" stroke-width="${.6*k}"><title>${e(r.n)} [${e(t)}] · ${P(r.p)} · X ${r.x} Y ${r.y}</title></circle>`}).join('');
 const labs=(hit.length&&hit.length<=12?hit:[]).map(r=>`<text x="${r.x+5*k}" y="${r.y+4*k}" class="sml" style="font-size:${12*k}px;stroke-width:${3*k}px">${e(r.n)}</text>`).join('');
 const bld=!showB?'':'<g class="smb">'+CPX.map(([x,y,l])=>{const w=(4+l*1.6)*k;return `<g><title>Complexe niveau ${l} · X ${x} Y ${y}</title><rect x="${x-w/2}" y="${y-w/2}" width="${w}" height="${w}" rx="${1.2*k}" fill="rgba(143,208,245,${.1+l*.08})" stroke="#8fd0f5" stroke-width="${.8*k}"/>${sp<=700?`<text x="${x}" y="${y+3.2*k}" text-anchor="middle" style="font-size:${8*k}px">${l}</text>`:''}</g>`}).join('')
  +FORTS.map(([x,y])=>{const w=9*k;return `<g><title>Fort · X ${x} Y ${y}</title><path d="M${x} ${y-w} L${x+w} ${y+w*.75} L${x-w} ${y+w*.75}Z" fill="rgba(201,163,91,.35)" stroke="#c9a35b" stroke-width="${k}"/></g>`}).join('')
  +BAST.map(([x,y])=>{const w=10*k;return `<g><title>Bastion · X ${x} Y ${y}</title><path d="M${x} ${y-w} L${x+w} ${y-w*.45} L${x+w*.8} ${y+w*.6} L${x} ${y+w} L${x-w*.8} ${y+w*.6} L${x-w} ${y-w*.45}Z" fill="rgba(255,155,74,.35)" stroke="#ff9b4a" stroke-width="${k}"/></g>`}).join('')
  +`<g><title>Château du Feu solaire · X 600 Y 600</title><rect x="${600-9*k}" y="${600-9*k}" width="${18*k}" height="${18*k}" rx="${2*k}" fill="rgba(255,222,70,.4)" stroke="#ffde46" stroke-width="${1.4*k}"/></g>`
  +TOUR.map(([x,y])=>`<g><title>Tourelle · X ${x} Y ${y}</title><circle cx="${x+(x<600?-9:9)*k}" cy="${y+(y<600?-9:9)*k}" r="${2.6*k}" fill="#ffde46" stroke="#0b1622" stroke-width="${.6*k}"/></g>`).join('')+'</g>';
 box.innerHTML=`<div class="g3" style="align-items:end;margin-bottom:10px"><label>Chercher un joueur<input id="smQ" value="${e(q)}" placeholder="Pseudo" autocomplete="off"></label><label>Alliance<select id="smA"><option value="">Toutes</option>${al.map((a,i)=>`<option value="${i}"${String(i)===sel?' selected':''}>[${e(a.t)}] ${e(a.n&&a.n!=='null'?a.n:'')}</option>`).join('')}</select></label><div class="tools"><button type="button" class="ghost" id="smAll"${!zoom&&!foc?' aria-pressed="true"':''}>Toute la région</button><button type="button" class="ghost" id="smC"${zoom==='c'?' aria-pressed="true"':''}>Autour de SPARTA</button></div></div>`
  +(ql?`<p class="note" style="margin:0 0 8px">${hit.length?hit.length+' joueur'+(hit.length>1?'s':'')+' trouvé'+(hit.length>1?'s':'')+(hit.length<=5?' : '+hit.map(r=>`${e(r.n)} (X ${r.x} Y ${r.y})`).join(', '):''):'Aucun joueur trouvé. Seuls les membres des 50 premières alliances sont sur la carte.'}</p>`:'')
  +`<div class="mapsvg smap"><svg viewBox="${vx} ${vy} ${sp} ${sp}" role="img" aria-label="Carte de la région 782"><rect x="0" y="0" width="1200" height="1200" fill="rgba(143,208,245,.03)" stroke="rgba(220,235,245,.25)" stroke-width="${k}"/><g stroke="rgba(220,235,245,.08)" stroke-width="${.8*k}" fill="rgba(220,235,245,.45)">${grid.join('')}</g>${bld}${dots}${labs}</svg></div>`
  +`<div class="smleg">${al.slice(0,10).map((a,i)=>`<button type="button" data-sa="${i}" class="${String(i)===sel?'on':''}"><i style="background:${col(i)}"></i>[${e(a.t)}] ${P(a.p)}</button>`).join('')}<span><i style="background:#6c7f91"></i>Autres alliances</span></div><div class="smleg"><label class="chk" style="display:inline-flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="smB"${showB?' checked':''}> Bâtiments :</label><span><i class="sq" style="background:rgba(143,208,245,.4);border:1px solid #8fd0f5"></i>Complexe (niveau 1 à 4)</span><span><i class="tri"></i>Fort</span><span><i style="background:#ff9b4a"></i>Bastion</span><span><i class="sq" style="background:#ffde46"></i>Château du Feu solaire</span><span><i style="background:#ffde46;width:7px;height:7px"></i>Tourelle</span></div>`
  +`<p class="note" style="margin:8px 0 0">${R.length} chefs placés (membres des 50 premières alliances). Taille du point selon la puissance. Positions relevées par wosatlas${D.scan?' le '+new Date(D.scan).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):''} : wosatlas scanne la région environ une fois par jour, ce n'est donc pas du temps réel. Le QG se met à jour deux fois par jour.</p>`;
 const qi=document.getElementById('smQ');qi.addEventListener('input',()=>{q=qi.value;zoom=null;render();const n=document.getElementById('smQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 document.getElementById('smA').addEventListener('change',ev=>{sel=ev.target.value;zoom=null;render()});
 document.getElementById('smB').addEventListener('change',ev=>{showB=ev.target.checked;render()});
 document.getElementById('smAll').addEventListener('click',()=>{sel='';q='';zoom=null;render()});
 document.getElementById('smC').addEventListener('click',()=>{sel='';q='';zoom='c';render()});
 box.querySelectorAll('[data-sa]').forEach(b=>b.addEventListener('click',()=>{sel=sel===b.dataset.sa?'':b.dataset.sa;q='';zoom=null;render()}));
}
window.smapSet=d=>{D=d;if(!box.contains(document.activeElement))render()};
render();
}
}
