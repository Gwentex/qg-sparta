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
// Une ligne par expert, comme dans « Mes animaux » : tout se règle sans rien ouvrir. « n » = pas débloqué
const ligne=x=>{const d=get(x),W=V[x.k],no=d.o===0;
 return `<div class="eea exr" data-exl="${x.k}"><h4><img src="img/experts/${x.k}-640.webp" alt="" width="640" height="800" loading="lazy"><span><b translate="no">${e(x.n)}</b> <small>${x.ev.map(v=>`<span>${e(LAB[v])}</span>`).join(' · ')}</small></span></h4><label class="exn1">Relation<select data-ex="${x.k}r">${opt([...Array.from({length:101},(_,i)=>[100-i,'Niveau '+(100-i)]),['n','Pas débloqué']],no?'n':d.r)}</select></label>${x.s.map(([n],i)=>`<label><span translate="no">${e(n)}</span><select data-ex="${x.k}${i}"${no?' disabled':''}>${opt(Array.from({length:W.s[i][0]+1},(_,j)=>{const v=W.s[i][0]-j;return[v,v?'Niveau '+v:'Pas débloquée']}),d.s[i])}</select></label>`).join('')}</div>`};
// Ce que les experts débloqués apportent, événement par événement
function evts(){const H=L.filter(x=>get(x).o===1);if(!H.length)return '<p class="note">Donne tes experts pour voir ce qu\'ils apportent.</p>';
 return EXP_EV.filter(([k])=>k&&H.some(x=>x.ev.includes(k))).map(([k,n])=>`<h4>${e(n)}</h4><ul class="exe">${H.filter(x=>x.ev.includes(k)).map(x=>{const d=get(x),E=[...(d.r===null?[]:V[x.k].t.map(f=>[f,rang(d.r)])),...x.s.flatMap((_,i)=>d.s[i]?V[x.k].s[i][1].map(f=>[f,d.s[i]]):[])];
  return `<li class="exn"><b translate="no">${e(x.n)}</b></li>`+(E.length?E.map(([f,n])=>`<li><span>${f[0]}</span> <b translate="no">${val(f,n)??'?'}</b></li>`).join(''):'<li><span>Niveaux à renseigner</span></li>')}).join('')}</ul>`).join('')}
const compte=()=>{const s=etat();return `${s.deb} / ${s.total}`};
const repris=()=>window.__FB.who&&window.__FB.who.role==='chef'&&L.every(x=>get(x).o===null);
const html=()=>`${repris()?`<div class="ehi"><p>La page Experts donne des niveaux relevés dans le jeu le 26 décembre 2026. Si c'est ton compte, tu peux les reprendre ici.</p><button type="button" class="primary" id="exR">Reprendre ces niveaux</button></div>`:''}<div class="calc"><div class="card"><div class="ehh"><h3>Mes experts</h3><b id="exN" translate="no">${compte()}</b></div><p class="note" style="margin:6px 0 14px">Choisis le niveau de relation et les 4 compétences de chaque expert. Tout s'enregistre tout seul.</p><p class="esq"><button type="button" class="ghost" id="exM">Tous au maximum</button></p><p class="note" data-ehm role="status"></p><div id="exL">${L.map(ligne).join('')}</div></div>
<div class="card"><h3>Utiles à tes événements</h3><p class="note" style="margin:6px 0 4px">Ce que tes experts apportent à leur niveau actuel. Un « ? » veut dire que les guides ne donnent pas la valeur.</p><div id="exE">${evts()}</div></div></div>
<p class="note">Niveaux et valeurs relevés le 30 décembre 2026 dans deux guides. Ils concordent avec les effets relevés dans le jeu le 26 décembre.</p>`;
const maj=sel=>{$('exL').innerHTML=L.map(ligne).join('');$('exE').innerHTML=evts();$('exN').textContent=compte();const n=sel&&box.querySelector(sel);if(n)n.focus()};
box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.id==='exM'){if(L.some(x=>get(x).o)&&!confirm('Mettre tous tes experts au niveau maximum ?'))return;for(const x of L)put(x,{o:1,r:100,s:V[x.k].s.map(s=>s[0])});maj()}
 else if(b.id==='exR'){for(const x of L)put(x,{o:1,r:null,s:x.s.map(s=>s[1])});b.closest('.ehi').remove();maj()}});
box.addEventListener('change',ev=>{const k=ev.target.dataset.ex;if(!k)return;const x=L.find(y=>y.k===k.slice(0,-1)),c=k.slice(-1),d=get(x),v=ev.target.value;
 if(v==='n'){d.o=0;d.r=null;d.s=[null,null,null,null]}
 else{if(c==='r')d.r=num(v);else d.s[+c]=num(v);// un niveau donné veut dire que l'expert est débloqué
  d.o=d.r===null&&d.s.every(y=>y===null)?null:1}
 put(x,d);maj(`[data-ex="${k}"]`)});
const reset=()=>{};
const lisible=()=>L.map(x=>{const d=get(x);return{expert:x.n,debloque:d.o===null?null:!!d.o,relation:d.r,competences:Object.fromEntries(x.s.map(([n],i)=>[n,d.s[i]]))}});
return{catalog:L,labels:LAB,html,etat,pret,reset,lisible,get,put,max:x=>V[x.k].s.map(s=>s[0])}})();
