// Bilan de participation par joueur (Batailles > Historique > Bilan par joueur), pour les officiers.
// Aucune lecture en plus : hist.js lui passe hist et histp, déjà chargés. histp n'est lisible que par les officiers (firestore.rules).
// Règle : une bataille ne compte que si les présences ont été vérifiées (histp.ver, ou au moins un absent noté).
// Sinon elle est « à vérifier » et ne compte ni comme présence ni comme absence.
(()=>{
const G=typeof window==='undefined'?globalThis:window;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const verif=p=>!!p&&(!!p.ver||(p.abs||[]).length>0);
// SvS (classement) et Château reprennent les mêmes inscrits : le même jour, c'est une seule bataille pour le joueur
const fam=x=>x.ev==='svs'?'chateau':x.ev;
function calc(H,P,members,{ev='',days=0,now=Date.now()}={}){
 const jour=t=>new Date(t).toISOString().slice(0,10),min=days?jour(now-days*864e5):'',max=jour(now);
 const L=Object.values(H).filter(x=>x&&x.date&&x.date<=max&&x.date>=min&&(!ev||x.ev===ev));
 const cle=x=>[fam(x),x.date,x.leg||''].join('|'),faits=new Set(L.filter(x=>verif(P[x.id])).map(cle));
 const M=new Map(members.filter(m=>!m._del&&!m.left).map(m=>[m.id,{id:m.id,n:m.name,ok:0,abs:0,rem:0,att:0,l:new Map()}]));
 const todo=[];let n=0;const vus=new Set();
 for(const x of L){const p=P[x.id],S=(p&&p.signed)||[];if(!S.length)continue;const v=verif(p),k=cle(x);
  if(!v){if(faits.has(k))continue;todo.push(x)}else if(!vus.has(k)){vus.add(k);n++}
  const abs=new Set((p.abs||[]).map(a=>a.id));
  for(const s of S){const r=M.get(s.id);if(!r)continue;const j=fam(x)+'|'+x.date,st=!v?'att':!abs.has(s.id)?'ok':s.sub?'rem':'abs',old=r.l.get(j);
   // plusieurs fiches pour la même bataille : une présence vue l'emporte, puis une absence, puis « à vérifier »
   const o={ok:3,abs:2,rem:1,att:0};if(!old||o[st]>o[old.st])r.l.set(j,{x,st})}}
 const J=[...M.values()].map(r=>{const l=[...r.l.values()].sort((a,b)=>b.x.date.localeCompare(a.x.date));l.forEach(({st})=>r[st]++);return {...r,l,tot:r.ok+r.abs}});
 return {n,todo:todo.sort((a,b)=>b.date.localeCompare(a.date)),J}}
const TRI={abs:(a,b)=>b.abs-a.abs||a.ok/a.tot-b.ok/b.tot,ok:(a,b)=>b.ok-a.ok||a.abs-b.abs,nom:()=>0};
const ST={ok:['Venu','w'],abs:['Absent','l'],rem:['Remplaçant, pas venu (non compté)',''],att:['À vérifier','']};
let tri='abs',days=90;const ouverts=new Set();
const dfmt=d=>d.split('-').reverse().join('/');
function html(H,P,members,ev,EV){const R=calc(H,P,members,{ev,days}),nom=(a,b)=>a.n.localeCompare(b.n);
 const A=R.J.filter(r=>r.tot).sort((a,b)=>TRI[tri](a,b)||nom(a,b)),W=R.J.filter(r=>!r.tot&&r.l.length).sort(nom),Z=R.J.filter(r=>!r.l.length).sort(nom);
 const opt=(o,c)=>o.map(([k,t])=>`<option value="${k}"${String(k)===String(c)?' selected':''}>${t}</option>`).join('');
 const bat=x=>`<b>${e(EV[x.ev]||x.ev)}</b><span>${dfmt(x.date)}${x.leg&&x.ev!=='svs'?` · L${e(x.leg)}`:''}</span>`;
 let h=`<div class="bilf"><label>Période<select id="biDays">${opt([[30,'30 derniers jours'],[90,'90 derniers jours'],[0,'Depuis le début']],days)}</select></label><label>Trier par<select id="biTri">${opt([['abs',"Le plus d'absences"],['ok','Le plus de présences'],['nom','Pseudo']],tri)}</select></label></div>`;
 if(R.todo.length)h+=`<section class="bilv"><h3>Présences à vérifier</h3><p class="note">Ces batailles ne comptent pas encore. Ouvre-les et coche les absents.</p>${R.todo.map(x=>`<div>${bat(x)}<button type="button" class="ghost" data-hed="${e(x.id)}">Vérifier</button></div>`).join('')}</section>`;
 h+=`<div class="hsum"><div><b>${R.n}</b><span>Batailles comptées</span></div><div><b class="hw">${A.filter(r=>!r.abs).length}</b><span>Joueurs jamais absents</span></div><div><b class="hl">${A.filter(r=>r.abs).length}</b><span>Joueurs absents au moins une fois</span></div></div>`;
 h+=A.length?`<div class="bill">${A.map(r=>`<details data-bi="${e(r.id)}"${ouverts.has(r.id)?' open':''}><summary><b translate="no">${e(r.n)}</b><i class="bilb" aria-hidden="true"><i style="width:${Math.round(r.ok/r.tot*100)}%"></i></i><span class="bilp">Venu ${r.ok} fois sur ${r.tot}</span></summary><ul>${r.l.map(({x,st})=>`<li>${bat(x)}<em class="hres ${ST[st][1]}">${ST[st][0]}</em></li>`).join('')}</ul><button type="button" class="ghost" data-pl="${e(r.id)}">Voir la fiche</button></details>`).join('')}</div>`
  :'<p class="empty">Aucune bataille vérifiée sur cette période : le bilan se remplira dès que les absents d\'une bataille seront notés.</p>';
 const li=(t,s,l)=>l.length?`<details class="bilz"><summary>${t} <b>${l.length}</b></summary><p class="note">${s}</p><p translate="no">${l.map(r=>e(r.n)).join(', ')}</p></details>`:'';
 h+=li('Inscrits, présences pas encore vérifiées','Leurs batailles attendent la vérification, ou ils étaient remplaçants.',W);
 h+=li('Aucune inscription connue du QG',"Ils ont pu jouer sans que le QG le sache, ou arriver après ces batailles. Ce n'est pas compté comme une absence.",Z);
 return h}
function bind(box,render){box.querySelector('#biDays').addEventListener('change',ev=>{days=+ev.target.value;render()});box.querySelector('#biTri').addEventListener('change',ev=>{tri=ev.target.value;render()});
 box.querySelectorAll('[data-bi]').forEach(d=>d.addEventListener('toggle',()=>{d.open?ouverts.add(d.dataset.bi):ouverts.delete(d.dataset.bi)}))}
G.qgBilan={calc,html,bind,verif};
})();
