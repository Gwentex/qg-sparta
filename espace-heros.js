// Mon Espace Sparta, onglet « Mes héros » : ce que le joueur possède, sur le catalogue commun (wos/heros.js).
// Dans la base, un héros = un texte court dans espaces/<eid>.her.<id> : « possédé,niveau,étape d'étoile,fragments,exploration,expédition,arme exclusive ».
// Étape d'étoile : 0 à 30 (6 par étoile). Compétences : un caractère chacune, 0 = pas débloquée, 1 à 5, x = pas renseignée. Une valeur vide = pas renseignée.
window.ESPHER=(()=>{
const DB=window.ESPDB,W=window.WOS_HEROS,L=W.liste,$=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CLS={i:['Infanterie','M12 2 4 5v6c0 5 3.4 9 8 11 4.6-2 8-6 8-11V5z'],l:['Lanciers','M21 3l-8 2.5 2 2L3 19.5 4.500 21l12-12 2 2z'],t:['Tireurs','M5 3c9 1 15 7 16 16l-2-.5C17.500 11 13 6.500 5.500 5zM3 19.500 14 8.500 15.500 10 4.500 21z']};
const RAR={r:'Rare',e:'Épique',m:'Mythique'};
const QL={r:'ql2',e:'ql3',m:'ql4'};// couleur du texte selon la rareté, dans index.html
// Héros sans portrait dans img/heros : emblème du type
const SANS=new Set(['hank','estrella','viveca','seigel','ursar','aisling','aiden','bertha','eleanor']);
const ico=c=>`<svg class="ogi ${c}" viewBox="0 0 24 24" role="img" aria-label="${CLS[c][0]}"><path d="${CLS[c][1]}"/></svg>`;
// Héros animés dans leur fiche (img/heros/anim/<nom>.mp4, sans son, chargé seulement à l'ouverture de la fiche)
const ANIM=new Set('gregory freya blanchette eleonora lloyd rufus hervor karol ligeia gisela flora vulcanus elif dominic cara'.split(' '));
const anim=h=>{const f='img/heros/anim/'+h.id;return matchMedia('(prefers-reduced-motion:reduce)').matches?`<img class="eha" src="${f}.webp" alt="">`:`<video class="eha" src="${f}.mp4" poster="${f}.webp" autoplay muted loop playsinline aria-hidden="true"></video>`};
const pic=h=>`<span class="ogp ${h.c}">${SANS.has(h.id)?ico(h.c):`<img src="img/heros/${h.n.toLowerCase().replace(' ','-')}.webp" alt="" width="160" height="160" loading="lazy">${ico(h.c)}`}</span>`;
const her=()=>DB.st&&DB.st.data&&DB.st.data.her||{};
const nf=v=>v===null?'?':v.toLocaleString('fr-FR');
const num=s=>s===''||s===undefined?null:+s;
const lire=(h,s)=>{const [o,n,p,f,a='',b='',q]=String(s||'0,,,,,').split(',');const k=(t,m)=>Array.from({length:m},(_,i)=>/[0-5]/.test(t[i]||'')?+t[i]:null);return{o:o==='1',niv:num(n),pas:num(p),frag:num(f),e:k(a,h.e.length),x:k(b,h.x.length),arme:num(q)}};
const ecrire=d=>[d.o?1:0,d.niv??'',d.pas??'',d.frag??'',d.e.map(v=>v??'x').join(''),d.x.map(v=>v??'x').join(''),d.arme??''].join(',');
const get=h=>lire(h,her()[h.id]);
// Compétences : le niveau maximum est le nombre d'étoiles + 1, donc 5 à partir de 4 étoiles (relevés du 28/12/2026 : jamais dépassé, et tout au niveau 5 pour 787 héros à 5 étoiles sur 787).
// À partir de 2 étoiles, une compétence non renseignée prend ce niveau. Il n'est pas enregistré : il suit les étoiles tant que le joueur n'a rien choisi.
const dft=d=>d.pas!==null&&d.pas>=12?Math.min(5,Math.floor(d.pas/6)+1):null;
const plein=d=>({...d,e:d.e.map(v=>v??dft(d)),x:d.x.map(v=>v??dft(d))});
const mes=()=>L.map(h=>({h,...plein(get(h))})).filter(x=>x.o);
const etoiles=p=>p===0?'0 étoile':p%6?`${Math.floor(p/6)}★ et ${p%6}/6`:`${p/6}★`;
// Étoiles dorées à la suite, comme dans le jeu. Une étoile commencée est remplie en partie
const rang=(p,g)=>`<span class="eto${g?' g':''}" role="img" aria-label="${etoiles(p)}"><i style="--p:${p}"></i></span>`;
// Prêt pour un événement : au moins un héros de chaque type avec ses étoiles
const pret=()=>['i','l','t'].every(c=>mes().some(x=>x.h.c===c&&x.pas!==null));
let flt={g:'',c:'',r:'',o:''},cur=null,first=true;

function mod(h,d){DB.put('her',h.id,ecrire(d));carte(h);compte()}

// ----- liste -----
const gen=()=>DB.st.data.prof&&DB.st.data.prof.gen;
const vus=()=>L.filter(h=>(!flt.g||(flt.g==='moi'?h.g<=gen():h.g===+flt.g))&&(!flt.c||h.c===flt.c)&&(!flt.r||h.r===flt.r)&&(!flt.o||(flt.o==='oui')===get(h).o));
const tuile=h=>{const d=get(h),t=[d.niv!==null?`<span>Niveau ${d.niv}</span>`:'',d.pas!==null?rang(d.pas):''].filter(Boolean).join(' ');
 return `<div class="ogt eht${d.o?' on':''}" data-eht="${h.id}"><button type="button" class="ogn" data-eh="${h.id}">${pic(h)}<span><b translate="no">${e(h.n)}</b><small>${d.o?t||'<span>À compléter</span>':`<span class="${QL[h.r]}">${RAR[h.r]}</span>`}</small></span></button><button type="button" class="eho" data-eo="${h.id}" aria-pressed="${d.o}" aria-label="Je possède ce héros"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.500 4.500L19 7"/></svg></button></div>`};
function carte(h){const o=document.querySelector(`[data-eht="${h.id}"]`);if(!o)return;const f=document.activeElement,k=o.contains(f)?(f.dataset.eo?'data-eo':'data-eh'):'';o.outerHTML=tuile(h);if(k){const n=document.querySelector(`[${k}="${h.id}"]`);if(n)n.focus()}}
const compte=()=>{const n=$('ehN');if(n)n.textContent=mes().length+' / '+L.length;const l=$('ehL');if(l&&!l.contains(document.activeElement))l.innerHTML=lot()};
function grille(){const v=vus(),G=[...new Set(v.map(h=>h.g))].sort((a,b)=>b-a);
 return v.length?G.map(g=>`<h4>${g?'Génération '+g:'Début de jeu'}</h4><div class="ogg">${v.filter(h=>h.g===g).map(tuile).join('')}</div>`).join(''):'<p class="note">Aucun héros avec ces filtres.</p>'}
// Héros déjà cochés pour le Piège à Ours sur cet appareil : seule la possession est reprise, les étoiles n'y sont plus demandées
function ours(){try{const v=JSON.parse(localStorage.getItem('qg-ours')||'null');return v&&v.h?L.filter(h=>v.h[h.n]&&!get(h).o):[]}catch{return[]}}
const sel=(k,l,o)=>`<label>${l}<select data-ehf="${k}">${o.map(([v,t])=>`<option value="${v}"${flt[k]===v?' selected':''}>${t}</option>`).join('')}</select></label>`;
// Donner les mêmes étoiles à tous les héros affichés qui n'en ont pas encore
const sansE=()=>vus().filter(h=>{const d=get(h);return d.o&&d.pas===null});
const lot=()=>{const n=sansE().length;return n?`<div class="ehi"><p>${n===1?'Un héros affiché n\'a pas encore ses étoiles.':`${n} héros affichés n'ont pas encore leurs étoiles.`}</p><label class="ehl"><span>Leur donner</span> <select id="ehLs">${[5,4,3,2,1].map(x=>`<option value="${x*6}">${x}★</option>`).join('')}</select></label><button type="button" class="ghost" id="ehLb">Appliquer</button></div>`:''};
function html(){if(first){first=false;if(gen()!==undefined)flt.g='moi'}if(flt.g==='moi'&&gen()===undefined)flt.g='';
 const n=ours().length,G=[...new Set(L.map(h=>h.g))].sort((a,b)=>b-a);
 return `<div class="card ehc"><div class="ehh"><h3>Mes héros</h3><b id="ehN" translate="no">${mes().length} / ${L.length}</b></div><p class="note" style="margin:6px 0 14px">Coche les héros que tu possèdes, puis touche un héros pour donner son niveau, ses étoiles et ses compétences. Tout s'enregistre tout seul.</p>
 ${n?`<div class="ehi"><p>Tu as déjà coché des héros pour le Piège à Ours sur cet appareil.</p><button type="button" class="primary" id="ehImp">${n===1?'Ajouter ce héros':`Ajouter ces ${n} héros`}</button></div>`:''}
 <div class="g2 ehf">${sel('g','Génération',[...(gen()!==undefined?[['moi','Jusqu\'à la '+gen()]]:[]),['','Toutes'],...G.map(g=>[String(g),g?'Génération '+g:'Début de jeu'])])}${sel('c','Type',[['','Tous'],...Object.entries(CLS).map(([k,v])=>[k,v[0]])])}${sel('r','Rareté',[['','Toutes'],...Object.entries(RAR)])}${sel('o','Possession',[['','Tous'],['oui','Possédés'],['non','Non possédés']])}</div>
 <p class="note" data-ehm role="status">${e(DB.etat)}</p><div id="ehL">${lot()}</div><div id="ehG">${grille()}</div>
 <p class="note" style="margin-top:18px">Compétences vérifiées dans le jeu le 30 décembre 2026 jusqu'à la génération 14. Les héros plus récents viennent d'une seule source.</p><p class="note"><a href="https://heaven-guardian.com" target="_blank" rel="noopener noreferrer" translate="no">heaven-guardian.com</a></p></div>`}

// ----- effets des compétences -----
const ST={D:['Dégâts infligés',1],X:['Dégâts supplémentaires',1],N:['Dégâts des attaques normales',1],S:['Dégâts des compétences',1],A:['Attaque',1],Am:['Attaque',-1],F:['Défense',1],P:['Santé',1],L:['Létalité',1],C:['Taux critique',1],E:['Esquive',1],B:['Bouclier',1],R:['Dégâts reçus',-1],Rn:['Dégâts reçus des attaques normales',-1],Rs:['Dégâts reçus des compétences',-1],eA:['Attaque ennemie',-1],eF:['Défense ennemie',-1],eL:['Létalité ennemie',-1],eD:['Dégâts infligés par l\'ennemi',-1],eR:['Dégâts reçus par l\'ennemi',1],
Gfer:['Production de fer',1],Gcfer:['Récolte de fer',1],Gbois:['Production de bois',1],Gcbois:['Récolte de bois',1],Gcharbon:['Production de charbon',1],Gccharbon:['Récolte de charbon',1],Gviande:['Production de viande',1],Gcviande:['Récolte de viande',1],Gchasse:['Vitesse de marche en chasse',1],Gentr:['Vitesse d\'entraînement',1],Gendu:['Endurance dépensée',-1],Grech:['Vitesse de recherche',1],Gconstr:['Vitesse de construction',1],Gcout:['Coût de construction',-1],Gsoin:['Vitesse de soin à l\'infirmerie',1]};
const QUI={a:'Toutes les troupes',i:'Infanterie',l:'Lanciers',t:'Tireurs',it:'Infanterie et tireurs',lt:'Lanciers et tireurs',il:'Infanterie et lanciers'};
const CONTRE={i:'contre l\'infanterie',l:'contre les lanciers',t:'contre les tireurs'};
const effet=(f,n)=>{const [t,s]=ST[f.st],c=[f.chance?`${f.chance} % de chance`:'',f.attaques?`toutes les ${f.attaques} attaques`:'',f.tours?`tous les ${f.tours} tours`:'',f.duree?(f.duree===1?'pendant 1 tour':`pendant ${f.duree} tours`):'',f.contre?CONTRE[f.contre]:'',f.note?'condition à lire dans le jeu':''].filter(Boolean);
 return `<li><span>${t}</span>${f.st[0]==='G'?'':`<small>${QUI[f.qui]}</small>`}<span class="ehv" translate="no">${s>0?'+':'−'}${f.v.map((v,i)=>i+1===n?`<b>${nf(v)}</b>`:`<i>${nf(v)}</i>`).join(' / ')} %</span>${c.map(x=>`<small>${x}</small>`).join('')}</li>`};

// ----- fiche d'un héros -----
const niv=(k,i,v,m)=>`<select data-ehs="${k}${i}">${[['',m?`Niveau ${m} ★`:'À renseigner'],['0','Pas débloquée'],...[1,2,3,4,5].map(x=>[String(x),'Niveau '+x])].map(([a,b])=>`<option value="${a}"${String(v??'')===a?' selected':''}>${b}</option>`).join('')}</select>`;
const comps=(h,d)=>{const m=dft(d),p=plein(d);return `${m&&[...d.e,...d.x].includes(null)?'<p class="note">Les niveaux notés ★ sont le maximum permis par ses étoiles. Change ceux qui sont plus bas dans le jeu.</p>':''}<h4>Expédition</h4>${h.x.map((x,i)=>`<div class="ehk"><label><b${h.av?' translate="no"':''}>${e(x.n)}</b>${niv('x',i,d.x[i],m)}</label>${x.eff.length?`<ul>${x.eff.map(f=>effet(f,p.x[i])).join('')}</ul>`:'<p class="note">Effet absent de la source.</p>'}</div>`).join('')}<h4>Exploration</h4>${h.e.map((n,i)=>`<div class="ehk"><label><b${h.av?' translate="no"':''}>${e(n)}</b>${niv('e',i,d.e[i],m)}</label></div>`).join('')}`};
let dlg=null;
function fiche(h){cur=h;const d=get(h);if(!dlg){dlg=document.createElement('dialog');dlg.id='ehDlg';dlg.setAttribute('aria-labelledby','ehT');document.body.appendChild(dlg);
  dlg.addEventListener('change',lit);dlg.addEventListener('submit',ev=>ev.preventDefault());dlg.addEventListener('close',()=>{const v=dlg.querySelector('video');if(v)v.pause();DB.envoi()});
  dlg.addEventListener('click',ev=>{const b=ev.target.closest('button');if(ev.target===dlg||b&&b.id==='ehX')dlg.close();else if(b&&b.id==='ehS'){const v=vus();let i=v.indexOf(cur);fiche(v[(i+1)%v.length]||cur)}})}
 dlg.innerHTML=`<form><div class="ehd">${ANIM.has(h.id)?anim(h):pic(h)}<div><h3 id="ehT" translate="no">${e(h.n)}</h3><p class="note"><span>${CLS[h.c][0]}</span> · <span>${h.g?'Génération '+h.g:'Début de jeu'}</span> · <span class="${QL[h.r]}">${RAR[h.r]}</span></p><div id="ehE">${d.pas!==null?rang(d.pas,1):''}</div></div></div>
 <label class="ehp"><input type="checkbox" data-ehs="o"${d.o?' checked':''}><span>Je possède ce héros</span></label>
 <div class="g2 ehq"><label>Niveau<input type="number" inputmode="numeric" min="1" max="${W.nMax}" step="1" data-ehs="niv" value="${d.niv??''}"></label><label>Étoiles<select data-ehs="pas"><option value="">À renseigner</option>${Array.from({length:W.pas},(_,i)=>W.pas-1-i).map(p=>`<option value="${p}"${d.pas===p?' selected':''}>${etoiles(p)}</option>`).join('')}</select></label><label>Fragments en réserve<input type="number" inputmode="numeric" min="0" max="9999" step="1" data-ehs="frag" value="${d.frag??''}"></label>${h.r==='m'?`<label>Arme exclusive<select data-ehs="arme"><option value="">À renseigner</option>${Array.from({length:W.eqMax+1},(_,i)=>W.eqMax-i).map(n=>`<option value="${n}"${d.arme===n?' selected':''}>${n?'Niveau '+n:'Pas débloquée'}</option>`).join('')}</select></label>`:''}</div>
 <div id="ehK">${comps(h,d)}</div>${h.av?'<p class="note">Cette fiche vient d\'une seule source, pas encore vérifiée dans le jeu. Les noms des compétences sont en anglais.</p>':''}
 <p class="note" data-ehm role="status"></p><div class="ehb"><button type="button" class="ghost" id="ehX">Fermer</button><button type="button" class="primary" id="ehS">Héros suivant</button></div></form>`;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function lit(ev){const t=ev.target,k=t.dataset.ehs;if(!k)return;const d=get(cur);
 if(k==='o')d.o=t.checked;
 else{let v=t.value.trim();if(t.type==='number'&&(t.validity.badInput||!t.checkValidity())){t.reportValidity();return}v=v===''?null:+v;
  if(/^[ex]\d$/.test(k))d[k[0]][+k[1]]=v;else d[k]=v;
  // Donner un niveau, des étoiles ou une compétence veut dire que le héros est possédé. Des fragments seuls, non.
  if(k!=='frag'&&v!==null&&!d.o){d.o=true;dlg.querySelector('[data-ehs=o]').checked=true}}
 mod(cur,d);
 if(k==='pas'){dlg.querySelector('#ehK').innerHTML=comps(cur,d);dlg.querySelector('#ehE').innerHTML=d.pas===null?'':rang(d.pas,1)}
 if(k[0]==='x'){const u=dlg.querySelectorAll('#ehK .ehk')[+k[1]].querySelector('ul'),f=cur.x[+k[1]].eff;if(u)u.innerHTML=f.map(y=>effet(y,plein(d).x[+k[1]])).join('')}}
document.getElementById('espBox').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.eh)fiche(W.par[b.dataset.eh]);
 else if(b.dataset.eo){const h=W.par[b.dataset.eo],d=get(h);d.o=!d.o;mod(h,d)}
 else if(b.id==='ehLb'){const v=+$('ehLs').value;for(const h of sansE())DB.put('her',h.id,ecrire({...get(h),pas:v}));$('ehL').innerHTML='';$('ehG').innerHTML=grille()}
 else if(b.id==='ehImp'){for(const h of ours()){const d=get(h);d.o=true;mod(h,d)}b.closest('.ehi').remove();$('ehG').innerHTML=grille();$('ehL').innerHTML=lot()}});
document.getElementById('espBox').addEventListener('change',ev=>{const k=ev.target.dataset.ehf;if(k){flt[k]=ev.target.value;$('ehG').innerHTML=grille();$('ehL').innerHTML=lot()}});
const reset=()=>{first=true;if(dlg&&dlg.open)dlg.close()};
const lisible=()=>L.filter(h=>her()[h.id]).map(h=>{const d=plein(get(h));return{heros:h.n,possede:d.o,niveau:d.niv,etoiles:d.pas===null?null:Math.floor(d.pas/6),etape:d.pas===null?null:d.pas%6,fragments:d.frag,arme_exclusive:d.arme,exploration:Object.fromEntries(h.e.map((n,i)=>[n,d.e[i]])),expedition:Object.fromEntries(h.x.map((x,i)=>[x.n,d.x[i]]))}});
return{html,mes,pic,pret,reset,lisible,get,plein,set:mod,total:L.length}})();
