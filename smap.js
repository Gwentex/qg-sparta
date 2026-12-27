// Carte de toute la région (onglet Région 782 > Carte). Données : document Firestore evtplan/smap,
// relevé depuis wosatlas (positions des chefs des 50 premières alliances de la région).
// rows = "x|y|puissance M|index alliance|pseudo" séparés par "~".
{
const box=document.getElementById('smapBox');
if(box){
let D=null,sel='',q='',zoom=null;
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
 const sun=`<rect x="${597}" y="${597}" width="6" height="6" fill="none" stroke="#ffde46" stroke-width="${1.2*k}"><title>Château du Feu solaire (centre, X 600 Y 600)</title></rect>`;
 box.innerHTML=`<div class="g3" style="align-items:end;margin-bottom:10px"><label>Chercher un joueur<input id="smQ" value="${e(q)}" placeholder="Pseudo" autocomplete="off"></label><label>Alliance<select id="smA"><option value="">Toutes</option>${al.map((a,i)=>`<option value="${i}"${String(i)===sel?' selected':''}>[${e(a.t)}] ${e(a.n&&a.n!=='null'?a.n:'')}</option>`).join('')}</select></label><div class="tools"><button type="button" class="ghost" id="smAll"${!zoom&&!foc?' aria-pressed="true"':''}>Toute la région</button><button type="button" class="ghost" id="smC"${zoom==='c'?' aria-pressed="true"':''}>Autour de SPARTA</button></div></div>`
  +(ql?`<p class="note" style="margin:0 0 8px">${hit.length?hit.length+' joueur'+(hit.length>1?'s':'')+' trouvé'+(hit.length>1?'s':'')+(hit.length<=5?' : '+hit.map(r=>`${e(r.n)} (X ${r.x} Y ${r.y})`).join(', '):''):'Aucun joueur trouvé. Seuls les membres des 50 premières alliances sont sur la carte.'}</p>`:'')
  +`<div class="mapsvg smap"><svg viewBox="${vx} ${vy} ${sp} ${sp}" role="img" aria-label="Carte de la région 782"><rect x="0" y="0" width="1200" height="1200" fill="rgba(143,208,245,.03)" stroke="rgba(220,235,245,.25)" stroke-width="${k}"/><g stroke="rgba(220,235,245,.08)" stroke-width="${.8*k}" fill="rgba(220,235,245,.45)">${grid.join('')}</g>${sun}${dots}${labs}</svg></div>`
  +`<div class="smleg">${al.slice(0,10).map((a,i)=>`<button type="button" data-sa="${i}" class="${String(i)===sel?'on':''}"><i style="background:${col(i)}"></i>[${e(a.t)}] ${P(a.p)}</button>`).join('')}<span><i style="background:#6c7f91"></i>Autres alliances</span></div>`
  +`<p class="note" style="margin:8px 0 0">${R.length} chefs placés (membres des 50 premières alliances). Taille du point selon la puissance. Positions relevées par wosatlas${D.scan?' le '+new Date(D.scan).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):''} : wosatlas scanne la région environ une fois par jour, ce n'est donc pas du temps réel. Le QG se met à jour deux fois par jour.</p>`;
 const qi=document.getElementById('smQ');qi.addEventListener('input',()=>{q=qi.value;zoom=null;render();const n=document.getElementById('smQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 document.getElementById('smA').addEventListener('change',ev=>{sel=ev.target.value;zoom=null;render()});
 document.getElementById('smAll').addEventListener('click',()=>{sel='';q='';zoom=null;render()});
 document.getElementById('smC').addEventListener('click',()=>{sel='';q='';zoom='c';render()});
 box.querySelectorAll('[data-sa]').forEach(b=>b.addEventListener('click',()=>{sel=sel===b.dataset.sa?'':b.dataset.sa;q='';zoom=null;render()}));
}
window.smapSet=d=>{D=d;if(!box.contains(document.activeElement))render()};
render();
}
}
