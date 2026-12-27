// Adversaire du SvS (onglet Batailles > Château du Feu solaire). Données : document Firestore evtplan/svs,
// rempli depuis les classements publics de wosatlas (100 chefs les plus puissants de chaque région + alliances).
{
const box=document.getElementById('svsEn');
if(box){
let S={id:'svs',state:'',note:'',upd:0,ours:null,enemy:null},fAl='',fQ='';
const OUR=782;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=v=>v==null?'—':v>=1000?(v/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' Md':v.toLocaleString('fr-FR',{maximumFractionDigits:1})+' M';
const sum=a=>a.reduce((s,x)=>s+(+x.p||0),0);
const isOff=()=>{try{return lvl>=1}catch{return false}};
const stats=d=>{const p=(d&&d.players)||[];return {t100:sum(p),t10:sum(p.slice(0,10)),md:p.filter(x=>x.p>=1000).length,top:p[0]}};
function row(lbl,a,b,fmt=P){const w=a!=null&&b!=null&&a!==b?(a>b?'us':'them'):'';return `<tr><th>${lbl}</th><td class="${w==='us'?'win':''}">${fmt(a)}</td><td class="${w==='them'?'win':''}">${fmt(b)}</td></tr>`}
function render(){
 const off=isOff(),st=S.state,en=S.enemy,ou=S.ours;
 let h=`<h3>Adversaire du SvS</h3>`;
 h+=off?`<form id="svF" class="g3" style="align-items:end;margin:8px 0 6px"><label>Région ennemie<input id="svSt" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="Ex. 815" value="${e(st)}"></label><label>Remarque<input id="svNote" maxlength="140" placeholder="Ex. alliance à surveiller" value="${e(S.note)}"></label><div><button class="primary" type="submit">Enregistrer</button> <span class="note" id="svMsg"></span></div></form>`
  :(st?`<p class="note" style="margin:4px 0 8px">Région ennemie : <b>#${e(st)}</b>${S.note?' · '+e(S.note):''}</p>`:'');
 if(!st){box.innerHTML=h+`<p class="note">${off?"Indique le numéro de la région ennemie : la liste de ses joueurs et leur puissance s'affichera ici après la prochaine mise à jour du QG.":"La région ennemie n'est pas encore connue. Un officier la renseignera dès l'annonce du SvS."}</p>`;bind();return}
 if(!en||String(en.state)!==String(st)){box.innerHTML=h+`<p class="note">Liste des joueurs de la région #${e(st)} en cours de récupération. Elle s'affichera à la prochaine mise à jour du QG (deux fois par jour).</p>`;bind();return}
 const a=stats(ou),b=stats(en);
 h+=`<div class="svg"><div><table class="svcmp"><thead><tr><th></th><th>Nous (#${OUR})</th><th>Eux (#${e(st)})</th></tr></thead><tbody>`
  +row('Puissance des 100 premiers',a.t100,b.t100)+row('Puissance des 10 premiers',a.t10,b.t10)+row('Chefs à 1 Md ou plus',a.md,b.md,v=>v==null?'—':String(v))
  +`<tr><th>Le plus puissant</th><td>${a.top?e(a.top.n)+' · '+P(a.top.p):'—'}</td><td>${b.top?e(b.top.n)+' · '+P(b.top.p):'—'}</td></tr></tbody></table>`;
 const al=(en.allies||[]).slice(0,8);
 if(al.length)h+=`<h4 style="margin:14px 0 6px">Leurs alliances les plus fortes</h4><div class="svals">${al.map(x=>`<button type="button" class="sval${fAl===x.t?' on':''}" data-al="${e(x.t)}"><b>[${e(x.t)}]</b> ${e(x.n||'')}<span>${P(x.p)}${x.m?' · '+x.m+' membres':''}</span></button>`).join('')}</div>`;
 h+=`</div><div>`;
 const pl=(en.players||[]).map((x,i)=>({...x,r:i+1,vs:ou&&ou.players?ou.players[i]:null}));
 const q=fQ.trim().toLowerCase(),sh=pl.filter(x=>(!fAl||x.a===fAl)&&(!q||x.n.toLowerCase().includes(q)));
 h+=`<div class="g2" style="align-items:end;margin-bottom:8px"><label>Chercher un joueur<input id="svQ" value="${e(fQ)}" autocomplete="off" placeholder="Pseudo"></label><label>Alliance<select id="svA"><option value="">Toutes</option>${[...new Set(pl.map(x=>x.a).filter(Boolean))].sort().map(t=>`<option${t===fAl?' selected':''}>${e(t)}</option>`).join('')}</select></label></div>`;
 h+=`<div class="scroll svtab"><table><thead><tr><th>#</th><th>Joueur</th><th>Puissance</th><th>Notre joueur au même rang</th></tr></thead><tbody>`
  +(sh.length?sh.map(x=>`<tr><td>${x.r}</td><td><b>${e(x.n)}</b>${x.a?` <span class="note">[${e(x.a)}]</span>`:''}</td><td>${P(x.p)}</td><td>${x.vs?`${e(x.vs.n)} <span class="${x.vs.p>=x.p?'up':'dn'}">${x.vs.p>=x.p?'+':'−'}${P(Math.abs(x.vs.p-x.p))}</span>`:'—'}</td></tr>`).join(''):`<tr><td colspan="4" class="note">Aucun joueur ne correspond.</td></tr>`)
  +`</tbody></table></div></div></div>`;
 h+=`<p class="note" style="margin:10px 0 0">Les 100 chefs les plus puissants de chaque région, d'après le classement public de wosatlas${S.upd?', relevé le '+new Date(S.upd).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' UTC':''}. Mis à jour automatiquement deux fois par jour.</p>`;
 box.innerHTML=h;bind();
}
function bind(){
 const f=document.getElementById('svF');
 if(f)f.addEventListener('submit',async ev=>{ev.preventDefault();const st=document.getElementById('svSt').value.replace(/\D/g,''),note=document.getElementById('svNote').value.trim();
  S={...S,id:'svs',state:st,note};const m=document.getElementById('svMsg');
  try{if(typeof db!=='undefined'&&db){await db.doc('evtplan/svs').set(S);m.textContent='Enregistré.'}else{localStorage.setItem('qg-evt-svs',JSON.stringify(S));m.textContent='Enregistré sur cet appareil.'}}catch{m.textContent="Échec de l'enregistrement."}render()});
 const q=document.getElementById('svQ');if(q)q.addEventListener('input',()=>{fQ=q.value;render();const n=document.getElementById('svQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
 const a=document.getElementById('svA');if(a)a.addEventListener('change',()=>{fAl=a.value;render()});
 box.querySelectorAll('[data-al]').forEach(b=>b.addEventListener('click',()=>{fAl=fAl===b.dataset.al?'':b.dataset.al;render()}));
}
window.svsSet=d=>{S={...S,...d};if(!box.contains(document.activeElement)||!document.activeElement.matches('#svSt,#svNote'))render()};
window.svsRender=render;
try{const v=JSON.parse(localStorage.getItem('qg-evt-svs')||'null');if(v)S={...S,...v}}catch{}
render();
}
}
