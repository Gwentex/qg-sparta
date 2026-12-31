// Mon Espace Sparta, onglet « Mon équipement » : équipement du chef, talismans et équipement des héros.
// Les paliers et les niveaux viennent des calculateurs de « Mon compte » (window.QG_EQ, dans espace-calcul.js) : une seule liste pour tout le QG.
// Dans la base, espaces/<eid>.equ : c0 à c5 = « palier,talisman 1,talisman 2,talisman 3 » (palier 0 = aucune pièce, sinon rang dans la liste + 1),
// h + type + 0 à 3 = « qualité,amélioration,forge ». Une valeur vide = pas renseignée. Ne jamais insérer un palier au milieu de la liste.
window.ESPEQU=(()=>{
const DB=window.ESPDB,Q=window.QG_EQ,{GEAR,CHARM,PIECES}=Q,$=id=>document.getElementById(id),box=$('espBox');
const TY=['l','i','t'],TN={l:'Lanciers',i:'Infanterie',t:'Tireurs'},HP=['Casque','Gants','Ceinture','Bottes'],HQ=['Aucune','Épique ou moins','Mythique','Légendaire'],HMAX=100,FMAX=20;
const num=s=>s===''||s===undefined?null:+s,nf=v=>v.toLocaleString('fr-FR',{maximumFractionDigits:2});
const equ=()=>DB.st&&DB.st.data&&DB.st.data.equ||{};
const chef=i=>{const [g,...t]=String(equ()['c'+i]||',,,').split(',').map(num);return{g,t:[t[0]??null,t[1]??null,t[2]??null]}};
// « 1,0,0 » (épique, rien d'amélioré) venait de l'ancien pré-remplissage, pas du joueur : compté comme pas renseigné (31/12/2026)
const hero=(c,j)=>{const s=equ()['h'+c+j],[q,a,f]=String(s&&s!=='1,0,0'?s:',,').split(',').map(num);return{q,a,f}};
const putC=(i,d)=>DB.put('equ','c'+i,[d.g??'',...d.t.map(x=>x??'')].join(','));
const putH=(c,j,d)=>DB.put('equ','h'+c+j,[d.q??'',d.a??'',d.f??''].join(','));
const SIX=[0,1,2,3,4,5];
const etat=()=>({chef:SIX.filter(i=>chef(i).g!==null).length,tal:SIX.reduce((n,i)=>n+chef(i).t.filter(x=>x!==null).length,0),her:TY.reduce((n,c)=>n+[0,1,2,3].filter(j=>hero(c,j).q!==null).length,0)});
const pret=()=>{const x=etat();return x.chef===6&&x.tal===18};
// Bonus d'un type de troupes : deux pièces et leurs six talismans. null tant qu'il manque une valeur
const pwG=g=>g?GEAR[g-1][5]:0,boG=g=>pwG(g)/24000,boT=n=>n?CHARM[n-1][3]:0;
const bonus=k=>{const D=[chef(k*2),chef(k*2+1)],T=D.flatMap(d=>d.t);return{att:D.some(d=>d.g===null)?null:D.reduce((s,d)=>s+boG(d.g),0),let:T.includes(null)?null:T.reduce((s,n)=>s+boT(n),0)}};
let cur=0,typ='l';
// Couleur du texte selon la qualité (ql0 à ql5, dans index.html), avec les couleurs du jeu : gris, vert, bleu, violet, orange, rouge
const QH=['','ql3','ql4','ql5'],QG={Vert:'ql1',Bleu:'ql2',Violet:'ql3',Or:'ql4'},qg=g=>g?QG[GEAR[g-1][0].split(' ')[0]]||'ql5':'';
const opt=(L,v)=>`<option value="">À renseigner</option>`+L.map(([k,l,c])=>`<option value="${k}"${v===k?' selected':''}${c?` class="${c}"`:''}>${l}</option>`).join('');
// Le dessin d'une pièce change à 7 paliers dans le jeu, les mêmes pour les 6 pièces : vert, bleu, violet, or, légendaire, P4, puis P5 et P6
const look=(c,p)=>c==='Légendaire'?p>4?7:p>3?6:5:['Vert','Bleu','Violet','Or'].indexOf(c)+1;
const inf=i=>{const d=chef(i);if(!d.g)return null;const m=/^(\S+?)(?: P(\d))? ★(\d)$/.exec(GEAR[d.g-1][0]);return{c:Q.EQC[m[1]],p:m[2],s:+m[3],n:d.g-1,a:look(m[1],+m[2]||0)}};
const img=(i,q)=>`img/obj/eq-${q?q.a:1}-${Q.EQI[i]}.webp`,tal=i=>`img/obj/eq-t-${Q.EQT[i>>1][0]}.webp`;
const slot=i=>{const q=inf(i),d=chef(i);return `<button type="button" class="eqs${q?'':' no'}" data-ec="${i}" aria-pressed="${i===cur}" aria-label="${PIECES[i]}"${q?` style="--ra:${q.c[0]};--rb:${q.c[1]};--rc:${q.c[2]}"`:''}><span class="f"><img src="${img(i,q)}" alt=""></span>${q&&q.p?`<span class="p">P${q.p}</span>`:''}${q&&q.s?`<span class="s">${'<i></i>'.repeat(q.s)}</span>`:''}<span class="t eet" translate="no">${d.t.map(x=>`<span><img src="${tal(i)}" alt=""><b>${x??'?'}</b></span>`).join('')}</span></button>`};
function poupee(){const q=inf(cur),d=chef(cur),pw=pwG(d.g);
 return `<div class="eqc">${[0,2,4].map(slot).join('')}</div><div class="eqm"><img class="g" src="${img(cur,q)}" alt=""><b>${pw>=4692000?Q.EQN[cur]:PIECES[cur]}</b><span>${q?GEAR[q.n][0]:d.g===0?'Aucune pièce':'Pas encore renseigné'}</span>${q?`<span class="pw">${nf(pw)}</span>`:''}<span class="st">${Q.EQT[cur>>1][1]}</span>${q?`<span class="st">Attaque et défense +${nf(boG(d.g))} %</span>`:''}</div><div class="eqc">${[1,3,5].map(slot).join('')}</div>`}
const NIV=Array.from({length:CHARM.length+1},(_,i)=>[i,i||'Aucun']).reverse();
function piece(){const d=chef(cur),L=GEAR.map((g,i)=>[i+1,g[0],qg(i+1)]).reverse();
 return `<h4>${PIECES[cur]}</h4><label>Niveau de la pièce<select data-ee="g" class="${qg(d.g)}">${opt([...L,[0,'Aucune pièce']],d.g)}</select></label><div class="g3 eeg">${[0,1,2].map(k=>`<label><span class="eth" translate="no"><img src="${tal(cur)}" alt=""><b>${d.t[k]??'?'}</b></span><span>Talisman ${k+1}</span><select data-ee="${k}">${opt(NIV,d.t[k])}</select></label>`).join('')}</div>
 <p class="esq"><button type="button" class="ghost" id="eeM"${d.t[0]===null||d.t.every(x=>x===d.t[0])?' disabled':''}>Même niveau pour les 3</button><button type="button" class="primary" id="eeS">Pièce suivante</button></p>`}
const bilan=()=>`<div class="pcsum">${TY.map((c,k)=>{const b=bonus(k),v=x=>x===null?'?':'+'+nf(x)+' %';return `<div class="r eer"><span>${TN[c]}</span><div><b translate="no">${v(b.att)}</b><small>Attaque et défense</small></div><div><b translate="no">${v(b.let)}</b><small>Létalité et santé</small></div></div>`}).join('')}</div>`;
// Cadre d'une pièce de héros : couleur de la qualité, amélioration en bas, forge en haut
const HIMG=['casque','gants','ceinture','bottes'],HCOL=[null,'Violet','Or','Légendaire'];
const cadre=(j,d)=>{const c=HCOL[d.q]&&Q.EQC[HCOL[d.q]];return `<span class="eqs eqh${c?'':' no'}" translate="no"${c?` style="--ra:${c[0]};--rb:${c[1]};--rc:${c[2]}"`:''}><span class="f"><img src="img/obj/eq-h-${HIMG[j]}.webp" alt=""></span>${c&&d.f?`<span class="p">${d.f}</span>`:''}${c&&d.a?`<span class="s">+${d.a}</span>`:''}</span>`};
function heros(){return `<div class="subtabs">${TY.map(c=>`<button type="button" data-eqt="${c}" aria-pressed="${c===typ}">${TN[c]}</button>`).join('')}</div>${HP.map((n,j)=>{const d=hero(typ,j),no=d.q===0?' disabled':'';return `<div class="eeh ${QH[d.q]||''}">${cadre(j,d)}<h4>${n}</h4><label>Qualité<select data-eh2="${j}q">${opt(HQ.map((l,i)=>[i,l,QH[i]]),d.q)}</select></label><label>Amélioration<input type="number" inputmode="numeric" min="0" max="${HMAX}" step="1" data-eh2="${j}a" value="${d.a??''}"${no}></label><label>Forge<input type="number" inputmode="numeric" min="0" max="${FMAX}" step="1" data-eh2="${j}f" value="${d.f??''}"${no}></label></div>`}).join('')}`}
// Niveaux actuels déjà choisis dans le calculateur « Équipement du chef » sur cet appareil
function calc(){let v={};try{v=JSON.parse(localStorage.getItem('qg-pc-gear')||'{}')||{}}catch{}
 return SIX.map(i=>[i,+(v['gA'+i]??-1)]).filter(([i,n])=>Number.isInteger(n)&&n>=0&&n<GEAR.length&&chef(i).g===null)}
function html(){const n=calc().length;
 return `${n?`<div class="ehi"><p>Tu as déjà donné des niveaux dans le calculateur d'équipement sur cet appareil.</p><button type="button" class="primary" id="eeC">Reprendre ces niveaux</button></div>`:''}<div class="calc"><div class="card"><h3>Équipement du chef et talismans</h3><p class="note" style="margin:6px 0 14px">Touche une pièce, puis donne son niveau et celui de ses 3 talismans. Tout s'enregistre tout seul.</p><div class="eq" id="eeP">${poupee()}</div><div id="eeF">${piece()}</div><p class="note" data-ehm role="status"></p></div>
 <div class="card"><h3>Bonus par type de troupes</h3><p class="note" style="margin:6px 0 10px">Pièces et talismans seulement. Un « ? » veut dire qu'il manque une valeur.</p><div id="eeB">${bilan()}</div>
 <h3 style="margin-top:24px">Équipement des héros</h3><p class="note" style="margin:6px 0 14px">Donne ton meilleur ensemble pour chaque type de troupes. L'arme exclusive se règle dans la fiche de chaque héros.</p>${DB.st&&DB.st.info?'<p class="note" style="margin:-6px 0 14px">Le relevé ne voit que l\'équipement porté par tes héros d\'arène. Si tu as mieux ailleurs, corrige ici.</p>':''}<div id="eeH">${heros()}</div></div></div>
 <p class="note">Paliers et bonus relevés en décembre 2026 dans des guides, à vérifier dans le jeu.</p>`}
const maj=()=>{$('eeP').innerHTML=poupee();$('eeB').innerHTML=bilan()};
const montre=()=>{maj();$('eeF').innerHTML=piece()};
box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.ec){cur=+b.dataset.ec;montre();box.querySelector(`[data-ec="${cur}"]`).focus()}
 else if(b.id==='eeS'){cur=(cur+1)%6;montre();$('eeS').focus()}
 else if(b.id==='eeM'){const d=chef(cur);d.t=[d.t[0],d.t[0],d.t[0]];putC(cur,d);montre()}
 else if(b.dataset.eqt){typ=b.dataset.eqt;$('eeH').innerHTML=heros();box.querySelector(`[data-eqt="${typ}"]`).focus()}
 else if(b.id==='eeC'){for(const [i,n] of calc()){const d=chef(i);d.g=n+1;putC(i,d)}b.closest('.ehi').remove();montre()}});
box.addEventListener('change',ev=>{const t=ev.target,v=t.value.trim()===''?null:+t.value;
 if(t.dataset.ee){const d=chef(cur),k=t.dataset.ee;if(k==='g'){d.g=v;t.className=qg(v)}else{d.t[+k]=v;t.closest('label').querySelector('.eth b').textContent=v??'?'}putC(cur,d);maj();const m=$('eeM');m.disabled=d.t[0]===null||d.t.every(x=>x===d.t[0])}
 else if(t.dataset.eh2){if(t.type==='number'&&!t.checkValidity()){t.reportValidity();return}
  const j=+t.dataset.eh2[0],k=t.dataset.eh2[1],d=hero(typ,j);d[k]=v;if(k==='q'&&v===0){d.a=d.f=null;putH(typ,j,d);$('eeH').innerHTML=heros();box.querySelector(`[data-eh2="${j}q"]`).focus()}else{putH(typ,j,d);t.closest('.eeh').querySelector('.eqh').outerHTML=cadre(j,d);if(k==='q')t.closest('.eeh').className='eeh '+(QH[v]||'');if(k==='q')for(const x of 'af')box.querySelector(`[data-eh2="${j}${x}"]`).disabled=false}}});
const lisible=()=>({chef:PIECES.map((n,i)=>{const d=chef(i);return{piece:n,niveau:d.g===null?null:d.g?GEAR[d.g-1][0]:'Aucune pièce',talismans:d.t}}),heros:Object.fromEntries(TY.map(c=>[TN[c],HP.map((n,j)=>{const d=hero(c,j);return{piece:n,qualite:d.q===null?null:HQ[d.q],amelioration:d.a,forge:d.f}})]))});
return{html,etat,pret,bonus,lisible,chef,hero,putC,putH,HQ,HP,TN}})();
