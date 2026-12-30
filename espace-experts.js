// Mon Espace Sparta, onglet « Mes experts ». Noms, images et textes : EXPERTS (experts.js). Niveaux maximum et valeurs : wos/experts.js.
// Dans la base, espaces/<eid>.exp.<k> = « possédé,relation,compétence 1,2,3,4 » : possédé 1 ou 0, relation 0 à 100. Une valeur vide = pas renseignée.
window.ESPEXP=(()=>{
const DB=window.ESPDB,V=window.WOS_EXPERTS,L=EXPERTS,LAB=Object.fromEntries(EXP_EV),$=id=>document.getElementById(id),box=$('espBox');
const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=s=>s===''||s===undefined?null:+s,nf=v=>v.toLocaleString('fr-FR',{maximumFractionDigits:2});
const exp=()=>DB.st&&DB.st.data&&DB.st.data.exp||{};
const get=x=>{const [o,r,...s]=String(exp()[x.k]||',,,,,').split(',').map(num);return{o,r,s:[0,1,2,3].map(i=>s[i]??null)}};
const put=(x,d)=>DB.put('exp',x.k,[d.o??'',d.r??'',...d.s.map(v=>v??'')].join(','));
const plein=d=>d.o===0||d.o===1&&d.r!==null&&!d.s.includes(null);
const etat=()=>({nb:L.filter(x=>plein(get(x))).length,deb:L.filter(x=>get(x).o===1).length,total:L.length});
const pret=()=>etat().nb===L.length;
// Valeur d'un effet : v = nombre (autant par niveau) ou liste. null = pas donnée par les sources
const val=([l,g,v,u],n)=>{const x=Array.isArray(v)?v[n-1]:v*n;return x==null?null:g+nf(x)+u};
const eff=(E,n)=>E.map(f=>`<li><span>${f[0]}</span> <b translate="no">${val(f,n)??'?'}</b></li>`).join('');
const rang=r=>Math.floor(r/10)+1;
const opt=(O,v)=>'<option value="">À renseigner</option>'+O.map(([k,l])=>`<option value="${k}"${v===k?' selected':''}>${l}</option>`).join('');
const suite=(m,z)=>[...Array.from({length:m},(_,i)=>[m-i,m-i]),[0,z]];
let ouvert='';
const resume=d=>d.o===0?'<span>Pas débloqué</span>':d.o===null?'<span>À renseigner</span>':`<span>Relation</span> <b translate="no">${d.r??'?'}</b> · <span>Compétences</span> <b translate="no">${d.s.map(v=>v??'?').join(' / ')}</b>`;
function corps(x){const d=get(x),W=V[x.k];
 return `<label>Situation<select data-ex="${x.k}o">${opt([[1,'Débloqué'],[0,'Pas débloqué']],d.o)}</select></label>${d.o===1?`<p class="esq"><button type="button" class="ghost" data-exm="${x.k}">Compétences au maximum</button></p>
 <div class="ehk"><label><b>Niveau de relation</b><select data-ex="${x.k}r">${opt([...Array.from({length:101},(_,i)=>[100-i,100-i])],d.r)}</select></label>${d.r!==null?`<ul class="exe">${eff(W.t,rang(d.r))}</ul>`:''}</div>
 ${x.s.map(([n],i)=>`<div class="ehk"><label><b translate="no">${e(n)}</b><select data-ex="${x.k}${i}">${opt(suite(W.s[i][0],'Pas débloquée'),d.s[i])}</select></label>${d.s[i]?`<ul class="exe">${eff(W.s[i][1],d.s[i])}</ul>`:''}</div>`).join('')}`:''}`}
const carte=x=>{const d=get(x),on=ouvert===x.k;return `<div class="exc${on?' on':''}" data-exc="${x.k}"><button type="button" class="exh" data-exo="${x.k}" aria-expanded="${on}"><img src="img/experts/${x.k}-640.webp" alt="" width="640" height="800" loading="lazy"><span><b translate="no">${e(x.n)}</b><small>${x.ev.map(v=>`<span>${e(LAB[v])}</span>`).join(' · ')}</small><small>${resume(d)}</small></span></button>${on?`<div class="exb">${corps(x)}</div>`:''}</div>`};
// Ce que les experts débloqués apportent, événement par événement
function evts(){const H=L.filter(x=>get(x).o===1);if(!H.length)return '<p class="note">Donne tes experts pour voir ce qu\'ils apportent.</p>';
 return EXP_EV.filter(([k])=>k&&H.some(x=>x.ev.includes(k))).map(([k,n])=>`<h4>${e(n)}</h4><ul class="exe">${H.filter(x=>x.ev.includes(k)).map(x=>{const d=get(x),E=[...(d.r===null?[]:V[x.k].t.map(f=>[f,rang(d.r)])),...x.s.flatMap((_,i)=>d.s[i]?V[x.k].s[i][1].map(f=>[f,d.s[i]]):[])];
  return `<li class="exn"><b translate="no">${e(x.n)}</b></li>`+(E.length?E.map(([f,n])=>`<li><span>${f[0]}</span> <b translate="no">${val(f,n)??'?'}</b></li>`).join(''):'<li><span>Niveaux à renseigner</span></li>')}).join('')}</ul>`).join('')}
const compte=()=>{const s=etat();return `${s.deb} / ${s.total}`};
const repris=()=>window.__FB.who&&window.__FB.who.role==='chef'&&L.every(x=>get(x).o===null);
const html=()=>`${repris()?`<div class="ehi"><p>La page Experts donne des niveaux relevés dans le jeu le 26 décembre 2026. Si c'est ton compte, tu peux les reprendre ici.</p><button type="button" class="primary" id="exR">Reprendre ces niveaux</button></div>`:''}<div class="calc"><div class="card"><div class="ehh"><h3>Mes experts</h3><b id="exN" translate="no">${compte()}</b></div><p class="note" style="margin:6px 0 14px">Touche un expert, dis si tu l'as débloqué, puis donne ses niveaux. Tout s'enregistre tout seul.</p><p class="note" data-ehm role="status"></p><div id="exL">${L.map(carte).join('')}</div></div>
<div class="card"><h3>Utiles à tes événements</h3><p class="note" style="margin:6px 0 4px">Ce que tes experts apportent à leur niveau actuel. Un « ? » veut dire que les guides ne donnent pas la valeur.</p><div id="exE">${evts()}</div></div></div>
<p class="note">Niveaux et valeurs relevés le 30 décembre 2026 dans deux guides. Ils concordent avec les effets relevés dans le jeu le 26 décembre.</p>`;
const maj=(sel)=>{$('exL').innerHTML=L.map(carte).join('');$('exE').innerHTML=evts();$('exN').textContent=compte();const n=sel&&box.querySelector(sel);if(n)n.focus()};
box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.exo){ouvert=ouvert===b.dataset.exo?'':b.dataset.exo;maj(`[data-exo="${b.dataset.exo}"]`)}
 else if(b.dataset.exm){const x=L.find(y=>y.k===b.dataset.exm),d=get(x);d.s=V[x.k].s.map(s=>s[0]);put(x,d);maj(`[data-exm="${x.k}"]`)}
 else if(b.id==='exR'){for(const x of L)put(x,{o:1,r:null,s:x.s.map(s=>s[1])});b.closest('.ehi').remove();maj()}});
box.addEventListener('change',ev=>{const k=ev.target.dataset.ex;if(!k)return;const x=L.find(y=>y.k===k.slice(0,-1)),c=k.slice(-1),d=get(x),v=num(ev.target.value);
 if(c==='o'){d.o=v;if(v!==1){d.r=null;d.s=[null,null,null,null]}}else if(c==='r')d.r=v;else d.s[+c]=v;put(x,d);maj(`[data-ex="${k}"]`)});
const reset=()=>{ouvert=''};
const lisible=()=>L.map(x=>{const d=get(x);return{expert:x.n,debloque:d.o===null?null:!!d.o,relation:d.r,competences:Object.fromEntries(x.s.map(([n],i)=>[n,d.s[i]]))}});
return{html,etat,pret,reset,lisible}})();
