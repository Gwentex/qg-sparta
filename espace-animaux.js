// Mon Espace Sparta, onglet « Mes animaux ». Le catalogue est dans wos/animaux.js, les coûts viennent du calculateur « Animaux » (window.QG_PET, dans index.html).
// Dans la base, espaces/<eid>.ani.<id> = « niveau,affinage » : niveau 0 = pas débloqué, affinage 0 à 4 (qualité la plus basse des stats affinées, de commun à mythique). Une valeur vide = pas renseignée.
window.ESPANI=(()=>{
const DB=window.ESPDB,L=window.WOS_ANIMAUX,COUT=window.QG_PET,$=id=>document.getElementById(id),box=$('espBox');
const RAR={c:'Commun',n:'Peu commun',r:'Rare',sr:'Épique',ssr:'Mythique'},AFF=['Commun','Peu commun','Rare','Épique','Mythique'];
const QL={c:0,n:1,r:2,sr:3,ssr:4};// couleur du texte selon la qualité : ql0 à ql5, dans index.html
const num=s=>s===''||s===undefined?null:+s,nf=v=>v.toLocaleString('fr-FR',{maximumFractionDigits:2});
const ani=()=>DB.st&&DB.st.data&&DB.st.data.ani||{};
const get=a=>{const [n,f]=String(ani()[a.id]||',').split(',').map(num);return{n,f:f??null}};
const put=(a,d)=>DB.put('ani',a.id,[d.n??'',d.f??''].join(','));
const etat=()=>({nb:L.filter(a=>get(a).n!==null).length,deb:L.filter(a=>get(a).n>0).length,max:L.filter(a=>get(a).n===a.max).length,total:L.length});
const pret=()=>etat().nb===L.length;
const opt=(O,v)=>'<option value="">À renseigner</option>'+O.map(([k,l,c])=>`<option value="${k}"${v===k?' selected':''}${c===undefined?'':` class="ql${c}"`}>${l}</option>`).join('');
// Effet de la compétence au dernier avancement fait
const effets=(a,n)=>{const r=Math.floor((n||0)/10);return r?a.eff.map(([l,g,v,u])=>({l,t:g+nf(v[r-1])+u})):[]};
const comp=(a,d)=>{const E=effets(a,d.n);return `<p class="note eac"><b>${a.c}</b>${d.n===null?'':d.n===0?' <span>Pas débloqué</span>':E.length?E.map(x=>` <span>${x.l}</span> <b translate="no">${x.t}</b>`).join(''):' <span>Se débloque au niveau 10</span>'}${a.d&&E.length?` <small translate="no">${a.d}</small>`:''}</p>`};
const ligne=a=>{const d=get(a);return `<div class="eea" data-eal="${a.id}"><h4 class="ql${QL[a.r]}"><span>${a.n}</span> <small>${RAR[a.r]}</small></h4><label>Niveau<select data-ea="${a.id}n">${opt([...Array.from({length:a.max},(_,i)=>[a.max-i,a.max-i]),[0,'Pas débloqué']],d.n)}</select></label><label>Affinage<select data-ea="${a.id}f"${d.f===null?'':` class="ql${d.f}"`}${d.n?'':' disabled'}>${opt(AFF.map((x,i)=>[i,x,i]).reverse(),d.f)}</select></label>${comp(a,d)}</div>`};
// Coût restant jusqu'au maximum, pour les animaux débloqués. Une dizaine commencée est comptée en entier
function reste(){const t=[0,0,0,0];let ok=0;for(const a of L){const n=get(a).n;if(!n)continue;ok++;for(let k=Math.floor(n/10);k<a.max/10;k++)COUT[a.r].t[k].forEach((x,i)=>t[i]+=x)}return ok?t:null}
const r=(l,v)=>`<div class="r"><span>${l}</span><b translate="no">${v}</b></div>`;
function bilan(){const x=etat(),t=reste(),C=L.filter(a=>a.d==='2 h');
 return `<div class="pcsum">${r('Animaux débloqués',x.deb+' / '+x.total)}${r('Animaux au niveau maximum',x.max+' / '+x.total)}</div>
 <h3 style="margin-top:24px">Bonus au combat</h3><p class="note" style="margin:6px 0 10px">Compétences à lancer avant un combat : elles durent 2 heures. Un « ? » veut dire que le niveau manque.</p><div class="pcsum">${C.map(a=>{const d=get(a);return a.eff.map(([l],i)=>r(l,d.n===null?'?':d.n<10?'0':effets(a,d.n)[i].t)).join('')}).join('')}</div>
 <h3 style="margin-top:24px">Reste à dépenser</h3>${t?`<p class="note" style="margin:6px 0 10px">Pour monter au maximum les animaux que tu as débloqués. Une dizaine commencée est comptée en entier.</p><div class="pcsum">${['Nourriture','Manuels de dressage','Potions énergisantes','Sérums de renforcement'].map((l,i)=>r(l,nf(t[i]))).join('')}</div>`:'<p class="note">Donne le niveau de tes animaux pour voir ce qu\'il reste.</p>'}`}
const html=()=>`<div class="calc"><div class="card"><h3>Mes animaux</h3><p class="note" style="margin:6px 0 14px">Choisis le niveau de chaque animal. Si un animal n'est pas débloqué, les suivants sont remplis pour toi. Pour l'affinage, prends la qualité la plus basse de ses stats affinées. Tout s'enregistre tout seul.</p><p class="esq"><button type="button" class="ghost" id="eaM">Tous au maximum</button></p><p class="note" data-ehm role="status"></p><div id="eaL">${L.map(ligne).join('')}</div></div><div class="card" id="eaB">${bilan()}</div></div>
<p class="note">Niveaux et compétences vérifiés dans le jeu le 30 décembre 2026.</p>`;
const maj=()=>{$('eaL').innerHTML=L.map(ligne).join('');$('eaB').innerHTML=bilan()};
box.addEventListener('click',ev=>{const b=ev.target.closest('#eaM');if(!b||L.some(a=>get(a).n)&&!confirm('Mettre tous tes animaux au niveau maximum ?'))return;for(const a of L)put(a,{...get(a),n:a.max});maj()});
box.addEventListener('change',ev=>{const t=ev.target,k=t.dataset.ea;if(!k)return;const i=L.findIndex(a=>a.id===k.slice(0,-1)),a=L[i],d=get(a),v=num(t.value);
 if(k.slice(-1)==='f')d.f=v;else{d.n=v;if(!v)d.f=null}put(a,d);
 // Un animal se débloque avec le précédent : après un animal pas débloqué, les suivants ne le sont pas non plus
 if(k.slice(-1)==='n'&&v===0)for(const x of L.slice(i+1))if(get(x).n===null)put(x,{n:0,f:null});
 maj();box.querySelector(`[data-ea="${k}"]`).focus()});
const lisible=()=>L.map(a=>{const d=get(a);return{animal:a.n,niveau:d.n,affinage:d.f===null?null:AFF[d.f]}});
return{html,etat,pret,effets,lisible,get,put,AFF}})();
